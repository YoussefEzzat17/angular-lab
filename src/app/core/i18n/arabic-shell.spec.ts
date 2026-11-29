import { signal, type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { LearnFooterComponent } from '../../learn/layout/learn-footer.component';
import { MobileNavComponent } from '../../shared/mobile-nav.component';
import { auditAccessibility } from '../../testing/a11y-audit';
import { RAW_KEY, physicalClasses, resetLanguage, useArabic, visibleText } from '../../testing/arabic';
import { SaveProgressBannerComponent } from '../auth/save-progress-banner.component';
import { SavePromptService } from '../auth/save-prompt.service';
import { SearchPaletteComponent } from '../layout/search-palette.component';
import { ToastComponent } from '../layout/toast.component';
import { SearchPaletteService } from '../services/search-palette.service';
import { ToastService } from '../services/toast.service';

describe('Arabic interface: the shell', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', children: [] }]), { provide: SavePromptService, useValue: { visible: signal(true), dismiss: () => {} } }],
    });
  });

  afterEach(resetLanguage);

  async function render<T>(component: Type<T>): Promise<HTMLElement> {
    await useArabic();
    const fixture = TestBed.createComponent(component);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  function expectClean(el: HTMLElement): void {
    expect(RAW_KEY.test(visibleText(el))).withContext(visibleText(el)).toBeFalse();
    expect(physicalClasses(el)).toEqual([]);
    expect(auditAccessibility(el)).toEqual([]);
  }

  it('phone bottom bar: Arabic labels and names', async () => {
    const el = await render(MobileNavComponent);

    expect(el.querySelector('nav')!.getAttribute('aria-label')).toBe('التنقل الرئيسي');
    expect(Array.from(el.querySelectorAll('a, button')).map((a) => a.getAttribute('aria-label'))).toEqual(['الرئيسية', 'الدروس', 'رحلتك', 'لوحة التقدم', 'المحفوظة']);
    expectClean(el);
  });

  it('save-progress banner: Arabic copy and buttons', async () => {
    const el = await render(SaveProgressBannerComponent);

    expect(el.querySelector('section')!.getAttribute('aria-label')).toBe('احفظ تقدمك');
    expect(el.textContent).toContain('تقدمك محفوظ على هذا الجهاز فقط.');
    expect(el.querySelector('[data-testid="save-prompt-register"]')!.textContent!.trim()).toBe('أنشئ حسابًا');
    expectClean(el);
  });

  it('footer: Arabic tagline, the logo kept left-to-right', async () => {
    const el = await render(LearnFooterComponent);

    expect(el.textContent).toContain('ساحة عملية لتعلّم Angular.');
    expect(el.textContent).toContain('من إعداد');
    expect(el.querySelector('footer span[dir="ltr"]')!.textContent).toContain('Angular');
    expectClean(el);
  });

  it('toast: Arabic close button, anchored to the end edge', async () => {
    const el = await render(ToastComponent);
    TestBed.inject(ToastService).success('تم الحفظ');
    TestBed.tick();

    expect(el.querySelector('button')!.getAttribute('aria-label')).toBe('أغلق الإشعار');
    expect(el.querySelector('div')!.className).toContain('sm:end-5');
    expectClean(el);
  });

  it('search palette: Arabic placeholder and empty state, input follows what is typed, Arabic titles shown', async () => {
    const fixture = TestBed.createComponent(SearchPaletteComponent);
    TestBed.inject(SearchPaletteService).toggle();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    // English already has one finding here (the search field is named only by its placeholder); Arabic must match it.
    const englishFindings = auditAccessibility(el).length;
    await useArabic();
    fixture.detectChanges();

    const input = el.querySelector('input')!;
    expect(input.placeholder).toContain('ابحث في الدروس');
    expect(input.getAttribute('dir')).toBe('auto');
    expect(el.querySelector('button bdi')).toBeNull();
    expect(visibleText(el)).toContain('البداية');
    expect(RAW_KEY.test(visibleText(el))).toBeFalse();
    expect(physicalClasses(el)).toEqual([]);
    expect(auditAccessibility(el).length).toBe(englishFindings);

    fixture.componentInstance.onQueryChange('zzzz');
    fixture.detectChanges();
    expect(el.textContent).toContain('لا شيء يطابق');
    expect(RAW_KEY.test(visibleText(el))).toBeFalse();
  });
});
