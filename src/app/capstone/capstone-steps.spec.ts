import { mergeCheckpoint } from '../workspace/checkpoint';
import { CAPSTONE_START, CAPSTONE_STEPS, CAPSTONE_STORAGE_KEY, projectAt, solvedThrough } from './capstone-steps';
import type { ProjectFiles } from '../workspace/starters';

/** The project of a learner who solved the steps before `index`, opened step `index`, and has not written anything in it. */
function opened(index: number): ProjectFiles {
  let files: ProjectFiles = { ...CAPSTONE_START };
  let base: ProjectFiles = { ...CAPSTONE_START };
  for (let i = 0; i < index; i++) {
    const merged = mergeCheckpoint(files, base, projectAt(i));
    files = { ...merged.files, ...CAPSTONE_STEPS[i].solution };
    base = merged.base;
  }
  return mergeCheckpoint(files, base, projectAt(index)).files;
}

describe('Capstone steps', () => {
  it('has six steps with distinct ids, each with copy in both languages', () => {
    expect(CAPSTONE_STEPS.map((s) => s.id)).toEqual(['card', 'store', 'form', 'pages', 'server', 'tests']);
    for (const step of CAPSTONE_STEPS) {
      for (const text of [step.title, step.intro, step.hint, ...step.checks.map((c) => c.label)]) {
        expect(text.en.trim()).withContext(step.id).not.toBe('');
        expect(text.ar.trim()).withContext(step.id).not.toBe('');
      }
      expect(step.checks.length).withContext(step.id).toBeGreaterThan(2);
    }
  });

  it('keeps the Capstone project apart from the lessons project', () => {
    expect(CAPSTONE_STORAGE_KEY).not.toBe('angular-lab:workspace:v1');
  });

  it('starts from a project that can run: an entry file and the first step', () => {
    expect(CAPSTONE_START['main.ts']).toContain('bootstrapApplication');
    expect(CAPSTONE_START['book-card.ts']).toContain('class BookCard');
  });

  for (const [i, step] of CAPSTONE_STEPS.entries()) {
    describe(`step ${i + 1}: ${step.id}`, () => {
      it('passes no check before the learner writes anything', () => {
        const files = opened(i);
        for (const check of step.checks) expect(check.passes(files)).withContext(check.label.en).toBeFalse();
      });

      it('passes every check with the solution', () => {
        const files = { ...opened(i), ...step.solution };
        for (const check of step.checks) expect(check.passes(files)).withContext(check.label.en).toBeTrue();
      });

      it('has every file it names in the project, and a solution only for those files', () => {
        const files = { ...opened(i), ...step.solution };
        for (const path of step.files) expect(files[path]).withContext(path).toBeDefined();
        for (const path of Object.keys(step.solution)) expect(step.files).withContext(path).toContain(path);
      });

      if (i < CAPSTONE_STEPS.length - 1) {
        it('hands the next step the solved project', () => {
          const next = projectAt(i + 1);
          const nextStarter = CAPSTONE_STEPS[i + 1].starter;
          // Every solved file reaches the next step as solved, unless the next step deliberately starts it over.
          for (const [path, code] of Object.entries(step.solution)) {
            expect(path in nextStarter || next[path] === code).withContext(path).toBeTrue();
          }
        });
      }
    });
  }

  it('solves the whole project: the last step starts from the earlier solutions', () => {
    const all = solvedThrough(CAPSTONE_STEPS.length - 1);
    expect(all['library-store.ts']).toContain('inject(HttpClient)');
    expect(all['home-page.ts']).toContain("store.status()");
    expect(all['library-store.spec.ts']).toContain('TestBed.inject(LibraryStore)');
    expect(all['main.ts']).toContain('provideHttpClient');
  });
});
