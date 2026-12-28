import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { TOPICS } from '../../core/data/topics';
import { type StudyPlan, planLessons } from '../../core/plan/study-plan';
import { CLOCK } from '../../core/services/clock';
import { FIRE_CONFETTI } from '../../core/services/gamification.service';
import { ProgressService } from '../../core/services/progress.service';
import { JourneyComponent } from './journey.component';

describe('JourneyComponent', () => {
  function setup(seed?: (progress: ProgressService) => void, plan?: StudyPlan) {
    localStorage.clear();
    if (plan) localStorage.setItem('angular-lab:study-plan:v1', JSON.stringify(plan));
    const now = new Date(2027, 0, 4, 9, 0);
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: FIRE_CONFETTI, useValue: () => undefined }, { provide: CLOCK, useValue: { now: () => now } }],
    });
    seed?.(TestBed.inject(ProgressService));
    const fixture = TestBed.createComponent(JourneyComponent);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    return { root, text: (testId: string) => root.querySelector(`[data-testid="${testId}"]`)?.textContent?.replace(/\s+/g, ' ').trim() };
  }

  afterEach(() => localStorage.clear());

  it('shows a node for every topic, linked to the topic', () => {
    const { root } = setup();

    const links = Array.from(root.querySelectorAll('[data-testid^="journey-node-"]')).map((a) => a.getAttribute('href'));

    expect(links).toEqual(TOPICS.map((t) => t.path));
  });

  it('starts at level 1 and marks the first topic as where the learner is', () => {
    const { root, text } = setup();

    expect(text('level-title')).toBe('Newcomer');
    expect(text('journey-node-' + TOPICS[0].id)).toContain('You are here');
    expect(root.textContent?.match(/You are here/g)?.length).toBe(1);
  });

  it('moves "You are here" to the next topic once the first is complete', () => {
    const { text } = setup((progress) => progress.toggleManualComplete(TOPICS[0].id));

    expect(text('journey-node-' + TOPICS[0].id)).toContain('Completed');
    expect(text('journey-node-' + TOPICS[1].id)).toContain('You are here');
  });

  it('shows XP earned in a topic and the progress toward the next level', () => {
    const { text } = setup((progress) => {
      progress.completeSection('pipes', 'builtin');
      progress.completeSection('pipes', 'custom');
    });

    expect(text('journey-node-pipes')).toContain('+20 XP');
    expect(text('xp-text')).toBe('20 XP · 20/100 to level 2');
  });

  it('lists the badges and marks the earned ones', () => {
    const { root, text } = setup((progress) => progress.completeSection('binding', 'interpolation'));

    expect(root.querySelector('[data-testid="badge-first-step"]')?.getAttribute('data-earned')).toBe('true');
    expect(root.querySelector('[data-testid="badge-graduate"]')?.getAttribute('data-earned')).toBe('false');
    expect(text('badge-count')).toBe('1 of 8 earned');
  });

  it('ends the path with the final exam as the last milestone, linking to /exam', () => {
    const { root } = setup();
    const exam = root.querySelector<HTMLAnchorElement>('[data-testid="journey-exam"]')!;
    const lastTopic = Array.from(root.querySelectorAll('[data-testid^="journey-node-"]')).pop()!;
    const firstBadge = root.querySelector('[data-testid^="badge-"]')!;

    expect(exam.tagName).toBe('A');
    expect(exam.getAttribute('href')).toBe('/exam');
    expect(exam.textContent).toContain('Final exam');
    expect(lastTopic.compareDocumentPosition(exam) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(exam.compareDocumentPosition(firstBadge) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  describe('with a study plan', () => {
    const plan = (overrides: Partial<StudyPlan> = {}): StudyPlan => ({
      pace: 8, start: '2027-01-04', from: 'fundamentals', updatedAt: '2027-01-04T08:00:00.000Z', ...overrides,
    });

    it('shows no week labels without a plan', () => {
      const { root } = setup();

      expect(root.querySelector('[data-testid^="plan-week-"]')).toBeNull();
    });

    it('shows a label before the first lesson of each week', () => {
      const { root, text } = setup(undefined, plan());
      const lessons = planLessons(plan(), TOPICS, {});

      for (let week = 1; week <= 8; week++) {
        const first = lessons.find((l) => l.week === week)!;
        const label = root.querySelector<HTMLElement>(`[data-testid="plan-week-${week}"], [data-testid="plan-week-${week}-cont"]`)!;
        expect(label).withContext(`week ${week}`).toBeTruthy();
        expect(label.nextElementSibling!.querySelector(`[data-testid="journey-node-${first.topicId}"]`)).withContext(`week ${week} sits before its first lesson`).toBeTruthy();
      }
      expect(text('plan-week-1')).toBe('Week 1 · 4–10 Jan');
      expect(text('plan-week-2')).toBe('Week 2 · 11–17 Jan');
      expect(text('plan-week-8')).toContain('· then the Capstone and the exam');
      expect(text('plan-week-1')).not.toContain('Capstone');
    });

    it('uses the dates the schedule starts on after a push', () => {
      const { text } = setup(undefined, plan({ shiftWeeks: 1 }));

      expect(text('plan-week-1')).toBe('Week 1 · 11–17 Jan');
    });

    it('leaves the lessons before the chosen world without a label', () => {
      const { root } = setup(undefined, plan({ from: 'reactivity' }));
      const before = TOPICS.filter((t) => t.group === 'fundamentals' || t.group === 'forms-navigation');

      for (const topic of before) {
        expect(root.querySelector(`[data-testid="journey-node-${topic.id}"]`)!.closest('li')!.previousElementSibling?.getAttribute('data-testid') ?? '').not.toMatch(/^plan-week-/);
      }
      expect(root.querySelector('[data-testid="plan-week-1"]')!.nextElementSibling!.querySelector('[data-testid="journey-node-' + TOPICS.find((t) => t.group === 'reactivity')!.id + '"]')).toBeTruthy();
    });

    it("repeats a week's label in the next world when the week crosses into it", () => {
      const { root } = setup(undefined, plan());
      const lessons = planLessons(plan(), TOPICS, {});
      const groupOf = (id: string) => TOPICS.find((t) => t.id === id)!.group;
      const crossing = lessons.filter((lesson, i) => i > 0 && lessons[i - 1].week === lesson.week && groupOf(lessons[i - 1].topicId) !== groupOf(lesson.topicId));

      expect(crossing.length).toBeGreaterThan(0);
      for (const lesson of crossing) {
        const label = root.querySelector<HTMLElement>(`[data-testid="plan-week-${lesson.week}-cont"]`);
        expect(label).withContext(`week ${lesson.week}`).toBeTruthy();
        expect(label!.nextElementSibling!.querySelector(`[data-testid="journey-node-${lesson.topicId}"]`)).toBeTruthy();
        expect(label!.textContent).toContain(`Week ${lesson.week} ·`);
      }
    });

    it('"You are here" follows the plan\'s next lesson', () => {
      const { root, text } = setup(undefined, plan({ from: 'reactivity' }));
      const next = TOPICS.find((t) => t.group === 'reactivity')!;

      expect(text('journey-node-' + next.id)).toContain('You are here');
      expect(text('journey-node-' + TOPICS[0].id)).not.toContain('You are here');
      expect(root.textContent?.match(/You are here/g)?.length).toBe(1);
    });

    it('shows the plan card under the level card', () => {
      const { root } = setup(undefined, plan());
      const card = root.querySelector('[data-testid="plan-title"]')!;
      const level = root.querySelector('[data-testid="level-title"]')!;
      const firstWorld = root.querySelector('[data-testid^="journey-node-"]')!;

      expect(level.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(card.compareDocumentPosition(firstWorld) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });
  });
});
