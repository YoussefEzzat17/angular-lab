import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { TOPICS } from '../core/data/topics';
import { LanguageService } from '../core/i18n/language.service';
import { FIRE_CONFETTI } from '../core/services/gamification.service';
import { RAW_KEY, physicalClasses, resetLanguage, useArabic, visibleText } from '../testing/arabic';
import { auditArabicScreen } from '../testing/arabic-audit';
import { fakeResult } from '../testing/exam-fixtures';
import { ExamApiError, ExamApiService } from './exam-api.service';
import type { ExamResult } from './exam.models';
import { ResultPageComponent } from './result-page.component';

const HOUR = 3_600_000;
const signals = TOPICS.find((t) => t.id === 'signals')!;
const binding = TOPICS.find((t) => t.id === 'binding')!;

const GROUPS = [
  { groupId: 'fundamentals', correct: 6, total: 10, percent: 60 },
  { groupId: 'reactivity', correct: 9, total: 10, percent: 90 },
  { groupId: 'quality', correct: 0, total: 5, percent: 0 },
];

describe('ResultPageComponent', () => {
  beforeEach(() => {
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date('2026-12-05T18:00:00Z'));
  });
  afterEach(() => {
    jasmine.clock().uninstall();
    resetLanguage();
  });

  let fixture: ComponentFixture<ResultPageComponent>;
  let el: HTMLElement;
  let api: { result: jasmine.Spy };
  let confetti: jasmine.Spy;

  const text = () => el.textContent!.replace(/[\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim();
  const q = <T extends HTMLElement>(testId: string) => el.querySelector<T>(`[data-testid="${testId}"]`);
  const all = <T extends HTMLElement>(testId: string) => Array.from(el.querySelectorAll<T>(`[data-testid="${testId}"]`));
  const settle = async () => {
    fixture.detectChanges();
    for (let i = 0; i < 12; i++) await Promise.resolve();
    fixture.detectChanges();
  };

  async function create(result: ExamResult | ExamApiError) {
    api = { result: jasmine.createSpy('result') };
    if (result instanceof ExamApiError) api.result.and.rejectWith(result);
    else api.result.and.resolveTo(result);
    confetti = jasmine.createSpy('confetti');
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: ExamApiService, useValue: api }, { provide: FIRE_CONFETTI, useValue: confetti }] });
    fixture = TestBed.createComponent(ResultPageComponent);
    fixture.componentRef.setInput('id', 'attempt-1');
    el = fixture.nativeElement;
    await settle();
  }

  const failed = (overrides: Partial<ExamResult> = {}) =>
    fakeResult({
      percent: 62,
      correctCount: 31,
      total: 50,
      passed: false,
      nextAttemptAt: new Date(Date.now() + 24 * HOUR).toISOString(),
      breakdown: {
        groups: GROUPS,
        study: [
          { topicId: 'signals', sectionIds: [signals.sections[0].id, signals.sections[1].id], missed: 3 },
          { topicId: 'binding', sectionIds: [binding.sections[0].id], missed: 1 },
        ],
      },
      ...overrides,
    });

  it('asks for the result of the attempt in the route', async () => {
    await create(failed());
    expect(api.result).toHaveBeenCalledOnceWith('attempt-1');
  });

  it('a pass with distinction: the score, "With distinction" and a link to the certificate', async () => {
    await create(fakeResult({ percent: 92, correctCount: 46, total: 50, passed: true, distinction: true, certificateId: 'AL-7K2M-9QXD' }));
    expect(q('result-score')!.textContent).toContain('92%');
    expect(text()).toContain('46 of 50 questions correct');
    expect(text()).toContain('You passed');
    expect(q('result-distinction')!.textContent).toContain('With distinction');
    expect(q<HTMLAnchorElement>('result-certificate')!.getAttribute('href')).toBe('/certificate/AL-7K2M-9QXD');
    expect(q('result-cooldown')).toBeNull();
  });

  it('a pass below distinction says so without the distinction badge', async () => {
    await create(fakeResult({ percent: 78, passed: true, distinction: false, certificateId: 'AL-1111-2222' }));
    expect(text()).toContain('You passed');
    expect(q('result-distinction')).toBeNull();
    expect(q('result-certificate')).not.toBeNull();
  });

  it('a fail: the score, how long to wait, and no certificate link', async () => {
    await create(failed());
    expect(q('result-score')!.textContent).toContain('62%');
    expect(text()).toContain('Not passed this time');
    expect(q('result-certificate')).toBeNull();
    expect(q('result-cooldown')!.textContent).toContain('Next attempt in');
    expect(q('result-cooldown')!.textContent).toContain('1d');
    expect(q('result-cooldown')!.textContent).toContain('6 December 2026');
  });

  it('when the wait is over it says the learner can try again and links to the exam page', async () => {
    await create(failed({ nextAttemptAt: new Date(Date.now() - HOUR).toISOString() }));
    expect(q('result-cooldown')!.textContent).toContain('You can take the exam again now');
    expect(q<HTMLAnchorElement>('result-again')!.getAttribute('href')).toBe('/exam');
  });

  it('shows a bar for every group of the course, scaled by its percent', async () => {
    await create(failed());
    const rows = all('result-group');
    expect(rows.length).toBe(3);
    expect(rows[0].textContent).toContain('Fundamentals');
    expect(rows[0].textContent).toContain('6 of 10');
    expect(rows[1].textContent).toContain('Reactivity');
    const scales = all('result-bar').map((bar) => bar.style.getPropertyValue('--fill'));
    expect(scales).toEqual(['0.6', '0.9', '0']);
  });

  it('celebrates a pass with confetti once, and a fail not at all', async () => {
    localStorage.removeItem('angular-lab:exam-celebrated:attempt-1');
    await create(failed());
    expect(confetti).not.toHaveBeenCalled();
    TestBed.resetTestingModule();

    await create(failed({ passed: true }));
    expect(confetti).toHaveBeenCalledTimes(1);
    TestBed.resetTestingModule();

    await create(failed({ passed: true }));
    expect(confetti).not.toHaveBeenCalled();
    localStorage.removeItem('angular-lab:exam-celebrated:attempt-1');
  });

  it('lists the topics to study, with links to the sections that were missed', async () => {
    await create(failed());
    const topics = all('result-study');
    expect(topics.length).toBe(2);
    expect(topics[0].textContent).toContain('Signals');
    expect(topics[0].textContent).toContain('3 questions missed');
    expect(topics[1].textContent).toContain('One question missed');
    const links = Array.from(topics[0].querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(links).toEqual([`/learn/signals/${signals.sections[0].id}`, `/learn/signals/${signals.sections[1].id}`]);
    expect(topics[0].querySelector('a')!.textContent).toContain(signals.sections[0].title);
  });

  it('shows at most five topics to study', async () => {
    const study = TOPICS.slice(0, 8).map((t) => ({ topicId: t.id, sectionIds: [t.sections[0].id], missed: 1 }));
    await create(failed({ breakdown: { groups: GROUPS, study } }));
    expect(all('result-study').length).toBe(5);
  });

  it('leaves out a topic the course does not have, rather than a broken link', async () => {
    await create(failed({ breakdown: { groups: GROUPS, study: [{ topicId: 'no-such-topic', sectionIds: ['x'], missed: 2 }] } }));
    expect(all('result-study').length).toBe(0);
    expect(q('result-study-list')).toBeNull();
  });

  it('never shows a question, a choice or an answer', async () => {
    await create(failed());
    expect(el.querySelectorAll('input, textarea, pre, code').length).toBe(0);
    expect(text()).not.toMatch(/correct answer|explanation|English prompt/i);
  });

  describe('when the result cannot be shown', () => {
    it('an exam still in progress says so and links back to it', async () => {
      await create(new ExamApiError(409, 'in_progress', { attemptId: 'attempt-1' }));
      expect(q('result-error')!.textContent).toContain('still in progress');
      expect(q<HTMLAnchorElement>('result-resume')!.getAttribute('href')).toBe('/exam/attempt/attempt-1');
    });

    it('a result that is not found (or belongs to another account) links back to the exam page', async () => {
      await create(new ExamApiError(404, 'not_found'));
      expect(q('result-error')!.textContent).toContain('could not find this result');
      expect(q<HTMLAnchorElement>('result-back')!.getAttribute('href')).toBe('/exam');
    });

    it('a lost connection can be tried again', async () => {
      await create(new ExamApiError(0, 'unreachable'));
      expect(q('result-error')!.textContent).toContain('could not reach the server');
      api.result.and.resolveTo(failed());
      q<HTMLButtonElement>('result-retry')!.click();
      await settle();
      expect(q('result-score')).not.toBeNull();
      expect(q('result-error')).toBeNull();
    });

    it('a signed-out learner is sent to sign in and back to the exam page', async () => {
      await create(new ExamApiError(401, 'unauthorized'));
      const url = new URL(q<HTMLAnchorElement>('result-signin')!.getAttribute('href')!, 'http://x');
      expect(url.pathname).toBe('/login');
      expect(url.searchParams.get('returnUrl')).toBe('/exam');
    });
  });

  it('draws the whole result in Arabic: group names, topic titles, logical positioning, no raw keys, no stray English', async () => {
    await create(failed());
    await useArabic();
    TestBed.inject(LanguageService);
    await settle();
    expect(el.querySelector('h1')!.textContent).toContain('نتيجتك');
    expect(all('result-group')[0].textContent).not.toContain('Fundamentals');
    expect(all('result-study')[0].textContent).toContain('أخطأت');
    const shown = visibleText(el);
    expect(RAW_KEY.test(shown)).withContext(shown).toBeFalse();
    expect(physicalClasses(el)).toEqual([]);
    const audit = auditArabicScreen(el);
    expect(audit.englishRuns).withContext(audit.englishRuns.join(' | ')).toEqual([]);
    expect(audit.directionMix).withContext(audit.directionMix.join(' | ')).toEqual([]);
  });
});
