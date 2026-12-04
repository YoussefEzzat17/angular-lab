import { TOPICS } from '../../core/data/topics';
import { fillDays, niceScale, topicFunnel } from './admin-funnel';

describe('topicFunnel', () => {
  const binding = TOPICS.find((t) => t.id === 'binding')!;
  const [first, second] = binding.sections;

  it('lists the lesson, every section in order and the quiz, and finds the step that lost the most learners', () => {
    const funnel = topicFunnel(binding, {
      topicId: 'binding', started: 10, sections: { [first.id]: 9, [second.id]: 3 }, quizPassed: 2, quizFailed: 1, editorRuns: 0, buildDone: 0,
    });
    expect(funnel.steps.length).toBe(binding.sections.length + 2);
    expect(funnel.steps[0]).toEqual({ kind: 'opened', id: 'opened', label: 'Opened the lesson', count: 10 });
    expect(funnel.steps[1]).toEqual({ kind: 'section', id: first.id, label: first.title, count: 9 });
    expect(funnel.steps.at(-1)).toEqual({ kind: 'quiz', id: 'quiz', label: 'Passed the quiz', count: 2 });
    expect(funnel.biggestDrop).toEqual({ index: 2, step: second.title, lost: 6, percent: 67 });
  });

  it('reports no drop when nobody started', () => {
    const funnel = topicFunnel(binding, { topicId: 'binding', started: 0, sections: {}, quizPassed: 0, quizFailed: 0, editorRuns: 0, buildDone: 0 });
    expect(funnel.biggestDrop).toBeNull();
  });
});

describe('fillDays', () => {
  it('gives every day of the period, oldest first, with 0 where the server sent nothing', () => {
    expect(fillDays([{ date: '2026-12-03', visitors: 5 }], 3, '2026-12-04')).toEqual([
      { date: '2026-12-02', visitors: 0 },
      { date: '2026-12-03', visitors: 5 },
      { date: '2026-12-04', visitors: 0 },
    ]);
  });

  it('crosses month ends', () => {
    expect(fillDays([], 2, '2026-12-01').map((d) => d.date)).toEqual(['2026-11-30', '2026-12-01']);
  });
});

describe('niceScale', () => {
  it('puts gridlines on whole numbers and covers the highest value', () => {
    expect(niceScale(0)).toEqual({ max: 4, ticks: [0, 1, 2, 3, 4] });
    expect(niceScale(3)).toEqual({ max: 4, ticks: [0, 1, 2, 3, 4] });
    expect(niceScale(10)).toEqual({ max: 10, ticks: [0, 5, 10] });
    expect(niceScale(12)).toEqual({ max: 15, ticks: [0, 5, 10, 15] });
    expect(niceScale(159)).toEqual({ max: 200, ticks: [0, 50, 100, 150, 200] });
  });
});
