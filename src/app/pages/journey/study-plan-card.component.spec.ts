import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { TOPICS } from '../../core/data/topics';
import { type StudyPlan, planLessons } from '../../core/plan/study-plan';
import { StudyPlanService } from '../../core/plan/study-plan.service';
import { CLOCK } from '../../core/services/clock';
import { RAW_KEY, physicalClasses, resetLanguage, useArabic, visibleText } from '../../testing/arabic';
import { auditAccessibility } from '../../testing/a11y-audit';
import { StudyPlanCardComponent, formatRange } from './study-plan-card.component';

const PLAN_KEY = 'angular-lab:study-plan:v1';
const START = '2027-01-04';

function plan(overrides: Partial<StudyPlan> = {}): StudyPlan {
  return { pace: 8, start: START, from: 'fundamentals', updatedAt: '2027-01-04T08:00:00.000Z', ...overrides };
}

/** Seeds progress with these topics completed at this local time. */
function completed(ids: readonly string[], at: string): object {
  return { version: 2, topics: Object.fromEntries(ids.map((id) => [id, { sectionsDone: [], attempts: [], completedAt: at }])), activity: [] };
}

describe('StudyPlanCardComponent', () => {
  function setup(options: { now?: Date; plan?: StudyPlan; progress?: object; offer?: boolean } = {}) {
    localStorage.clear();
    if (options.plan) localStorage.setItem(PLAN_KEY, JSON.stringify(options.plan));
    if (options.progress) localStorage.setItem('angular-lab:progress', JSON.stringify(options.progress));
    const now = options.now ?? new Date(2027, 0, 4, 9, 0);
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: CLOCK, useValue: { now: () => now } }] });
    const fixture = TestBed.createComponent(StudyPlanCardComponent);
    if (options.offer === false) fixture.componentRef.setInput('offer', false);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const get = (testId: string) => root.querySelector<HTMLElement>(`[data-testid="${testId}"]`);
    const text = (testId: string) => get(testId)?.textContent?.replace(/\s+/g, ' ').trim();
    const click = (testId: string) => {
      get(testId)!.click();
      fixture.detectChanges();
    };
    return { fixture, root, get, text, click, service: TestBed.inject(StudyPlanService) };
  }

  afterEach(() => {
    localStorage.clear();
    resetLanguage();
  });

  describe('without a plan', () => {
    it('offers 8 and 4 weeks and starts a plan from the chosen world', () => {
      const { fixture, root, get, click, service } = setup();

      expect(get('plan-offer')).toBeTruthy();
      expect(get('plan-start-8')).toBeTruthy();
      expect(get('plan-start-4')).toBeTruthy();
      const select = get('plan-from') as HTMLSelectElement;
      expect(select.value).toBe('fundamentals');
      expect(select.options.length).toBe(7);

      select.value = 'reactivity';
      select.dispatchEvent(new Event('change'));
      fixture.detectChanges();
      click('plan-start-4');

      expect(service.plan()).toEqual(jasmine.objectContaining({ pace: 4, from: 'reactivity', start: START }));
      expect(get('plan-offer')).toBeNull();
      expect(get('plan-title')?.textContent).toContain('Your plan: 4 weeks');
      expect(root.querySelector('[data-testid="plan-start-8"]')).toBeNull();
    });

    it('offers only 4 weeks when 4 to 7 lessons are open, and nothing when fewer than 4', () => {
      const five = setup({ progress: completed(TOPICS.slice(0, -5).map((t) => t.id), '2026-12-01T10:00:00') });
      expect(five.get('plan-start-4')).toBeTruthy();
      expect(five.get('plan-start-8')).toBeNull();

      TestBed.resetTestingModule();
      const three = setup({ progress: completed(TOPICS.slice(0, -3).map((t) => t.id), '2026-12-01T10:00:00') });
      expect(three.get('plan-offer')).toBeNull();
      expect(three.root.textContent?.trim()).toBe('');
    });

    it('starts from the first world with a lesson not completed', () => {
      const firstWorld = TOPICS.filter((t) => t.group === TOPICS[0].group);
      const { get } = setup({ progress: completed(firstWorld.map((t) => t.id), '2026-12-01T10:00:00') });

      expect((get('plan-from') as HTMLSelectElement).value).toBe(TOPICS.find((t) => t.group !== TOPICS[0].group)!.group);
    });

    it('renders nothing on the dashboard without a plan', () => {
      const { root, get } = setup({ offer: false });

      expect(get('plan-offer')).toBeNull();
      expect(root.textContent?.trim()).toBe('');
    });

    it('renders nothing after "Stop plan" on the dashboard, and the offer again in the Journey', () => {
      const stopped = plan({ stopped: true });
      expect(setup({ plan: stopped, offer: false }).root.textContent?.trim()).toBe('');
      TestBed.resetTestingModule();
      expect(setup({ plan: stopped }).get('plan-offer')).toBeTruthy();
    });
  });

  describe('with a plan', () => {
    it('shows this week, the bar and the next lesson', () => {
      const first = TOPICS[0];
      const { get, text } = setup({ plan: plan() });

      expect(text('plan-title')).toBe('Your plan: 8 weeks');
      expect(text('plan-week-line')).toBe('Week 1 of 8 · 4–10 Jan');
      expect(text('plan-bar-text')).toMatch(/^0 of \d+ lessons? this week$/);
      const bar = get('plan-bar')!;
      expect(bar.getAttribute('role')).toBe('progressbar');
      expect(bar.getAttribute('aria-label')).toBe('Lessons done this week');
      expect(bar.getAttribute('aria-valuenow')).toBe('0');
      expect(get('plan-next')?.getAttribute('href')).toBe(first.path);
      expect(text('plan-next')).toContain(`Next: ${first.title}`);
      expect(text('plan-next')).toContain('Continue');
      expect(get('plan-behind')).toBeNull();
      expect(get('plan-push')).toBeNull();
      expect(get('plan-stop')).toBeTruthy();
    });

    it('counts this week\'s finished lessons in the bar', () => {
      const week1 = planLessons(plan(), TOPICS, {}).filter((l) => l.week === 1);
      const { text, get } = setup({ plan: plan(), progress: completed([week1[0].topicId], '2027-01-04T08:00:00') });

      expect(text('plan-bar-text')).toBe(`1 of ${week1.length} lesson${week1.length === 1 ? '' : 's'} this week`);
      expect(get('plan-bar')!.getAttribute('aria-valuenow')).toBe(String(Math.round(100 / week1.length)));
    });

    it('moves the dates when the plan was pushed', () => {
      const { text } = setup({ plan: plan({ shiftWeeks: 2 }), now: new Date(2027, 0, 18, 9, 0) });

      expect(text('plan-week-line')).toBe('Week 1 of 8 · 18–24 Jan');
    });

    it('shows the other pace to switch to, and starts it from the same world', () => {
      const { text, click, service } = setup({ plan: plan({ from: 'reactivity' }) });

      expect(text('plan-change')).toBe('Switch to 4 weeks');
      click('plan-change');

      expect(service.plan()).toEqual(jasmine.objectContaining({ pace: 4, from: 'reactivity' }));
      expect(text('plan-title')).toBe('Your plan: 4 weeks');
      expect(text('plan-change')).toBe('Switch to 8 weeks');
    });

    it('stops the plan in one click', () => {
      const { get, click, service } = setup({ plan: plan() });

      click('plan-stop');

      expect(service.active()).toBeFalse();
      expect(get('plan-title')).toBeNull();
      expect(get('plan-offer')).toBeTruthy();
    });

    it('shows behind and push only when a lesson of an earlier week is open', () => {
      const week1 = planLessons(plan(), TOPICS, {}).filter((l) => l.week === 1);
      const inWeek1 = setup({ plan: plan() });
      expect(inWeek1.get('plan-behind')).toBeNull();
      expect(inWeek1.get('plan-push')).toBeNull();

      TestBed.resetTestingModule();
      const week2 = setup({ plan: plan(), now: new Date(2027, 0, 11, 9, 0) });
      expect(week2.text('plan-week-line')).toBe('Week 2 of 8 · 11–17 Jan');
      expect(week2.text('plan-behind')).toBe(`You are ${week1.length} lesson${week1.length === 1 ? '' : 's'} behind.`);
      expect(week2.get('plan-push')).toBeTruthy();

      TestBed.resetTestingModule();
      const caughtUp = setup({ plan: plan(), now: new Date(2027, 0, 11, 9, 0), progress: completed(week1.map((l) => l.topicId), '2027-01-05T10:00:00') });
      expect(caughtUp.get('plan-behind')).toBeNull();
      expect(caughtUp.get('plan-push')).toBeNull();
    });

    it('catches up with one press of push', () => {
      const { get, text, click, service } = setup({ plan: plan(), now: new Date(2027, 0, 18, 9, 0) });
      expect(text('plan-week-line')).toContain('Week 3 of 8');

      click('plan-push');

      expect(service.plan()?.shiftWeeks).toBe(2);
      expect(text('plan-week-line')).toBe('Week 1 of 8 · 18–24 Jan');
      expect(get('plan-behind')).toBeNull();
      expect(get('plan-push')).toBeNull();
    });

    it('shows the finished line when every plan lesson is done', () => {
      const { get, text } = setup({
        plan: plan(),
        now: new Date(2027, 2, 10, 9, 0),
        progress: completed(TOPICS.map((t) => t.id), '2027-01-05T10:00:00'),
      });

      expect(text('plan-finished')).toBe('You finished your plan. Time for the Capstone and the exam.');
      expect(get('plan-stop')).toBeTruthy();
      expect(get('plan-push')).toBeNull();
      expect(get('plan-next')).toBeNull();
    });

    it('shows the ended line with push when the plan ended with lessons left', () => {
      const { get, text, click, service } = setup({ plan: plan(), now: new Date(2027, 3, 1, 9, 0) });

      expect(text('plan-ended')).toBe(`Your plan ended with ${TOPICS.length} lessons left.`);
      expect(get('plan-push')).toBeTruthy();
      expect(get('plan-stop')).toBeTruthy();
      expect(get('plan-bar')).toBeNull();

      click('plan-push');

      expect(service.state()?.ended).toBeFalse();
      expect(get('plan-ended')).toBeNull();
      expect(text('plan-week-line')).toContain('Week 1 of 8');
    });
  });

  describe('formatRange', () => {
    it('shows one month once when the week stays inside it', () => {
      expect(formatRange('2027-01-18', '2027-01-24', 'en-GB')).toBe('18–24 Jan');
    });

    it('shows both months when the week crosses one', () => {
      expect(formatRange('2027-01-29', '2027-02-04', 'en-GB')).toBe('29 Jan – 4 Feb');
    });

    it('keeps Latin digits in Arabic', () => {
      const text = formatRange('2027-01-18', '2027-01-24', 'ar');
      expect(text).toMatch(/18.24/);
      expect(text).not.toMatch(/[٠-٩]/);
    });
  });

  describe('on the Arabic site', () => {
    const bidi = (value: string) => value.replace(/[\u2066-\u2069]/g, '');

    async function arabic(now: Date, saved?: StudyPlan): Promise<HTMLElement> {
      localStorage.clear();
      if (saved) localStorage.setItem(PLAN_KEY, JSON.stringify(saved));
      TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: CLOCK, useValue: { now: () => now } }] });
      await useArabic();
      const fixture = TestBed.createComponent(StudyPlanCardComponent);
      fixture.detectChanges();
      return fixture.nativeElement;
    }

    const line = (el: HTMLElement, id: string) => bidi(el.querySelector(`[data-testid="${id}"]`)!.textContent!.replace(/\s+/g, ' ').trim());

    it('uses the Arabic copy for the offer', async () => {
      const el = await arabic(new Date(2027, 0, 4, 9, 0));
      const text = visibleText(el);

      expect(text).toContain('ذاكِر بخطة');
      expect(text).toContain('ابدأ من');
      expect(line(el, 'plan-start-8')).toBe('8 أسابيع');
      expect(line(el, 'plan-start-4')).toBe('4 أسابيع');
      expect(RAW_KEY.test(text)).withContext(text).toBeFalse();
      expect(physicalClasses(el)).toEqual([]);
      expect(auditAccessibility(el)).toEqual([]);
    });

    it('uses the Arabic copy and Latin digits for the active card', async () => {
      const el = await arabic(new Date(2027, 0, 11, 9, 0), plan());
      const text = visibleText(el);
      const behind = planLessons(plan(), TOPICS, {}).filter((l) => l.week === 1).length;

      expect(line(el, 'plan-title')).toBe('خطتك: 8 أسابيع');
      expect(line(el, 'plan-week-line')).toMatch(/^الأسبوع 2 من 8 · 11.17 /);
      expect(line(el, 'plan-week-line')).not.toMatch(/[٠-٩]/);
      expect(line(el, 'plan-bar-text')).toContain('هذا الأسبوع');
      expect(line(el, 'plan-behind')).toContain('أنت متأخر');
      expect(line(el, 'plan-behind')).toContain(String(behind));
      expect(line(el, 'plan-push')).toBe('أجِّل خطتي');
      expect(line(el, 'plan-change')).toBe('غيِّر إلى 4 أسابيع');
      expect(line(el, 'plan-stop')).toBe('أوقف الخطة');
      expect(line(el, 'plan-next')).toContain('التالي:');
      expect(line(el, 'plan-next')).toContain('تابِع');
      expect(el.querySelector('[data-testid="plan-bar"]')!.getAttribute('aria-label')).toBe('الدروس المنجزة هذا الأسبوع');
      expect(RAW_KEY.test(text)).withContext(text).toBeFalse();
      expect(physicalClasses(el)).toEqual([]);
      expect(auditAccessibility(el)).toEqual([]);
    });

    it('uses the Arabic ended line, with the plural form of the count', async () => {
      const el = await arabic(new Date(2027, 3, 1, 9, 0), plan());

      expect(line(el, 'plan-ended')).toBe(`انتهت خطتك وبقي ${TOPICS.length} درسًا.`);
      expect(line(el, 'plan-push')).toBe('أجِّل خطتي');
    });
  });
});
