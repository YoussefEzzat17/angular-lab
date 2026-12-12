import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { HomeComponent } from '../../pages/home/home.component';
import { NotFoundComponent } from '../../pages/not-found/not-found.component';
import { auditAccessibility } from '../../testing/a11y-audit';
import { RAW_KEY, physicalClasses, resetLanguage, useArabic, visibleText } from '../../testing/arabic';
import { TOPICS } from '../data/topics';
import { ProgressService } from '../services/progress.service';

describe('Arabic interface: home and not-found pages', () => {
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

  it('home: Arabic hero, cards and curriculum; Arabic topic titles; arrows point the reading direction', async () => {
    TestBed.inject(ProgressService).toggleManualComplete(TOPICS[0].id);
    const englishFindings = auditAccessibility(render(HomeComponent)).length;
    await useArabic();
    const root = render(HomeComponent);
    const text = visibleText(root);

    expect(root.querySelector('h1')!.textContent).toContain('تعلّم Angular');
    expect(text).toContain('تابع التعلّم ←');
    expect(text).toContain('افتح لوحة التقدم');
    expect(text).toContain('جرّب مباشرة');
    expect(text).toContain('الأساسيات');
    expect(text).toContain('كيف تعمل الـ templates والـ components');
    expect(text).toContain('مبتدئ ·');
    expect(text).toContain('البداية');
    expect(root.querySelector('svg[role="img"]')!.getAttribute('aria-label')).toContain('RxJS');
    expect(root.querySelector('svg[role="img"]')!.classList).withContext('code labels such as .subscribe() must not reorder').toContain('[direction:ltr]');
    root.querySelectorAll('a[href^="/learn"] span.text-gold-400').forEach((arrow) => expect(arrow.classList).toContain('rtl:-scale-x-100'));

    expect(RAW_KEY.test(text)).withContext(text).toBeFalse();
    expect(physicalClasses(root)).toEqual([]);
    expect(auditAccessibility(root).length).toBe(englishFindings);
  });

  it('not-found: Arabic heading, actions and suggested lessons', async () => {
    await useArabic();
    const root = render(NotFoundComponent);

    expect(root.querySelector('h1')!.textContent).toBe('هذه الصفحة غير موجودة');
    expect(root.querySelector('button')!.textContent).toBe('ابحث في الدروس');
    expect(visibleText(root)).toContain('الذهاب إلى الرئيسية');
    expect(visibleText(root)).toContain('دروس قد تبحث عنها');
    expect(RAW_KEY.test(visibleText(root))).toBeFalse();
    expect(auditAccessibility(root)).toEqual([]);
  });
});
