import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { AnalyticsService } from '../core/analytics/analytics.service';
import { LanguageService } from '../core/i18n/language.service';
import { RAW_KEY, physicalClasses, resetLanguage, useArabic, visibleText } from '../testing/arabic';
import { auditArabicScreen } from '../testing/arabic-audit';
import { fakeAttempt, fakeQuestion, fakeResult } from '../testing/exam-fixtures';
import { AttemptPageComponent } from './attempt-page.component';
import { STEADY_NOW } from './exam-clock';
import { ExamApiError, ExamApiService } from './exam-api.service';
import type { AttemptView } from './exam.models';

const MIN = 60_000;

describe('AttemptPageComponent', () => {
  beforeEach(() => {
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date('2026-12-05T10:00:00Z'));
    sessionStorage.clear();
  });
  afterEach(() => {
    jasmine.clock().uninstall();
    resetLanguage();
    sessionStorage.clear();
  });

  let fixture: ComponentFixture<AttemptPageComponent>;
  let el: HTMLElement;
  let api: { attempt: jasmine.Spy; saveAnswer: jasmine.Spy; submit: jasmine.Spy };
  let analytics: { track: jasmine.Spy };
  let navigate: jasmine.Spy;

  const text = () => el.textContent!.replace(/[\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim();
  const q = <T extends HTMLElement>(testId: string) => el.querySelector<T>(`[data-testid="${testId}"]`);
  const all = <T extends HTMLElement>(selector: string) => Array.from(el.querySelectorAll<T>(selector));
  const navItems = () => all<HTMLButtonElement>('[data-testid="nav-item"]');
  const radios = () => all<HTMLInputElement>('input[type="radio"]');

  /** Not `whenStable()`: the countdown always has a timer running, so the page is never "stable". */
  const settle = async () => {
    fixture.detectChanges();
    for (let i = 0; i < 12; i++) await Promise.resolve();
    fixture.detectChanges();
  };
  const advance = async (ms: number) => {
    jasmine.clock().tick(ms);
    await settle();
  };

  async function create(attempt: AttemptView | ExamApiError = fakeAttempt(3)) {
    api = { attempt: jasmine.createSpy('attempt'), saveAnswer: jasmine.createSpy('saveAnswer').and.resolveTo(undefined), submit: jasmine.createSpy('submit').and.resolveTo(fakeResult()) };
    if (attempt instanceof ExamApiError) api.attempt.and.rejectWith(attempt);
    else api.attempt.and.resolveTo(attempt);
    analytics = { track: jasmine.createSpy('track') };
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ExamApiService, useValue: api }, { provide: AnalyticsService, useValue: analytics }, { provide: STEADY_NOW, useValue: () => Date.now() }],
    });
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    fixture = TestBed.createComponent(AttemptPageComponent);
    fixture.componentRef.setInput('id', 'attempt-1');
    el = fixture.nativeElement;
    await settle();
  }

  it('loads the attempt and shows question 1 of the total, its group and its type', async () => {
    await create(fakeAttempt(50));
    expect(api.attempt).toHaveBeenCalledOnceWith('attempt-1');
    expect(text()).toContain('Question 1 of 50');
    expect(q('question-group')!.textContent).toContain('Reactivity');
    expect(q('question-type')!.textContent).toContain('Multiple choice');
    expect(text()).toContain('English prompt 1');
    expect(navItems().length).toBe(50);
  });

  it('shows only what the server sent: nothing on the page can tell a right answer', async () => {
    await create(fakeAttempt(3));
    expect(el.innerHTML).not.toMatch(/correct|explanation|answer key|isCorrect/i);
  });

  it('choosing an answer saves it once and says Saved', async () => {
    await create();
    radios()[2].click();
    await settle();
    expect(api.saveAnswer).toHaveBeenCalledOnceWith('attempt-1', 0, [2]);
    expect(q('question-save')!.textContent).toContain('Saved');
    expect(radios()[2].checked).toBeTrue();
  });

  it('a save that fails says "Not saved, retrying" and then Saved when the retry gets through', async () => {
    await create();
    api.saveAnswer.and.rejectWith(new ExamApiError(0, 'unreachable'));
    radios()[1].click();
    await settle();
    expect(q('question-save')!.textContent).toContain('Not saved, retrying');
    expect(radios()[1].checked).toBeTrue();

    api.saveAnswer.and.resolveTo(undefined);
    await advance(1_000);
    expect(api.saveAnswer).toHaveBeenCalledTimes(2);
    expect(q('question-save')!.textContent).toContain('Saved');
  });

  it('a question with several answers shows checkboxes and "Choose all that apply"', async () => {
    await create(fakeAttempt(3, { questions: [fakeQuestion(0, { type: 'multi' }), fakeQuestion(1), fakeQuestion(2)] }));
    expect(all('input[type="checkbox"]').length).toBe(4);
    expect(text()).toContain('Choose all that apply');
  });

  it('shows the code of a bug question with line numbers', async () => {
    await create(fakeAttempt(2, { questions: [fakeQuestion(0, { type: 'bug', code: 'a();\nb();' }), fakeQuestion(1)] }));
    expect(all('[data-testid="question-line-number"]').map((n) => n.textContent!.trim())).toEqual(['1', '2']);
  });

  it('what the server already saved shows as answered after a reload', async () => {
    await create(fakeAttempt(3, { answers: { '0': [2], '2': [0] } }));
    expect(radios()[2].checked).toBeTrue();
    expect(navItems().map((b) => b.dataset['answered'])).toEqual(['true', 'false', 'true']);
  });

  it('the navigator marks the current, answered and flagged questions and jumps to a question', async () => {
    await create(fakeAttempt(3));
    expect(navItems().map((b) => b.dataset['current'])).toEqual(['true', 'false', 'false']);
    expect(navItems()[0].getAttribute('aria-current')).toBe('true');

    radios()[0].click();
    q<HTMLButtonElement>('question-flag')!.click();
    await settle();
    expect(navItems()[0].dataset['answered']).toBe('true');
    expect(navItems()[0].dataset['flagged']).toBe('true');
    expect(navItems()[1].dataset['flagged']).toBe('false');
    expect(navItems()[0].getAttribute('aria-label')).toContain('answered');
    expect(navItems()[0].getAttribute('aria-label')).toContain('flagged');

    navItems()[2].click();
    await settle();
    expect(text()).toContain('Question 3 of 3');
    expect(text()).toContain('English prompt 3');
    expect(navItems()[2].dataset['current']).toBe('true');
  });

  it('Next and Previous move one question and stop at the ends', async () => {
    await create(fakeAttempt(2));
    const prev = q<HTMLButtonElement>('attempt-prev')!;
    const next = q<HTMLButtonElement>('attempt-next')!;
    expect(prev.disabled).toBeTrue();
    next.click();
    await settle();
    expect(text()).toContain('Question 2 of 2');
    expect(next.disabled).toBeTrue();
    prev.click();
    await settle();
    expect(text()).toContain('Question 1 of 2');
  });

  it('keeps a flag after a refresh of the page', async () => {
    await create(fakeAttempt(3));
    navItems()[1].click();
    await settle();
    q<HTMLButtonElement>('question-flag')!.click();
    await settle();
    fixture.destroy();
    TestBed.resetTestingModule();
    await create(fakeAttempt(3));
    expect(navItems().map((b) => b.dataset['flagged'])).toEqual(['false', 'true', 'false']);
  });

  it('opens on the same question after a refresh of the page', async () => {
    await create(fakeAttempt(3));
    q<HTMLButtonElement>('attempt-next')!.click();
    q<HTMLButtonElement>('attempt-next')!.click();
    await settle();
    expect(text()).toContain('Question 3 of 3');
    fixture.destroy();
    TestBed.resetTestingModule();
    await create(fakeAttempt(3));
    expect(text()).toContain('Question 3 of 3');
    expect(text()).toContain('English prompt 3');
  });

  it('the language switch shows the same questions in Arabic without asking the server again', async () => {
    await create();
    radios()[1].click();
    await settle();
    q<HTMLButtonElement>('language-switch')!.click();
    // The Arabic bundle is a lazy import, which takes real time: wait for it the way the app does.
    await TestBed.inject(LanguageService).use('ar');
    await settle();
    expect(text()).toContain('سؤال عربي 1');
    expect(text()).not.toContain('English prompt 1');
    expect(radios()[1].checked).toBeTrue();
    expect(api.attempt).toHaveBeenCalledTimes(1);
  });

  describe('the clock', () => {
    it('shows the time left by the server clock, even when the device clock is 10 minutes ahead', async () => {
      const now = Date.now();
      // The server says it is 09:50 on its clock and gives 75 minutes; this device reads 10:00.
      await create(fakeAttempt(3, { serverNow: new Date(now - 10 * MIN).toISOString(), deadline: new Date(now - 10 * MIN + 75 * MIN).toISOString() }));
      expect(q('exam-timer')!.textContent).toContain('1:15:00');
    });

    it('counts down', async () => {
      await create(fakeAttempt(3, { minutes: 30 }));
      expect(q('exam-timer')!.textContent).toContain('30:00');
      await advance(65_000);
      expect(q('exam-timer')!.textContent).toContain('28:55');
    });

    it('is calm above 10 minutes, amber under 10, red under 1, and announces each change once', async () => {
      await create(fakeAttempt(3, { minutes: 12 }));
      const timer = q('exam-timer')!;
      expect(timer.dataset['urgency']).toBe('normal');
      expect(q('timer-announce')!.textContent!.trim()).toBe('');
      expect(q('timer-announce')!.getAttribute('aria-live')).toBe('polite');

      await advance(2 * MIN + 1_000);
      expect(timer.dataset['urgency']).toBe('amber');
      expect(q('timer-announce')!.textContent).toContain('10 minutes left');

      await advance(9 * MIN);
      expect(timer.dataset['urgency']).toBe('red');
      expect(q('timer-announce')!.textContent).toContain('One minute left');
    });
  });

  describe('submitting', () => {
    it('Submit asks first and says how many questions have no answer and how many are flagged', async () => {
      await create(fakeAttempt(3));
      radios()[0].click();
      navItems()[1].click();
      await settle();
      q<HTMLButtonElement>('question-flag')!.click();
      q<HTMLButtonElement>('attempt-submit')!.click();
      await settle();
      expect(q('attempt-confirm')).not.toBeNull();
      expect(q('confirm-unanswered')!.textContent).toContain('2 questions have no answer');
      expect(q('confirm-flagged')!.textContent).toContain('One question is flagged');
      expect(api.submit).not.toHaveBeenCalled();
    });

    it('says so when every question is answered and none is flagged', async () => {
      await create(fakeAttempt(1));
      radios()[0].click();
      await settle();
      q<HTMLButtonElement>('attempt-submit')!.click();
      await settle();
      expect(q('confirm-unanswered')!.textContent).toContain('You answered every question');
      expect(q('confirm-flagged')).toBeNull();
    });

    it('"Keep working" closes the question without submitting', async () => {
      await create();
      q<HTMLButtonElement>('attempt-submit')!.click();
      await settle();
      q<HTMLButtonElement>('confirm-keep')!.click();
      await settle();
      expect(q('attempt-confirm')).toBeNull();
      expect(api.submit).not.toHaveBeenCalled();
    });

    it('"Yes, submit" submits once, records it and opens the result', async () => {
      await create();
      radios()[0].click();
      await settle();
      q<HTMLButtonElement>('attempt-submit')!.click();
      await settle();
      const yes = q<HTMLButtonElement>('confirm-yes')!;
      yes.click();
      yes.click();
      await settle();
      expect(api.submit).toHaveBeenCalledOnceWith('attempt-1');
      expect(analytics.track).toHaveBeenCalledOnceWith('exam_submitted', 'final-exam');
      expect(navigate).toHaveBeenCalledOnceWith(['/exam', 'result', 'attempt-1'], { replaceUrl: true });
    });

    it('a failed submit says so, stays on the exam and works when tried again', async () => {
      await create();
      api.submit.and.rejectWith(new ExamApiError(0, 'unreachable'));
      q<HTMLButtonElement>('attempt-submit')!.click();
      await settle();
      q<HTMLButtonElement>('confirm-yes')!.click();
      await settle();
      expect(q('attempt-submit-error')!.textContent).toContain('could not send your answers');
      expect(navigate).not.toHaveBeenCalled();

      api.submit.and.resolveTo(fakeResult());
      q<HTMLButtonElement>('confirm-yes')!.click();
      await settle();
      expect(navigate).toHaveBeenCalledOnceWith(['/exam', 'result', 'attempt-1'], { replaceUrl: true });
    });

    it('when the time reaches zero it submits by itself, once, and opens the result', async () => {
      await create(fakeAttempt(3, { minutes: 1 }));
      radios()[0].click();
      await advance(MIN + 1_000);
      expect(q('attempt-timeup')).not.toBeNull();
      expect(api.submit).toHaveBeenCalledTimes(1);
      await advance(30_000);
      expect(api.submit).toHaveBeenCalledTimes(1);
      expect(analytics.track).toHaveBeenCalledOnceWith('exam_submitted', 'final-exam');
      expect(navigate).toHaveBeenCalledOnceWith(['/exam', 'result', 'attempt-1'], { replaceUrl: true });
    });

    it('if the automatic submit cannot get through it says so and offers to try again', async () => {
      await create(fakeAttempt(3, { minutes: 1 }));
      api.submit.and.rejectWith(new ExamApiError(0, 'unreachable'));
      await advance(MIN + 1_000);
      expect(q('attempt-submit-error')).not.toBeNull();
      api.submit.and.resolveTo(fakeResult());
      q<HTMLButtonElement>('attempt-submit-again')!.click();
      await settle();
      expect(navigate).toHaveBeenCalledOnceWith(['/exam', 'result', 'attempt-1'], { replaceUrl: true });
    });

    it('when the server says the time is over while saving, it submits and opens the result', async () => {
      await create();
      api.saveAnswer.and.rejectWith(new ExamApiError(409, 'expired', { attemptId: 'attempt-1' }));
      radios()[0].click();
      await settle();
      await settle();
      expect(api.submit).toHaveBeenCalledTimes(1);
      expect(navigate).toHaveBeenCalledOnceWith(['/exam', 'result', 'attempt-1'], { replaceUrl: true });
    });
  });

  describe('leaving for the site', () => {
    it('the logo asks first and shows the time left, because the clock keeps running', async () => {
      await create(fakeAttempt(3, { minutes: 30 }));
      const go = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
      q<HTMLButtonElement>('attempt-home')!.click();
      await settle();
      expect(q('attempt-leave')).not.toBeNull();
      expect(q('leave-time')!.textContent).toContain('30:00');
      expect(text()).toContain('the clock keeps running');
      expect(go).not.toHaveBeenCalled();
    });

    it('"Stay in the exam" and Escape close the question and the exam goes on', async () => {
      await create();
      const go = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
      q<HTMLButtonElement>('attempt-home')!.click();
      await settle();
      q<HTMLButtonElement>('leave-stay')!.click();
      await settle();
      expect(q('attempt-leave')).toBeNull();
      q<HTMLButtonElement>('attempt-home')!.click();
      await settle();
      q('attempt-leave')!.querySelector('[role="alertdialog"]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await settle();
      expect(q('attempt-leave')).toBeNull();
      expect(go).not.toHaveBeenCalled();
    });

    it('"Leave for now" goes to the home page and does not submit', async () => {
      await create();
      const go = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
      q<HTMLButtonElement>('attempt-home')!.click();
      await settle();
      q<HTMLButtonElement>('leave-go')!.click();
      await settle();
      expect(go).toHaveBeenCalledOnceWith('/');
      expect(api.submit).not.toHaveBeenCalled();
    });

    it('is said in Arabic with no raw keys', async () => {
      await create();
      await useArabic();
      TestBed.inject(LanguageService);
      q<HTMLButtonElement>('attempt-home')!.click();
      await settle();
      expect(text()).toContain('هل تريد مغادرة الامتحان؟');
      expect(text()).toContain('الوقت المتبقي');
      expect(RAW_KEY.test(visibleText(el))).toBeFalse();
    });
  });

  describe('when the attempt cannot be opened', () => {
    it('an attempt that is already graded goes straight to its result', async () => {
      await create(new ExamApiError(409, 'graded', { attemptId: 'attempt-9' }));
      expect(navigate).toHaveBeenCalledOnceWith(['/exam', 'result', 'attempt-9'], { replaceUrl: true });
    });

    it('an attempt whose time is over goes to its result too', async () => {
      await create(new ExamApiError(409, 'expired', { attemptId: 'attempt-1' }));
      expect(navigate).toHaveBeenCalledOnceWith(['/exam', 'result', 'attempt-1'], { replaceUrl: true });
    });

    it('a lost connection says so and can be tried again', async () => {
      await create(new ExamApiError(0, 'unreachable'));
      expect(q('attempt-load-error')!.textContent).toContain('could not reach the server');
      api.attempt.and.resolveTo(fakeAttempt(3));
      q<HTMLButtonElement>('attempt-retry')!.click();
      await settle();
      expect(text()).toContain('English prompt 1');
      expect(q('attempt-load-error')).toBeNull();
    });

    it('an attempt that is not found (or is someone else\'s) says so and links back to the exam page', async () => {
      await create(new ExamApiError(404, 'not_found'));
      expect(q('attempt-load-error')!.textContent).toContain('could not find this exam');
      expect(q<HTMLAnchorElement>('attempt-back')!.getAttribute('href')).toBe('/exam');
    });

    it('a signed-out learner is sent to sign in and back to the exam page', async () => {
      await create(new ExamApiError(401, 'unauthorized'));
      const link = q<HTMLAnchorElement>('attempt-signin')!;
      const url = new URL(link.getAttribute('href')!, 'http://x');
      expect(url.pathname).toBe('/login');
      expect(url.searchParams.get('returnUrl')).toBe('/exam');
    });
  });

  it('draws the whole exam screen in Arabic: logical positioning, no raw keys, no stray English', async () => {
    await create(fakeAttempt(4, { minutes: 5, answers: { '0': [1] } }));
    q<HTMLButtonElement>('question-flag')!.click();
    q<HTMLButtonElement>('attempt-submit')!.click();
    await settle();
    await useArabic();
    TestBed.inject(LanguageService);
    await settle();
    expect(q('attempt-confirm')).not.toBeNull();
    expect(text()).toContain('سؤال واحد عليه علامة للمراجعة');
    expect(text()).toContain('3 أسئلة بلا إجابة');
    q<HTMLButtonElement>('confirm-keep')!.click();
    await settle();
    const shown = visibleText(el);
    expect(RAW_KEY.test(shown)).withContext(shown).toBeFalse();
    expect(physicalClasses(el)).toEqual([]);
    const audit = auditArabicScreen(el);
    expect(audit.englishRuns).withContext(audit.englishRuns.join(' | ')).toEqual([]);
    expect(audit.directionMix).withContext(audit.directionMix.join(' | ')).toEqual([]);
  });
});
