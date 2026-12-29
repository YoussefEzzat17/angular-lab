import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { LanguageService } from '../core/i18n/language.service';
import { ErrorsIndexComponent } from './errors-index.component';

describe('ErrorsIndexComponent', () => {
  function render(lang: 'en' | 'ar' = 'en') {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(LanguageService).lang.set(lang);
    const fixture = TestBed.createComponent(ErrorsIndexComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('lists 14 runtime errors and 8 build errors, each under its own heading', () => {
    const root = render();
    const groups = [...root.querySelectorAll('section')];
    expect(groups.length).toBe(2);
    expect(groups[0].querySelector('h2')?.textContent).toContain('Errors in the console');
    expect(groups[0].querySelectorAll('li').length).toBe(14);
    expect(groups[1].querySelector('h2')?.textContent).toContain('Errors when building');
    expect(groups[1].querySelectorAll('li').length).toBe(8);
    expect(root.querySelectorAll('h1').length).toBe(1);
  });

  it('links each row to its lowercase page, with the Arabic prefix in Arabic', () => {
    expect(render().querySelector('a[href="/errors/ng0201"]')).not.toBeNull();
    TestBed.resetTestingModule();
    expect(render('ar').querySelector('a[href="/ar/errors/ng0201"]')).not.toBeNull();
  });

  it('shows the code as Latin text, left to right', () => {
    const code = render().querySelector('li a [dir="ltr"]');
    expect(code?.textContent?.trim()).toBe('NG0100');
  });
});
