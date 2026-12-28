import { TOPICS } from '../data/topics';
import type { Bookmark, ProgressStateV2, QuizAttempt, TopicId } from '../models/learning.models';
import type { StudyPlan } from '../plan/study-plan';
import { SERVER_ID, fingerprint, fromSnapshot, toMergeRequest } from './progress-mapping';

const attempt: QuizAttempt = {
  id: 'a1', topicId: 'binding' as TopicId, bankVersion: 1, submittedAt: '2026-01-01T10:00:00.000Z',
  questionIds: ['q1'], choiceOrder: { q1: ['a', 'b'] }, answers: { q1: ['a'] }, correctIds: ['q1'], score: 5, total: 6, passed: true,
};

function state(topics: ProgressStateV2['topics']): ProgressStateV2 {
  return { version: 2, topics, activity: [] };
}

describe('progress mapping', () => {
  it('accepts every topic and section id the app ships, because the server rejects anything else', () => {
    for (const topic of TOPICS) {
      expect(SERVER_ID.test(topic.id)).withContext(`topic ${topic.id}`).toBeTrue();
      for (const section of topic.sections) {
        expect(SERVER_ID.test(section.id)).withContext(`${topic.id}/${section.id}`).toBeTrue();
      }
    }
  });

  it('leaves out ids the server would reject, so one old entry cannot block every upload', () => {
    const request = toMergeRequest(
      state({
        binding: { sectionsDone: ['interpolation', 'Bad Id'], lastSectionId: 'Bad Id', attempts: [] },
        ['Old Topic' as TopicId]: { sectionsDone: ['x'], attempts: [] },
      }),
      [
        { topicId: 'binding' as TopicId, sectionId: 'interpolation', at: '2026-01-01T00:00:00Z' },
        { topicId: 'binding' as TopicId, sectionId: 'Bad Id', at: '2026-01-01T00:00:00Z' },
      ],
    );
    expect(Object.keys(request.topics)).toEqual(['binding']);
    expect(request.topics['binding'].sectionsDone).toEqual(['interpolation']);
    expect(request.topics['binding'].lastSectionId).toBeUndefined();
    expect(request.bookmarks.length).toBe(1);
  });

  it('files each attempt under its topic and keeps only the newest 20', () => {
    const many = Array.from({ length: 25 }, (_, i) => ({ ...attempt, id: `a${i}` }));
    const request = toMergeRequest(state({ binding: { sectionsDone: [], attempts: many } }), []);
    expect(request.topics['binding'].attempts!.length).toBe(20);
    expect(request.topics['binding'].attempts![19].id).toBe('a24');
    expect(request.topics['binding'].attempts![0].topicId).toBe('binding');
  });

  it('turns the server reply back into app shapes, filling the blanks the server leaves as null', () => {
    const { topics, bookmarks } = fromSnapshot({
      topics: {
        binding: {
          firstVisitedAt: '2026-01-01T00:00:00Z', lastVisitedAt: null, sectionsDone: ['interpolation'], lastSectionId: null,
          completedAt: '2026-01-02T00:00:00Z', completedVia: 'quiz', bestScore: 5,
          attempts: [{ id: 'a1', topicId: 'binding', bankVersion: 1, submittedAt: '2026-01-02T00:00:00Z', score: 5, total: 6, passed: true }],
        },
      },
      bookmarks: [{ topicId: 'binding', sectionId: 'interpolation', at: '2026-01-01T00:00:00Z' }],
    });
    const t = topics['binding' as TopicId]!;
    expect(t.lastVisitedAt).toBeUndefined();
    expect(t.lastSectionId).toBeUndefined();
    expect(t.completedVia).toBe('quiz');
    expect(t.attempts[0].answers).toEqual({});
    expect(t.attempts[0].questionIds).toEqual([]);
    expect(bookmarks as Bookmark[]).toEqual([{ topicId: 'binding', sectionId: 'interpolation', at: '2026-01-01T00:00:00Z' }]);
  });

  it('gives the same fingerprint for the same state, so an unchanged state is not uploaded again', () => {
    const s = state({ binding: { sectionsDone: ['interpolation'], attempts: [] } });
    expect(fingerprint(toMergeRequest(s, []))).toBe(fingerprint(toMergeRequest(structuredClone(s), [])));
  });
  it('sends the first-use flags, and reads them back as false from a server that predates them', () => {
    const request = toMergeRequest(state({}), [], [], [], { tourDone: true, placementDone: false });
    expect(request.tourDone).toBeTrue();
    expect(request.placementDone).toBeFalse();
    expect(toMergeRequest(state({}), []).tourDone).toBeFalse();

    expect(fromSnapshot({ topics: {}, bookmarks: [], tourDone: true, placementDone: true }).flags).toEqual({ tourDone: true, placementDone: true });
    expect(fromSnapshot({ topics: {}, bookmarks: [] }).flags).toEqual({ tourDone: false, placementDone: false });
  });
  it('sends a valid plan and leaves out an invalid one', () => {
    const plan: StudyPlan = { pace: 8, start: '2027-01-04', from: 'reactivity', updatedAt: '2027-01-04T08:00:00.000Z' };
    expect(toMergeRequest(state({}), [], [], [], undefined, plan).plan).toEqual(plan);
    expect(toMergeRequest(state({}), []).plan).toBeNull();
    expect(toMergeRequest(state({}), [], [], [], undefined, { ...plan, pace: 6 } as unknown as StudyPlan).plan).toBeNull();
    expect(toMergeRequest(state({}), [], [], [], undefined, { ...plan, start: 'soon' }).plan).toBeNull();
  });

  it('never sends stopped or shiftWeeks as null: they are left out when absent', () => {
    const plan: StudyPlan = { pace: 4, start: '2027-01-04', from: 'fundamentals', updatedAt: '2027-01-04T08:00:00.000Z', stopped: undefined, shiftWeeks: undefined };
    const json = JSON.parse(JSON.stringify(toMergeRequest(state({}), [], [], [], undefined, plan)));
    expect(json.plan).toEqual({ pace: 4, start: '2027-01-04', from: 'fundamentals', updatedAt: '2027-01-04T08:00:00.000Z' });
    const pushed = JSON.parse(JSON.stringify(toMergeRequest(state({}), [], [], [], undefined, { ...plan, stopped: true, shiftWeeks: 2 })));
    expect(pushed.plan.stopped).toBeTrue();
    expect(pushed.plan.shiftWeeks).toBe(2);
  });

  it('reads the plan from a snapshot, and null when the server has none', () => {
    const plan: StudyPlan = { pace: 8, start: '2027-01-04', from: 'fundamentals', updatedAt: '2027-01-04T08:00:00.000Z', shiftWeeks: 1 };
    expect(fromSnapshot({ topics: {}, bookmarks: [], plan }).plan).toEqual(plan);
    expect(fromSnapshot({ topics: {}, bookmarks: [], plan: null }).plan).toBeNull();
    expect(fromSnapshot({ topics: {}, bookmarks: [] }).plan).toBeNull();
    expect(fromSnapshot({ topics: {}, bookmarks: [], plan: { ...plan, pace: 5 } as unknown as StudyPlan }).plan).toBeNull();
    expect(fromSnapshot({ topics: {}, bookmarks: [], plan: { ...plan, stopped: null } as unknown as StudyPlan }).plan).toBeNull();
  });

  it('sends the solved drills, leaves out ids the server would reject, and sends at most 50', () => {
    const ids = ['drill-leak', 'drill-no-provider', 'Drill-Upper', 'drill-', 'quiz-1', 'drill-' + 'a'.repeat(59)];
    expect(toMergeRequest(state({}), [], [], [], undefined, null, ids).drillsSolved).toEqual(['drill-leak', 'drill-no-provider']);
    expect(toMergeRequest(state({}), []).drillsSolved).toEqual([]);

    const many = Array.from({ length: 60 }, (_, i) => `drill-n${i}`);
    expect(toMergeRequest(state({}), [], [], [], undefined, null, many).drillsSolved).toEqual(many.slice(0, 50));
  });

  it('reads the solved drills from a snapshot, and gives [] when a server that predates them sends none', () => {
    expect(fromSnapshot({ topics: {}, bookmarks: [], drillsSolved: ['drill-leak'] }).drillsSolved).toEqual(['drill-leak']);
    expect(fromSnapshot({ topics: {}, bookmarks: [] }).drillsSolved).toEqual([]);
  });
});
