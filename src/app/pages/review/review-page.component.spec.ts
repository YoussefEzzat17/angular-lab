import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { drillQuestion } from '../../drills/drill-questions';
import { SIGNALS_QUIZ } from '../../core/data/quizzes/signals.quiz';
import { LanguageService } from '../../core/i18n/language.service';
import { ReviewService } from '../../core/review/review.service';
import { CLOCK } from '../../core/services/clock';
import { ProfileService } from '../../core/services/profile.service';
import { ReviewPageComponent } from './review-page.component';

describe('ReviewPageComponent', () => {
  const now = new Date(2026, 11, 12, 9, 0);

  async function open() {
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: CLOCK, useValue: { now: () => now } }] });
    const fixture = TestBed.createComponent(ReviewPageComponent);
    // The first detectChanges runs ngOnInit once. Calling it again by hand made two runs race, and the later one
    // could replace the cards (and shuffle their choices again) after a test had already read them.
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    for (let i = 0; i < 200 && !root.querySelector('[data-testid=review-empty], app-quiz-question'); i++) {
      await new Promise((resolve) => setTimeout(resolve, 10));
      fixture.detectChanges();
    }
    return { fixture, root };
  }

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('angular-lab:reviews-seeded', 'true');
  });
  afterEach(() => localStorage.clear());

  it('says when nothing is due', async () => {
    const { root } = await open();
    expect(root.querySelector('[data-testid=review-empty]')!.textContent).toContain('All caught up');
  });

  it('checks an answer, explains it, moves the question on and counts the day', async () => {
    const question = SIGNALS_QUIZ.questions.find((q) => q.type === 'single')!;
    localStorage.setItem('angular-lab:reviews', JSON.stringify([
      { questionId: question.id, topicId: 'signals', level: 0, due: '2026-12-12', updatedAt: now.toISOString() },
      { questionId: 'signals-not-a-question', topicId: 'signals', level: 0, due: '2026-12-12', updatedAt: now.toISOString() },
    ]));
    const { fixture, root } = await open();

    expect(root.querySelector('[data-testid=review-progress]')!.textContent).toContain('Question 1 of 1');
    const right = [...root.querySelectorAll<HTMLInputElement>('input')].find((input) => input.value === question.correct[0])!;
    right.click();
    fixture.detectChanges();
    [...root.querySelectorAll('button')].find((b) => b.textContent!.trim() === 'Check')!.click();
    fixture.detectChanges();

    expect(root.querySelector('[data-testid=review-feedback]')!.textContent).toContain('Right.');
    expect(root.querySelector('[data-right]')!.textContent).toContain('Right answer');
    const reviews = TestBed.inject(ReviewService);
    expect(reviews.items().find((i) => i.questionId === question.id)!.level).toBe(1);
    expect(reviews.items().some((i) => i.questionId === 'signals-not-a-question')).toBeFalse();
    expect(TestBed.inject(ProfileService).streak()).toBe(1);
  });

  it('shows the question in Arabic when the language is switched on the page, in the same place', async () => {
    const question = SIGNALS_QUIZ.questions.find((q) => q.type === 'single')!;
    localStorage.setItem('angular-lab:reviews', JSON.stringify([
      { questionId: question.id, topicId: 'signals', level: 0, due: '2026-12-12', updatedAt: now.toISOString() },
    ]));
    const { fixture, root } = await open();
    const text = () => root.querySelector('app-quiz-question')!.textContent!;
    const order = () => [...root.querySelectorAll<HTMLInputElement>('input')].map((input) => input.value);
    const before = order();
    expect(text()).toContain(question.prompt);

    await TestBed.inject(LanguageService).use('ar');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(text()).not.toContain(question.prompt);
    expect(/[\u0600-\u06FF]/.test(text())).toBeTrue();
    expect(order()).toEqual(before);
  });

  describe('a drill question', () => {
    const dueDrill = () =>
      localStorage.setItem('angular-lab:reviews', JSON.stringify([
        { questionId: 'drill-no-provider', topicId: 'di', level: 0, due: '2026-12-12', updatedAt: now.toISOString() },
      ]));

    it('becomes a card in English and is not retired as "not in the quiz bank"', async () => {
      dueDrill();
      const { root } = await open();

      expect(root.querySelector('[data-testid=review-progress]')!.textContent).toContain('Question 1 of 1');
      expect(root.querySelector('app-quiz-question')!.textContent).toContain(drillQuestion('drill-no-provider', 'en')!.prompt);
      expect(TestBed.inject(ReviewService).items().map((i) => i.questionId)).toEqual(['drill-no-provider']);
    });

    it('shows the Arabic prompt after the language is switched on the page', async () => {
      dueDrill();
      const { fixture, root } = await open();
      const en = drillQuestion('drill-no-provider', 'en')!;
      const ar = drillQuestion('drill-no-provider', 'ar')!;
      const order = () => [...root.querySelectorAll<HTMLInputElement>('input')].map((input) => input.value);
      const before = order();

      await TestBed.inject(LanguageService).use('ar');
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(root.querySelector('app-quiz-question')!.textContent).toContain(ar.prompt);
      expect(root.querySelector('app-quiz-question')!.textContent).not.toContain(en.prompt);
      expect(order()).toEqual(before);
    });

    it('records a right answer on the review queue', async () => {
      dueDrill();
      const { fixture, root } = await open();
      const answer = spyOn(TestBed.inject(ReviewService), 'answer').and.callThrough();
      const correct = drillQuestion('drill-no-provider', 'en')!.correct[0];

      [...root.querySelectorAll<HTMLInputElement>('input')].find((input) => input.value === correct)!.click();
      fixture.detectChanges();
      [...root.querySelectorAll('button')].find((b) => b.textContent!.trim() === 'Check')!.click();
      fixture.detectChanges();

      expect(answer).toHaveBeenCalledOnceWith('drill-no-provider', true);
      expect(root.querySelector('[data-testid=review-feedback]')!.textContent).toContain('Right.');
    });
  });
});
