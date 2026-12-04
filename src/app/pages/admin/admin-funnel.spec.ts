import { TOPICS } from '../../core/data/topics';
import { fillDays, niceScale, topicFunnel } from './admin-funnel';

describe('topicFunnel', () => {
  const binding = TOPICS.find((t) => t.id === 'binding')!;
  const [first, second, third] = binding.sections.map((s) => s.id);
  const stats = (paths: { sections: string[]; passed?: boolean; learners: number }[], started = paths.reduce((n, p) => n + p.learners, 0)) => ({
    topicId: 'binding', started, quizPassed: paths.filter((p) => p.passed).reduce((n, p) => n + p.learners, 0), quizFailed: 0, editorRuns: 0, buildDone: 0,
    paths: paths.map((p) => ({ passed: false, ...p })),
  });

  it('lists the lesson, every section in order and the quiz', () => {
    const funnel = topicFunnel(binding, stats([{ sections: [first, second], learners: 6 }, { sections: [], learners: 4 }]));
    expect(funnel.steps.length).toBe(binding.sections.length + 2);
    expect(funnel.steps[0]).toEqual({ kind: 'opened', id: 'opened', label: 'Opened the lesson', count: 10 });
    expect(funnel.steps[1]).toEqual({ kind: 'section', id: first, label: binding.sections[0].title, count: 6 });
    expect(funnel.steps.at(-1)).toEqual({ kind: 'quiz', id: 'quiz', label: 'Passed the quiz', count: 0 });
  });

  it('counts someone who skipped a section as having reached it, so the drop is where learners really left', () => {
    // 10 opened. 4 finished the three sections and passed. 3 skipped the first one. 3 left at once.
    const short = { ...binding, sections: binding.sections.slice(0, 3) };
    const funnel = topicFunnel(short, stats([
      { sections: [first, second, third], passed: true, learners: 4 },
      { sections: [second, third], learners: 3 },
      { sections: [], learners: 3 },
    ]));
    expect(funnel.steps.map((s) => s.count)).toEqual([10, 7, 7, 7, 4]);
    expect(funnel.biggestDrop).toEqual({ index: 1, step: short.sections[0].title, lost: 3, percent: 30 });
  });

  it('never has more people at a later step', () => {
    const counts = topicFunnel(binding, stats([{ sections: [third], learners: 2 }, { sections: [first], learners: 5 }, { sections: [second], passed: true, learners: 1 }])).steps.map((s) => s.count);
    for (let i = 1; i < counts.length; i++) expect(counts[i]).toBeLessThanOrEqual(counts[i - 1]);
  });

  it('counts a learner who passed the quiz as having reached every section', () => {
    const funnel = topicFunnel(binding, stats([{ sections: [], passed: true, learners: 2 }]));
    expect(funnel.steps.map((s) => s.count).every((c) => c === 2)).toBeTrue();
  });

  it('reports no drop when nobody started', () => {
    expect(topicFunnel(binding, stats([], 0)).biggestDrop).toBeNull();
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
