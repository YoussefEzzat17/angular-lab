import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';

import { LanguageService } from '../core/i18n/language.service';
import { ErrorPageComponent } from './error-page.component';
import { errorBySlug } from './errors-data';

describe('ErrorPageComponent', () => {
  async function render(slug: string, lang: 'en' | 'ar' = 'en') {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ActivatedRoute, useValue: { snapshot: { data: { slug } } } }],
    });
    await TestBed.inject(LanguageService).use(lang);
    const fixture = TestBed.createComponent(ErrorPageComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }
  const hrefs = (root: HTMLElement) => [...root.querySelectorAll('a')].map((a) => a.getAttribute('href'));

  it('has exactly one h1, the entry heading', async () => {
    const root = await render('ng0201');
    expect(root.querySelectorAll('h1').length).toBe(1);
    expect(root.querySelector('h1')?.textContent?.trim()).toBe(errorBySlug('ng0201')!.en.heading);
  });

  it('shows the message in an English left-to-right pre with a label', async () => {
    const root = await render('ng0201');
    const pre = root.querySelector('pre[data-testid="error-message"]')!;
    expect(pre.getAttribute('lang')).toBe('en');
    expect(pre.getAttribute('dir')).toBe('ltr');
    expect(pre.getAttribute('aria-label')).toBe('The message');
    expect(pre.textContent).toContain(errorBySlug('ng0201')!.message.split('\n')[0]);
  });

  it('keeps the message English and left to right on the Arabic page (Review Focus 2)', async () => {
    const root = await render('ng0201', 'ar');
    const pre = root.querySelector('pre[data-testid="error-message"]')!;
    expect(pre.getAttribute('lang')).toBe('en');
    expect(pre.getAttribute('dir')).toBe('ltr');
    expect(root.querySelector('h1')?.textContent?.trim()).toBe(errorBySlug('ng0201')!.ar.heading);
    expect(pre.getAttribute('aria-label')).toBe('الرسالة');
  });

  it('links an error with a drill to the drill', async () => {
    const root = await render('ng0201');
    expect(hrefs(root)).toContain('/drills/drill-no-provider');
    expect(root.querySelector('a[href="/drills/drill-no-provider"]')?.textContent).toContain('Fix this fault yourself');
  });

  it('links an error with a lesson to its section and to reading-errors', async () => {
    const root = await render('ng0302');
    expect(hrefs(root)).toContain('/learn/pipes/builtin');
    expect(hrefs(root)).toContain('/learn/reading-errors');
    expect(hrefs(root).some((h) => h?.startsWith('/drills/'))).toBeFalse();
  });

  it('prefixes the lesson links and the related links with /ar in Arabic', async () => {
    const root = await render('ng0302', 'ar');
    expect(hrefs(root)).toContain('/ar/learn/pipes/builtin');
    expect(hrefs(root)).toContain('/ar/learn/reading-errors');
    expect(hrefs(root).filter((h) => h?.includes('/errors/')).every((h) => h!.startsWith('/ar/errors'))).toBeTrue();
  });

  it('shows "in this editor" for a build error only', async () => {
    expect((await render('ng8001')).querySelector('[data-testid="in-editor"]')).not.toBeNull();
    TestBed.resetTestingModule();
    expect((await render('ng0201')).querySelector('[data-testid="in-editor"]')).toBeNull();
  });

  it('links to each related error', async () => {
    const entry = errorBySlug('ng0201')!;
    const root = await render('ng0201');
    for (const code of entry.related) expect(hrefs(root)).toContain(`/errors/${code.toLowerCase()}`);
  });

  it('links the breadcrumb back to the index', async () => {
    expect(hrefs(await render('ng0201'))).toContain('/errors');
  });
});
