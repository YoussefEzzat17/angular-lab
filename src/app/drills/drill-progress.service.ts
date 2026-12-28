import { Injectable, Signal, computed, inject, signal } from '@angular/core';

import { ReviewService } from '../core/review/review.service';
import { CLOCK, dayKey } from '../core/services/clock';
import { ProgressService } from '../core/services/progress.service';
import { readStored, writeStored } from '../core/services/safe-storage';
import { DRILL_ID } from './drill';
import { DRILL_INDEX } from './drill-index';

const DRILLS_KEY = 'angular-lab:drills:v1';
const DAY = /^\d{4}-\d{2}-\d{2}$/;

interface Stored {
  /** The day each drill was solved (the learner's own calendar day). */
  solved: Record<string, string>;
  /** How many times the learner pressed Run in each drill. */
  runs: Record<string, number>;
}

const KNOWN = new Map(DRILL_INDEX.map((entry) => [entry.id, entry]));

function known(id: unknown): id is string {
  return typeof id === 'string' && DRILL_ID.test(id) && KNOWN.has(id);
}

/** Stored data is checked entry by entry: an unknown drill, a bad day or a bad count is dropped, not trusted. */
function validStored(value: unknown): Stored {
  const raw = (value && typeof value === 'object' ? value : {}) as Partial<Record<keyof Stored, Record<string, unknown>>>;
  const solved: Record<string, string> = {};
  const runs: Record<string, number> = {};
  for (const [id, day] of Object.entries(raw.solved ?? {})) {
    if (known(id) && typeof day === 'string' && DAY.test(day)) solved[id] = day;
  }
  for (const [id, count] of Object.entries(raw.runs ?? {})) {
    if (known(id) && typeof count === 'number' && Number.isInteger(count) && count > 0) runs[id] = count;
  }
  return { solved, runs };
}

/**
 * The drills the learner has solved, and how many times they ran each. A solved drill gives XP (GamificationService
 * counts them) and puts one "what caused it?" question into the review queue. Guests keep this in localStorage; signed
 * in, ProgressSyncService sends the solved ids and takes the union with the account's. Resetting progress removes it.
 */
@Injectable({ providedIn: 'root' })
export class DrillProgressService {
  private readonly clock = inject(CLOCK);
  private readonly reviews = inject(ReviewService);
  private readonly progress = inject(ProgressService);
  private readonly state = signal<Stored>(validStored(readStored<unknown>(DRILLS_KEY, null)));

  /** Solved drill ids, in the order of the drill list. */
  readonly solved: Signal<readonly string[]> = computed(() => DRILL_INDEX.map((e) => e.id).filter((id) => id in this.state().solved));
  readonly solvedCount: Signal<number> = computed(() => this.solved().length);

  constructor() {
    this.progress.removals.subscribe((removal) => {
      if (removal.kind === 'reset') this.reset();
    });
  }

  isSolved(id: string): boolean {
    return id in this.state().solved;
  }

  runs(id: string): number {
    return this.state().runs[id] ?? 0;
  }

  /** One more Run in this drill; returns the new count. */
  countRun(id: string): number {
    if (!known(id)) return 0;
    const count = this.runs(id) + 1;
    this.save({ ...this.state(), runs: { ...this.state().runs, [id]: count } });
    return count;
  }

  /** True only the first time. That first time also adds the drill's question to the review queue. */
  markSolved(id: string): boolean {
    if (!known(id) || this.isSolved(id)) return false;
    this.save({ ...this.state(), solved: { ...this.state().solved, [id]: dayKey(this.clock.now()) } });
    this.reviews.addDrill(id, KNOWN.get(id)!.topicId);
    return true;
  }

  /** The account's solved ids after a merge: a union. Review items come with the review queue's own merge, not from here. */
  adoptRemote(ids: readonly string[] | undefined): void {
    const missing = (ids ?? []).filter((id) => known(id) && !this.isSolved(id));
    if (!missing.length) return;
    const today = dayKey(this.clock.now());
    this.save({ ...this.state(), solved: { ...this.state().solved, ...Object.fromEntries(missing.map((id) => [id, today])) } });
  }

  /** Empties this browser's copy without touching the review queue (signing out, where ReviewService clears itself). */
  clearLocal(): void {
    this.state.set({ solved: {}, runs: {} });
    try {
      localStorage.removeItem(DRILLS_KEY);
    } catch {
      // storage unavailable — the drills are already gone for this session
    }
  }

  /** "Reset progress": the drills' review questions go too, and only theirs. */
  private reset(): void {
    for (const id of this.solved()) this.reviews.retire(id);
    this.clearLocal();
  }

  private save(state: Stored): void {
    this.state.set(state);
    writeStored(DRILLS_KEY, state);
  }
}
