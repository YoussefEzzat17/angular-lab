import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';

import { LanguageService } from '../../core/i18n/language.service';
import type { TopicId } from '../../core/models/learning.models';
import { ProgressService } from '../../core/services/progress.service';
import { TopicOverviewComponent } from './topic-overview.component';

describe('TopicOverviewComponent', () => {
  function setup(topicId: TopicId, seed?: (progress: ProgressService) => void) {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ActivatedRoute, useValue: { snapshot: { data: { topicId } } } }],
    });
    seed?.(TestBed.inject(ProgressService));
    return render();
  }

  function render() {
    const fixture = TestBed.createComponent(TopicOverviewComponent);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    return { root, text: (testId: string) => root.querySelector(`[data-testid="${testId}"]`)?.textContent?.replace(/\s+/g, ' ').trim() };
  }

  afterEach(() => localStorage.clear());

  it('lists the optional Build it task with the sections, linked to its page', () => {
    const { root } = setup('getting-started');
    const build = root.querySelector('[data-testid="overview-build"]')!;
    expect(build.getAttribute('href')).toBe('/learn/getting-started/build');
    expect(build.textContent).toContain('Build it');
    expect(build.textContent).toContain('optional');
  });

  it('shows a beginner topic as Beginner', () => {
    expect(setup('binding').text('topic-level')).toBe('Beginner');
  });

  it('shows an advanced topic as Advanced', () => {
    expect(setup('rxjs').text('topic-level')).toBe('Advanced');
  });

  it('shows no "Before you start" box for a topic with no prerequisites', () => {
    const { root } = setup('binding');

    expect(root.querySelector('[data-testid="prerequisites"]')).toBeNull();
  });

  it('lists the prerequisites as links and marks the finished ones', () => {
    const { root, text } = setup('http', (progress) => progress.toggleManualComplete('di'));

    expect(root.querySelector('[data-testid="prereq-di"]')?.getAttribute('href')).toBe('/learn/di');
    expect(text('prereq-di')).toContain('(finished)');
    expect(text('prereq-rxjs')).toContain('(not finished yet)');
    expect(text('prerequisites')).toContain('builds on these');
  });

  it('says the learner is ready once every prerequisite is finished', () => {
    const { text } = setup('guards', (progress) => progress.toggleManualComplete('routing'));

    expect(text('prerequisites')).toContain('You have finished the topics this one builds on.');
  });

  describe('priority tags', () => {
    const chips = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>('[data-testid="priority-chip"]')];
    const line = (root: HTMLElement) => root.querySelector('[data-testid="priority-line"]')?.textContent?.replace(/\s+/g, ' ').trim();

    it('shows a chip for later and when-seen sections only', () => {
      const { root } = setup('pipes');
      const found = chips(root).map((c) => `${c.dataset['priority']}:${c.textContent!.trim()}`);
      expect(found).toEqual(['later:Later', 'when-seen:When you meet it']);
    });

    it('says to start with untagged sections when some sections can wait', () => {
      const { root } = setup('rxjs');
      expect(line(root)).toBe('Start with the sections without a tag; the others can wait.');
    });

    for (const id of ['animations', 'facade', 'i18n', 'change-detection', 'dynamic-components', 'drag-drop', 'migration'] as TopicId[]) {
      it(`says the whole lesson can wait when no concept section is now (${id})`, () => {
        const { root } = setup(id);
        expect(line(root)).toBe('This whole lesson can wait until the basics feel solid. Come back when a project needs it.');
        expect(root.textContent).not.toContain('Start with the sections without a tag');
      });
    }

    it('shows no line and no chips on a lesson where everything is now', () => {
      const { root } = setup('getting-started');
      expect(line(root)).toBeUndefined();
      expect(chips(root).length).toBe(0);
    });

    it('does not change the Start button: it still opens the first section', () => {
      const { root } = setup('animations');
      const start = [...root.querySelectorAll('a')].find((a) => a.textContent!.includes('Start'))!;
      expect(start.getAttribute('href')).toBe('/learn/animations/why');
    });

    it('uses the Arabic labels on the Arabic site', async () => {
      localStorage.clear();
      TestBed.configureTestingModule({
        providers: [provideRouter([]), { provide: ActivatedRoute, useValue: { snapshot: { data: { topicId: 'pipes' } } } }],
      });
      const language = TestBed.inject(LanguageService);
      await language.use('ar');
      try {
        const { root } = render();
        expect(chips(root).map((c) => c.textContent!.trim())).toEqual(['لاحقًا', 'عندما تقابله']);
        expect(/[\u0600-\u06FF]/.test(line(root) ?? '')).withContext('the line is in Arabic').toBeTrue();
      } finally {
        await language.use('en');
      }
    });
  });
});
