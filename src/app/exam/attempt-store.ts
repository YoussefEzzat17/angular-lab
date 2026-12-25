import { DOCUMENT } from '@angular/common';
import { Injectable, OnDestroy, computed, inject, signal } from '@angular/core';

import { ExamClock, STEADY_NOW, createExamClock } from './exam-clock';
import { ExamApiService, toExamError } from './exam-api.service';
import type { ExamResult, QuestionView } from './exam.models';

export type SaveState = 'saving' | 'saved' | 'retrying';

/** A failed save is tried again after these waits, and then every `RETRY_EVERY_MS`. */
const RETRY_DELAYS_MS = [1_000, 2_000, 4_000];
const RETRY_EVERY_MS = 8_000;
/** Submitting waits this long for saves still in flight, and then goes ahead: a bad connection must not trap the learner. */
const FLUSH_MAX_MS = 4_000;

const FLAGS_KEY = (id: string) => `angular-lab:exam-flags:${id}`;
const POSITION_KEY = (id: string) => `angular-lab:exam-position:${id}`;

/** What is happening to the save of one question. */
interface Slot {
  inFlight: boolean;
  /** The learner changed the answer while a save was in flight, so another save follows. */
  dirty: boolean;
  failures: number;
  timer: ReturnType<typeof setTimeout> | undefined;
}

/**
 * The state of the exam being taken: the questions the server sent, the learner's answers, and the queue that saves
 * them. Provided by the exam page, so each attempt page has its own. A choice shows at once (optimistic) and is sent
 * with `PUT`; a failed save is shown as "retrying" and tried again with backoff, and again the moment the browser says
 * it is back online. Only choice positions are ever held or sent, never ids or correct answers: the server sends none.
 */
@Injectable()
export class ExamAttemptStore implements OnDestroy {
  private readonly api = inject(ExamApiService);
  private readonly win = inject(DOCUMENT).defaultView;
  private readonly now = inject(STEADY_NOW);

  readonly attemptId = signal<string | null>(null);
  readonly questions = signal<QuestionView[]>([]);
  readonly answers = signal<Map<number, number[]>>(new Map());
  readonly saveState = signal<Map<number, SaveState>>(new Map());
  readonly flagged = signal<Set<number>>(new Set());
  readonly current = signal(0);
  /** The countdown, from the deadline and the server's clock as they arrived with the attempt. */
  readonly clock = signal<ExamClock | null>(null);
  /** Set when the server says saving is over: the time ran out (`expired`) or the attempt is already graded. */
  readonly closed = signal<'expired' | 'graded' | null>(null);

  readonly unanswered = computed(() => {
    const answers = this.answers();
    return this.questions().filter((q) => !answers.get(q.position)?.length).length;
  });

  private readonly slots = new Map<number, Slot>();
  private idleWaiters: (() => void)[] = [];
  private readonly onOnline = () => this.retryNow();
  /** The page is gone: answers still waiting get one last try, and nothing is scheduled after that. */
  private destroyed = false;

  constructor() {
    this.win?.addEventListener('online', this.onOnline);
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.win?.removeEventListener('online', this.onOnline);
    // Leaving the page (Back, a link) must not drop an answer that is waiting for its retry: send it now, once.
    this.retryNow();
    this.slots.forEach((slot) => clearTimeout(slot.timer));
    this.clock()?.destroy();
  }

  /** True while an answer is being saved or waits to be saved again. */
  hasUnsaved(): boolean {
    return !this.isIdle();
  }

  /** Sends every waiting answer and resolves when all are saved, or after a few seconds at most. */
  settle(): Promise<void> {
    return this.flush();
  }

  /** Rejects with the API's `ExamApiError` (for example `graded`, when the attempt is already over). */
  async load(id: string): Promise<void> {
    const view = await this.api.attempt(id);
    this.clock()?.destroy();
    this.attemptId.set(view.id);
    this.questions.set(view.questions);
    this.answers.set(new Map(Object.entries(view.answers).map(([position, choices]) => [Number(position), choices])));
    this.saveState.set(new Map());
    this.flagged.set(this.readFlags(view.id));
    this.current.set(this.readPosition(view.id, view.questions.length));
    this.closed.set(null);
    this.clock.set(createExamClock(view.deadline, view.serverNow, this.now));
  }

  /** Records the learner's choice for a question (positions into the choices shown) and saves it. An empty list clears it. */
  answer(position: number, choices: number[]): void {
    if (this.closed()) return;
    const clean = [...new Set(choices)].sort((a, b) => a - b);
    this.answers.update((map) => new Map(map).set(position, clean));
    // A new choice is a new action, so the wait between tries starts over (unless a save is in flight: it will follow up).
    const slot = this.slots.get(position);
    if (slot && !slot.inFlight) slot.failures = 0;
    void this.send(position);
  }

  /** Moves to a question (clamped to the exam) and remembers it for this tab, so a refresh comes back to the same place. */
  goTo(index: number): void {
    const last = Math.max(this.questions().length - 1, 0);
    const next = Math.min(Math.max(index, 0), last);
    this.current.set(next);
    const id = this.attemptId();
    if (!id) return;
    try {
      sessionStorage.setItem(POSITION_KEY(id), JSON.stringify(next));
    } catch {
      // Storage blocked: the exam still works, it just starts at question 1 after a refresh.
    }
  }

  toggleFlag(position: number): void {
    const next = new Set(this.flagged());
    if (!next.delete(position)) next.add(position);
    this.flagged.set(next);
    const id = this.attemptId();
    if (!id) return;
    try {
      sessionStorage.setItem(FLAGS_KEY(id), JSON.stringify([...next].sort((a, b) => a - b)));
    } catch {
      // Storage blocked: the flags still work until the tab is refreshed.
    }
  }

  /** Waits for the saves in flight, then asks the server to grade. */
  async submit(): Promise<ExamResult> {
    const id = this.attemptId();
    if (!id) throw new Error('No attempt is loaded');
    await this.flush();
    return this.api.submit(id);
  }

  private async send(position: number): Promise<void> {
    const id = this.attemptId();
    if (!id || this.closed()) return;
    const slot = this.slots.get(position) ?? { inFlight: false, dirty: false, failures: 0, timer: undefined };
    this.slots.set(position, slot);
    if (slot.inFlight) {
      slot.dirty = true;
      return;
    }
    clearTimeout(slot.timer);
    slot.timer = undefined;
    slot.inFlight = true;
    slot.dirty = false;
    this.setState(position, slot.failures > 0 ? 'retrying' : 'saving');
    try {
      await this.api.saveAnswer(id, position, this.answers().get(position) ?? []);
      slot.inFlight = false;
      slot.failures = 0;
      if (slot.dirty) return this.send(position);
      this.setState(position, 'saved');
    } catch (error) {
      slot.inFlight = false;
      const failure = toExamError(error);
      if (failure.code === 'expired' || failure.code === 'graded') {
        this.close(failure.code);
        return;
      }
      slot.failures++;
      this.setState(position, 'retrying');
      if (this.destroyed) return;
      const wait = RETRY_DELAYS_MS[slot.failures - 1] ?? RETRY_EVERY_MS;
      slot.timer = setTimeout(() => {
        slot.timer = undefined;
        void this.send(position);
      }, wait);
    } finally {
      this.notifyIdle();
    }
  }

  /** The connection is back, or the learner is submitting: every save waiting for its timer goes now. */
  private retryNow(): void {
    this.slots.forEach((slot, position) => {
      if (slot.timer !== undefined && !slot.inFlight) void this.send(position);
    });
  }

  private flush(): Promise<void> {
    this.retryNow();
    if (this.isIdle()) return Promise.resolve();
    return new Promise((resolve) => {
      const done = () => {
        clearTimeout(timer);
        resolve();
      };
      const timer = setTimeout(done, FLUSH_MAX_MS);
      this.idleWaiters.push(done);
    });
  }

  private isIdle(): boolean {
    return [...this.slots.values()].every((slot) => !slot.inFlight && !slot.dirty && slot.timer === undefined);
  }

  private notifyIdle(): void {
    if (this.isIdle()) this.idleWaiters.splice(0).forEach((done) => done());
  }

  private close(reason: 'expired' | 'graded'): void {
    this.closed.set(reason);
    this.slots.forEach((slot) => clearTimeout(slot.timer));
    this.slots.clear();
    this.notifyIdle();
  }

  private setState(position: number, state: SaveState): void {
    this.saveState.update((map) => new Map(map).set(position, state));
  }

  private readPosition(id: string, count: number): number {
    try {
      const stored: unknown = JSON.parse(sessionStorage.getItem(POSITION_KEY(id)) ?? '0');
      return Number.isInteger(stored) && (stored as number) >= 0 && (stored as number) < count ? (stored as number) : 0;
    } catch {
      return 0;
    }
  }

  private readFlags(id: string): Set<number> {
    try {
      const stored: unknown = JSON.parse(sessionStorage.getItem(FLAGS_KEY(id)) ?? '[]');
      return new Set(Array.isArray(stored) ? stored.filter((n): n is number => Number.isInteger(n) && n >= 0) : []);
    } catch {
      return new Set();
    }
  }
}
