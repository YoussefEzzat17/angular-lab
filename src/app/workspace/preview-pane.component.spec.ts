import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { resetLanguage, useArabic } from '../testing/arabic';
import { PreviewPaneComponent, RUNNER_HINT_LINES, withoutRunnerHints } from './preview-pane.component';

function render() {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(PreviewPaneComponent);
  fixture.detectChanges();
  return { fixture, pane: fixture.componentInstance, root: fixture.nativeElement as HTMLElement };
}

describe('PreviewPaneComponent error help', () => {
  it('explains the first known error in plain words, with a link to the lesson', () => {
    const { fixture, pane, root } = render();
    expect(root.querySelector('[data-testid="error-help"]')).toBeNull();

    pane.lines.set([
      { level: 'log', text: 'hello' },
      { level: 'error', text: "NG0304: 'app-order-card' is not a known element (used in the 'OrderPage' component template):" },
      { level: 'error', text: 'ERROR ctx.totl is not a function' },
    ]);
    fixture.detectChanges();

    const help = root.querySelector('[data-testid="error-help"]')!;
    expect(help.textContent).toContain('NG0304');
    expect(root.querySelector('[data-testid="error-help-means"]')!.textContent).toContain('<app-order-card>');
    expect(help.querySelector('a')!.getAttribute('href')).toBe('/learn/reading-errors');
  });

  it('reads the error that stopped the preview before the logged ones', () => {
    const { fixture, pane, root } = render();
    pane.lines.set([{ level: 'error', text: 'ERROR ctx.totl is not a function' }]);
    pane.error.set('NG0201: No provider found for `BookApi`. Source: Environment Injector.');
    fixture.detectChanges();
    expect(root.querySelector('[data-testid="error-help"]')!.textContent).toContain('NG0201');
  });

  it('stays out of the way for errors it does not know and for test runs', () => {
    const { fixture, pane, root } = render();
    pane.error.set('Something odd happened');
    fixture.detectChanges();
    expect(root.querySelector('[data-testid="error-help"]')).toBeNull();

    pane.error.set('ctx.totl is not a function');
    pane.tests.set([]);
    fixture.detectChanges();
    expect(root.querySelector('[data-testid="error-help"]')).toBeNull();
  });
});

describe('PreviewPaneComponent link to the error page', () => {
  const NG0201 = 'NG0201: No provider found for `BookApi`. Source: Environment Injector.';
  const pageLink = (root: HTMLElement) => root.querySelector<HTMLAnchorElement>('[data-testid="error-help-page"]');

  it('links an error that has a page to its English page', () => {
    const { fixture, pane, root } = render();
    pane.error.set(NG0201);
    fixture.detectChanges();
    expect(pageLink(root)!.getAttribute('href')).toBe('/errors/ng0201');
    expect(pageLink(root)!.textContent).toContain('Read the full page');
  });

  afterEach(resetLanguage);

  it('links to the Arabic page in Arabic', async () => {
    const { fixture, pane, root } = render();
    await useArabic();
    pane.error.set(NG0201);
    fixture.detectChanges();
    expect(pageLink(root)!.getAttribute('href')).toBe('/ar/errors/ng0201');
    expect(pageLink(root)!.textContent).toContain('اقرأ الصفحة كاملة');
  });

  it('has no page link for an error without a page', () => {
    const { fixture, pane, root } = render();
    pane.error.set('TypeError: ctx.totl is not a function');
    fixture.detectChanges();
    expect(root.querySelector('[data-testid="error-help"]')).not.toBeNull();
    expect(pageLink(root)).toBeNull();
  });

  it('shows no help box and no page link in a drill, so the page cannot give the fix away', () => {
    const { fixture, pane, root } = render();
    fixture.componentRef.setInput('drill', true);
    pane.error.set(NG0201);
    fixture.detectChanges();
    expect(root.querySelector('[data-testid="error-help"]')).toBeNull();
    expect(pageLink(root)).toBeNull();
    expect(root.querySelector('a[href*="/errors/"]')).toBeNull();
  });
});

describe('PreviewPaneComponent drill mode', () => {
  const NG0950 = "NG0950: Input is required but no value is available yet. Find more at https://angular.dev/errors/NG0950";

  function renderDrill(drill: boolean) {
    const { fixture, pane, root } = render();
    fixture.componentRef.setInput('drill', drill);
    pane.error.set(NG0304);
    pane.lines.set([{ level: 'error', text: `${NG0950}\n${RUNNER_HINT_LINES[0]}` }]);
    fixture.detectChanges();
    return { root };
  }
  const NG0304 = "NG0304: 'app-task-card' is not a known element (used in the 'App' component template):";

  it('shows no explanation and no NG0950 hint line in a drill', () => {
    const { root } = renderDrill(true);
    expect(root.querySelector('[data-testid="error-help"]')).toBeNull();
    const consoleText = root.querySelector('[data-testid="preview-console"]')!.textContent!;
    expect(consoleText).toContain('NG0950');
    expect(consoleText).not.toContain(RUNNER_HINT_LINES[0]);
  });

  it('keeps both outside a drill', () => {
    const { root } = renderDrill(false);
    expect(root.querySelector('[data-testid="error-help"]')).not.toBeNull();
    expect(root.querySelector('[data-testid="preview-console"]')!.textContent).toContain(RUNNER_HINT_LINES[0]);
  });

  it('withoutRunnerHints drops only the hint line', () => {
    const message = 'NG0950: Input is required';
    expect(withoutRunnerHints(`${message}\n${RUNNER_HINT_LINES[0]}`)).toBe(message);
    expect(withoutRunnerHints(message)).toBe(message);
  });
});
