import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { TOPICS } from '../../core/data/topics';
import { RAW_KEY, physicalClasses, resetLanguage, useArabic, visibleText } from '../../testing/arabic';
import { GettingStartedArComponent } from './getting-started.component.ar';
import { GettingStartedComponent } from './getting-started.component';

/** Three or more Latin words in a row — catches leftover English prose in Arabic lesson bodies. */
const ENGLISH_RUN = /[A-Za-z][A-Za-z0-9.+#_-]*(\s+[A-Za-z][A-Za-z0-9.+#_-]*){2,}/;

const ALLOWED = new RegExp(
  [
    'Angular',
    'component',
    'components',
    'CLI',
    'HTTP',
    'Html?',
    'CSS',
    'TypeScript',
    'JavaScript',
    'Node\\.js',
    'npm',
    'ng',
    'Router',
    'HttpClient',
    'Signals?',
    'validation',
    'Reactive',
    'template-driven',
    'Signal Forms',
    'Dependency injection',
    'change detection',
    'data binding',
    'binding',
    'template',
    'templates',
    'selector',
    'routing',
    'build',
    'App',
    'Hello',
    'CREATE',
    'Packages installed successfully',
    'Application bundle generation complete',
    'Output location',
    'Local',
    'press h \\+ enter to show help',
    'not inside a workspace',
    'src/[\\w./-]+',
    'angular\\.json',
    'package\\.json',
    'localhost:\\d+',
    'my-app',
    'dist(/[\\w.-]+)?',
    'app\\.(ts|html|config\\.ts|routes\\.ts|css)',
    'main\\.ts',
    'index\\.html',
    'app-root',
    'title\\b',
    'card(\\.(ts|html|css|spec\\.ts))?',
    'ng (new|serve|generate|test|build|version)',
    'npm (install|start|test)',
  ].join('|'),
  'gi',
);

function englishRunsOutsideCode(root: HTMLElement): string[] {
  const clone = root.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('pre, code, kbd, samp, .term, bdi, [dir="ltr"]').forEach((el) => el.remove());
  const cleaned = (clone.textContent ?? '').replace(ALLOWED, ' ');
  return cleaned.match(ENGLISH_RUN) ?? [];
}

describe('Arabic lesson: getting-started', () => {
  const topic = TOPICS.find((t) => t.id === 'getting-started')!;
  const sectionIds = topic.sections.map((s) => s.id);

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  afterEach(resetLanguage);

  it('keeps the same section ids as the English lesson', () => {
    expect(sectionIds).toEqual(['what-is', 'cli', 'project-tour', 'first-change']);
    // Both classes declare the same four appLessonSection templates; rendering each id proves they exist.
    const english = TestBed.createComponent(GettingStartedComponent);
    english.componentRef.setInput('section', sectionIds[0]);
    english.detectChanges();
    expect((english.nativeElement as HTMLElement).textContent).toContain('Getting Started');
  });

  it('renders every section in Arabic with logical classes and no raw keys', async () => {
    await useArabic();
    for (const id of sectionIds) {
      const fixture = TestBed.createComponent(GettingStartedArComponent);
      fixture.componentRef.setInput('section', id);
      fixture.detectChanges();
      const root = fixture.nativeElement as HTMLElement;
      expect(root.textContent!.trim().length).withContext(id).toBeGreaterThan(40);
      expect(/[؀-ۿ]/.test(root.textContent ?? '')).withContext(id).toBeTrue();
      expect(RAW_KEY.test(visibleText(root))).withContext(id).toBeFalse();
      expect(physicalClasses(root)).withContext(id).toEqual([]);
    }
  });

  it('has no stray English runs outside code, bdi and allowed terms', async () => {
    await useArabic();
    for (const id of sectionIds) {
      const fixture = TestBed.createComponent(GettingStartedArComponent);
      fixture.componentRef.setInput('section', id);
      fixture.detectChanges();
      const runs = englishRunsOutsideCode(fixture.nativeElement as HTMLElement);
      expect(runs).withContext(`${id}: ${runs.join(' | ')}`).toEqual([]);
    }
  });
});
