import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { DeployArComponent } from './deploy.component.ar';
import { DeployComponent } from './deploy.component';

function render<T>(component: new () => T, section: string) {
  localStorage.clear();
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(component);
  (fixture.componentRef as { setInput: (n: string, v: unknown) => void }).setInput('section', section);
  fixture.detectChanges();
  return { fixture, root: fixture.nativeElement as HTMLElement };
}

const press = (root: HTMLElement, text: string) =>
  Array.from(root.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent?.trim() === text)?.click();

describe('Deploy lesson', () => {
  afterEach(() => localStorage.clear());

  describe('the build demo', () => {
    const names = (root: HTMLElement) =>
      Array.from(root.querySelectorAll('[data-testid="build-table"] tbody tr')).map((tr) => tr.children[1].textContent!.trim());
    const changed = (root: HTMLElement) =>
      Array.from(root.querySelectorAll('[data-testid="build-table"] tbody tr')).map((tr) => tr.children[2].textContent!.trim() === 'downloads it');

    it('starts with every file new, as for a first-time visitor', () => {
      const { root } = render(DeployComponent, 'output');
      expect(changed(root)).toEqual([true, true, true, true, true]);
    });

    it('a rebuild with no edits changes nothing, and the names stay the same', () => {
      const { fixture, root } = render(DeployComponent, 'output');
      const before = names(root);
      press(root, 'Rebuild');
      fixture.detectChanges();
      expect(names(root)).toEqual(before);
      expect(changed(root)).toEqual([false, false, false, false, false]);
    });

    it('editing the About page renames it and every file that names it, and keeps the others', () => {
      const { fixture, root } = render(DeployComponent, 'output');
      const before = names(root);
      press(root, 'Edit the About page');
      press(root, 'Rebuild');
      fixture.detectChanges();
      const after = names(root);

      // rows: index, main, home, about, styles
      expect(changed(root)).toEqual([true, true, false, true, false]);
      expect(after[0]).toBe('index.html');
      expect(after[1]).not.toBe(before[1]);
      expect(after[3]).not.toBe(before[3]);
      expect(after[2]).toBe(before[2]);
      expect(after[4]).toBe(before[4]);
    });

    it('editing the styles leaves the app and the pages alone', () => {
      const { fixture, root } = render(DeployComponent, 'output');
      const before = names(root);
      press(root, 'Edit the styles');
      press(root, 'Rebuild');
      fixture.detectChanges();

      expect(changed(root)).toEqual([true, false, false, false, true]);
      expect(names(root)[1]).toBe(before[1]);
      expect(names(root)[4]).not.toBe(before[4]);
    });
  });

  describe('the host demo', () => {
    const answer = (root: HTMLElement) => root.querySelector('[data-testid="host-answer"]')!.textContent!.replace(/\s+/g, ' ');
    const pick = (fixture: { detectChanges(): void }, root: HTMLElement, path: string) => {
      press(root, path);
      fixture.detectChanges();
    };
    const toggleFallback = (fixture: { detectChanges(): void }, root: HTMLElement) => {
      root.querySelector<HTMLInputElement>('[data-testid="fallback"]')!.click();
      fixture.detectChanges();
    };

    it('a route gives 404 without the fallback and 200 with it', () => {
      const { fixture, root } = render(DeployComponent, 'host');
      expect(answer(root)).toContain('/about → 404');
      toggleFallback(fixture, root);
      expect(answer(root)).toContain('/about → 200');
      expect(answer(root)).toContain('router draws the right page');
    });

    it('a real file is served either way', () => {
      const { fixture, root } = render(DeployComponent, 'host');
      pick(fixture, root, '/logo.png');
      expect(answer(root)).toContain('/logo.png → 200');
      toggleFallback(fixture, root);
      expect(answer(root)).toContain('/logo.png → 200');
    });

    it('a missing file is a real 404, until the fallback turns it into a soft 404', () => {
      const { fixture, root } = render(DeployComponent, 'host');
      pick(fixture, root, '/missing.png');
      expect(answer(root)).toContain('/missing.png → 404');
      toggleFallback(fixture, root);
      expect(answer(root)).toContain('/missing.png → 200');
      expect(answer(root)).toContain('soft 404');
    });
  });

  describe('the shipping review', () => {
    it('finds the real problems and warns about ticks that were not problems', () => {
      const { fixture, root } = render(DeployComponent, 'config');
      const boxes = Array.from(root.querySelectorAll<HTMLInputElement>('fieldset input[type="checkbox"]'));
      // the four real problems come first, then the three that are fine
      for (const box of boxes.slice(0, 3)) box.click();
      boxes[4].click();
      press(root, 'Check my review');
      fixture.detectChanges();
      const feedback = root.querySelector('[data-testid="feedback"]')!.textContent!;
      expect(feedback).toContain('You found 3 of 4 real problems.');
      expect(feedback).toContain('1 of your ticks were not problems.');
    });
  });

  it('the Arabic lesson shows the same demos in Arabic', () => {
    const { fixture, root } = render(DeployArComponent, 'host');
    expect(root.querySelector('[data-testid="host-answer"]')!.textContent).toContain('لا يوجد ملف بهذا الاسم');
    root.querySelector<HTMLInputElement>('[data-testid="fallback"]')!.click();
    fixture.detectChanges();
    expect(root.querySelector('[data-testid="host-answer"]')!.textContent).toContain('يبدأ Angular');
  });
});
