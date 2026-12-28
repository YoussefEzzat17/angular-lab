import { computed, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { AnalyticsService } from '../core/analytics/analytics.service';
import { LanguageService } from '../core/i18n/language.service';
import { auditArabicScreen } from '../testing/arabic-audit';
import { RAW_KEY, physicalClasses, resetLanguage, useArabic, visibleText } from '../testing/arabic';
import { Account, AccountService, SLOW_AFTER_MS } from '../core/auth/account.service';
import { ExamApiError, ExamApiService } from './exam-api.service';
import { STEADY_NOW } from './exam-clock';
import { ExamPageComponent } from './exam-page.component';
import type { ExamStatus } from './exam.models';

class FakeAccount {
  readonly ready = signal(true);
  readonly waking = signal(false);
  readonly user = signal<Account | null>({ id: '1', email: 'sara@example.com', displayName: 'Sara Ali' });
  readonly signedIn = computed(() => this.user() !== null);
  readonly name = computed(() => this.user()?.displayName ?? '');
}

const MIN = 60_000;
const HOUR = 60 * MIN;

/** A status the server could send, with the clock at "now" so countdowns have something to count. */
function status(overrides: Partial<ExamStatus> = {}): ExamStatus {
  return {
    available: true,
    canStart: true,
    cooldownUntil: null,
    openAttempt: null,
    lastResult: null,
    certificates: [],
    serverNow: new Date().toISOString(),
    rules: { questions: 50, minutes: 75, passPercent: 70, distinctionPercent: 90 },
    ...overrides,
  };
}

describe('ExamPageComponent', () => {
  afterEach(resetLanguage);

  let fixture: ComponentFixture<ExamPageComponent>;
  let el: HTMLElement;
  let account: FakeAccount;
  let api: { status: jasmine.Spy; start: jasmine.Spy };
  let analytics: { track: jasmine.Spy };
  let navigate: jasmine.Spy;

  const text = () => el.textContent!.replace(/\s+/g, ' ').trim();
  const q = <T extends HTMLElement>(testId: string) => el.querySelector<T>(`[data-testid="${testId}"]`);
  /**
   * Lets the fake API's promises finish and draws the result. Not `whenStable()`: a page with a countdown always has a
   * timer running, so it is never "stable".
   */
  const settle = async () => {
    fixture.detectChanges();
    for (let i = 0; i < 10; i++) await Promise.resolve();
    fixture.detectChanges();
  };

  async function create(current: ExamStatus | Promise<ExamStatus> | ExamApiError = status(), signedIn = true, ready = true) {
    api = { status: jasmine.createSpy('status'), start: jasmine.createSpy('start') };
    if (current instanceof ExamApiError) api.status.and.rejectWith(current);
    else api.status.and.resolveTo(current);
    analytics = { track: jasmine.createSpy('track') };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AccountService, useClass: FakeAccount },
        { provide: ExamApiService, useValue: api },
        { provide: AnalyticsService, useValue: analytics },
        // A frozen steady clock: the countdown shows exactly what the server said, however slow this machine is.
        { provide: STEADY_NOW, useValue: () => 0 },
      ],
    });
    account = TestBed.inject(AccountService) as unknown as FakeAccount;
    if (!signedIn) account.user.set(null);
    account.ready.set(ready);
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    fixture = TestBed.createComponent(ExamPageComponent);
    el = fixture.nativeElement;
    fixture.detectChanges();
    await settle();
  }

  const type = (value: string) => {
    const input = q<HTMLInputElement>('exam-name')!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  };
  const submitName = async () => {
    q<HTMLFormElement>('exam-name-form')!.dispatchEvent(new Event('submit'));
    await settle();
  };

  it('guest: shows the rules and a link to sign in that comes back here, and never calls the API', async () => {
    await create(status(), false);
    expect(api.status).not.toHaveBeenCalled();
    expect(text()).toContain('50 questions');
    expect(text()).toContain('75 minutes');
    expect(text()).toContain('70%');
    const link = q<HTMLAnchorElement>('exam-signin')!;
    const url = new URL(link.getAttribute('href')!, 'http://x');
    expect(url.pathname).toBe('/login');
    expect(url.searchParams.get('returnUrl')).toBe('/exam');
    expect(q('exam-start')).toBeNull();
  });

  it('shows the numbers the server sends, not fixed ones', async () => {
    await create(status({ rules: { questions: 40, minutes: 60, passPercent: 65, distinctionPercent: 85 } }));
    expect(text()).toContain('40 questions');
    expect(text()).toContain('60 minutes');
    expect(text()).toContain('65%');
  });

  it('coming soon: says so and offers no Start', async () => {
    await create(status({ available: false, canStart: false }));
    expect(q('exam-soon')!.textContent).toContain('Coming soon');
    expect(q('exam-start')).toBeNull();
  });

  it('can start: Start opens the name step, pre-filled with the account name when it is in Latin letters', async () => {
    await create();
    expect(q('exam-name-form')).toBeNull();
    q<HTMLButtonElement>('exam-start')!.click();
    await settle();
    expect(q<HTMLInputElement>('exam-name')!.value).toBe('Sara Ali');
    expect(text()).toContain('in English letters');
  });

  it('leaves the name empty when the account name is Arabic', async () => {
    await create();
    account.user.set({ id: '1', email: 'y@example.com', displayName: 'يوسف عزت' });
    q<HTMLButtonElement>('exam-start')!.click();
    await settle();
    expect(q<HTMLInputElement>('exam-name')!.value).toBe('');
  });

  it('refuses an Arabic name with the Latin-letters message and does not call start', async () => {
    await create();
    q<HTMLButtonElement>('exam-start')!.click();
    await settle();
    type('يوسف');
    await submitName();
    expect(q('exam-name-error')!.textContent).toContain('English letters');
    expect(q('exam-name')!.getAttribute('aria-invalid')).toBe('true');
    expect(api.start).not.toHaveBeenCalled();
  });

  it('refuses a name that is too short or empty', async () => {
    await create();
    q<HTMLButtonElement>('exam-start')!.click();
    await settle();
    type('A');
    await submitName();
    expect(q('exam-name-error')!.textContent).toContain('2 to 60');
    type('');
    await submitName();
    expect(q('exam-name-error')!.textContent).toContain('2 to 60');
    expect(api.start).not.toHaveBeenCalled();
  });

  it('starts with the cleaned name, records the start and opens the attempt', async () => {
    await create();
    api.start.and.resolveTo({ id: 'a1', deadline: 'd', serverNow: 'n', questions: [], answers: {} });
    q<HTMLButtonElement>('exam-start')!.click();
    await settle();
    type('  Zoë   O\u2019Brien ');
    await submitName();
    expect(api.start).toHaveBeenCalledOnceWith("Zoë O'Brien");
    expect(analytics.track).toHaveBeenCalledWith('exam_started', 'final-exam');
    expect(navigate).toHaveBeenCalledWith(['/exam', 'attempt', 'a1']);
  });

  it('cannot be started twice by a double click', async () => {
    await create();
    api.start.and.returnValue(new Promise(() => undefined));
    q<HTMLButtonElement>('exam-start')!.click();
    await settle();
    q<HTMLFormElement>('exam-name-form')!.dispatchEvent(new Event('submit'));
    q<HTMLFormElement>('exam-name-form')!.dispatchEvent(new Event('submit'));
    await settle();
    expect(api.start).toHaveBeenCalledTimes(1);
  });

  it('goes to the attempt that is already open when the server says open_attempt', async () => {
    await create();
    api.start.and.rejectWith(new ExamApiError(409, 'open_attempt', { attemptId: 'a7' }));
    q<HTMLButtonElement>('exam-start')!.click();
    await settle();
    await submitName();
    expect(navigate).toHaveBeenCalledWith(['/exam', 'attempt', 'a7']);
    expect(q('exam-name-error')!.textContent!.trim()).toBe('');
    expect(q('exam-start-error')).toBeNull();
  });

  it('asks the server again when start is refused for a cooldown, a distinction or an empty bank', async () => {
    for (const code of ['cooldown', 'has_distinction', 'bank_not_ready']) {
      TestBed.resetTestingModule();
      await create();
      api.start.and.rejectWith(new ExamApiError(409, code));
      q<HTMLButtonElement>('exam-start')!.click();
      await settle();
      await submitName();
      expect(api.status).withContext(code).toHaveBeenCalledTimes(2);
    }
  });

  it('shows another failure as a message and keeps the name step open', async () => {
    await create();
    api.start.and.rejectWith(new ExamApiError(0, 'unreachable'));
    q<HTMLButtonElement>('exam-start')!.click();
    await settle();
    await submitName();
    expect(q('exam-start-error')!.textContent).toContain('could not reach');
    expect(q('exam-name-form')).not.toBeNull();
  });

  it('cooldown: counts down to the next attempt and offers no Start', async () => {
    const now = Date.now();
    await create(status({ canStart: false, serverNow: new Date(now).toISOString(), cooldownUntil: new Date(now + 25 * HOUR + 30 * MIN).toISOString() }));
    expect(q('exam-cooldown')!.textContent).toContain('1d 1h');
    expect(q('exam-start')).toBeNull();
  });

  it('cooldown: uses the server clock, so a device clock that is wrong changes nothing', async () => {
    const serverNow = Date.now() + 10 * MIN; // the device is 10 minutes slow
    await create(status({ canStart: false, serverNow: new Date(serverNow).toISOString(), cooldownUntil: new Date(serverNow + 5 * HOUR + 30 * MIN).toISOString() }));
    expect(q('exam-cooldown')!.textContent).toContain('5h 30m');
  });

  it('open attempt: offers Resume with the time left, and no Start', async () => {
    const now = Date.now();
    await create(status({ canStart: false, serverNow: new Date(now).toISOString(), openAttempt: { id: 'a1', deadline: new Date(now + 30 * MIN).toISOString() } }));
    const resume = q<HTMLAnchorElement>('exam-resume')!;
    expect(resume.getAttribute('href')).toBe('/exam/attempt/a1');
    expect(q('exam-time-left')!.textContent).toContain('30:00');
    expect(q('exam-start')).toBeNull();
  });

  it('lists the certificates with a link to each, and says when one has distinction', async () => {
    await create(status({
      certificates: [
        { id: 'AL-7K2M-9QXD', percent: 92, distinction: true, issuedAt: '2026-12-05T10:00:00Z' },
        { id: 'AL-AAAA-BBBB', percent: 78, distinction: false, issuedAt: '2026-11-20T10:00:00Z' },
      ],
    }));
    const links = [...el.querySelectorAll<HTMLAnchorElement>('[data-testid="exam-certificates"] a')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(['/certificate/AL-7K2M-9QXD', '/certificate/AL-AAAA-BBBB']);
    expect(q('exam-certificates')!.textContent).toContain('With distinction');
    expect(q('exam-certificates')!.textContent).toContain('92%');
    expect(q('exam-certificates')!.textContent).toContain('5 December 2026');
  });

  it('a learner who holds a distinction is told there is nothing more to take, and cannot start', async () => {
    await create(status({ canStart: false, certificates: [{ id: 'AL-7K2M-9QXD', percent: 95, distinction: true, issuedAt: '2026-12-05T10:00:00Z' }] }));
    expect(q('exam-distinction')).not.toBeNull();
    expect(q('exam-start')).toBeNull();
  });

  it('shows the last result with a link to it', async () => {
    await create(status({ lastResult: { attemptId: 'a5', percent: 64, passed: false, submittedAt: '2026-12-05T10:00:00Z' } }));
    const last = q<HTMLAnchorElement>('exam-last')!;
    expect(last.textContent).toContain('64%');
    expect(last.querySelector('a')!.getAttribute('href')).toBe('/exam/result/a5');
  });

  it('explains the wait when the server is slow to answer, and stops once it does', async () => {
    jasmine.clock().install();
    try {
      let answer!: (s: ExamStatus) => void;
      await create(new Promise<ExamStatus>((resolve) => (answer = resolve)));
      expect(q('exam-waking')!.textContent!.trim()).toBe('');
      jasmine.clock().tick(SLOW_AFTER_MS);
      fixture.detectChanges();
      expect(q('exam-waking')!.textContent).toContain('Waking up the server');
      answer(status());
      await settle();
      expect(q('exam-waking')).toBeNull();
      expect(q('exam-start')).not.toBeNull();
    } finally {
      jasmine.clock().uninstall();
    }
  });

  it('shows a message and a Try again button when the status cannot be loaded', async () => {
    await create(new ExamApiError(0, 'unreachable'));
    expect(q('exam-load-error')!.textContent).toContain('could not reach');
    expect(q('exam-start')).toBeNull();
    api.status.and.resolveTo(status());
    q<HTMLButtonElement>('exam-retry')!.click();
    await settle();
    expect(q('exam-load-error')).toBeNull();
    expect(q('exam-start')).not.toBeNull();
  });

  it('waits for the account check before deciding the visitor is a guest', async () => {
    await create(status(), true, false);
    expect(q('exam-signin')).toBeNull();
    expect(api.status).not.toHaveBeenCalled();
    account.ready.set(true);
    await settle();
    expect(q('exam-start')).not.toBeNull();
  });

  it('draws the whole page in Arabic from the same status: logical positioning, no raw keys, no stray English', async () => {
    await create(status({
      certificates: [{ id: 'AL-7K2M-9QXD', percent: 92, distinction: true, issuedAt: '2026-12-05T10:00:00Z' }],
      lastResult: { attemptId: 'a5', percent: 64, passed: false, submittedAt: '2026-12-05T10:00:00Z' },
    }));
    await useArabic();
    TestBed.inject(LanguageService);
    await settle();
    expect(el.querySelector('h1')!.textContent).toContain('الامتحان النهائي');
    const shown = visibleText(el);
    expect(RAW_KEY.test(shown)).withContext(shown).toBeFalse();
    expect(physicalClasses(el)).toEqual([]);
    const audit = auditArabicScreen(el);
    expect(audit.englishRuns).withContext(audit.englishRuns.join(' | ')).toEqual([]);
    expect(audit.directionMix).withContext(audit.directionMix.join(' | ')).toEqual([]);
  });
});
