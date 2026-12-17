import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { StateManagementArComponent } from './state-management.component.ar';
import { StateManagementComponent } from './state-management.component';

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

describe('State management lesson', () => {
  afterEach(() => localStorage.clear());

  describe('where would you put it', () => {
    const choose = (fixture: { detectChanges(): void }, root: HTMLElement, scenario: string, place: string) => {
      const button = Array.from(root.querySelectorAll<HTMLButtonElement>(`[data-scenario="${scenario}"] button`)).find((b) => b.textContent?.trim() === place);
      button!.click();
      fixture.detectChanges();
    };
    const result = (root: HTMLElement, scenario: string) => root.querySelector(`[data-scenario="${scenario}"] [data-result]`)!.getAttribute('data-result');

    it('says nothing until a choice is made, then marks it right or wrong with the reason', () => {
      const { fixture, root } = render(StateManagementComponent, 'why');
      expect(result(root, 'cart')).toBe('none');

      choose(fixture, root, 'cart', 'In a shared store');
      expect(result(root, 'cart')).toBe('right');
      expect(root.querySelector('[data-scenario="cart"]')!.textContent).toContain('One shared owner');

      choose(fixture, root, 'page', 'In the component');
      expect(result(root, 'page')).toBe('wrong');
      expect(root.querySelector('[data-scenario="page"]')!.textContent).toContain('survives a refresh');
    });

    it('keeps a score, and starts again', () => {
      const { fixture, root } = render(StateManagementComponent, 'why');
      choose(fixture, root, 'menu', 'In the component');
      choose(fixture, root, 'user', 'In the URL');
      expect(text(root, 'scenario-score')).toBe('1 / 6 right');

      Array.from(root.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent?.trim() === 'Start again')!.click();
      fixture.detectChanges();
      expect(text(root, 'scenario-score')).toBe('0 / 6 right');
    });
  });

  describe('the hand-made store', () => {
    it('adds a product by making a new object, and the computed values follow', () => {
      const { fixture, root } = render(StateManagementComponent, 'service');
      click(fixture, root, '[data-add="2"]');
      click(fixture, root, '[data-add="2"]');
      click(fixture, root, '[data-add="1"]');

      expect(text(root, 'cart-count')).toBe('3');
      expect(text(root, 'cart-total')).toBe('$9');
      expect(root.querySelector('[data-testid="cart-stale"]')).toBeNull();
      expect(text(root, 'cart-log')).toContain('made a new object');
    });

    it('changing the array in place leaves the computed values behind, and says so', () => {
      const { fixture, root } = render(StateManagementComponent, 'service');
      click(fixture, root, '[data-add="1"]');
      click(fixture, root, '[data-testid="by-hand"]');
      click(fixture, root, '[data-add="3"]');

      // the array holds both products, but the signal was never told
      expect(text(root, 'cart-state')).toContain('Backpack');
      expect(text(root, 'cart-count')).toBe('1');
      expect(text(root, 'cart-stale')).toContain('Out of sync');
      expect(text(root, 'cart-log')).toContain('told nobody');
    });

    it('starting again clears the cart, the log and the in-place mode', () => {
      const { fixture, root } = render(StateManagementComponent, 'service');
      click(fixture, root, '[data-testid="by-hand"]');
      click(fixture, root, '[data-add="1"]');
      Array.from(root.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent?.trim() === 'Start again')!.click();
      fixture.detectChanges();

      expect(text(root, 'cart-count')).toBe('0');
      expect(root.querySelector('[data-testid="cart-stale"]')).toBeNull();
      expect(text(root, 'cart-log')).toBe('Nothing yet.');
      expect(root.querySelector('[data-testid="by-hand"]')!.getAttribute('aria-pressed')).toBe('false');
    });
  });

  describe('assemble a store', () => {
    const feature = (id: string) => `[data-feature="${id}"]`;

    it('starts with the state only, and adds code and members as features are switched on', () => {
      const { fixture, root } = render(StateManagementComponent, 'signalstore');
      expect(text(root, 'store-code')).toContain('withState');
      expect(text(root, 'store-code')).not.toContain('withComputed');
      expect(text(root, 'store-members')).toContain('store.items()');

      click(fixture, root, feature('computed'));
      click(fixture, root, feature('methods'));
      expect(text(root, 'store-code')).toContain('withComputed');
      expect(text(root, 'store-code')).toContain('patchState(store');
      expect(text(root, 'store-members')).toContain('store.count()');
      expect(text(root, 'store-members')).toContain('store.clear()');
      expect(root.querySelector('[data-testid="store-warning"]')).toBeNull();
    });

    it('warns when a feature needs state that nothing declared', () => {
      const { fixture, root } = render(StateManagementComponent, 'signalstore');
      click(fixture, root, feature('state'));
      click(fixture, root, feature('computed'));

      expect(text(root, 'store-warning')).toContain('Add withState first');
      expect(text(root, 'store-members')).not.toContain('store.count()');
    });
  });

  describe('loading with one status', () => {
    beforeEach(() => jasmine.clock().install());
    afterEach(() => jasmine.clock().uninstall());

    it('goes idle, loading, loaded, and shows the list', () => {
      const { fixture, root } = render(StateManagementComponent, 'async');
      expect(root.querySelector('[data-testid="load-view"]')!.getAttribute('data-status')).toBe('idle');

      click(fixture, root, '[data-testid="load"]');
      expect(root.querySelector('[data-testid="load-view"]')!.getAttribute('data-status')).toBe('loading');
      expect(root.querySelector<HTMLButtonElement>('[data-testid="load"]')!.disabled).toBeTrue();

      jasmine.clock().tick(800);
      fixture.detectChanges();
      expect(root.querySelector('[data-testid="load-view"]')!.getAttribute('data-status')).toBe('loaded');
      expect(text(root, 'load-view')).toContain('Backpack');
      expect(text(root, 'load-history')).toBe('idle → loading → loaded');
    });

    it('can fail on purpose, then be tried again', () => {
      const { fixture, root } = render(StateManagementComponent, 'async');
      click(fixture, root, '[data-testid="fail-next"]');
      click(fixture, root, '[data-testid="load"]');
      jasmine.clock().tick(800);
      fixture.detectChanges();

      expect(root.querySelector('[data-testid="load-view"]')!.getAttribute('data-status')).toBe('error');
      expect(text(root, 'load-view')).toContain('The server did not answer.');
      expect(text(root, 'load')).toBe('Try again');

      click(fixture, root, '[data-testid="fail-next"]');
      click(fixture, root, '[data-testid="load"]');
      jasmine.clock().tick(800);
      fixture.detectChanges();
      expect(root.querySelector('[data-testid="load-view"]')!.getAttribute('data-status')).toBe('loaded');
    });
  });

  describe('the store review', () => {
    it('finds the real problems and warns about ticks that were not problems', () => {
      const { fixture, root } = render(StateManagementComponent, 'choose');
      for (const id of ['public', 'push', 'total', 'root']) root.querySelector<HTMLInputElement>(`[data-candidate="${id}"]`)!.click();
      click(fixture, root, '[data-testid="check-review"]');

      const result = text(root, 'review-result');
      expect(result).toContain('3 / 4 real problems found');
      expect(result).toContain('1 false alarms');
    });
  });

  describe('the Arabic lesson', () => {
    it('shows the same demos in Arabic', () => {
      const { fixture, root } = render(StateManagementArComponent, 'service');
      click(fixture, root, '[data-add="1"]');
      click(fixture, root, '[data-testid="by-hand"]');
      click(fixture, root, '[data-add="2"]');

      expect(text(root, 'cart-stale')).toContain('غير متزامن');
      expect(text(root, 'cart-log')).toContain('لم يُخبر أحدًا');
    });

    it('keeps the scenarios, the score and the review in Arabic', () => {
      const { fixture, root } = render(StateManagementArComponent, 'why');
      expect(text(root, 'scenarios')).toContain('هل قائمة الملف الشخصي مفتوحة');
      Array.from(root.querySelectorAll<HTMLButtonElement>('[data-scenario="menu"] button')).find((b) => b.textContent?.trim() === 'في المكوّن')!.click();
      fixture.detectChanges();
      expect(text(root, 'scenario-score')).toBe('1 / 6 صحيحة');
    });
  });
});
