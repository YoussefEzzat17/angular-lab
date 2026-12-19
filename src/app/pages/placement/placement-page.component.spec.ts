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

  it('explains each answer in the result: the question, what was chosen, the right answer and why', async () => {
    const { fixture, root, click } = await open();
    const first = BINDING_QUIZ.questions.find((q) => q.id === PLACEMENT_QUESTIONS['fundamentals'].questionId)!;
    const wrong = first.choices.find((c) => !first.correct.includes(c.id))!;
    // Answer the first question wrong, then skip the rest.
    [...root.querySelectorAll<HTMLInputElement>('input[type="radio"]')].find((r) => r.value === wrong.id)!.click();
    fixture.detectChanges();
    click('Next question');
    for (let i = 1; i < Object.keys(PLACEMENT_QUESTIONS).length; i++) click("I don't know");

    const row = root.querySelector('[data-group="fundamentals"] [data-testid=placement-explanation]')!;
    expect(row.textContent).toContain(first.prompt);
    expect(row.textContent).toContain(`Your answer: ${wrong.text}`);
    const right = first.choices.filter((c) => first.correct.includes(c.id)).map((c) => c.text).join(', ');
    expect(row.textContent).toContain(`The right answer: ${right}`);
    expect(row.textContent).toContain(first.explanation);

    const skipped = root.querySelector('[data-group="quality"] [data-testid=placement-explanation]')!;
    expect(skipped.textContent).toContain("Your answer: I don't know");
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
