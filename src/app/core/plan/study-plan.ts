import { TOPIC_GROUPS, type Topic, type TopicGroup, topicMinutes } from '../data/topics';
import type { TopicId } from '../models/learning.models';
import { addDays, dayKey } from '../services/clock';

export type PlanPace = 4 | 8;

/** The settings of a plan. The schedule itself is never stored: it is worked out from these and the lesson order. */
export interface StudyPlan {
  pace: PlanPace;
  /** The day the plan began, as a local `YYYY-MM-DD`. It alone decides which lessons are left out; see `scheduleStart`. */
  start: string;
  /** The world the plan starts from; lessons before it are outside the plan. */
  from: TopicGroup;
  /** ISO time of the last change, so the newer plan wins when two devices disagree. */
  updatedAt: string;
  /** "Stop plan" keeps the object with this set, so a stop on one device beats an older plan on another. */
  stopped?: boolean;
  /** Whole weeks the schedule was pushed back (0 to 520). Missing means 0. */
  shiftWeeks?: number;
}

export const MAX_SHIFT_WEEKS = 520;

/** The first day of week 1: the start day plus the weeks pushed back. Every date of the schedule counts from here. */
export function scheduleStart(plan: Pick<StudyPlan, 'start' | 'shiftWeeks'>): string {
  return addDays(plan.start, 7 * (plan.shiftWeeks ?? 0));
}

/** Per topic, the ISO time it was completed (from ProgressStateV2.topics[id].completedAt). */
export type CompletedAt = Partial<Record<TopicId, string>>;

export interface PlanLesson {
  topicId: TopicId;
  /** 1-based. */
  week: number;
}

export interface PlanState {
  lessons: PlanLesson[];
  /** The current week, 1 or more. */
  week: number;
  /** The current week is past the last one. */
  ended: boolean;
  /** 0 of 0 once the plan has ended. */
  thisWeek: { done: number; total: number };
  /** Open lessons scheduled in weeks before the current one. */
  behind: number;
  /** Open plan lessons in total. */
  left: number;
  /** The first open plan lesson in path order. */
  nextTopicId?: TopicId;
  /** How many weeks a push moves the start: the current week minus the week of the next lesson, or 0 when not needed. */
  pushWeeks: number;
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * The week (1-based) of each lesson, in order. Week k ends at the first lesson where the running minutes reach
 * `total * k / weeks`, but never leaves a week empty, so every week from 1 to `weeks` holds at least one lesson
 * (when there are at least `weeks` lessons).
 */
export function splitWeeks(minutes: readonly number[], weeks: number): number[] {
  const n = minutes.length;
  const total = minutes.reduce((sum, m) => sum + m, 0);
  const running = [0];
  minutes.forEach((m, i) => running.push(running[i] + m));
  const bounds = [0];
  for (let k = 1; k < weeks; k++) {
    const previous = bounds[k - 1];
    let raw = 0;
    // Integer comparison: running >= total * k / weeks.
    while (raw < n && running[raw] * weeks < total * k) raw++;
    const low = Math.min(previous + 1, n);
    const high = Math.max(n - (weeks - k), low);
    bounds.push(Math.min(Math.max(raw, low), high));
  }
  bounds.push(n);
  const result: number[] = [];
  for (let k = 1; k <= weeks; k++) {
    for (let i = bounds[k - 1]; i < bounds[k]; i++) result.push(k);
  }
  return result;
}

function fromIndex(from: TopicGroup, topics: readonly Topic[]): number {
  return topics.findIndex((topic) => topic.group === from);
}

/** The lessons of a plan in path order: from the first topic of the world on, without those finished before the start day. */
export function planLessons(
  plan: Pick<StudyPlan, 'pace' | 'start' | 'from'>,
  topics: readonly Topic[],
  completed: CompletedAt,
): PlanLesson[] {
  const first = fromIndex(plan.from, topics);
  if (first < 0) return [];
  const kept = topics.slice(first).filter((topic) => {
    const at = completed[topic.id];
    return !at || dayKey(new Date(at)) >= plan.start;
  });
  const weeks = splitWeeks(kept.map(topicMinutes), plan.pace);
  return kept.map((topic, i) => ({ topicId: topic.id, week: weeks[i] }));
}

/** Whole days between two day keys, computed in UTC so a clock change cannot shift the count. */
function daysBetween(earlier: string, later: string): number {
  const toUtc = (key: string) => {
    const [y, m, d] = key.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((toUtc(later) - toUtc(earlier)) / 86400000);
}

export function planState(plan: StudyPlan, topics: readonly Topic[], completed: CompletedAt, today: string): PlanState {
  const lessons = planLessons(plan, topics, completed);
  const week = Math.max(1, Math.floor(daysBetween(scheduleStart(plan), today) / 7) + 1);
  const ended = week > plan.pace;
  const open = lessons.filter((lesson) => !completed[lesson.topicId]);
  const current = lessons.filter((lesson) => lesson.week === week);
  const behind = open.filter((lesson) => lesson.week < Math.min(week, plan.pace + 1)).length;
  const next = open[0];
  const pushWeeks = next && (behind > 0 || ended) ? week - next.week : 0;
  return {
    lessons,
    week,
    ended,
    thisWeek: ended ? { done: 0, total: 0 } : { done: current.filter((l) => completed[l.topicId]).length, total: current.length },
    behind,
    left: open.length,
    nextTopicId: next?.topicId,
    pushWeeks,
  };
}

/** The seven days of a week of the plan, as day keys. Pass the schedule's start (`scheduleStart`), not the plan's start day. */
export function weekRange(start: string, week: number): { from: string; to: string } {
  const from = addDays(start, 7 * (week - 1));
  return { from, to: addDays(from, 6) };
}

/** The world of the first lesson not completed, or the first world when everything is done. */
export function defaultFrom(topics: readonly Topic[], completed: CompletedAt): TopicGroup {
  return topics.find((topic) => !completed[topic.id])?.group ?? TOPIC_GROUPS[0].id;
}

/** Which paces fit: 8 weeks needs 8 open lessons, 4 weeks needs 4, with fewer than 4 no plan is offered. */
export function pacesFor(openCount: number): PlanPace[] {
  if (openCount >= 8) return [8, 4];
  return openCount >= 4 ? [4] : [];
}

/** The lessons a plan started today from this world would hold: not completed, from the first topic of the world on. */
export function openLessonCount(from: TopicGroup, topics: readonly Topic[], completed: CompletedAt): number {
  const first = fromIndex(from, topics);
  return first < 0 ? 0 : topics.slice(first).filter((topic) => !completed[topic.id]).length;
}

/** Shape check for what comes out of browser storage or the server: anything malformed is treated as no plan. */
export function isStudyPlan(value: unknown): value is StudyPlan {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    (v['pace'] === 4 || v['pace'] === 8) &&
    typeof v['start'] === 'string' && DAY.test(v['start']) && dayKey(new Date(`${v['start']}T00:00:00`)) === v['start'] &&
    TOPIC_GROUPS.some((group) => group.id === v['from']) &&
    typeof v['updatedAt'] === 'string' && !Number.isNaN(Date.parse(v['updatedAt'])) &&
    (v['stopped'] === undefined || typeof v['stopped'] === 'boolean') &&
    (v['shiftWeeks'] === undefined ||
      (Number.isInteger(v['shiftWeeks']) && (v['shiftWeeks'] as number) >= 0 && (v['shiftWeeks'] as number) <= MAX_SHIFT_WEEKS))
  );
}
