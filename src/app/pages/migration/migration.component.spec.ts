import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { MigrationArComponent } from './migration.component.ar';
import { MigrationComponent, planUpdate } from './migration.component';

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
const choose = (fixture: { detectChanges(): void }, root: HTMLElement, testId: string, value: string) => {
  const select = root.querySelector<HTMLSelectElement>(`[data-testid="${testId}"]`)!;
  select.value = value;
  select.dispatchEvent(new Event('change'));
  fixture.detectChanges();
};

describe('Migration lesson', () => {
  afterEach(() => localStorage.clear());

  describe('old or modern', () => {
    const pick = (fixture: { detectChanges(): void }, root: HTMLElement, snippet: string, label: string) => {
      Array.from(root.querySelectorAll<HTMLButtonElement>(`[data-snippet="${snippet}"] button`)).find((b) => b.textContent?.trim() === label)!.click();
      fixture.detectChanges();
    };
    const result = (root: HTMLElement, snippet: string) => root.querySelector(`[data-snippet="${snippet}"] [data-result]`)!.getAttribute('data-result');

    it('marks each pick right or wrong with the reason, and keeps a score', () => {
      const { fixture, root } = render(MigrationComponent, 'why');
      expect(result(root, 'ngif')).toBe('none');

      pick(fixture, root, 'ngif', 'Old style');
      expect(result(root, 'ngif')).toBe('right');
      expect(root.querySelector('[data-snippet="ngif"]')!.textContent).toContain('@if built in');

      pick(fixture, root, 'input', 'Old style');
      expect(result(root, 'input')).toBe('wrong');
      expect(text(root, 'era-score')).toBe('1 / 6 right');

      Array.from(root.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent?.trim() === 'Start again')!.click();
      fixture.detectChanges();
      expect(text(root, 'era-score')).toBe('0 / 6 right');
    });

    it('keeps the score in Arabic', () => {
      const { fixture, root } = render(MigrationArComponent, 'why');
      pick(fixture, root, 'ngif', 'أسلوب قديم');
      expect(text(root, 'era-score')).toBe('1 / 6 صحيحة');
    });
  });

  describe('planning an update', () => {
    it('makes one command per major version', () => {
      expect(planUpdate(16, 17)).toEqual({ commands: ['ng update @angular/core@17 @angular/cli@17'], skipped: false });
      const plan = planUpdate(15, 18);
      expect(plan.commands).toEqual([
        'ng update @angular/core@16 @angular/cli@16',
        'ng update @angular/core@17 @angular/cli@17',
        'ng update @angular/core@18 @angular/cli@18',
      ]);
      expect(plan.skipped).toBeTrue();
      expect(planUpdate(18, 18)).toEqual({ commands: [], skipped: false });
      expect(planUpdate(19, 17).commands).toEqual([]);
    });

    it('refuses a jump of several versions in the terminal, and lists the runs instead', () => {
      const { fixture, root } = render(MigrationComponent, 'update');
      expect(text(root, 'update-commands')).toContain('@angular/core@17');
      expect(root.querySelector('[data-testid="update-skip"]')).toBeNull();

      choose(fixture, root, 'update-from', '15');
      choose(fixture, root, 'update-to', '18');
      expect(text(root, 'update-commands')).toContain('not supported');
      expect(text(root, 'update-commands')).toContain('@angular/core@16');
      expect(text(root, 'update-skip')).toContain('3 major versions');
    });

    it('stops on uncommitted changes, and says when there is nothing to do', () => {
      const { fixture, root } = render(MigrationComponent, 'update');
      click(fixture, root, '[data-testid="dirty-tree"]');
      expect(text(root, 'update-commands')).toContain('Repository is not clean');
      expect(root.querySelector('[data-testid="update-dirty"]')).not.toBeNull();

      click(fixture, root, '[data-testid="dirty-tree"]');
      choose(fixture, root, 'update-from', '20');
      choose(fixture, root, 'update-to', '19');
      expect(root.querySelector('[data-testid="update-none"]')).not.toBeNull();
    });
  });

  describe('old to new', () => {
    it('shows the schematic for the chosen pattern', () => {
      const { fixture, root } = render(MigrationComponent, 'patterns');
      expect(text(root, 'pattern-schematic')).toContain('ng generate @angular/core:standalone');

      click(fixture, root, '[data-pattern="control-flow"]');
      expect(text(root, 'pattern-schematic')).toContain('ng generate @angular/core:control-flow');
      expect(text(root, 'pattern-before')).toContain('*ngFor');
      expect(text(root, 'pattern-after')).toContain('@for');
    });
  });

  describe('without zone.js', () => {
    beforeEach(() => jasmine.clock().install());
    afterEach(() => jasmine.clock().uninstall());

    it('a plain field follows the timer only while zone.js is on; a signal always does', () => {
      const { fixture, root } = render(MigrationComponent, 'zoneless');
      click(fixture, root, '[data-testid="zone-tick"]');
      jasmine.clock().tick(600);
      fixture.detectChanges();
      expect(text(root, 'plain-count')).toBe('1');
      expect(text(root, 'signal-count')).toBe('1');

      click(fixture, root, '[data-testid="zone-toggle"]');
      click(fixture, root, '[data-testid="zone-tick"]');
      jasmine.clock().tick(600);
      fixture.detectChanges();
      expect(text(root, 'plain-count')).toBe('1');
      expect(text(root, 'plain-real')).toBe('2');
      expect(text(root, 'signal-count')).toBe('2');
      expect(root.querySelector('[data-testid="plain-stale"]')).not.toBeNull();
    });

    it('works the same in Arabic', () => {
      const { fixture, root } = render(MigrationArComponent, 'zoneless');
      click(fixture, root, '[data-testid="zone-toggle"]');
      click(fixture, root, '[data-testid="zone-tick"]');
      jasmine.clock().tick(600);
      fixture.detectChanges();
      expect(text(root, 'plain-count')).toBe('0');
      expect(text(root, 'signal-count')).toBe('1');
    });
  });

  describe('reviewing a plan', () => {
    it('counts the real problems found and the false alarms', () => {
      const { fixture, root } = render(MigrationComponent, 'plan');
      click(fixture, root, '[data-candidate="jump"]');
      click(fixture, root, '[data-candidate="zone"]');
      click(fixture, root, '[data-candidate="guide"]');
      click(fixture, root, '[data-testid="check-review"]');
      expect(text(root, 'review-result')).toContain('2 / 4 real problems found · 1 false alarms');
    });
  });

  it('renders every section in both languages', () => {
    for (const section of ['why', 'update', 'patterns', 'zoneless', 'plan']) {
      for (const component of [MigrationComponent, MigrationArComponent] as const) {
        TestBed.resetTestingModule();
        const { root } = render(component as new () => unknown, section);
        expect(root.querySelector('section')).withContext(`${component.name} ${section}`).not.toBeNull();
      }
    }
  });
});
