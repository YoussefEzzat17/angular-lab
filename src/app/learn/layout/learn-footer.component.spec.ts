import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { resetLanguage, useArabic } from '../../testing/arabic';
import { LearnFooterComponent } from './learn-footer.component';

describe('LearnFooterComponent errors link', () => {
  afterEach(resetLanguage);

  async function render(lang: 'en' | 'ar') {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    if (lang === 'ar') await useArabic();
    const fixture = TestBed.createComponent(LearnFooterComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('links to the error index in English', async () => {
    const link = (await render('en')).querySelector<HTMLAnchorElement>('[data-testid="footer-errors"]')!;
    expect(link.getAttribute('href')).toBe('/errors');
    expect(link.textContent).toContain('Angular errors');
  });

  it('links to the Arabic error index in Arabic', async () => {
    const link = (await render('ar')).querySelector<HTMLAnchorElement>('[data-testid="footer-errors"]')!;
    expect(link.getAttribute('href')).toBe('/ar/errors');
    expect(link.textContent).toContain('أخطاء Angular');
  });
});
