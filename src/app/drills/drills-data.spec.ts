import { TOPICS } from '../core/data/topics';
import { DRILL_ID } from './drill';
import { DRILL_INDEX, drillsForTopic } from './drill-index';
import { DRILLS, drillById } from './drills-data';
import { ARABIC_DRILLS } from './drills.ar';
import { drillQuestion } from './drill-questions';
import type { ProjectFiles } from '../workspace/starters';

describe('drills', () => {
  it('the light index and the drills have the same ids in the same order, following the lessons', () => {
    expect(DRILL_INDEX.map((d) => d.id)).toEqual(DRILLS.map((d) => d.id));
    const topicOrder = TOPICS.map((t) => t.id);
    const positions = DRILLS.map((d) => topicOrder.indexOf(d.topicId));
    expect(positions.every((p) => p >= 0)).toBeTrue();
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it('ids are unique and well formed, and the index agrees with the drills', () => {
    const ids = DRILLS.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const drill of DRILLS) {
      expect(DRILL_ID.test(drill.id)).withContext(drill.id).toBeTrue();
      expect(drill.minutes).withContext(drill.id).toBeGreaterThanOrEqual(5);
      expect(drill.minutes).withContext(drill.id).toBeLessThanOrEqual(10);
      const entry = DRILL_INDEX.find((e) => e.id === drill.id)!;
      expect(entry.topicId).toBe(drill.topicId);
      expect(entry.minutes).toBe(drill.minutes);
      expect(entry.title.en).toBe(drill.title);
      expect(entry.title.ar).toBe(ARABIC_DRILLS[drill.id]?.title);
    }
  });

  it('has the twelve drills', () => {
    expect(DRILLS.length).toBe(12);
  });

  it('looks a drill up by id, and the drills of a lesson from the index', () => {
    expect(drillById('drill-unknown-element')?.topicId).toBe('components');
    expect(drillById('nope')).toBeUndefined();
    expect(drillsForTopic('components').map((d) => d.id)).toEqual(['drill-unknown-element']);
  });

  it('the right answer is neither usually the shortest nor usually the longest', () => {
    let shortest = 0;
    let longest = 0;
    for (const drill of DRILLS) {
      for (const lang of ['en', 'ar'] as const) {
        const q = drillQuestion(drill.id, lang)!;
        const right = q.choices.find((c) => c.id === q.correct[0])!.text.length;
        const wrong = q.choices.filter((c) => c.id !== q.correct[0]).map((c) => c.text.length);
        if (right < Math.min(...wrong)) shortest++;
        if (right > Math.max(...wrong)) longest++;
      }
    }
    expect(shortest).withContext('strictly the shortest').toBeLessThanOrEqual(10);
    expect(longest).withContext('strictly the longest').toBeLessThanOrEqual(10);
  });

  for (const drill of DRILLS) {
    describe(drill.id, () => {
      const solved = (): ProjectFiles => ({ ...drill.start, ...drill.solution });

      it('fails at least one check as it starts, and passes every check with the solution', () => {
        expect(drill.checks.length).toBeGreaterThanOrEqual(2);
        expect(drill.checks.length).toBeLessThanOrEqual(3);
        expect(drill.checks.some((c) => !c.passes(drill.start))).toBeTrue();
        for (const check of drill.checks) expect(check.passes(solved())).withContext(check.label).toBeTrue();
      });

      it('names a real section of its lesson', () => {
        const topic = TOPICS.find((t) => t.id === drill.topicId);
        expect(topic).withContext(drill.topicId).toBeDefined();
        expect(topic!.sections.some((section) => section.id === drill.lessonSection)).withContext(drill.lessonSection).toBeTrue();
      });

      it('has a solution only for files it lists, and every listed file exists', () => {
        for (const path of Object.keys(drill.solution)) expect(drill.files).toContain(path);
        for (const path of drill.files) expect(drill.start[path]).withContext(path).toBeDefined();
        expect(drill.start['main.ts']).toBeDefined();
      });

      it('an error report names its code in the message', () => {
        if (drill.report.kind === 'error') expect(drill.report.message).toContain(drill.report.code);
      });

      it('has Arabic copy that matches the English shape', () => {
        const ar = ARABIC_DRILLS[drill.id];
        expect(ar).toBeDefined();
        expect(ar.checks.length).toBe(drill.checks.length);
        expect(ar.behaviour !== undefined).toBe(drill.report.kind === 'behaviour');
        expect(ar.trigger !== undefined).toBe(drill.report.kind === 'error' && drill.report.trigger !== undefined);
        expect(drill.nudge.trim().endsWith('?')).toBeTrue();
        expect(drill.nudge).not.toMatch(/[{};=]|=>/);
        expect(/[?؟]$/.test(ar.nudge.trim())).toBeTrue();
        expect(ar.nudge).not.toMatch(/[{};=]|=>/);
      });

      it('has a review question in both languages, with different code from the drill', () => {
        const en = drillQuestion(drill.id, 'en');
        const ar = drillQuestion(drill.id, 'ar');
        expect(en).toBeDefined();
        expect(ar).toBeDefined();
        for (const q of [en!, ar!]) {
          expect(q.type).toBe('single');
          expect(q.id).toBe(drill.id);
          expect(q.choices.length).toBe(3);
          expect(q.correct.length).toBe(1);
          expect(q.choices.map((c) => c.id)).toContain(q.correct[0]);
          expect(q.code).toBeTruthy();
          expect(q.sectionId).toBe(drill.lessonSection);
          const code = q.code!.trim();
          for (const source of [...Object.values(drill.start), ...Object.values(drill.solution)]) {
            expect(source.includes(code)).toBeFalse();
          }
        }
        expect(ar!.choices.map((c) => c.id)).toEqual(en!.choices.map((c) => c.id));
        expect(ar!.correct).toEqual(en!.correct);
      });

      it('does not give the answer away by its length', () => {
        for (const lang of ['en', 'ar'] as const) {
          const q = drillQuestion(drill.id, lang)!;
          const right = q.choices.find((c) => c.id === q.correct[0])!.text.length;
          const longestWrong = Math.max(...q.choices.filter((c) => c.id !== q.correct[0]).map((c) => c.text.length));
          expect(right).withContext(`${drill.id} ${lang}`).toBeLessThanOrEqual(longestWrong * 1.1);
        }
      });
    });
  }
});
