import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { LanguageService } from '../core/i18n/language.service';
import { HintLadderComponent } from './hint-ladder.component';

function render(rung: number, extra: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(HintLadderComponent);
  const inputs: Record<string, unknown> = {
    rung,
    lessonLink: ['/learn', 'signals', 'basics'],
    lessonTitle: 'Signals basics',
    nudge: 'What is this value calculated from?',
    hint: 'Use computed().',
    startWith: 'Start with: read the signal',
    guess: '',
    ...extra,
  };
  for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
  fixture.detectChanges();
  return { fixture, root: fixture.nativeElement as HTMLElement };
}
const q = (root: HTMLElement, id: string) => root.querySelector<HTMLElement>(`[data-testid=${id}]`);

describe('HintLadderComponent', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  it('at rung 0 shows only the title and a Next hint button', () => {
    const { root } = render(0);
    expect(root.textContent).toContain('Need help?');
    expect(q(root, 'ladder-next')!.textContent).toContain('Next hint');
    expect(q(root, 'ladder-1')).toBeNull();
    expect(q(root, 'ladder-2')).toBeNull();
    expect(q(root, 'ladder-3')).toBeNull();
  });

  it('at rung 1 shows the lesson link and the guess box, not the question', () => {
    const { root } = render(1);
    expect(q(root, 'ladder-lesson')!.getAttribute('href')).toBe('/learn/signals/basics');
    expect(q(root, 'ladder-lesson')!.textContent).toContain('Signals basics');
    expect(q(root, 'ladder-guess')).not.toBeNull();
    expect(q(root, 'ladder-2')).toBeNull();
  });

  it('at rung 2 shows the question; at rung 3 the Start with line and the current hint', () => {
    const two = render(2);
    expect(q(two.root, 'ladder-2')!.textContent).toContain('What is this value calculated from?');
    expect(q(two.root, 'ladder-3')).toBeNull();
    const three = render(3);
    expect(q(three.root, 'hint-next')!.textContent).toContain('Start with: read the signal');
    expect(q(three.root, 'ladder-3')!.textContent).toContain('Use computed().');
  });

  it('emits next on the button and guessChange as the learner types', () => {
    const { fixture, root } = render(1);
    const next: number[] = [];
    const guesses: string[] = [];
    fixture.componentInstance.next.subscribe(() => next.push(1));
    fixture.componentInstance.guessChange.subscribe((g) => guesses.push(g));
    q(root, 'ladder-next')!.click();
    const box = q(root, 'ladder-guess') as HTMLTextAreaElement;
    box.value = 'the signal';
    box.dispatchEvent(new Event('input'));
    expect(next.length).toBe(1);
    expect(guesses).toEqual(['the signal']);
  });

  it('has no Next hint button at rung 3', () => {
    expect(q(render(3).root, 'ladder-next')).toBeNull();
  });

  it('uses English labels and lang/dir when english is true, even in an Arabic page', () => {
    TestBed.inject(LanguageService).lang.set('ar');
    const { root } = render(1, { english: true });
    const box = q(root, 'ladder')!;
    expect(box.getAttribute('lang')).toBe('en');
    expect(box.getAttribute('dir')).toBe('ltr');
    expect(root.textContent).toContain('Need help?');
    expect(q(root, 'ladder-lesson')!.textContent).toContain('Back to the lesson: Signals basics');
    expect(root.textContent).toContain('Hint 1 of 3');
  });
});
