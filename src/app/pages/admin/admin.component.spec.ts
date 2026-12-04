import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Account, AccountService } from '../../core/auth/account.service';
import { LanguageService } from '../../core/i18n/language.service';
import { AdminComponent } from './admin.component';
import { AnalyticsSummary } from './admin-funnel';

class FakeAccount {
  readonly ready = signal(true);
  readonly user = signal<Account | null>({ id: '1', email: 'admin@example.com', displayName: 'Admin' });
  readonly signedIn = computed(() => this.user() !== null);
}

const SUMMARY: AnalyticsSummary = {
  days: 30, visitorsToday: 3, visitorsWeek: 12, visitorsMonth: 40, visitorsInRange: 40, signedInInRange: 5,
  daily: [{ date: '2026-12-01', visitors: 4 }, { date: '2026-12-02', visitors: 8 }],
  topics: [
    { topicId: 'binding', started: 10, sections: { overview: 9, interpolation: 4 }, quizPassed: 1, quizFailed: 2, editorRuns: 3, buildDone: 1 },
    { topicId: 'workspace', started: 0, sections: {}, quizPassed: 0, quizFailed: 0, editorRuns: 7, buildDone: 0 },
  ],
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
    expect(el.querySelector('[data-testid=admin-drop]')!.textContent).toContain('−5 (56%)');
    expect(el.textContent).toContain('Ran code in the workspace: 7');
    expect(el.querySelector('[data-testid=admin-daily]')!.textContent).toContain('Visitors per day');
    expect(el.querySelector('[data-testid=admin-popular]')!.textContent).toContain('Data Binding');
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
    http.expectOne('/api/admin/analytics?days=30').flush({ ...SUMMARY, visitorsInRange: 0, daily: [], topics: [] });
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
