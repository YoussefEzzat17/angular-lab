import { mergeCheckpoint } from './checkpoint';
import { STARTER_PROJECT, ProjectFiles } from './starters';
import { ARABIC_TASKS } from './arabic-tasks';
import { TASK_TOPIC_IDS } from './task-topics';
import { TOPIC_TASKS, taskFor } from './topic-tasks';
import type { TopicId } from '../core/models/learning.models';
import { TOPICS } from '../core/data/topics';

const ORDER = TASK_TOPIC_IDS;

/** The project of a learner who opened each task, then wrote that task's solution. */
function projectAfterSolving(upTo: number): ProjectFiles {
  let files: ProjectFiles = { ...STARTER_PROJECT };
  let base: ProjectFiles = { ...STARTER_PROJECT };
  for (const id of ORDER.slice(0, upTo + 1)) {
    const task = TOPIC_TASKS[id]!;
    const merged = mergeCheckpoint(files, base, task.checkpoint);
    files = { ...merged.files, ...task.solution };
    base = merged.base;
  }
  return files;
}

describe('topic tasks', () => {
  it('have a task for each lesson in ORDER, and look one up by topic', () => {
    for (const id of ORDER) expect(taskFor(id)?.topicId).toBe(id);
    expect(taskFor('not-a-lesson' as unknown as TopicId)).toBeUndefined();
  });

  it('the light list of lessons with a task matches the tasks themselves', () => {
    expect([...TASK_TOPIC_IDS].map(String).sort()).toEqual(Object.keys(TOPIC_TASKS).sort());
  });

  for (const [i, id] of ORDER.entries()) {
    describe(id, () => {
      const task = TOPIC_TASKS[id]!;

      it('does not pass any check before the learner writes anything', () => {
        let files: ProjectFiles = { ...STARTER_PROJECT };
        let base: ProjectFiles = { ...STARTER_PROJECT };
        for (const earlier of ORDER.slice(0, i)) {
          const m = mergeCheckpoint(files, base, TOPIC_TASKS[earlier]!.checkpoint);
          files = { ...m.files, ...TOPIC_TASKS[earlier]!.solution };
          base = m.base;
        }
        const opened = mergeCheckpoint(files, base, task.checkpoint).files;
        for (const check of task.checks) expect(check.passes(opened)).withContext(check.label).toBeFalse();
      });

      it('passes every check with the solution', () => {
        const files = projectAfterSolving(i);
        for (const check of task.checks) expect(check.passes(files)).withContext(check.label).toBeTrue();
      });

      it('has a solution only for files the learner works in, and those files exist in the project', () => {
        const files = projectAfterSolving(i);
        for (const path of Object.keys(task.solution)) {
          expect(task.files).toContain(path);
          expect(files[path]).toBeDefined();
        }
        for (const path of task.files) expect(files[path]).withContext(path).toBeDefined();
      });
    });
  }
});

describe('opening a task without having done the earlier ones', () => {
  for (const id of ORDER) {
    it(`${id}: the files it works in exist, no check passes, and the app still shows something`, () => {
      const task = TOPIC_TASKS[id]!;
      const merged = mergeCheckpoint({ ...STARTER_PROJECT }, { ...STARTER_PROJECT }, task.checkpoint).files;
      for (const path of task.files) expect(merged[path]).withContext(path).toBeDefined();
      for (const check of task.checks) expect(check.passes(merged)).withContext(check.label).toBeFalse();
    });
  }

  it('a later task starts from a working project that already uses the card', () => {
    const merged = mergeCheckpoint({ ...STARTER_PROJECT }, { ...STARTER_PROJECT }, TOPIC_TASKS.binding!.checkpoint).files;
    expect(merged['app.ts']).toContain('<app-task-card />');
    expect(merged['task-card.ts']).toContain('class TaskCard');
  });
});

describe('every task', () => {
  const resolves = (files: ProjectFiles, from: string, spec: string): boolean => {
    const parts = from.split('/').slice(0, -1);
    for (const part of spec.split('/')) {
      if (part === '..') parts.pop();
      else if (part !== '.') parts.push(part);
    }
    const base = parts.join('/');
    return [base, base + '.ts', base + '/index.ts'].some((candidate) => candidate in files);
  };

  for (const id of TASK_TOPIC_IDS) {
    it(`${id}: opened on a fresh project, every relative import points at a file that exists`, () => {
      const task = TOPIC_TASKS[id]!;
      const files = mergeCheckpoint({ ...STARTER_PROJECT }, { ...STARTER_PROJECT }, task.checkpoint).files;
      for (const [path, source] of Object.entries(files)) {
        if (!path.endsWith('.ts')) continue;
        for (const match of source.matchAll(/(?:from\s*|import\s*\(\s*)(['"])(\.{1,2}\/[^'"]*)\1/g)) {
          expect(resolves(files, path, match[2])).withContext(`${path} imports ${match[2]}`).toBeTrue();
        }
      }
    });

    it(`${id}: with the solution applied, every relative import still points at a file that exists`, () => {
      const task = TOPIC_TASKS[id]!;
      const merged = mergeCheckpoint({ ...STARTER_PROJECT }, { ...STARTER_PROJECT }, task.checkpoint).files;
      const files = { ...merged, ...task.solution };
      for (const [path, source] of Object.entries(files)) {
        if (!path.endsWith('.ts')) continue;
        for (const match of source.matchAll(/(?:from\s*|import\s*\(\s*)(['"])(\.{1,2}\/[^'"]*)\1/g)) {
          expect(resolves(files, path, match[2])).withContext(`${path} imports ${match[2]}`).toBeTrue();
        }
      }
    });
  }
});

describe('mergeCheckpoint', () => {
  const base = { 'a.ts': 'old a', 'b.ts': 'old b' };

  it('adds files that are missing', () => {
    const r = mergeCheckpoint({ ...base }, base, { 'c.ts': 'new c' });
    expect(r.added).toEqual(['c.ts']);
    expect(r.files['c.ts']).toBe('new c');
    expect(r.base['c.ts']).toBe('new c');
  });

  it('updates a file the learner never touched', () => {
    const r = mergeCheckpoint({ ...base }, base, { 'a.ts': 'new a' });
    expect(r.updated).toEqual(['a.ts']);
    expect(r.files['a.ts']).toBe('new a');
  });

  it('never overwrites a file the learner edited', () => {
    const r = mergeCheckpoint({ ...base, 'a.ts': 'my work' }, base, { 'a.ts': 'new a' });
    expect(r.kept).toEqual(['a.ts']);
    expect(r.files['a.ts']).toBe('my work');
    expect(r.base['a.ts']).toBe('old a');
  });

  it('does nothing when the file already is the new version, and applying twice changes nothing', () => {
    const once = mergeCheckpoint({ ...base }, base, { 'a.ts': 'new a', 'c.ts': 'c' });
    const twice = mergeCheckpoint(once.files, once.base, { 'a.ts': 'new a', 'c.ts': 'c' });
    expect(twice.added).toEqual([]);
    expect(twice.updated).toEqual([]);
    expect(twice.files).toEqual(once.files);
  });
});

describe('hint ladder content', () => {
  for (const id of TASK_TOPIC_IDS) {
    it(`${id}: points at a real section of its lesson and asks a guiding question in both languages`, () => {
      const task = taskFor(id)!;
      const sections = TOPICS.find((t) => t.id === id)!.sections.map((s) => s.id);
      expect(sections).toContain(task.lessonSection ?? '');
      const nudge = task.nudge ?? '';
      expect(nudge.trim().length).toBeGreaterThan(10);
      expect(nudge).not.toMatch(/[{};=]|=>/); // a question, not code
      expect(nudge.trim().endsWith('?')).toBeTrue();
      const ar = ARABIC_TASKS[id]!.nudge ?? '';
      expect(ar.trim().length).toBeGreaterThan(10);
      expect(ar).not.toMatch(/[{};=]|=>/);
      expect(/[?؟]$/.test(ar.trim())).toBeTrue();
    });
  }
});
