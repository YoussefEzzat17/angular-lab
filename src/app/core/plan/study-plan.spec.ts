import { TOPICS, TOPIC_GROUPS, topicMinutes } from '../data/topics';
import type { TopicId } from '../models/learning.models';
import { addDays } from '../services/clock';
import {
  type CompletedAt,
  type StudyPlan,
  defaultFrom,
  isStudyPlan,
  openLessonCount,
  pacesFor,
  planLessons,
  planState,
  scheduleStart,
  splitWeeks,
  weekRange,
} from './study-plan';

const START = '2027-01-04';

function plan(overrides: Partial<StudyPlan> = {}): StudyPlan {
  return { pace: 8, start: START, from: 'fundamentals', updatedAt: '2027-01-04T08:00:00.000Z', ...overrides };
}

function completedAll(ids: readonly TopicId[], at = '2027-01-05T10:00:00'): CompletedAt {
  return Object.fromEntries(ids.map((id) => [id, at]));
}

describe('study plan schedule', () => {
  describe('splitWeeks', () => {
    for (const weeks of [8, 4]) {
      it(`puts every lesson in order into W non-empty weeks (W = ${weeks})`, () => {
        const result = splitWeeks(TOPICS.map(topicMinutes), weeks);

        expect(result.length).toBe(TOPICS.length);
        expect(result[0]).toBe(1);
        expect(result.at(-1)).toBe(weeks);
        result.forEach((week, i) => i > 0 && expect(week).toBeGreaterThanOrEqual(result[i - 1]));
        for (let w = 1; w <= weeks; w++) expect(result).toContain(w);
      });
    }

    it('gives each week one lesson when there are exactly W lessons', () => {
      expect(splitWeeks([5, 50, 5, 5], 4)).toEqual([1, 2, 3, 4]);
    });

    it('balances by minutes', () => {
      expect(splitWeeks([10, 10, 10, 10], 2)).toEqual([1, 1, 2, 2]);
    });

    it('does not break with fewer lessons than weeks', () => {
      expect(splitWeeks([5, 5], 4)).toEqual([1, 2]);
      expect(splitWeeks([], 4)).toEqual([]);
    });
  });

  describe('planLessons', () => {
    it('starts from the chosen world', () => {
      const lessons = planLessons(plan({ from: 'reactivity' }), TOPICS, {});
      const firstReactivity = TOPICS.find((t) => t.group === 'reactivity')!;

      expect(lessons[0].topicId).toBe(firstReactivity.id);
      const groupOf = (id: TopicId) => TOPICS.find((t) => t.id === id)!.group;
      expect(lessons.some((l) => groupOf(l.topicId) === 'fundamentals')).toBeFalse();
    });

    it('leaves out lessons completed before the start and keeps those completed on or after it', () => {
      const completed: CompletedAt = {
        [TOPICS[0].id]: '2027-01-03T10:00:00',
        [TOPICS[1].id]: '2027-01-04T09:00:00',
      };
      const lessons = planLessons(plan(), TOPICS, completed);

      expect(lessons.some((l) => l.topicId === TOPICS[0].id)).toBeFalse();
      expect(lessons.some((l) => l.topicId === TOPICS[1].id)).toBeTrue();
      const state = planState(plan(), TOPICS, completed, START);
      expect(state.left).toBe(lessons.length - 1);
      expect(state.nextTopicId).toBe(TOPICS[2].id);
    });
  });

  describe('planState', () => {
    it('week 1 on the start day, week 2 seven days later, ended after pace weeks', () => {
      expect(planState(plan(), TOPICS, {}, START).week).toBe(1);
      expect(planState(plan(), TOPICS, {}, addDays(START, 6)).week).toBe(1);
      expect(planState(plan(), TOPICS, {}, addDays(START, 7)).week).toBe(2);
      const ended = planState(plan(), TOPICS, {}, addDays(START, 56));
      expect(ended.ended).toBeTrue();
      expect(ended.thisWeek).toEqual({ done: 0, total: 0 });
    });

    it('nothing is behind in week 1, and only earlier weeks count', () => {
      const lessons = planLessons(plan(), TOPICS, {});
      expect(planState(plan(), TOPICS, {}, START).behind).toBe(0);

      const week2 = planState(plan(), TOPICS, {}, addDays(START, 7));
      expect(week2.behind).toBe(lessons.filter((l) => l.week === 1).length);
      expect(week2.thisWeek.total).toBe(lessons.filter((l) => l.week === 2).length);
    });

    it('counts this week\'s done lessons and never calls them behind', () => {
      const lessons = planLessons(plan(), TOPICS, {});
      const week1 = lessons.filter((l) => l.week === 1).map((l) => l.topicId);
      const state = planState(plan(), TOPICS, completedAll(week1), START);

      expect(state.thisWeek).toEqual({ done: week1.length, total: week1.length });
      expect(state.behind).toBe(0);
    });

    it('a push catches up in one press after a long absence', () => {
      const late = addDays(START, 7 * 12);
      const ended = planState(plan(), TOPICS, {}, late);

      expect(ended.ended).toBeTrue();
      expect(ended.pushWeeks).toBe(12);

      const pushed = planState(plan({ shiftWeeks: ended.pushWeeks }), TOPICS, {}, late);
      expect(pushed.week).toBe(1);
      expect(pushed.ended).toBeFalse();
      expect(pushed.behind).toBe(0);
    });

    it('a push keeps the lessons finished in the skipped weeks in the plan', () => {
      const before = planLessons(plan(), TOPICS, {});
      const week1 = before.filter((l) => l.week === 1).map((l) => l.topicId);
      const completed = completedAll(week1, `${START}T10:00:00`);
      const today = addDays(START, 21);
      const late = planState(plan(), TOPICS, completed, today);

      expect(late.week).toBe(4);
      expect(late.pushWeeks).toBe(2);
      const pushed = planState(plan({ shiftWeeks: late.pushWeeks }), TOPICS, completed, today);

      expect(pushed.week).toBe(2);
      expect(pushed.ended).toBeFalse();
      expect(pushed.behind).toBe(0);
      expect(pushed.lessons).toEqual(before);
      week1.forEach((id) => expect(pushed.lessons.some((l) => l.topicId === id)).toBeTrue());
      expect(pushed.thisWeek.done).toBe(0);
    });

    it('scheduleStart adds the pushed weeks to the start day', () => {
      expect(scheduleStart(plan())).toBe(START);
      expect(scheduleStart(plan({ shiftWeeks: 3 }))).toBe(addDays(START, 21));
    });

    it('a push while behind moves the first open lesson into this week', () => {
      const lessons = planLessons(plan(), TOPICS, {});
      const week1 = lessons.filter((l) => l.week === 1).map((l) => l.topicId);
      const today = addDays(START, 7 * 3);
      // Week 1 done, week 2 untouched, now in week 4: the first open lesson is in week 2.
      const state = planState(plan(), TOPICS, completedAll(week1), today);

      expect(state.week).toBe(4);
      expect(state.behind).toBeGreaterThan(0);
      expect(state.pushWeeks).toBe(2);
    });

    it('pushWeeks is 0 when nothing is behind', () => {
      expect(planState(plan(), TOPICS, {}, START).pushWeeks).toBe(0);
      expect(planState(plan(), TOPICS, {}, addDays(START, 3)).pushWeeks).toBe(0);
    });

    it('is finished when every plan lesson is done', () => {
      const all = completedAll(TOPICS.map((t) => t.id));
      const state = planState(plan(), TOPICS, all, addDays(START, 70));

      expect(state.ended).toBeTrue();
      expect(state.left).toBe(0);
      expect(state.pushWeeks).toBe(0);
      expect(state.nextTopicId).toBeUndefined();
    });
  });

  it('pacesFor', () => {
    expect(pacesFor(38)).toEqual([8, 4]);
    expect(pacesFor(8)).toEqual([8, 4]);
    expect(pacesFor(6)).toEqual([4]);
    expect(pacesFor(3)).toEqual([]);
  });

  it('openLessonCount counts open lessons from the world on', () => {
    expect(openLessonCount('fundamentals', TOPICS, {})).toBe(TOPICS.length);
    const reactivity = TOPICS.filter((t) => t.group === 'reactivity');
    const completed = completedAll([reactivity[0].id]);
    const fromReactivity = TOPICS.length - TOPICS.findIndex((t) => t.group === 'reactivity');
    expect(openLessonCount('reactivity', TOPICS, completed)).toBe(fromReactivity - 1);
  });

  it('weekRange', () => {
    expect(weekRange('2027-01-04', 3)).toEqual({ from: '2027-01-18', to: '2027-01-24' });
  });

  it('defaultFrom returns the world of the first open lesson', () => {
    expect(defaultFrom(TOPICS, {})).toBe(TOPIC_GROUPS[0].id);
    const firstWorld = TOPICS.filter((t) => t.group === TOPIC_GROUPS[0].id).map((t) => t.id);
    expect(defaultFrom(TOPICS, completedAll(firstWorld))).toBe(TOPIC_GROUPS[1].id);
    expect(defaultFrom(TOPICS, completedAll(TOPICS.map((t) => t.id)))).toBe(TOPIC_GROUPS[0].id);
  });

  it('isStudyPlan rejects a bad pace, a bad day and an unknown world', () => {
    expect(isStudyPlan(plan())).toBeTrue();
    expect(isStudyPlan(plan({ stopped: true }))).toBeTrue();
    expect(isStudyPlan({ ...plan(), pace: 6 })).toBeFalse();
    expect(isStudyPlan({ ...plan(), start: '2027-13-40' })).toBeFalse();
    expect(isStudyPlan({ ...plan(), start: '4 Jan 2027' })).toBeFalse();
    expect(isStudyPlan({ ...plan(), from: 'nonsense' })).toBeFalse();
    expect(isStudyPlan({ ...plan(), updatedAt: 'yesterday' })).toBeFalse();
    expect(isStudyPlan({ ...plan(), stopped: 'yes' })).toBeFalse();
    expect(isStudyPlan(plan({ shiftWeeks: 520 }))).toBeTrue();
    for (const bad of [-1, 521, 1.5, '2', null]) expect(isStudyPlan({ ...plan(), shiftWeeks: bad })).toBeFalse();
    expect(isStudyPlan(null)).toBeFalse();
    expect(isStudyPlan('plan')).toBeFalse();
  });
});
