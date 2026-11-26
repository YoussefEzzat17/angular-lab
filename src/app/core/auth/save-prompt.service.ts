import { Injectable, computed, inject, signal } from '@angular/core';

import { CLOCK } from '../services/clock';
import { ProgressService } from '../services/progress.service';
import { readStored, writeStored } from '../services/safe-storage';
import { AccountService } from './account.service';

const DISMISSED_KEY = 'angular-lab:save-prompt-dismissed-at';
/** After "Not now" the offer stays away this long. */
export const SNOOZE_DAYS = 14;
const DAY_MS = 86_400_000;

/**
 * Decides when to invite a guest to create an account. The moment is "you have something worth keeping": at least one
 * finished section or a completed topic. Never before, never to someone already signed in, and never again for two
 * weeks after they say "Not now".
 */
@Injectable({ providedIn: 'root' })
export class SavePromptService {
  private readonly account = inject(AccountService);
  private readonly progress = inject(ProgressService);
  private readonly clock = inject(CLOCK);

  private readonly dismissedAt = signal<number | null>(readStored<number | null>(DISMISSED_KEY, null));

  private readonly hasSomethingToKeep = computed(() =>
    Object.values(this.progress.topics()).some((t) => !!t && (t.sectionsDone.length > 0 || !!t.completedAt)),
  );

  readonly visible = computed(() => {
    if (!this.account.ready() || this.account.signedIn() || !this.hasSomethingToKeep()) return false;
    const dismissed = this.dismissedAt();
    return dismissed === null || this.clock.now().getTime() - dismissed >= SNOOZE_DAYS * DAY_MS;
  });

  dismiss(): void {
    const now = this.clock.now().getTime();
    this.dismissedAt.set(now);
    writeStored(DISMISSED_KEY, now);
  }
}
