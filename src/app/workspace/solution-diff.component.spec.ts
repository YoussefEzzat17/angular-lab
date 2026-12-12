import { TestBed } from '@angular/core/testing';

import { SolutionDiffComponent } from './solution-diff.component';

function render(mine: string, solution: string) {
  const fixture = TestBed.createComponent(SolutionDiffComponent);
  fixture.componentRef.setInput('mine', mine);
  fixture.componentRef.setInput('solution', solution);
  fixture.detectChanges();
  return { fixture, root: fixture.nativeElement as HTMLElement };
}

describe('SolutionDiffComponent', () => {
  it('says so when the file matches the solution', () => {
    const { root } = render('a\nb', 'a\nb');
    expect(root.querySelector('[data-testid=diff-same]')!.textContent).toContain('matches this answer exactly');
  });

  it('marks what the solution has and the learner does not, and the other way round, with words as well as color', () => {
    const { root } = render('keep\nmine only', 'keep\nsolution only');
    const rows = Array.from(root.querySelectorAll<HTMLElement>('[data-kind]'));

    expect(rows.map((row) => row.dataset['kind'])).toEqual(['same', 'extra', 'missing']);
    expect(rows[1].textContent).toContain('− ');
    expect(rows[1].textContent).toContain('Only in your file');
    expect(rows[2].textContent).toContain('+ ');
    expect(rows[2].textContent).toContain('Missing from your file');
    expect(root.querySelector('[data-testid=diff-same]')).toBeNull();
  });

  it('folds a long unchanged stretch into one line saying how many', () => {
    const lines = Array.from({ length: 30 }, (_, n) => `line ${n}`);
    const { root } = render(lines.join('\n'), [...lines.slice(0, 29), 'changed'].join('\n'));
    expect(root.querySelector('[data-testid=diff]')!.textContent).toContain('⋯ 27 unchanged lines');
  });

  it('follows the learner as they edit', () => {
    const { fixture, root } = render('a', 'a\nb');
    expect(root.querySelectorAll('[data-kind=missing]').length).toBe(1);
    fixture.componentRef.setInput('mine', 'a\nb');
    fixture.detectChanges();
    expect(root.querySelector('[data-testid=diff-same]')).not.toBeNull();
  });
});
