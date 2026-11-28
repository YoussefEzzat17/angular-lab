import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { BookmarksComponent } from '../../pages/bookmarks/bookmarks.component';
import { DashboardComponent } from '../../pages/dashboard/dashboard.component';
import { HistoryComponent } from '../../pages/history/history.component';
import { JourneyComponent } from '../../pages/journey/journey.component';
import { auditAccessibility } from '../../testing/a11y-audit';
import { RAW_KEY, physicalClasses, resetLanguage, useArabic, visibleText } from '../../testing/arabic';
import { BookmarkService } from '../services/bookmark.service';
import { ProgressService } from '../services/progress.service';
import { TOPICS } from '../data/topics';

describe('Arabic interface: progress pages', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  afterEach(resetLanguage);

  function render<T>(component: Type<T>): HTMLElement {
    const fixture = TestBed.createComponent(component);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('dashboard: Arabic chrome, English topic titles, logical borders, mirrored chevrons', async () => {
    const englishFindings = auditAccessibility(render(DashboardComponent)).length;
    await useArabic();
    const root = render(DashboardComponent);
    const text = visibleText(root);

    expect(root.querySelector('h1')!.textContent).toContain('تقدمك');
    expect(text).toContain('لوحة التقدم');
    expect(text).toContain('ابدأ التعلّم ←');
    expect(text).toContain('مهام ابنِها بنفسك');
    expect(text).toContain('افتح رحلتك');
    expect(text).toContain('الدروس حسب المجموعة');
    expect(text).toContain('الأساسيات');
    expect(root.querySelector('bdi[lang="en"]')!.textContent).toContain(TOPICS[0].title);
    expect(Array.from(root.querySelectorAll('[class]')).some((el) => el.className.includes('border-s'))).toBeTrue();
    root.querySelectorAll('app-icon[name="chevron-right"]').forEach((el) => expect(el.classList).toContain('rtl:-scale-x-100'));
    expect(RAW_KEY.test(text)).withContext(text).toBeFalse();
    expect(physicalClasses(root)).toEqual([]);
    expect(auditAccessibility(root).length).toBe(englishFindings);
  });

  it('journey: Arabic path labels, You-are-here, English badge titles kept', async () => {
    await useArabic();
    const root = render(JourneyComponent);
    const text = visibleText(root);

    expect(root.querySelector('h1')!.textContent).toContain('ساحر Angular');
    expect(text).toContain('أنت هنا');
    expect(text).toContain('الشارات');
    expect(text).toContain('العالم');
    expect(text).toContain('الأساسيات');
    expect(root.querySelector('[data-testid="level-title"]')!.textContent).toContain('وافد جديد');
    expect(root.querySelector('bdi[lang="en"]')!.textContent!.length).toBeGreaterThan(0);
    expect(physicalClasses(root)).toEqual([]);
    expect(RAW_KEY.test(text)).withContext(text).toBeFalse();
  });

  it('history: Arabic empty state and filters; no physical utilities', async () => {
    await useArabic();
    const root = render(HistoryComponent);
    const text = visibleText(root);

    expect(root.querySelector('h1')!.textContent).toBe('السجل');
    expect(text).toContain('لا سجل بعد');
    expect(text).toContain('ارجع إلى لوحة التقدم');
    expect(text).toContain('ابدأ التعلّم ←');
    expect(physicalClasses(root)).toEqual([]);
    expect(RAW_KEY.test(text)).withContext(text).toBeFalse();
    expect(auditAccessibility(root)).toEqual([]);
  });

  it('history with entries: Arabic activity labels and Today', async () => {
    TestBed.inject(ProgressService).completeSection(TOPICS[0].id, TOPICS[0].sections[0].id);
    await useArabic();
    const root = render(HistoryComponent);
    const text = visibleText(root);

    expect(text).toContain('أكملت قسمًا في');
    expect(text).toContain('اليوم');
    expect(text).toContain('الكل');
    expect(root.querySelector('bdi[lang="en"]')!.textContent).toContain(TOPICS[0].title);
    expect(physicalClasses(root)).toEqual([]);
  });

  it('bookmarks: Arabic empty state; listed titles stay English', async () => {
    await useArabic();
    const empty = render(BookmarksComponent);
    expect(empty.querySelector('h1')!.textContent).toBe('الأقسام المحفوظة');
    expect(visibleText(empty)).toContain('لا محفوظات بعد');

    TestBed.inject(BookmarkService).toggle(TOPICS[0].id, TOPICS[0].sections[0].id);
    const root = render(BookmarksComponent);
    expect(root.querySelector('bdi[lang="en"]')!.textContent).toContain(TOPICS[0].title);
    expect(physicalClasses(root)).toEqual([]);
    expect(RAW_KEY.test(visibleText(root))).toBeFalse();
  });
});
