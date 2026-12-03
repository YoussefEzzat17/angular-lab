import { TOPICS } from '../../core/data/topics';
import { topicFunnel } from './admin-funnel';

describe('topicFunnel', () => {
  const binding = TOPICS.find((t) => t.id === 'binding')!;
  const [first, second] = binding.sections;

  it('lists the lesson, every section in order and the quiz, and finds the step that lost the most learners', () => {
    const funnel = topicFunnel(binding, {
      topicId: 'binding', started: 10, sections: { [first.id]: 9, [second.id]: 3 }, quizPassed: 2, quizFailed: 1, editorRuns: 0, buildDone: 0,
    });
    expect(funnel.steps.length).toBe(binding.sections.length + 2);
    expect(funnel.steps[0]).toEqual({ label: 'Opened the lesson', count: 10 });
    expect(funnel.steps[1]).toEqual({ label: first.title, count: 9 });
    expect(funnel.steps.at(-1)).toEqual({ label: 'Passed the quiz', count: 2 });
    expect(funnel.biggestDrop).toEqual({ step: second.title, lost: 6, percent: 67 });
  });

  it('reports no drop when nobody started', () => {
    const funnel = topicFunnel(binding, { topicId: 'binding', started: 0, sections: {}, quizPassed: 0, quizFailed: 0, editorRuns: 0, buildDone: 0 });
    expect(funnel.biggestDrop).toBeNull();
  });
});
