import { addDays } from '../services/clock';
import type { QuizAttempt, TopicId } from '../models/learning.models';

/**
 * One quiz question in the learner's review queue. `due` is the learner's own calendar day (YYYY-MM-DD);
 * `updatedAt` decides which copy wins when two devices merge.
 */
export interface ReviewItem {
  questionId: string;
  topicId: TopicId;
  /** 0 to 3 while learning; MASTERED means it is never due again. */
  level: number;
  due: string;
  updatedAt: string;
}

export const MASTERED = 4;
/** Days until the next review after reaching level 0, 1, 2, 3 (spaced retrieval: 1, 3, 7, 21 days). */
export const INTERVALS = [1, 3, 7, 21] as const;
/** Questions in one review session: short enough to finish in a few minutes. */
export const SESSION_SIZE = 10;

function at(level: number, today: string, now: string, item: Pick<ReviewItem, 'questionId' | 'topicId'>): ReviewItem {
  const capped = Math.min(level, MASTERED);
  return { ...item, level: capped, due: addDays(today, INTERVALS[Math.min(capped, INTERVALS.length - 1)]), updatedAt: now };
}

/**
 * After a lesson quiz: a wrong answer starts the question over (tomorrow); a right answer on a new question comes back
 * in 3 days; a right answer on a question already in the queue leaves its schedule alone.
 */
export function afterQuiz(items: readonly ReviewItem[], attempt: QuizAttempt, today: string, now: string): ReviewItem[] {
  const byId = new Map(items.map((item) => [item.questionId, item]));
  for (const questionId of attempt.questionIds) {
    const right = attempt.correctIds.includes(questionId);
    const known = byId.get(questionId);
    if (right && known) continue;
    byId.set(questionId, at(right ? 1 : 0, today, now, { questionId, topicId: attempt.topicId }));
  }
  return [...byId.values()];
}

/** A solved drill's "what caused it?" question first comes back after a week, then follows the usual intervals. */
export const DRILL_FIRST_REVIEW_DAYS = 7;

/** After a drill is solved: its question joins the queue at level 0, due in a week. One already in the queue is left alone. */
export function afterDrill(items: readonly ReviewItem[], questionId: string, topicId: TopicId, today: string, now: string): ReviewItem[] {
  if (items.some((item) => item.questionId === questionId)) return [...items];
  return [...items, { questionId, topicId, level: 0, due: addDays(today, DRILL_FIRST_REVIEW_DAYS), updatedAt: now }];
}

/** After answering in a review: right moves it one level further apart (21 days, then mastered); wrong starts over. */
export function afterReview(item: ReviewItem, right: boolean, today: string, now: string): ReviewItem {
  return at(right ? item.level + 1 : 0, today, now, item);
}

/** What is due today, oldest first, at most one session's worth, with the lessons taking turns. */
export function dueToday(items: readonly ReviewItem[], today: string, limit = SESSION_SIZE): ReviewItem[] {
  return interleaveByTopic(
    items
      .filter((item) => item.level < MASTERED && item.due <= today)
      .sort((a, b) => a.due.localeCompare(b.due) || a.questionId.localeCompare(b.questionId))
      .slice(0, limit),
  );
}

/**
 * Round-robin by lesson: the first item of each lesson in turn, then the second of each, and so on.
 * Lessons take turns in the order they first appear; inside a lesson the incoming order is kept.
 */
export function interleaveByTopic(items: readonly ReviewItem[]): ReviewItem[] {
  const byTopic = new Map<TopicId, ReviewItem[]>();
  for (const item of items) {
    const group = byTopic.get(item.topicId);
    if (group) group.push(item);
    else byTopic.set(item.topicId, [item]);
  }
  const groups = [...byTopic.values()];
  const mixed: ReviewItem[] = [];
  for (let round = 0; mixed.length < items.length; round++) {
    for (const group of groups) {
      if (round < group.length) mixed.push(group[round]);
    }
  }
  return mixed;
}

/** Two copies of the queue (this browser and the account): per question, the newer write wins. */
export function mergeItems(local: readonly ReviewItem[], remote: readonly ReviewItem[]): ReviewItem[] {
  const byId = new Map(local.map((item) => [item.questionId, item]));
  for (const item of remote) {
    const mine = byId.get(item.questionId);
    if (!mine || Date.parse(item.updatedAt) > Date.parse(mine.updatedAt)) byId.set(item.questionId, item);
  }
  return [...byId.values()].sort((a, b) => a.questionId.localeCompare(b.questionId));
}
