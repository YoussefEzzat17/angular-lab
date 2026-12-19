import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, effect, inject, signal, untracked } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';

import { BookmarkService } from '../services/bookmark.service';
import { ProfileService } from '../services/profile.service';
import { ProgressService } from '../services/progress.service';
import { ReviewService } from '../review/review.service';
import { LanguageService } from '../i18n/language.service';
import { ToastService } from '../services/toast.service';
import { AccountService } from './account.service';
import { Snapshot, fingerprint, fromSnapshot, toMergeRequest } from './progress-mapping';

/** Wait for a burst of changes (a quiz answers many things at once) to settle before uploading. */
const PUSH_DELAY_MS = 1500;
const RETRY_DELAY_MS = 30_000;
const REQUEST_TIMEOUT_MS = 60_000;

export type SyncStatus = 'idle' | 'syncing' | 'error';

/**
 * Keeps this browser and the signed-in account in step. Guests never touch the network: their progress lives in
 * localStorage as before. On sign-in, whatever the browser holds is merged into the account (the merge only moves
 * state forward, so repeating it is harmless), and from then on the account is the source of truth.
 */
@Injectable({ providedIn: 'root' })
export class ProgressSyncService {
  private readonly http = inject(HttpClient);
  private readonly account = inject(AccountService);
  private readonly progress = inject(ProgressService);
  private readonly bookmarks = inject(BookmarkService);
  private readonly profile = inject(ProfileService);
  private readonly reviews = inject(ReviewService);
  private readonly toast = inject(ToastService);
  private readonly language = inject(LanguageService);

  readonly status = signal<SyncStatus>('idle');
  /** True once the first merge after sign-in has succeeded. Until then nothing is pushed, so nothing is overwritten. */
  private readonly merged = signal(false);

  private lastSynced = '';
  private wasSignedIn = false;
  private inFlight = false;
  private again = false;
  private reportedFailure = false;
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    effect(() => {
      const user = this.account.user();
      untracked(() => (user ? this.onSignedIn() : this.onSignedOut()));
    });

    // Any change to progress or bookmarks while signed in schedules an upload.
    effect(() => {
      this.progress.snapshot();
      this.bookmarks.all();
      this.profile.activeDays();
      this.profile.tourDone();
      this.profile.placementDone();
      this.reviews.items();
      if (this.account.signedIn() && this.merged()) untracked(() => this.schedule(PUSH_DELAY_MS));
    });

    this.progress.removals.subscribe((removal) => {
      if (!this.account.signedIn()) return;
      void this.send(removal.kind === 'reset' ? '/api/progress' : `/api/progress/topics/${removal.topicId}/completion`);
    });
    this.bookmarks.removed.subscribe(({ topicId, sectionId }) => {
      if (this.account.signedIn()) void this.send(`/api/progress/bookmarks/${topicId}/${sectionId}`);
    });

    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        if (this.status() === 'error') this.schedule(0);
      });
    }
  }

  /** Uploads anything pending, then signs out and clears this browser's copy (it now lives in the account). */
  async signOut(): Promise<void> {
    if (this.account.signedIn() && this.merged()) {
      clearTimeout(this.timer);
      await this.syncNow().catch(() => undefined);
    }
    await this.account.logout();
  }

  private onSignedIn(): void {
    this.wasSignedIn = true;
    // The account already knows the name, and signing in is a better welcome than the first-visit dialog.
    if (!this.profile.name()) this.profile.setName(this.account.name());
    this.profile.finishOnboarding();
    this.merged.set(false);
    this.lastSynced = '';
    void this.syncNow();
  }

  private onSignedOut(): void {
    clearTimeout(this.timer);
    this.merged.set(false);
    this.status.set('idle');
    this.reportedFailure = false;
    // Only a real sign-out clears the browser: a guest's own progress must stay.
    if (this.wasSignedIn) {
      this.wasSignedIn = false;
      this.progress.clearLocal();
      this.bookmarks.clearLocal();
      this.reviews.clearLocal();
      this.profile.clearIdentity();
    }
  }

  /** Everything this browser would upload: progress, bookmarks, the streak's days, the review queue and the first-use flags. */
  private localRequest() {
    return toMergeRequest(this.progress.snapshot(), this.bookmarks.all(), this.profile.activeDays(), this.reviews.items(), {
      tourDone: this.profile.tourDone(),
      placementDone: this.profile.placementDone(),
    });
  }

  private schedule(delay: number): void {
    const current = fingerprint(this.localRequest());
    if (current === this.lastSynced && this.status() !== 'error') return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.syncNow(), delay);
  }

  private async syncNow(): Promise<void> {
    if (this.inFlight) {
      this.again = true;
      return;
    }
    this.inFlight = true;
    this.status.set('syncing');
    const request = this.localRequest();
    const sent = fingerprint(request);
    try {
      const snapshot = await firstValueFrom(this.http.post<Snapshot>('/api/progress/merge', request).pipe(timeout(REQUEST_TIMEOUT_MS)));
      const changedMeanwhile = fingerprint(this.localRequest()) !== sent;
      if (changedMeanwhile) {
        // Something changed while the request was out. Adopting the reply now would erase it, so upload again first.
        this.again = true;
      } else {
        const remote = fromSnapshot(snapshot);
        this.progress.adoptRemote(remote.topics);
        this.bookmarks.adoptRemote(remote.bookmarks);
        this.profile.adoptActiveDays(remote.activeDays);
        this.reviews.adoptRemote(remote.reviews);
        if (remote.flags.tourDone) this.profile.finishTour();
        if (remote.flags.placementDone) this.profile.finishPlacement();
        this.lastSynced = fingerprint(this.localRequest());
      }
      this.merged.set(true);
      this.status.set('idle');
      this.reportedFailure = false;
    } catch (error) {
      this.fail(error);
    } finally {
      this.inFlight = false;
      if (this.again && this.status() !== 'error') {
        this.again = false;
        void this.syncNow();
      }
    }
  }

  private async send(url: string): Promise<void> {
    try {
      await firstValueFrom(this.http.delete<void>(url).pipe(timeout(REQUEST_TIMEOUT_MS)));
    } catch (error) {
      this.fail(error);
    }
  }

  private fail(error: unknown): void {
    if (error instanceof HttpErrorResponse && error.status === 401) {
      // The session ended (it lasts two weeks). Keep what is in the browser; signing in again will merge it.
      this.wasSignedIn = false;
      this.account.user.set(null);
      this.toast.info(this.language.t('toast.signedOutTitle'), this.language.t('toast.signedOutProgress'));
      return;
    }
    this.status.set('error');
    if (!this.reportedFailure) {
      this.reportedFailure = true;
      this.toast.error(this.language.t('toast.saveProgressFail'), this.language.t('toast.saveRetry'));
    }
    clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.syncNow(), RETRY_DELAY_MS);
  }
}
