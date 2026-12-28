import { Injectable, computed, inject, signal } from '@angular/core';

import { CLOCK, dayKey } from '../services/clock';
import { ProgressService } from '../services/progress.service';
import { readStored, writeStored } from '../services/safe-storage';
import type { QuizAttempt, TopicId } from '../models/learning.models';
import { MASTERED, type ReviewItem, afterDrill, afterQuiz, afterReview, dueToday, mergeItems } from './review-schedule';

const REVIEWS_KEY = 'angular-lab:reviews';
const SEEDED_KEY = 'angular-lab:reviews-seeded';
const ID = /^[a-z0-9][a-z0-9-]{0,63}$/;

/** Stored data is checked item by item: anything malformed (an old version, a hand edit) is dropped, not trusted. */
function validItems(value: unknown): ReviewItem[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (v): v is ReviewItem =>
      !!v && typeof v === 'object' &&
      ID.test(v.questionId) && ID.test(v.topicId) &&
      Number.isInteger(v.level) && v.level >= 0 && v.level <= MASTERED &&
      /^\d{4}-\d{2}-\d{2}$/.test(v.due) && !Number.isNaN(Date.parse(v.updatedAt)),
  );
}

/**
 * The learner's review queue: questions from lesson quizzes, brought back after 1, 3, 7 and 21 days. Guests keep it in
 * localStorage; signed in, ProgressSyncService merges it with the account like the rest of the progress.
 */
@Injectable({ providedIn: 'root' })
export class ReviewService {
  private readonly clock = inject(CLOCK);
  private readonly progress = inject(ProgressService);
  private readonly state = signal<ReviewItem[]>(validItems(readStored(REVIEWS_KEY, [])));

  readonly items = this.state.asReadonly();
  readonly due = computed(() => dueToday(this.state(), this.today()));
  readonly dueCount = computed(() => this.due().length);
  /** The next day something is due after today, or null when the queue is empty or mastered. */
  readonly nextDue = computed(() => {
    const today = this.today();
    const later = this.state().filter((item) => item.level < MASTERED && item.due > today).map((item) => item.due).sort();
    return later[0] ?? null;
  });

  constructor() {
    this.seedFromHistory();
  }

  /** Called when a lesson quiz is submitted. */
  recordQuiz(attempt: QuizAttempt): void {
    this.save(afterQuiz(this.state(), attempt, this.today(), this.now()));
  }

  /** Called when a drill is solved: its question comes back in a week. Solving it again changes nothing. */
  addDrill(questionId: string, topicId: TopicId): void {
    this.save(afterDrill(this.state(), questionId, topicId, this.today(), this.now()));
  }

  /** Called for each answer in a review session. */
  answer(questionId: string, right: boolean): void {
    this.save(this.state().map((item) => (item.questionId === questionId ? afterReview(item, right, this.today(), this.now()) : item)));
  }

  /** A question that no longer exists in its bank (the bank changed) leaves the queue for good. */
  retire(questionId: string): void {
    this.save(this.state().filter((item) => item.questionId !== questionId));
  }

  /** The account's copy after a merge. Per question the newer write wins, so nothing done here is lost. */
  adoptRemote(remote: readonly ReviewItem[]): void {
    this.save(mergeItems(this.state(), validItems(remote)));
  }

  clearLocal(): void {
    this.save([]);
  }

  /** Learners who took quizzes before the queue existed get it filled from their latest attempt of each lesson, once. */
  private seedFromHistory(): void {
    if (readStored(SEEDED_KEY, false)) return;
    writeStored(SEEDED_KEY, true);
    let items = this.state();
    for (const topicId of Object.keys(this.progress.snapshot().topics) as TopicId[]) {
      const latest = this.progress.snapshot().topics[topicId]?.attempts.at(-1);
      if (latest) items = afterQuiz(items, latest, this.today(), this.now());
    }
    if (items !== this.state()) this.save(items);
  }

  private save(items: ReviewItem[]): void {
    this.state.set(items);
    writeStored(REVIEWS_KEY, items);
  }

  private today(): string {
    return dayKey(this.clock.now());
  }

  private now(): string {
    return this.clock.now().toISOString();
  }
}
