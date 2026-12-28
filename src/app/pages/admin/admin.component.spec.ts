import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Account, AccountService } from '../../core/auth/account.service';
import { LanguageService } from '../../core/i18n/language.service';
import { ARABIC_TASKS } from '../../workspace/arabic-tasks';
import { taskFor } from '../../workspace/topic-tasks';
import { AdminComponent } from './admin.component';
import { AnalyticsSummary } from './admin-funnel';

class FakeAccount {
  readonly ready = signal(true);
  readonly user = signal<Account | null>({ id: '1', email: 'admin@example.com', displayName: 'Admin' });
  readonly signedIn = computed(() => this.user() !== null);
}

const SUMMARY: AnalyticsSummary = {
  days: 30, visitorsToday: 3, visitorsWeek: 12, visitorsMonth: 40, visitorsInRange: 40, learnersInRange: 20, signedInInRange: 5,
  daily: [{ date: '2026-12-01', visitors: 4 }, { date: '2026-12-02', visitors: 8 }],
  topics: [
    {
      topicId: 'binding', started: 10, quizPassed: 0, quizFailed: 2, editorRuns: 3, buildDone: 1,
      paths: [
        { sections: ['overview', 'interpolation'], passed: false, learners: 5 },
        { sections: ['overview'], passed: false, learners: 3 },
        { sections: [], passed: false, learners: 2 },
      ],
    },
    { topicId: 'workspace', started: 0, quizPassed: 0, quizFailed: 0, editorRuns: 7, buildDone: 0, paths: [] },
  ],
  sources: [{ name: 'linkedin.com', visitors: 20 }, { name: 'direct', visitors: 10 }],
  devices: [{ name: 'mobile', visitors: 25 }, { name: 'desktop', visitors: 15 }],
  languages: [{ name: 'ar', visitors: 30 }, { name: 'en', visitors: 10 }],
  firstWeek: { cohort: 8, active: 2 },
  failingChecks: [{ topicId: 'signals', checkIndex: 0, people: 4 }, { topicId: 'signals', checkIndex: 99, people: 1 }],
  help: [{ topicId: 'signals', firstHint: 9, thirdHint: 6, solution: 3, guesses: 2 }],
  exam: { started: 5, submitted: 4, passed: 3 },
  examQuestions: [{ questionId: 'qa-signals-07', topicId: 'signals', difficulty: 'hard', seen: 10, right: 1 }],
  errors: [{ message: 'TypeError: x is undefined', count: 3, lastPath: '/learn/signals/intro', lastAt: '2026-12-12T09:00:00Z' }],
};

describe('AdminComponent', () => {
  let http: HttpTestingController;
  let account: FakeAccount;

  function create() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: AccountService, useClass: FakeAccount }],
    });
    http = TestBed.inject(HttpTestingController);
    account = TestBed.inject(AccountService) as unknown as FakeAccount;
  }

  afterEach(() => http.verify());

  it('shows the visitor counts and where learners stop in each lesson', async () => {
    create();
    const fixture = TestBed.createComponent(AdminComponent);
    fixture.detectChanges();
    http.expectOne('/api/admin/analytics?days=30').flush(SUMMARY);
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid=admin-kpis]')!.textContent).toContain('40');
    expect(el.querySelector('[data-testid=admin-topics]')!.textContent).toContain('Data Binding');
    expect(el.querySelector('[data-testid=admin-drop]')!.textContent).toContain('−5 (100%)');
    expect(el.textContent).toContain('Ran code in the workspace: 7');
    expect(el.querySelector('[data-testid=admin-daily]')!.textContent).toContain('Visitors per day');
    expect(el.querySelector('[data-testid=admin-popular]')!.textContent).toContain('Data Binding');
  });

  it('shows how many learners were active 3 of their first 7 days and the exam pass rate', async () => {
    create();
    const fixture = TestBed.createComponent(AdminComponent);
    fixture.detectChanges();
    http.expectOne('/api/admin/analytics?days=30').flush(SUMMARY);
    await fixture.whenStable();
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).querySelector('[data-testid=admin-outcomes]')!.textContent!;
    expect(text).toContain('25%');
    expect(text).toContain('Active 3 of their first 7 days');
    expect(text).toContain('2 of 8 learners');
    expect(text).toContain('75%');
    expect(text).toContain('5 started, 4 finished, 3 passed');
  });

  it('lists exam questions worth reading again and errors from browsers', async () => {
    create();
    const fixture = TestBed.createComponent(AdminComponent);
    fixture.detectChanges();
    http.expectOne('/api/admin/analytics?days=30').flush(SUMMARY);
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid=admin-exam-questions]')!.textContent).toContain('10% · 1/10');
    expect(el.querySelector('[data-testid=admin-errors]')!.textContent).toContain('3 times, last on /learn/signals/intro');
  });

  it('says a week is too short to judge the first week when nobody finished a section 7 or more days ago', async () => {
    create();
    const fixture = TestBed.createComponent(AdminComponent);
    fixture.detectChanges();
    http.expectOne('/api/admin/analytics?days=30').flush({ ...SUMMARY, firstWeek: { cohort: 0, active: 0 } });
    await fixture.whenStable();
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('[data-testid=admin-outcomes]')!.textContent).toContain('Pick a longer period');
  });

  it('lists the checks that fail most with their labels and the help used per task', async () => {
    create();
    const fixture = TestBed.createComponent(AdminComponent);
    fixture.detectChanges();
    http.expectOne('/api/admin/analytics?days=30').flush(SUMMARY);
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const label = taskFor('signals')!.checks[0].label;
    const checks = el.querySelector('[data-testid=admin-failing-checks]')!.textContent!;
    expect(checks).toContain('Checks that fail most');
    expect(checks).toContain(label);
    expect(checks).toContain('4');
    const help = el.querySelector('[data-testid=admin-help]')!.textContent!;
    expect(help).toContain('Help used per task');
    expect(help).toContain('Signals');
    expect(help).toMatch(/9\s*6\s*3\s*2/);
  });

  it('shows #n for a check index the task no longer has', async () => {
    create();
    const fixture = TestBed.createComponent(AdminComponent);
    fixture.detectChanges();
    http.expectOne('/api/admin/analytics?days=30').flush(SUMMARY);
    await fixture.whenStable();
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('[data-testid=admin-failing-checks]')!.textContent).toContain('#100');
  });

  it('shows dashes and empty notes when the API has no first week, checks or help yet', async () => {
    create();
    const fixture = TestBed.createComponent(AdminComponent);
    fixture.detectChanges();
    const { firstWeek, failingChecks, help, ...older } = SUMMARY;
    http.expectOne('/api/admin/analytics?days=30').flush(older);
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const outcomes = el.querySelector('[data-testid=admin-outcomes]')!.textContent!;
    expect(outcomes).toContain('–');
    expect(outcomes).toContain('Pick a longer period');
    expect(el.querySelector('[data-testid=admin-failing-checks]')!.textContent).toContain('No failing checks recorded');
    expect(el.querySelector('[data-testid=admin-help]')!.textContent).toContain('No hints opened');
  });

  it('shows the checks and help in Arabic with Arabic check labels', async () => {
    create();
    await TestBed.inject(LanguageService).use('ar');
    const fixture = TestBed.createComponent(AdminComponent);
    fixture.detectChanges();
    http.expectOne('/api/admin/analytics?days=30').flush(SUMMARY);
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid=admin-failing-checks]')!.textContent).toContain(ARABIC_TASKS['signals']!.checks[0]);
    expect(el.querySelector('[data-testid=admin-help]')!.textContent).toContain('التلميح');
    await TestBed.inject(LanguageService).use('en');
  });

  it('shows who started learning, and where visitors come from, on which devices and in which language', async () => {
    create();
    const fixture = TestBed.createComponent(AdminComponent);
    fixture.detectChanges();
    http.expectOne('/api/admin/analytics?days=30').flush(SUMMARY);
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid=admin-kpis]')!.textContent).toContain('50% of 40 visitors');
    const boxes = el.querySelector('[data-testid=admin-breakdowns]')!.textContent!;
    expect(boxes).toContain('linkedin.com');
    expect(boxes).toContain('Direct or hidden');
    expect(boxes).toContain('Phone');
    expect(boxes).toContain('Arabic');
  });

  it('says so when no visit has been recorded yet', async () => {
    create();
    const fixture = TestBed.createComponent(AdminComponent);
    fixture.detectChanges();
    http.expectOne('/api/admin/analytics?days=30').flush({ ...SUMMARY, sources: [], devices: [], languages: [] });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-testid=admin-breakdowns]').textContent).toContain('No visits recorded yet');
  });

  it('asks the server again for the period the admin picks', async () => {
    create();
    const fixture = TestBed.createComponent(AdminComponent);
    fixture.detectChanges();
    http.expectOne('/api/admin/analytics?days=30').flush(SUMMARY);
    await fixture.whenStable();
    fixture.detectChanges();
    const buttons = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('[data-testid=admin-days] button');
    buttons[0].click();
    http.expectOne('/api/admin/analytics?days=7').flush({ ...SUMMARY, days: 7 });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(buttons[0].getAttribute('aria-pressed')).toBe('true');
  });

  it('explains an empty period instead of drawing empty charts', async () => {
    create();
    const fixture = TestBed.createComponent(AdminComponent);
    fixture.detectChanges();
    http.expectOne('/api/admin/analytics?days=30').flush({ ...SUMMARY, visitorsInRange: 0, learnersInRange: 0, signedInInRange: 0, daily: [], topics: [] });
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid=admin-empty]')).not.toBeNull();
    expect(el.querySelector('[data-testid=admin-daily]')).toBeNull();
  });

  it('speaks Arabic when the site does', async () => {
    create();
    await TestBed.inject(LanguageService).use('ar');
    const fixture = TestBed.createComponent(AdminComponent);
    fixture.detectChanges();
    http.expectOne('/api/admin/analytics?days=30').flush(SUMMARY);
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')!.textContent).toContain('الإحصاءات');
    expect(el.querySelector('[data-testid=admin-topics]')!.textContent).toContain('الـ Data Binding');
    await TestBed.inject(LanguageService).use('en');
  });

  it('looks like a missing page to anyone the server does not know as an admin', async () => {
    create();
    const fixture = TestBed.createComponent(AdminComponent);
    fixture.detectChanges();
    http.expectOne('/api/admin/analytics?days=30').flush({}, { status: 404, statusText: 'Not Found' });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Page not found');
  });

  it('does not ask the server when nobody is signed in', () => {
    create();
    account.user.set(null);
    const fixture = TestBed.createComponent(AdminComponent);
    fixture.detectChanges();
    http.expectNone('/api/admin/analytics?days=30');
    expect(fixture.nativeElement.textContent).toContain('Page not found');
  });
});
