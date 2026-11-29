import type { TopicId } from '../../models/learning.models';

/** Arabic for one quiz question: same id and choice ids as English; code stays English. */
export interface ArabicQuizQuestion {
  prompt: string;
  choices: { id: string; text: string }[];
  explanation: string;
}

export interface ArabicQuizBank {
  questions: ArabicQuizQuestion[];
}

/**
 * Lazy loaders for Arabic quiz banks. Filled in STEP 4. Missing topics fall back to English
 * question text (still pinned) until registered.
 */
export const ARABIC_QUIZ_LOADERS: Partial<Record<TopicId, () => Promise<ArabicQuizBank>>> = {};

export function hasArabicQuiz(topicId: TopicId): boolean {
  return topicId in ARABIC_QUIZ_LOADERS;
}
