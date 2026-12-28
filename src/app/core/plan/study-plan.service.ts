import { Injectable, Signal, computed, inject, signal } from '@angular/core';

import { AnalyticsService } from '../analytics/analytics.service';
import { TOPICS, type TopicGroup } from '../data/topics';
import { CLOCK, dayKey } from '../services/clock';
import { ProgressService } from '../services/progress.service';
import { readStored, writeStored } from '../services/safe-storage';
import {
  type CompletedAt,
  type PlanPace,
  type PlanState,
  type StudyPlan,
  defaultFrom,
  MAX_SHIFT_WEEKS,
  isStudyPlan,
  openLessonCount,
  pacesFor,
  planState,
} from './study-plan';

const PLAN_KEY = 'angular-lab:study-plan:v1';
/** Both plan events use this topic id, the way the exam events use 'final-exam'. */
const PLAN_EVENT_TOPIC = 'study-plan';
/** The detail of a 'plan_pushed' is one or two digits. */
const MAX_PUSH_DETAIL = 99;

/**
 * The learner's optional study plan: only its settings (pace, start day, first world) are kept, and the schedule is
 * worked out from them in study-plan.ts. Guests keep it in localStorage; signed in, ProgressSyncService merges it with
 * the account, where the newer `updatedAt` wins. Resetting progress removes it.
 */
@Injectable({ providedIn: 'root' })
export class StudyPlanService {
  private readonly clock = inject(CLOCK);
  private readonly progress = inject(ProgressService);
  private readonly analytics = inject(AnalyticsService);
  private readonly stored = signal<StudyPlan | null>(this.load());
  private readonly completed = computed<CompletedAt>(() =>
    Object.fromEntries(
      Object.entries(this.progress.topics()).flatMap(([id, t]) => (t?.completedAt ? [[id, t.completedAt]] : [])),
    ),
  );

  /** The stored plan, also after "Stop plan" (then `stopped` is true). */
  readonly plan: Signal<StudyPlan | null> = this.stored.asReadonly();
  readonly active = computed(() => !!this.stored() && !this.stored()?.stopped);
  readonly state: Signal<PlanState | null> = computed(() => {
    const plan = this.stored();
    return plan && !plan.stopped ? planState(plan, TOPICS, this.completed(), this.today()) : null;
  });
  /** The world a new plan would start from: the first with a lesson not completed. */
  readonly defaultFrom: Signal<TopicGroup> = computed(() => defaultFrom(TOPICS, this.completed()));
  /** The paces a new plan from the default world can have. */
  readonly paces: Signal<PlanPace[]> = computed(() => this.pacesFrom(this.defaultFrom()));

  constructor() {
    this.progress.removals.subscribe((removal) => {
      if (removal.kind === 'reset') this.clearLocal();
    });
  }

  pacesFrom(from: TopicGroup): PlanPace[] {
    return pacesFor(openLessonCount(from, TOPICS, this.completed()));
  }

  /** A plan that starts today. It replaces any plan, stopped or not. */
  start(pace: PlanPace, from: TopicGroup): void {
    this.save({ pace, start: this.today(), from, updatedAt: this.now() });
    this.analytics.track('plan_started', PLAN_EVENT_TOPIC, undefined, String(pace));
  }

  /** The other pace from today over the lessons still open, from the same world. */
  change(pace: PlanPace): void {
    const plan = this.stored();
    if (plan) this.start(pace, plan.from);
  }

  stop(): void {
    const plan = this.stored();
    if (plan) this.save({ ...plan, stopped: true, updatedAt: this.now() });
  }

  /** Shifts every week later so the first open lesson is in this week; one press, however late the learner is. */
  push(): void {
    const plan = this.stored();
    const weeks = this.state()?.pushWeeks ?? 0;
    if (!plan || weeks <= 0) return;
    // `start` stays: it decides which lessons are outside the plan. Only the dates move.
    this.save({ ...plan, shiftWeeks: Math.min((plan.shiftWeeks ?? 0) + weeks, MAX_SHIFT_WEEKS), updatedAt: this.now() });
    this.analytics.track('plan_pushed', PLAN_EVENT_TOPIC, undefined, String(Math.min(weeks, MAX_PUSH_DETAIL)));
  }

  /** The account's plan after a merge: it replaces ours only when it is newer, so a stop on another device wins. */
  adoptRemote(remote: StudyPlan | null): void {
    if (!isStudyPlan(remote)) return;
    const local = this.stored();
    if (!local || Date.parse(remote.updatedAt) > Date.parse(local.updatedAt)) this.save(remote);
  }

  clearLocal(): void {
    this.stored.set(null);
    try {
      localStorage.removeItem(PLAN_KEY);
    } catch {
      // storage unavailable — the plan is already gone for this session
    }
  }

  private save(plan: StudyPlan): void {
    this.stored.set(plan);
    writeStored(PLAN_KEY, plan);
  }

  private load(): StudyPlan | null {
    const value = readStored<unknown>(PLAN_KEY, null);
    return isStudyPlan(value) ? value : null;
  }

  private today(): string {
    return dayKey(this.clock.now());
  }

  private now(): string {
    return this.clock.now().toISOString();
  }
}
