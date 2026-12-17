import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { BINDING_QUIZ } from '../../core/data/quizzes/binding.quiz';
import { LanguageService } from '../../core/i18n/language.service';
import { ProfileService } from '../../core/services/profile.service';
import { PLACEMENT_QUESTIONS, PlacementPageComponent } from './placement-page.component';

describe('PlacementPageComponent', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  async function open() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(PlacementPageComponent);
    fixture.detectChanges();
    await fixture.componentInstance.ngOnInit();
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const click = (label: string) => {
      [...root.querySelectorAll('button')].find((b) => b.textContent!.trim() === label)!.click();
      fixture.detectChanges();
    };
    return { fixture, root, click };
  }

  it('picks questions that exist, one per group', async () => {
    const { root } = await open();
    expect(root.querySelector('[data-testid=placement-progress]')!.textContent).toContain(`of ${Object.keys(PLACEMENT_QUESTIONS).length}`);
    expect(BINDING_QUIZ.questions.some((q) => q.id === PLACEMENT_QUESTIONS['fundamentals'].questionId)).toBeTrue();
  });

  it('suggests the first group not known, and marks nothing done', async () => {
    const { root, click } = await open();
    for (let i = 0; i < Object.keys(PLACEMENT_QUESTIONS).length; i++) click("I don't know");

    const result = root.querySelector('[data-testid=placement-result]')!;
    expect(result.textContent).toContain('We suggest you start with Fundamentals.');
    expect(result.querySelector('a')!.getAttribute('href')).toBe('/learn/getting-started');
    expect(result.textContent).toContain('Nothing was marked as done');
    expect(localStorage.getItem('angular-lab:progress')).toBeNull();
  });

  it('counts the where-to-start offer as done once the questions are finished, so the card does not come back', async () => {
    const { click } = await open();
    const profile = TestBed.inject(ProfileService);
    expect(profile.placementDone()).toBeFalse();

    for (let i = 0; i < Object.keys(PLACEMENT_QUESTIONS).length; i++) click("I don't know");

    expect(profile.placementDone()).toBeTrue();
  });

  it('shows the questions in Arabic when the language is switched on the page, and keeps the answer', async () => {
    const { fixture, root } = await open();
    const question = () => root.querySelector('app-quiz-question')!.textContent!;
    expect(question()).toContain('Which template binds');

    root.querySelector<HTMLInputElement>('input[type="radio"]')!.click();
    fixture.detectChanges();
    expect(root.querySelector<HTMLInputElement>('input[type="radio"]:checked')).not.toBeNull();

    await TestBed.inject(LanguageService).use('ar');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(question()).not.toContain('Which template binds');
    expect(/[\u0600-\u06FF]/.test(question())).toBeTrue();
    expect(root.querySelector<HTMLInputElement>('input[type="radio"]:checked')).not.toBeNull();
  });
});
