import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { TOPICS } from '../../core/data/topics';
import { ProgressService } from '../../core/services/progress.service';
import { LessonTabsComponent } from './lesson-tabs.component';

describe('LessonTabsComponent', () => {
  const topic = TOPICS.find((t) => t.id === 'getting-started')!;

  function setup(active: string, seed?: (progress: ProgressService) => void) {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    seed?.(TestBed.inject(ProgressService));
    const fixture = TestBed.createComponent(LessonTabsComponent);
    fixture.componentRef.setInput('topicId', topic.id);
    fixture.componentRef.setInput('active', active);
    fixture.detectChanges();
    return { fixture, root: fixture.nativeElement as HTMLElement };
  }

  afterEach(() => {
    document.querySelectorAll('.tip-panel').forEach((tip) => tip.remove());
    localStorage.clear();
  });

  it('marks Build it as the current tab on the Build it page', () => {
    const { root } = setup('build');
    expect(root.querySelector('[data-testid="build-tab"]')!.getAttribute('aria-current')).toBe('step');
    expect(root.querySelector('[aria-current="step"][data-section-tab]')).toBeNull();
  });

  it('marks the quiz as the current tab on the quiz page', () => {
    const { root } = setup('quiz', (p) => topic.sections.forEach((s) => p.completeSection(topic.id, s.id)));
    expect(root.querySelector('[data-testid="quiz-tab"]')!.getAttribute('aria-current')).toBe('step');
    expect(root.querySelector('[data-testid="build-tab"]')!.getAttribute('aria-current')).toBeNull();
  });

  it('lists the sections, then Build it, then the quiz', () => {
    const { root } = setup(topic.sections[0].id);
    const labels = [...root.querySelectorAll('nav li')].map((li) => li.textContent!.replace(/\s+/g, ' ').trim());
    expect(labels.length).toBe(topic.sections.length + 2);
    expect(labels.at(-2)).toContain('Build it');
    expect(labels.at(-1)).toContain('Quiz');
  });

  it('explains the locked quiz in a tip on hover (after a short wait): progress, sections left and the next one', async () => {
    const { root } = setup(topic.sections[0].id, (p) => p.completeSection(topic.id, topic.sections[0].id));
    const locked = root.querySelector<HTMLElement>('[data-testid="quiz-tab-locked"]')!;

    locked.dispatchEvent(new MouseEvent('mouseenter'));
    await new Promise((resolve) => setTimeout(resolve, 350));
    const tip = document.querySelector<HTMLElement>('.tip-panel')!;

    expect(tip.getAttribute('role')).toBe('tooltip');
    expect(locked.getAttribute('aria-describedby')).toBe(tip.id);
    const text = tip.textContent!.replace(/\s+/g, ' ');
    expect(text).toContain(`1 of ${topic.sections.length} sections done`);
    expect(text).toContain(`Finish ${topic.sections.length - 1} more sections to unlock the quiz`);
    expect(text).toContain(`Next: ${topic.sections[1].title}`);
  });

  it('opens the same tip from the keyboard, and closes it with Escape', () => {
    const { root } = setup(topic.sections[0].id);
    const locked = root.querySelector<HTMLElement>('[data-testid="quiz-tab-locked"]')!;
    expect(locked.tabIndex).toBe(0);

    locked.dispatchEvent(new FocusEvent('focusin'));
    expect(document.querySelector('.tip-panel')).not.toBeNull();

    locked.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(locked.getAttribute('aria-describedby')).toBeNull();
  });
});
