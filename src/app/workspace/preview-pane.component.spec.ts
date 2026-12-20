import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PreviewPaneComponent } from './preview-pane.component';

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
