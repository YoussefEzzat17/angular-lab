import type { QuizAttempt } from '../models/learning.models';
import { MASTERED, type ReviewItem, afterQuiz, afterReview, dueToday, mergeItems } from './review-schedule';

const TODAY = '2026-12-12';
const NOW = '2026-12-12T09:00:00.000Z';

function attempt(questionIds: string[], correctIds: string[]): QuizAttempt {
  return {
    id: 'a', topicId: 'signals', bankVersion: 1, submittedAt: NOW, questionIds, choiceOrder: {}, answers: {},
    correctIds, score: correctIds.length, total: questionIds.length, passed: true,
  };
}

const item = (questionId: string, level: number, due: string, updatedAt = NOW): ReviewItem => ({ questionId, topicId: 'signals', level, due, updatedAt });

describe('review schedule', () => {
  it('after a quiz, a wrong answer is due tomorrow and a right one in 3 days', () => {
    const items = afterQuiz([], attempt(['signals-01', 'signals-02'], ['signals-02']), TODAY, NOW);
    expect(items).toEqual([item('signals-01', 0, '2026-12-13'), item('signals-02', 1, '2026-12-15')]);
  });

  it('a right answer on a question already in the queue keeps its schedule; a wrong one starts it over', () => {
    const known = [item('signals-01', 2, '2026-12-20', 'earlier'), item('signals-02', 3, '2026-12-30', 'earlier')];
    const items = afterQuiz(known, attempt(['signals-01', 'signals-02'], ['signals-01']), TODAY, NOW);
    expect(items[0]).toEqual(known[0]);
    expect(items[1]).toEqual(item('signals-02', 0, '2026-12-13'));
  });

  it('a right review spaces it out 3, 7, then 21 days, then masters it; a wrong one starts over', () => {
    let current = item('signals-01', 0, TODAY);
    const dues: string[] = [];
    for (let i = 0; i < 3; i++) {
      current = afterReview(current, true, TODAY, NOW);
      dues.push(current.due);
    }
    expect(dues).toEqual(['2026-12-15', '2026-12-19', '2027-01-02']);
    expect(afterReview(current, true, TODAY, NOW).level).toBe(MASTERED);
    expect(afterReview(current, false, TODAY, NOW)).toEqual(item('signals-01', 0, '2026-12-13'));
  });

  it('due today: oldest first, nothing mastered or in the future, at most one session', () => {
    const items = [item('b', 1, '2026-12-11'), item('a', 0, '2026-12-12'), item('c', 2, '2026-12-13'), item('d', MASTERED, '2026-12-01')];
    expect(dueToday(items, TODAY).map((i) => i.questionId)).toEqual(['b', 'a']);
    const many = Array.from({ length: 15 }, (_, n) => item(`q-${String(n).padStart(2, '0')}`, 0, TODAY));
    expect(dueToday(many, TODAY).length).toBe(10);
  });

  it('merging two copies keeps the newer write per question, whatever the time format', () => {
    const local = [item('a', 2, '2026-12-20', '2026-12-05T10:00:00.000Z'), item('b', 0, '2026-12-13', '2026-12-01T10:00:00.000Z')];
    const remote = [item('a', 0, '2026-12-03', '2026-12-02T12:00:00Z'), item('b', 1, '2026-12-15', '2026-12-02T10:00:00Z'), item('c', 1, '2026-12-15')];
    const merged = mergeItems(local, remote);
    expect(merged.map((i) => [i.questionId, i.level])).toEqual([['a', 2], ['b', 1], ['c', 1]]);
  });
});
