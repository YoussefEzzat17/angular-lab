import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { LanguageService } from '../core/i18n/language.service';
import { FeedbackPromptComponent } from './feedback-prompt.component';

describe('FeedbackPromptComponent', () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
  });

  function render() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(FeedbackPromptComponent);
    fixture.detectChanges();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('invites feedback with a link to the feedback page', () => {
    const { el } = render();

    expect(el.textContent).toContain('Found something unclear or wrong in this lesson?');
    expect(el.querySelector('a[href="/feedback"]')!.textContent!.trim()).toBe('Send feedback');
  });

  it('speaks Arabic when Arabic is chosen', async () => {
    const { fixture, el } = render();

    await TestBed.inject(LanguageService).use('ar');
    fixture.detectChanges();

    expect(el.querySelector('a[href="/feedback"]')!.textContent!.trim()).toBe('أرسل رأيك');
  });
});
