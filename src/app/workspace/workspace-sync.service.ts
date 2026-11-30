import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, effect, inject, signal, untracked } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';

import { AccountService } from '../core/auth/account.service';
import { LanguageService } from '../core/i18n/language.service';
import { readStored, writeStored } from '../core/services/safe-storage';
import { ToastService } from '../core/services/toast.service';
import { BuildProgressService } from './build-progress.service';
import { ProjectDoc, contentHashes, fingerprint, mergeProjects } from './workspace-merge';
import { WorkspaceService } from './workspace.service';

const STATE_KEY = 'angular-lab:workspace-sync:v1';
/** Wait for typing to pause before uploading. The project is also on this device the whole time. */
const PUSH_DELAY_MS = 1500;
const RETRY_BASE_MS = 5_000;
const RETRY_MAX_MS = 60_000;
const REQUEST_TIMEOUT_MS = 60_000;
/** A save that keeps losing the race to another device gives up after this many tries and tries again shortly. */
const MAX_ROUNDS = 5;

export type WorkspaceSyncStatus = 'idle' | 'syncing' | 'error';

interface RemoteFile {
  path: string;
  content: string;
  base: string | null;
}

interface RemoteWorkspace {
  revision: number;
  active: string | null;
  files: RemoteFile[];
  built: string[];
}

/** What was true the last time this browser and the account agreed. Everything after it is waiting to be uploaded. */
interface SyncState {
  userId: string;
  revision: number;
  /** A hash of each file as the account holds it, to tell who changed what when the two sides differ. */
  hashes: Record<string, string>;
  /** The project and the finished tasks as the account holds them. A different stamp now means there is something to upload. */
  stamp: string;
}

function isRemote(value: unknown): value is RemoteWorkspace {
  const v = value as Partial<RemoteWorkspace> | null;
  return !!v && typeof v === 'object' && typeof v.revision === 'number' && Array.isArray(v.files) && Array.isArray(v.built);
}

function toDoc(remote: RemoteWorkspace): ProjectDoc {
  const files: Record<string, string> = {};
  const base: Record<string, string> = {};
  for (const file of remote.files) {
    files[file.path] = file.content;
    if (file.base !== null && file.base !== undefined) base[file.path] = file.base;
  }
  return { files, base };
}

const stampOf = (doc: ProjectDoc, built: readonly string[]) => `${fingerprint(doc)}\n#${[...built].sort().join(',')}`;

/**
 * Keeps the learner's code project in step with their account, so it follows them to another device. Guests never touch the
 * network. The project is saved whole, guarded by a revision: if another device saved first, the two are merged file by file
 * (see mergeProjects) and a file both changed keeps both versions. Nothing is ever dropped to make a save go through.
 *
 * Offline or failing saves are safe: the project stays in this browser (WorkspaceService writes it on every edit), the
 * difference from the account is remembered across reloads, and the upload is retried with a growing delay and as soon as
 * the browser is back online.
 */
@Injectable({ providedIn: 'root' })
export class WorkspaceSyncService {
  private readonly http = inject(HttpClient);
  private readonly account = inject(AccountService);
  private readonly workspace = inject(WorkspaceService);
  private readonly builds = inject(BuildProgressService);
  private readonly toast = inject(ToastService);
  private readonly language = inject(LanguageService);

  readonly status = signal<WorkspaceSyncStatus>('idle');
  /** True once this session has fetched the account's copy. Until then nothing is uploaded, so nothing is overwritten. */
  private readonly ready = signal(false);

  private state: SyncState | null = null;
  private current?: Promise<void>;
  private again = false;
  private wasSignedIn = false;
  private reported = false;
  private failures = 0;
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    effect(() => {
      const user = this.account.user();
      untracked(() => (user ? this.onSignedIn(user.id) : this.onSignedOut()));
    });

    // Any change to the project or the finished tasks while signed in schedules an upload.
    effect(() => {
      this.workspace.doc();
      this.builds.builtIds();
      if (this.account.signedIn() && this.ready()) untracked(() => this.schedule(PUSH_DELAY_MS));
    });

    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        if (this.status() === 'error') this.schedule(0);
      });
    }
  }

  /** Uploads anything still waiting. Used before signing out, which clears this browser's copy. */
  async flush(): Promise<void> {
    if (!this.account.signedIn() || !this.ready()) return;
    clearTimeout(this.timer);
    for (let attempt = 0; attempt < 3; attempt++) {
      await this.current;
      if (!this.dirty()) return;
      await this.sync();
    }
  }

  /** Whether this browser holds something the account does not. */
  dirty(): boolean {
    return this.state === null || this.stamp() !== this.state.stamp;
  }

  private stamp(): string {
    return stampOf(this.workspace.doc(), this.builds.builtIds());
  }

  private onSignedIn(userId: string): void {
    this.wasSignedIn = true;
    this.ready.set(false);
    const saved = readStored<SyncState | null>(STATE_KEY, null);
    if (saved && saved.userId !== userId) {
      // Another account used this browser last. Its code must not be uploaded to this one.
      this.workspace.reset();
      this.builds.clearLocal();
      this.state = null;
    } else {
      this.state = saved;
    }
    void this.sync();
  }

  private onSignedOut(): void {
    clearTimeout(this.timer);
    this.ready.set(false);
    this.status.set('idle');
    this.reported = false;
    this.failures = 0;
    // Only a real sign-out clears the browser, and only when the account has everything: a guest's own code must stay,
    // and so must code that never reached the account.
    if (this.wasSignedIn) {
      this.wasSignedIn = false;
      if (this.state && !this.dirty()) {
        this.workspace.reset();
        this.builds.clearLocal();
        this.state = null;
        writeStored(STATE_KEY, null);
      }
    }
  }

  private schedule(delay: number): void {
    if (!this.dirty() && this.status() !== 'error') return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.sync(), delay);
  }

  private sync(): Promise<void> {
    if (this.current) {
      this.again = true;
      return this.current;
    }
    this.current = this.run().finally(() => {
      this.current = undefined;
      if (this.again && this.status() !== 'error') {
        this.again = false;
        void this.sync();
      }
    });
    return this.current;
  }

  private async run(): Promise<void> {
    this.status.set('syncing');
    try {
      if (!this.ready()) {
        this.reconcile(await this.request('GET'));
        this.ready.set(true);
      }
      await this.pushWhileDirty();
      this.status.set('idle');
      this.failures = 0;
      this.reported = false;
    } catch (error) {
      this.fail(error);
    }
  }

  private async pushWhileDirty(): Promise<void> {
    for (let round = 0; round < MAX_ROUNDS; round++) {
      if (!this.dirty()) return;
      const { files, base } = this.workspace.doc();
      const body = {
        baseRevision: this.state?.revision ?? 0,
        active: this.workspace.active(),
        files: Object.keys(files).map((path) => ({ path, content: files[path], base: path in base ? base[path] : null })),
        built: [...this.builds.builtIds()],
      };
      try {
        this.accept(await this.request('PUT', body));
        return;
      } catch (error) {
        // Another device saved first: merge with what it saved, then try again from the new revision.
        if (error instanceof HttpErrorResponse && error.status === 409 && isRemote(error.error)) {
          this.reconcile(error.error);
          continue;
        }
        throw error;
      }
    }
    // Still racing another device. Not an error: the code is safe here, so try again shortly.
    this.again = true;
  }

  /** The account took our save: from now on it holds exactly what we sent. */
  private accept(saved: RemoteWorkspace): void {
    this.builds.mergeBuilt(saved.built);
    this.remember(saved);
  }

  /** Merges the account's copy into this browser's. Afterwards any difference left is what still has to be uploaded. */
  private reconcile(remote: RemoteWorkspace): void {
    const local = this.workspace.doc();
    const remoteDoc = toDoc(remote);
    // A browser that has never synced counts a file as unchanged while it is still the lesson's version, so the account's
    // edit wins. A file the account lacks is kept: on a first sync there is no telling "deleted there" from "never there".
    const synced = this.state?.hashes ?? contentHashes(Object.fromEntries(Object.entries(local.base).filter(([path]) => path in remoteDoc.files)));
    const { doc, copies } = mergeProjects(local, remoteDoc, synced);
    if (fingerprint(doc) !== fingerprint(local)) {
      // A browser that has never synced follows the account to the file it was on; later on, the learner's own place stays.
      this.workspace.adopt(doc, this.state ? undefined : (remote.active ?? undefined));
    }
    this.builds.mergeBuilt(remote.built);
    this.remember(remote);
    if (copies.length) {
      const list = copies.map((c) => `${c.copy} (from ${c.path})`).join(', ');
      this.toast.info(this.language.t('toast.conflictTitle'), this.language.t('toast.conflictBody', { list }));
    }
  }

  private remember(remote: RemoteWorkspace): void {
    const doc = toDoc(remote);
    const userId = this.account.user()?.id;
    if (!userId) return;
    this.state = { userId, revision: remote.revision, hashes: contentHashes(doc.files), stamp: stampOf(doc, remote.built) };
    writeStored(STATE_KEY, this.state);
  }

  private async request(method: 'GET' | 'PUT', body?: unknown): Promise<RemoteWorkspace> {
    const call = method === 'GET' ? this.http.get<RemoteWorkspace>('/api/workspace') : this.http.put<RemoteWorkspace>('/api/workspace', body);
    const reply = await firstValueFrom(call.pipe(timeout(REQUEST_TIMEOUT_MS)));
    if (!isRemote(reply)) throw new Error('Unexpected answer from the server.');
    return reply;
  }

  private fail(error: unknown): void {
    if (error instanceof HttpErrorResponse && error.status === 401) {
      // The session ended. Keep what is in the browser; signing in again will merge it.
      this.wasSignedIn = false;
      if (this.account.user()) {
        this.account.user.set(null);
        this.toast.info(this.language.t('toast.signedOutTitle'), this.language.t('toast.signedOutCode'));
      }
      return;
    }
    this.status.set('error');
    if (error instanceof HttpErrorResponse && error.status === 400) {
      // The server refused this project (too big, or a name it does not accept). Retrying the same thing cannot help,
      // so wait for the next edit.
      const detail = error.error?.message ?? this.language.t('toast.projectInvalid');
      this.toast.error(this.language.t('toast.saveAccountFail'), this.language.t('toast.saveAccountKept', { detail }));
      return;
    }
    if (!this.reported) {
      this.reported = true;
      this.toast.error(this.language.t('toast.saveCodeFail'), this.language.t('toast.saveRetry'));
    }
    this.failures++;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.sync(), Math.min(RETRY_MAX_MS, RETRY_BASE_MS * 2 ** (this.failures - 1)));
  }
}
