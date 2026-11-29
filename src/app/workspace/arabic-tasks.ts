import type { TopicId } from '../core/models/learning.models';

/**
 * Arabic copy for Build it tasks, keyed by topic id. Check labels are by index (same count as English).
 * `passes`, starter/solution code and file names stay in the English task files.
 */
export interface ArabicTaskCopy {
  title: string;
  intro: string;
  /** One string per English check, same order. */
  checks: string[];
  hint: string;
}

/** Filled in STEP 2. Empty until a topic's Arabic task lands. */
export const ARABIC_TASKS: Partial<Record<TopicId, ArabicTaskCopy>> = {};

export function hasArabicTask(topicId: TopicId): boolean {
  return topicId in ARABIC_TASKS;
}
