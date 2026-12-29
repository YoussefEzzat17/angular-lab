import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ReadingErrorsArComponent } from './reading-errors.component.ar';
import { ReadingErrorsComponent, httpMessage } from './reading-errors.component';

function render<T>(component: new () => T, section: string) {
  localStorage.clear();
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(component);
  (fixture.componentRef as { setInput: (n: string, v: unknown) => void }).setInput('section', section);
  fixture.detectChanges();
  return { fixture, root: fixture.nativeElement as HTMLElement };
}

const text = (root: HTMLElement, testId: string) => root.querySelector(`[data-testid="${testId}"]`)?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
const click = (fixture: { detectChanges(): void }, root: HTMLElement, selector: string) => {
  root.querySelector<HTMLElement>(selector)!.click();
  fixture.detectChanges();
};

describe('Reading errors lesson', () => {
  afterEach(() => localStorage.clear());

  describe('the parts of an error', () => {
    it('shows the text of the chosen part and what it means', () => {
      const { fixture, root } = render(ReadingErrorsComponent, 'anatomy');
      expect(text(root, 'part-text')).toBe("Property 'titel' does not exist on type 'Order'.");

      click(fixture, root, '[data-part="location"]');
      expect(text(root, 'part-text')).toBe('src/app/order-card.ts:14:22');
      expect(text(root, 'part-explain')).toContain('line 14');
    });

    it('keeps the error text in English in the Arabic lesson', () => {
      const { fixture, root } = render(ReadingErrorsArComponent, 'anatomy');
      click(fixture, root, '[data-part="hint"]');
      expect(text(root, 'part-text')).toBe("Did you mean 'title'?");
      expect(text(root, 'part-explain')).toContain('خطأ إملائي');
    });
  });

  describe('picking the fix', () => {
    const result = (root: HTMLElement, id: string) => root.querySelector(`[data-case="${id}"] [data-result]`)!.getAttribute('data-result');

    it('marks the fix right or wrong with the reason, and keeps a score', () => {
      const { fixture, root } = render(ReadingErrorsComponent, 'compile');
      expect(result(root, 'ng8001')).toBe('none');

      click(fixture, root, '[data-case="ng8001"] [data-option="a"]');
      expect(result(root, 'ng8001')).toBe('right');
      click(fixture, root, '[data-case="ts2551"] [data-option="c"]');
      expect(result(root, 'ts2551')).toBe('wrong');
      expect(root.querySelector('[data-case="ts2551"]')!.textContent).toContain('keeps the bug');
      expect(text(root, 'fix-score')).toBe('1 / 4 right');
    });

    it('keeps the score in Arabic', () => {
      const { fixture, root } = render(ReadingErrorsArComponent, 'compile');
      click(fixture, root, '[data-case="ng8004"] [data-option="c"]');
      expect(text(root, 'fix-score')).toBe('1 / 4 صحيحة');
    });
  });

  describe('the decoder', () => {
    it('shows the message, its meaning and a fix for the chosen error', () => {
      const { fixture, root } = render(ReadingErrorsComponent, 'runtime');
      expect(text(root, 'decoder-message')).toContain('No provider found for `BookApi`');
      expect(text(root, 'decoder-fix')).toContain("providedIn: 'root'");

      click(fixture, root, '[data-error="route"]');
      expect(text(root, 'decoder-message')).toContain('NG04002');
      expect(text(root, 'decoder-means')).toContain('no route matches');
    });
  });

  describe('HTTP statuses', () => {
    it('builds the message Angular puts on an HttpErrorResponse', () => {
      expect(httpMessage('https://x.dev/a', 404, 'Not Found')).toBe('Http failure response for https://x.dev/a: 404 Not Found');
      expect(httpMessage('https://x.dev/a', 0, 'Unknown Error')).toBe('Http failure response for (unknown url): 0 Unknown Error');
    });

    it('shows the message and who fixes it for the chosen status', () => {
      const { fixture, root } = render(ReadingErrorsComponent, 'http');
      expect(text(root, 'http-message')).toContain('404 Not Found');

      click(fixture, root, '[data-status="0"]');
      expect(text(root, 'http-message')).toContain('0 Unknown Error');
      expect(text(root, 'http-means')).toContain('No answer came back');

      click(fixture, root, '[data-status="500"]');
      expect(text(root, 'http-side')).toContain('server side');
    });
  });

  describe('reviewing an approach', () => {
    it('counts the real problems found and the false alarms', () => {
      const { fixture, root } = render(ReadingErrorsComponent, 'method');
      click(fixture, root, '[data-candidate="last"]');
      click(fixture, root, '[data-candidate="photo"]');
      click(fixture, root, '[data-candidate="docs"]');
      click(fixture, root, '[data-testid="check-review"]');
      expect(text(root, 'review-result')).toContain('2 / 4 real problems found · 1 false alarms');
    });
  });

  it('ends the method section with a link to all the error pages', () => {
    const en = render(ReadingErrorsComponent, 'method');
    expect(en.root.querySelector('[data-testid="all-error-pages"]')!.getAttribute('href')).toBe('/errors');
    expect(text(en.root, 'all-error-pages')).toContain('All the error pages');
    TestBed.resetTestingModule();
    const ar = render(ReadingErrorsArComponent, 'method');
    expect(ar.root.querySelector('[data-testid="all-error-pages"]')!.getAttribute('href')).toBe('/ar/errors');
    expect(text(ar.root, 'all-error-pages')).toContain('كل صفحات الأخطاء');
  });

  it('renders every section in both languages', () => {
    for (const section of ['anatomy', 'compile', 'runtime', 'http', 'method']) {
      for (const component of [ReadingErrorsComponent, ReadingErrorsArComponent] as const) {
        TestBed.resetTestingModule();
        const { root } = render(component as new () => unknown, section);
        expect(root.querySelector('section')).withContext(`${component.name} ${section}`).not.toBeNull();
      }
    }
  });
});
