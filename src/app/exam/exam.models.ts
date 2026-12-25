/**
 * What the exam API sends, as the browser reads it. These mirror the server's records (`ExamDtos`), with dates as ISO
 * strings. Nothing here can hold a correct answer, a choice id or an explanation: the server never sends them, so the
 * exam page can only show what is in these types.
 */

/** A prompt and its choices (text only, in the order shown) in one language. */
export interface LocalizedView {
  prompt: string;
  choices: string[];
}

export type QuestionType = 'single' | 'multi' | 'predict' | 'bug' | 'refactor';

/** `code` is shared by both languages and is null for a question without any. */
export interface QuestionView {
  position: number;
  type: QuestionType;
  multi: boolean;
  topicId: string;
  code: string | null;
  en: LocalizedView;
  ar: LocalizedView;
}

/** `answers` maps a question position (as a string key, because JSON object keys are strings) to the choice positions picked. */
export interface AttemptView {
  id: string;
  deadline: string;
  serverNow: string;
  questions: QuestionView[];
  answers: Record<string, number[]>;
}

/** How the learner did in one group of the course: counts only, never which questions. */
export interface GroupScore {
  groupId: string;
  correct: number;
  total: number;
  percent: number;
}

/** A topic with wrong answers, and the sections of the lesson to read again. */
export interface StudyTopic {
  topicId: string;
  sectionIds: string[];
  missed: number;
}

export interface Breakdown {
  groups: GroupScore[];
  study: StudyTopic[];
}

export interface ExamResult {
  attemptId: string;
  percent: number;
  correctCount: number;
  total: number;
  passed: boolean;
  distinction: boolean;
  breakdown: Breakdown;
  submittedAt: string;
  /** When a retake becomes possible. Null after a pass. */
  nextAttemptAt: string | null;
  /** The certificate this attempt earned, or the one the learner already held. */
  certificateId: string | null;
  /** The server's time when it answered, so the retake wait does not depend on the device clock. */
  serverNow?: string;
}

export interface OpenAttempt {
  id: string;
  deadline: string;
}

export interface LastResult {
  attemptId: string;
  percent: number;
  passed: boolean;
  submittedAt: string;
}

export interface CertificateSummary {
  id: string;
  percent: number;
  distinction: boolean;
  issuedAt: string;
}

export interface ExamRules {
  questions: number;
  minutes: number;
  passPercent: number;
  distinctionPercent: number;
}

export interface ExamStatus {
  /** False while the bank is too small: the page shows "coming soon". */
  available: boolean;
  canStart: boolean;
  /** Set only while a retake wait is running. */
  cooldownUntil: string | null;
  openAttempt: OpenAttempt | null;
  lastResult: LastResult | null;
  certificates: CertificateSummary[];
  serverNow: string;
  rules: ExamRules;
}

/** The public verification page: no email, no account id. */
export interface CertificateView {
  id: string;
  holderName: string;
  percent: number;
  distinction: boolean;
  issuedAt: string;
}

/** What the rules card says for a visitor who has not signed in (the status call needs a login). The server's numbers replace these once signed in. */
export const DEFAULT_RULES: ExamRules = { questions: 50, minutes: 75, passPercent: 70, distinctionPercent: 90 };
