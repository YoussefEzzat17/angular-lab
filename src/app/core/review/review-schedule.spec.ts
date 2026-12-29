import type { QuizAttempt, TopicId } from '../models/learning.models';
import { MASTERED, type ReviewItem, afterDrill, afterQuiz, afterReview, dueToday, interleaveByTopic, mergeItems } from './review-schedule';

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

  it('interleaveByTopic alternates lessons and keeps each lesson\'s order', () => {
    const of = (questionId: string, topicId: TopicId): ReviewItem => ({ ...item(questionId, 0, TODAY), topicId });
    const input = [of('a1', 'binding'), of('a2', 'binding'), of('a3', 'binding'), of('b1', 'pipes'), of('c1', 'directives'), of('c2', 'directives')];

    expect(interleaveByTopic(input).map((i) => i.questionId)).toEqual(['a1', 'b1', 'c1', 'a2', 'c2', 'a3']);
    expect(input.map((i) => i.questionId)).toEqual(['a1', 'a2', 'a3', 'b1', 'c1', 'c2']);
  });

  it('due today picks the same items as before, only in a mixed order', () => {
    const of = (questionId: string, topicId: TopicId, due: string): ReviewItem => ({ ...item(questionId, 0, due), topicId });
    const items = [
      of('a1', 'binding', '2026-12-01'), of('a2', 'binding', '2026-12-02'), of('a3', 'binding', '2026-12-03'),
      of('b1', 'pipes', '2026-12-04'), of('b2', 'pipes', '2026-12-05'), of('c1', 'directives', '2026-12-06'),
      of('d1', 'forms', '2026-12-07'), of('d2', 'forms', '2026-12-08'), of('e1', 'routing', '2026-12-09'),
      of('e2', 'routing', '2026-12-10'), of('f1', 'guards', '2026-12-11'), of('g1', 'di', '2026-12-30'),
    ];

    const picked = dueToday(items, TODAY).map((i) => i.questionId);

    // The ten oldest are picked, as before (f1 is the 11th, g1 is not due)...
    expect([...picked].sort()).toEqual(['a1', 'a2', 'a3', 'b1', 'b2', 'c1', 'd1', 'd2', 'e1', 'e2']);
    // ...but a lesson's items no longer come one after another.
    expect(picked).toEqual(['a1', 'b1', 'c1', 'd1', 'e1', 'a2', 'b2', 'd2', 'e2', 'a3']);
  });

  it('items from one lesson keep their order', () => {
    const items = [item('c', 0, '2026-12-03'), item('a', 0, '2026-12-01'), item('b', 0, '2026-12-02')];

    expect(dueToday(items, TODAY).map((i) => i.questionId)).toEqual(['a', 'b', 'c']);
  });

  it('merging two copies keeps the newer write per question, whatever the time format', () => {
    const local = [item('a', 2, '2026-12-20', '2026-12-05T10:00:00.000Z'), item('b', 0, '2026-12-13', '2026-12-01T10:00:00.000Z')];
    const remote = [item('a', 0, '2026-12-03', '2026-12-02T12:00:00Z'), item('b', 1, '2026-12-15', '2026-12-02T10:00:00Z'), item('c', 1, '2026-12-15')];
    const merged = mergeItems(local, remote);
    expect(merged.map((i) => [i.questionId, i.level])).toEqual([['a', 2], ['b', 1], ['c', 1]]);
  });

  it('after a drill is solved, its question is due in 7 days at level 0, and a second solve changes nothing', () => {
    const items = afterDrill([], 'drill-leak', 'rxjs', TODAY, NOW);
    expect(items).toEqual([{ questionId: 'drill-leak', topicId: 'rxjs', level: 0, due: '2026-12-19', updatedAt: NOW }]);
    expect(afterDrill(items, 'drill-leak', 'rxjs', '2026-12-30', '2026-12-30T09:00:00.000Z')).toEqual(items);
  });
});
