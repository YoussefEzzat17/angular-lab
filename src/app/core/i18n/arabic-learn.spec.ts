import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { LearnLayoutComponent } from '../../learn/layout/learn-layout.component';
import { CourseSidebarComponent } from '../../learn/sidebar/course-sidebar.component';
import { SidebarUserComponent } from '../../learn/sidebar/sidebar-user.component';
import { TopicsSheetComponent } from '../../learn/sidebar/topics-sheet.component';
import { auditAccessibility } from '../../testing/a11y-audit';
import { RAW_KEY, physicalClasses, resetLanguage, useArabic, visibleText } from '../../testing/arabic';
import { CLOCK } from '../services/clock';
import { FIRE_CONFETTI } from '../services/gamification.service';
import { ProgressService } from '../services/progress.service';
import { SidebarStateService } from '../services/sidebar-state.service';

describe('Arabic interface: lesson layout and sidebar', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(
      'angular-lab:profile',
      JSON.stringify({ version: 1, name: 'Youssef', createdAt: new Date().toISOString(), onboardingDone: true, tourDone: true, activeDays: ['2026-10-18', '2026-10-19'] }),
    );
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        { provide: FIRE_CONFETTI, useValue: () => undefined },
        { provide: CLOCK, useValue: { now: () => new Date(2026, 9, 19, 12, 0) } },
      ],
    });
  });

  afterEach(resetLanguage);

  function expectClean(el: HTMLElement): void {
    expect(RAW_KEY.test(visibleText(el))).withContext(visibleText(el)).toBeFalse();
    expect(physicalClasses(el)).toEqual([]);
    expect(auditAccessibility(el)).toEqual([]);
  }

  it('sidebar header: Arabic title and collapse button, its chevron mirrored', async () => {
    await useArabic();
    const fixture = TestBed.createComponent(CourseSidebarComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('h2')!.textContent!.trim()).toBe('الدروس');
    const collapse = el.querySelector('button[title]')!;
    expect(collapse.getAttribute('aria-label')).toBe('اطوِ الشريط الجانبي');
    expect(collapse.querySelector('app-icon')!.classList).toContain('rtl:-scale-x-100');
    expectClean(el.querySelector('div')!);
  });

  it('learner card: Arabic level, streak and XP, with "XP" and numbers kept in order', async () => {
    const progress = TestBed.inject(ProgressService);
    for (let i = 0; i < 3; i++) progress.completeSection('binding', `s-${i}`);
    await useArabic();
    const fixture = TestBed.createComponent(SidebarUserComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const link = el.querySelector('a')!;

    expect(link.getAttribute('title')).toBe('المستوى \u20681\u2069 · \u2068وافد جديد\u2069');
    expect(el.querySelector('[data-testid="sidebar-next"]')!.textContent).toBe('\u2066\u206830\u2069 XP\u2069 · بقي \u206870\u2069 للمستوى التالي');
    expect(el.querySelector('[data-testid="sidebar-streak"]')!.getAttribute('title')).toBe('يومان متتاليان');
    expect(link.getAttribute('aria-label')).toContain('افتح رحلتك');
    expect(el.querySelector('[data-testid="sidebar-name"]')!.getAttribute('dir')).toBe('auto');
    expectClean(el);
  });

  it('topics sheet: Arabic title, name and close button', async () => {
    await useArabic();
    const fixture = TestBed.createComponent(TopicsSheetComponent);
    TestBed.inject(SidebarStateService).openDrawer();
    fixture.detectChanges();
    const dialog = (fixture.nativeElement as HTMLElement).querySelector('[role="dialog"]') as HTMLElement;

    expect(dialog.getAttribute('aria-label')).toBe('التنقل في الكورس');
    expect(dialog.textContent).toContain('دروس الكورس');
    expect(dialog.querySelector('button')!.getAttribute('aria-label')).toBe('أغلق قائمة الدروس');
    expect(RAW_KEY.test(visibleText(dialog))).toBeFalse();
    expect(physicalClasses(dialog)).toEqual([]);
  });

  it('collapsed rail: Arabic names and tooltips, counters left-to-right, tooltips on the start side', async () => {
    TestBed.inject(SidebarStateService).toggleCollapsed();
    await useArabic();
    const fixture = TestBed.createComponent(LearnLayoutComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const rail = el.querySelector('aside nav') as HTMLElement;

    expect(el.querySelector('[data-testid="skip-link"]')!.textContent!.trim()).toBe('تخطَّ إلى المحتوى');
    expect(rail.getAttribute('aria-label')).toBe('الشريط الجانبي مطويّ');
    const first = rail.querySelector('ul button')!;
    expect(first.getAttribute('aria-label')).toBe('\u2068الأساسيات\u2069: أنهيت \u20680\u2069 من \u20689\u2069 دروس. يفتح الشريط الجانبي.');
    expect(first.textContent).toContain('أنهيت');
    expect(first.querySelector('bdi')!.getAttribute('dir')).toBe('ltr');
    expect(RAW_KEY.test(visibleText(rail))).toBeFalse();
    expect(physicalClasses(rail)).toEqual([]);
    expect(el.querySelector('aside')!.className).toContain('lg:border-e');
  });
});
