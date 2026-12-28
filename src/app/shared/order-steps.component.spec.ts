import { TestBed } from '@angular/core/testing';

import { OrderStepsComponent, startingOrder } from './order-steps.component';

const STEPS = ['First', 'Second', 'Third', 'Fourth'];

describe('startingOrder', () => {
  it('is never already solved', () => {
    for (let n = 2; n <= 8; n++) {
      expect(startingOrder(n)).not.toEqual(Array.from({ length: n }, (_, i) => i));
    }
  });

  it('is a permutation of every step', () => {
    expect([...startingOrder(5)].sort()).toEqual([0, 1, 2, 3, 4]);
  });

  it('handles zero and one step', () => {
    expect(startingOrder(0)).toEqual([]);
    expect(startingOrder(1)).toEqual([0]);
  });
});

describe('OrderStepsComponent', () => {
  function setup() {
    const fixture = TestBed.createComponent(OrderStepsComponent);
    fixture.componentRef.setInput('steps', STEPS);
    fixture.componentRef.setInput('explanation', 'Because that is how it flows.');
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const click = (testId: string) => {
      root.querySelector<HTMLButtonElement>(`[data-testid="${testId}"]`)?.click();
      fixture.detectChanges();
    };
    const shown = () => Array.from(root.querySelectorAll('[data-testid="order-text"]')).map((e) => e.textContent?.trim());
    const text = (testId: string) => root.querySelector(`[data-testid="${testId}"]`)?.textContent?.replace(/\s+/g, ' ').trim();
    /** Moves steps with the real buttons until the list matches `target`. */
    const arrange = (target: string[]) => {
      for (let position = 0; position < target.length; position++) {
        let at = shown().indexOf(target[position]);
        while (at > position) {
          click(`order-up-${at}`);
          at--;
        }
      }
    };
    return { root, click, shown, text, arrange };
  }

  it('starts with all the steps shuffled and no result', () => {
    const { root, shown } = setup();

    expect([...shown()].sort()).toEqual([...STEPS].sort());
    expect(shown()).not.toEqual(STEPS);
    expect(root.querySelector('[data-testid="order-result"]')).toBeNull();
  });

  it('moves a step up and down with the arrow buttons', () => {
    const { click, shown } = setup();
    const before = shown();

    click('order-down-0');
    expect(shown()).toEqual([before[1], before[0], before[2], before[3]]);

    click('order-up-1');
    expect(shown()).toEqual(before);
  });

  it('ignores a move off either end of the list', () => {
    const { click, shown } = setup();
    const before = shown();

    click('order-up-0');
    click('order-down-3');

    expect(shown()).toEqual(before);
  });

  it('says how many steps are in the right place without giving the answer away', () => {
    const { click, text, shown } = setup();

    click('order-check');

    expect(text('order-result')).toMatch(/^\d of 4 steps are in the right place\./);
    expect(text('order-result')).not.toContain('Because that is how it flows.');
    expect(shown()).not.toEqual(STEPS);
  });

  it('confirms and explains once the order is right', () => {
    const { click, text, arrange, shown } = setup();

    arrange(STEPS);
    click('order-check');

    expect(shown()).toEqual(STEPS);
    expect(text('order-result')).toContain('That is the right order.');
    expect(text('order-result')).toContain('Because that is how it flows.');
  });

  it('clears the result when a step is moved after checking', () => {
    const { root, click } = setup();
    click('order-check');

    click('order-down-0');

    expect(root.querySelector('[data-testid="order-result"]')).toBeNull();
  });

  it('goes back to the starting order on Start over', () => {
    const { click, shown } = setup();
    const start = shown();
    click('order-down-0');
    click('order-down-1');

    click('order-reset');

    expect(shown()).toEqual(start);
  });

  describe('help for a stuck learner', () => {
    function setupWith(steps: string[], helpedLabel?: string) {
      const fixture = TestBed.createComponent(OrderStepsComponent);
      fixture.componentRef.setInput('steps', steps);
      fixture.componentRef.setInput('explanation', 'Because that is how it flows.');
      if (helpedLabel) {
        fixture.componentRef.setInput('helpedLabel', helpedLabel);
      }
      fixture.detectChanges();
      const root: HTMLElement = fixture.nativeElement;
      const click = (testId: string) => {
        root.querySelector<HTMLButtonElement>(`[data-testid="${testId}"]`)?.click();
        fixture.detectChanges();
      };
      const shown = () => Array.from(root.querySelectorAll('[data-testid="order-text"]')).map((e) => e.textContent?.trim());
      const lockedRows = () =>
        Array.from(root.querySelectorAll('[data-testid^="order-locked-"]')).map((e) => Number(e.getAttribute('data-testid')?.replace('order-locked-', '')));
      const helped = () => root.querySelector('[data-testid="order-helped"]');
      return { root, click, shown, lockedRows, helped };
    }

    it('places one right step after the second failed check and locks it', () => {
      const { root, click, shown, lockedRows } = setupWith(STEPS);

      click('order-check');
      expect(lockedRows()).toEqual([]);
      click('order-check');

      // The starting order is rotated by two, so every row is wrong: the top row gets its right step.
      expect(shown()[0]).toBe('First');
      expect(lockedRows()).toEqual([0]);
      expect(root.querySelector('[data-testid="order-up-0"]')).toBeNull();
      expect(root.querySelector('[data-testid="order-down-0"]')).toBeNull();
      expect([...shown()].sort()).toEqual([...STEPS].sort());
    });

    it('places one more after each later failed check', () => {
      const { click, shown, lockedRows } = setupWith(['A', 'B', 'C', 'D', 'E']);

      click('order-check');
      expect(lockedRows()).toEqual([]);
      click('order-check');
      expect(lockedRows()).toEqual([0]);
      click('order-check');
      expect(lockedRows()).toEqual([0, 1]);
      expect(shown().slice(0, 2)).toEqual(['A', 'B']);
      click('order-check');
      expect(lockedRows()).toEqual([0, 1, 2]);
      expect(shown().slice(0, 3)).toEqual(['A', 'B', 'C']);
    });

    it('never places a step when only two are wrong', () => {
      const { click, shown, lockedRows, helped } = setupWith(['A', 'B', 'C', 'D', 'E']);
      click('order-check');
      click('order-check');
      click('order-check');
      click('order-check');
      expect(lockedRows()).toEqual([0, 1, 2]);

      // Only D and E are left, and they are swapped: more checks place nothing.
      click('order-check');
      click('order-check');

      expect(lockedRows()).toEqual([0, 1, 2]);
      expect(shown()).toEqual(['A', 'B', 'C', 'E', 'D']);
      expect(helped()).not.toBeNull();
    });

    it('never places a step in a 2-step exercise', () => {
      const { click, shown, lockedRows, helped } = setupWith(['A', 'B']);

      for (let i = 0; i < 5; i++) {
        click('order-check');
      }

      expect(lockedRows()).toEqual([]);
      expect(helped()).toBeNull();
      expect(shown()).toEqual(['B', 'A']);
    });

    it('moves skip a locked row', () => {
      const { click, shown, lockedRows } = setupWith(['A', 'B', 'C', 'D', 'E']);
      click('order-check');
      click('order-check');
      click('order-check');
      expect(lockedRows()).toEqual([0, 1]);
      const before = shown();

      // Row 2 moving up would land on the locked row 1: nothing moves.
      click('order-up-2');
      expect(shown()).toEqual(before);

      // A move between two unlocked rows still works, and the locked rows never change.
      click('order-down-2');
      expect(shown()).toEqual([before[0], before[1], before[3], before[2], before[4]]);
      expect(shown().slice(0, 2)).toEqual(['A', 'B']);
    });

    it('jumps over a locked row in the middle of the list', () => {
      const { root, click, shown, lockedRows } = setupWith(['A', 'B', 'C', 'D', 'E', 'F']);
      // Put A in place by hand, so the first help lands on row 1 (a locked row with a free row above it).
      const at = () => shown().indexOf('A');
      while (at() > 0) {
        click(`order-up-${at()}`);
      }
      click('order-check');
      click('order-check');
      expect(lockedRows()).toEqual([1]);
      expect(shown().slice(0, 2)).toEqual(['A', 'B']);
      expect(root.querySelector('[data-testid="order-up-1"]')).toBeNull();

      // Row 0 is right but unlocked; moving it down must skip the locked row 1 and land on row 2.
      const before = shown();
      click('order-down-0');
      expect(shown()).toEqual([before[2], before[1], before[0], before[3], before[4], before[5]]);
      expect(shown()[1]).toBe('B');
    });

    it('start over clears the help', () => {
      const { root, click, shown, lockedRows, helped } = setupWith(STEPS);
      const start = shown();
      click('order-check');
      click('order-check');
      expect(helped()).not.toBeNull();

      click('order-reset');

      expect(shown()).toEqual(start);
      expect(lockedRows()).toEqual([]);
      expect(helped()).toBeNull();
      expect(root.querySelector('[data-testid="order-up-0"]')).not.toBeNull();

      // The failed count is back to 0: one check is not enough to get help again.
      click('order-check');
      expect(lockedRows()).toEqual([]);
    });

    it('shows the helped line once help was given, in the label it is given', () => {
      const { click, helped } = setupWith(STEPS, 'رتّبنا خطوة واحدة لك. رتّب الباقي.');

      click('order-check');
      expect(helped()).toBeNull();
      click('order-check');

      expect(helped()?.textContent?.trim()).toBe('رتّبنا خطوة واحدة لك. رتّب الباقي.');
      expect(helped()?.getAttribute('role')).toBe('status');
    });

    it('says the English line by default', () => {
      const { click, helped } = setupWith(STEPS);
      click('order-check');
      click('order-check');

      expect(helped()?.textContent?.trim()).toBe('We placed one step for you. Order the rest.');
    });
  });
});
