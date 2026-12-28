import { Injectable, inject, signal } from '@angular/core';

import type { TopicId } from '../core/models/learning.models';
import { readStored, writeStored } from '../core/services/safe-storage';
import { BuildProgressService } from './build-progress.service';
import { hasTask } from './task-topics';

const STORAGE_KEY = 'angular-lab:hint-ladder:v1';
/** The last rung a learner opens one by one; the solution (rung 4) unlocks when it is open. */
const LAST_RUNG = 3;
const MAX_GUESS = 500;

interface Entry {
  rung: number;
  guess: string;
}

type Stored = Record<string, Entry>;

/** Reads what the browser kept: anything that is not a task with a sane rung and a string guess is dropped. */
function sanitize(raw: unknown): Stored {
  const out: Stored = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!hasTask(id as TopicId) || !value || typeof value !== 'object') continue;
    const { rung, guess } = value as Partial<Entry>;
    out[id] = {
      rung: Number.isInteger(rung) ? Math.min(LAST_RUNG, Math.max(0, rung as number)) : 0,
      guess: typeof guess === 'string' ? guess.slice(0, MAX_GUESS) : '',
    };
  }
  return out;
}

/**
 * The hint ladder of each "Build it" task: how far the learner has opened it (0 to 3) and what they guessed. Kept in this
 * browser only; the guess text never goes to the server and is not part of the account.
 */
@Injectable({ providedIn: 'root' })
export class HintLadderService {
  private readonly build = inject(BuildProgressService);
  private readonly state = signal<Stored>(sanitize(readStored<unknown>(STORAGE_KEY, {})));

  /** 0 (nothing opened) to 3. */
  rung(topicId: TopicId): number {
    return this.state()[topicId]?.rung ?? 0;
  }

  /** Opens the next rung, saves, and returns the new rung (the same one when all three are already open). */
  openNext(topicId: TopicId): number {
    const entry = this.state()[topicId] ?? { rung: 0, guess: '' };
    if (entry.rung >= LAST_RUNG) return entry.rung;
    this.set(topicId, { ...entry, rung: entry.rung + 1 });
    return entry.rung + 1;
  }

  guess(topicId: TopicId): string {
    return this.state()[topicId]?.guess ?? '';
  }

  setGuess(topicId: TopicId, text: string): void {
    const entry = this.state()[topicId] ?? { rung: 0, guess: '' };
    this.set(topicId, { ...entry, guess: text.slice(0, MAX_GUESS) });
  }

  /** The solution and Compare open once hint 3 is open, or at once for a task the learner has already finished. */
  solutionUnlocked(topicId: TopicId): boolean {
    return this.rung(topicId) >= LAST_RUNG || this.build.isBuilt(topicId);
  }

  private set(topicId: TopicId, entry: Entry): void {
    this.state.update((all) => ({ ...all, [topicId]: entry }));
    writeStored(STORAGE_KEY, this.state());
  }
}
