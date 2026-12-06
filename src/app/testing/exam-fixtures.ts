import type { AttemptView, ExamResult, QuestionType, QuestionView } from '../exam/exam.models';

/**
 * Generated exam content for tests. These are not real exam questions: the real bank is private and never appears in
 * this repository. Each prompt names its own position, so a test can tell which question is on screen.
 */
export function fakeQuestion(position: number, overrides: Partial<QuestionView> = {}): QuestionView {
  const type: QuestionType = overrides.type ?? 'single';
  return {
    position,
    type,
    multi: type === 'multi',
    topicId: 'signals',
    code: null,
    en: { prompt: `English prompt ${position + 1}`, choices: [`en-${position}-a`, `en-${position}-b`, `en-${position}-c`, `en-${position}-d`] },
    ar: { prompt: `سؤال عربي ${position + 1}`, choices: [`ar-${position}-a`, `ar-${position}-b`, `ar-${position}-c`, `ar-${position}-d`] },
    ...overrides,
  };
}

/** An attempt whose server clock reads "now" and whose deadline is `minutes` away. */
export function fakeAttempt(count = 3, overrides: Partial<AttemptView> & { minutes?: number } = {}): AttemptView {
  const { minutes = 75, ...rest } = overrides;
  const now = Date.now();
  return {
    id: 'attempt-1',
    serverNow: new Date(now).toISOString(),
    deadline: new Date(now + minutes * 60_000).toISOString(),
    questions: Array.from({ length: count }, (_, i) => fakeQuestion(i)),
    answers: {},
    ...rest,
  };
}

export function fakeResult(overrides: Partial<ExamResult> = {}): ExamResult {
  return {
    attemptId: 'attempt-1',
    percent: 80,
    correctCount: 40,
    total: 50,
    passed: true,
    distinction: false,
    breakdown: { groups: [], study: [] },
    submittedAt: '2026-12-05T18:00:00Z',
    nextAttemptAt: null,
    certificateId: null,
    ...overrides,
  };
}
