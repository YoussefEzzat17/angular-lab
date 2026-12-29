import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AccountService } from '../../core/auth/account.service';
import { TOPICS } from '../../core/data/topics';
import { CLOCK } from '../../core/services/clock';
import { ExamApiError, ExamApiService } from '../../exam/exam-api.service';
import type { ExamStatus } from '../../exam/exam.models';
import { RAW_KEY, physicalClasses, resetLanguage, useArabic, visibleText } from '../../testing/arabic';
import { DashboardComponent } from './dashboard.component';

describe('DashboardComponent', () => {
  function setup(progress?: object) {
    localStorage.clear();
    if (progress) localStorage.setItem('angular-lab:progress', JSON.stringify(progress));
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const text = (sel: string) => root.querySelector(sel)?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
    return { root, text };
  }

  afterEach(() => localStorage.clear());

  it('keeps the welcome card: greeting, topic progress ring and Continue', () => {
    const { root, text } = setup({
      version: 2,
      topics: { [TOPICS[0].id]: { sectionsDone: [], attempts: [], completedAt: new Date().toISOString(), completedVia: 'quiz' } },
      activity: [],
    });

    expect(text('h1')).toContain('Your learning');
    expect(root.querySelector('svg[role="progressbar"]')?.getAttribute('aria-valuetext')).toBe(`1 of ${TOPICS.length} topics complete`);
    expect(root.querySelector(`a[href="${TOPICS[1].path}/${TOPICS[1].sections[0].id}"]`)?.textContent).toContain('Continue');
  });

  it('shows the study plan card above the review card only once a plan exists', () => {
    expect(setup().root.querySelector('app-study-plan-card')?.textContent?.trim()).toBe('');

    TestBed.resetTestingModule();
    localStorage.setItem('angular-lab:study-plan:v1', JSON.stringify({ pace: 8, start: '2027-01-04', from: 'fundamentals', updatedAt: '2027-01-04T08:00:00.000Z' }));
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: CLOCK, useValue: { now: () => new Date(2027, 0, 5, 9, 0) } }] });
    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('[data-testid="plan-title"]')?.textContent).toContain('Your plan: 8 weeks');
    expect(root.querySelector('[data-testid="plan-offer"]')).toBeNull();
  });

  it('shows the drills card after the review area, with the next drill', () => {
    const { root, text } = setup();
    expect(root.querySelector('[data-testid="drills-card"]')).not.toBeNull();
    expect(text('[data-testid="drills-count"]')).toBe('0 of 12 solved');
    expect(root.querySelector('[data-testid="drills-next"]')!.getAttribute('href')).toBe('/drills/drill-unknown-element');
  });

  it('writes out each topic status for screen readers', () => {
    const { root } = setup({ version: 2, topics: { signals: { sectionsDone: ['basics'], attempts: [] } }, activity: [] });

    const signals = root.querySelector('a[href="/learn/signals"]')!;
    expect(signals.textContent).toContain(', in progress');
    expect(root.querySelector('a[href="/learn/rxjs"]')!.textContent).toContain(', not started');
  });

  it('makes the whole level card a link to the journey', () => {
    const { root } = setup();

    const card = root.querySelector('[data-testid="open-journey"]')!;
    expect(card.tagName).toBe('A');
    expect(card.getAttribute('href')).toBe('/journey');
    expect(card.classList).toContain('interactive-card');
  });

  describe('the final exam card', () => {
    afterEach(resetLanguage);

    function status(overrides: Partial<ExamStatus> = {}): ExamStatus {
      return {
        available: true, canStart: true, cooldownUntil: null, openAttempt: null, lastResult: null, certificates: [],
        serverNow: new Date().toISOString(), rules: { questions: 50, minutes: 75, passPercent: 70, distinctionPercent: 90 }, ...overrides,
      };
    }

    async function card(options: { signedIn?: boolean; arabic?: boolean; status?: ExamStatus | ExamApiError } = {}) {
      localStorage.clear();
      const api = { status: jasmine.createSpy('status') };
      const result = options.status ?? status();
      if (result instanceof ExamApiError) api.status.and.rejectWith(result);
      else api.status.and.resolveTo(result);
      TestBed.configureTestingModule({
        providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), { provide: ExamApiService, useValue: api }],
      });
      if (options.arabic) await useArabic();
      const account = TestBed.inject(AccountService);
      if (options.signedIn) account.user.set({ id: '1', email: 'sara@example.com', displayName: 'Sara Ali' });
      account.ready.set(true);
      const fixture = TestBed.createComponent(DashboardComponent);
      fixture.detectChanges();
      for (let i = 0; i < 10; i++) await Promise.resolve();
      fixture.detectChanges();
      const root: HTMLElement = fixture.nativeElement;
      return { api, root, fixture, el: root.querySelector<HTMLElement>('[data-testid="dashboard-exam"]')! };
    }

    it('markets the exam to a guest with a link to /exam, and never asks the server', async () => {
      const { api, el } = await card();

      expect(el.textContent).toContain('Final exam');
      expect(el.textContent).toContain('50 questions');
      expect(el.querySelector('a[href="/exam"]')!.textContent).toContain('See the exam');
      expect(el.textContent).not.toContain('Certificate earned');
      expect(api.status).not.toHaveBeenCalled();
      TestBed.inject(HttpTestingController).expectNone(() => true);
    });

    it('has the same gold accent as the hero card, with the award icon', async () => {
      const { el } = await card();

      expect(el.className).toContain('border-gold-400/50');
      expect(el.className).toContain('shadow-featured');
      expect(el.querySelector('app-icon')).not.toBeNull();
    });

    it('for a signed-in learner without a certificate, reads the status once and still shows the pitch', async () => {
      const { api, el, fixture } = await card({ signedIn: true });
      fixture.detectChanges();

      expect(api.status).toHaveBeenCalledTimes(1);
      expect(el.textContent).not.toContain('Certificate earned');
      expect(el.querySelector('[data-testid="dashboard-certificate"]')).toBeNull();
    });

    it('says "Certificate earned" and links to the certificate when the learner holds one', async () => {
      const { api, el } = await card({
        signedIn: true,
        status: status({ certificates: [
          { id: 'AL-1111-2222', percent: 75, distinction: false, issuedAt: '2026-12-01T10:00:00Z' },
          { id: 'AL-7K2M-9QXD', percent: 92, distinction: true, issuedAt: '2026-12-05T10:00:00Z' },
        ] }),
      });

      expect(api.status).toHaveBeenCalledTimes(1);
      expect(el.textContent).toContain('Certificate earned');
      expect(el.querySelector('a[href="/certificate/AL-7K2M-9QXD"]')).not.toBeNull();
      expect(el.querySelector('a[href="/exam"]')).not.toBeNull();
    });

    it('stays calm when the server cannot be reached: the pitch, no error', async () => {
      const { el } = await card({ signedIn: true, status: new ExamApiError(0, 'unreachable') });

      expect(el.textContent).toContain('Final exam');
      expect(el.querySelector('[role="alert"]')).toBeNull();
      expect(el.querySelector('a[href="/exam"]')).not.toBeNull();
    });

    it('is in Arabic when the interface is Arabic', async () => {
      const { root, el } = await card({ signedIn: true, arabic: true, status: status({ certificates: [{ id: 'AL-7K2M-9QXD', percent: 92, distinction: true, issuedAt: '2026-12-05T10:00:00Z' }] }) });

      expect(el.textContent).toContain('الامتحان النهائي');
      expect(el.textContent).toContain('حصلت على الشهادة');
      expect(el.querySelector('a[href="/exam"]')!.textContent).toContain('اطّلع على الامتحان');
      expect(RAW_KEY.test(visibleText(root))).toBeFalse();
      expect(physicalClasses(el)).toEqual([]);
    });

    it('links to the saved topics, which no longer have a tab on a phone', async () => {
      const { root } = await card();
      const link = root.querySelector<HTMLAnchorElement>('a[href="/bookmarks"]')!;

      expect(link.textContent).toContain('Saved topics');
    });
  });
});
