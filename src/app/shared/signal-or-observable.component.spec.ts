import { TestBed } from '@angular/core/testing';

import { SIGNAL_OR_OBSERVABLE_AR, SIGNAL_OR_OBSERVABLE_EN } from './signal-or-observable.copy';
import { SignalOrObservableComponent, type SignalOrObservableCopy, type StateSituation } from './signal-or-observable.component';

const COPY: SignalOrObservableCopy = {
  title: 'Signal or Observable?',
  boxes: {
    signal: [{ text: 'State the screen shows now: ' }, { text: 'signal', code: true }],
    observable: [{ text: 'Things that happen over time: ' }, { text: 'Observable', code: true }],
    bridge: [{ text: 'One feeds the other: ' }, { text: 'toSignal', code: true }],
  },
  caption: 'Three boxes: state is a signal, events over time are an Observable, and toSignal connects them.',
  classifyTitle: 'Classify it',
  choices: { signal: 'signal', observable: 'Observable', 'to-signal': 'Observable → toSignal' },
  right: 'Right.',
  wrong: 'Not this one. Try again.',
  counter: '{{right}} of {{total}} right the first time',
};

const SITUATIONS: StateSituation[] = [
  { id: 'total', text: [{ text: 'The cart total in the header' }], answer: 'signal', why: [{ text: 'A value now: ' }, { text: 'computed', code: true }] },
  { id: 'search', text: [{ text: 'Search after typing stops' }], answer: 'observable', why: [{ text: 'Events over time: ' }, { text: 'debounceTime', code: true }] },
];

describe('SignalOrObservableComponent', () => {
  function setup(copy: SignalOrObservableCopy = COPY, situations: StateSituation[] = SITUATIONS) {
    const fixture = TestBed.createComponent(SignalOrObservableComponent);
    fixture.componentRef.setInput('copy', copy);
    fixture.componentRef.setInput('situations', situations);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const pick = (id: string, tool: string) => {
      root.querySelector<HTMLButtonElement>(`[data-testid="soo-choice-${id}-${tool}"]`)!.click();
      fixture.detectChanges();
    };
    const text = (testId: string) => root.querySelector(`[data-testid="${testId}"]`)?.textContent?.replace(/\s+/g, ' ').trim();
    return { root, pick, text };
  }

  it('draws the three boxes and the caption', () => {
    const { root, text } = setup();
    const boxes = root.querySelectorAll('[data-testid="soo-box"]');
    expect(boxes.length).toBe(3);
    expect(boxes[0].textContent).toContain('signal');
    expect(boxes[1].textContent).toContain('Observable');
    expect(boxes[2].textContent).toContain('toSignal');
    expect(text('soo-caption')).toBe(COPY.caption);
  });

  it('marks a right pick and shows why', () => {
    const { pick, text } = setup();
    expect(text('soo-result-total')).toBe('');
    pick('total', 'signal');
    expect(text('soo-result-total')).toContain('Right.');
    expect(text('soo-result-total')).toContain('A value now: computed');
  });

  it('marks a wrong pick, lets the learner pick again, and shows why once right', () => {
    const { root, pick, text } = setup();
    pick('search', 'signal');
    expect(text('soo-result-search')).toContain('Not this one. Try again.');
    expect(text('soo-result-search')).not.toContain('Events over time');
    pick('search', 'observable');
    expect(text('soo-result-search')).toContain('Right.');
    expect(text('soo-result-search')).toContain('Events over time: debounceTime');
    expect(root.querySelector('[data-testid="soo-choice-search-observable"]')!.getAttribute('aria-pressed')).toBe('true');
  });

  it('counts only first picks as right the first time', () => {
    const { pick, text } = setup();
    expect(text('soo-counter')).toBe('0 of 2 right the first time');
    pick('search', 'signal'); // wrong first
    pick('search', 'observable'); // right on the retry: does not count
    expect(text('soo-counter')).toBe('0 of 2 right the first time');
    pick('total', 'signal'); // right first
    expect(text('soo-counter')).toBe('1 of 2 right the first time');
    pick('total', 'observable'); // a right situation stays right and counted once
    expect(text('soo-counter')).toBe('1 of 2 right the first time');
  });

  it('every choice is a button and the result is announced in a role=status element', () => {
    const { root } = setup();
    const choices = root.querySelectorAll('[data-testid^="soo-choice-"]');
    expect(choices.length).toBe(SITUATIONS.length * 3);
    for (const choice of Array.from(choices)) expect(choice.tagName).toBe('BUTTON');
    for (const s of SITUATIONS) {
      expect(root.querySelector(`[data-testid="soo-result-${s.id}"]`)!.getAttribute('role')).toBe('status');
    }
  });

  it('keeps code parts in an LTR code element', () => {
    const { root, pick } = setup();
    pick('search', 'observable');
    const codes = Array.from(root.querySelectorAll('code'));
    expect(codes.map((c) => c.textContent)).toEqual(jasmine.arrayContaining(['signal', 'Observable', 'toSignal', 'debounceTime']));
    for (const code of codes) expect(code.getAttribute('dir')).toBe('ltr');
  });
});

describe('Signal or Observable copy', () => {
  it('the English and Arabic copy have the same six situations with the same answers', () => {
    const en = SIGNAL_OR_OBSERVABLE_EN.situations;
    const ar = SIGNAL_OR_OBSERVABLE_AR.situations;
    expect(en.length).toBe(6);
    expect(ar.map((s) => s.id)).toEqual(en.map((s) => s.id));
    expect(ar.map((s) => s.answer)).toEqual(en.map((s) => s.answer));
    expect(en.map((s) => s.answer)).toEqual(['signal', 'observable', 'observable', 'signal', 'to-signal', 'signal']);
    const arabic = /[\u0600-\u06FF]/;
    for (const s of ar) {
      expect(s.text.filter((p) => !p.code).map((p) => p.text).join('')).withContext(s.id).toMatch(arabic);
      expect(s.why.filter((p) => !p.code).map((p) => p.text).join('')).withContext(s.id).toMatch(arabic);
    }
    expect(SIGNAL_OR_OBSERVABLE_AR.copy.right).toMatch(arabic);
    expect(SIGNAL_OR_OBSERVABLE_AR.copy.counter).toMatch(arabic);
  });

  it('keeps every code name left to right in both languages', () => {
    for (const text of [SIGNAL_OR_OBSERVABLE_EN, SIGNAL_OR_OBSERVABLE_AR]) {
      const fixture = TestBed.createComponent(SignalOrObservableComponent);
      fixture.componentRef.setInput('copy', text.copy);
      fixture.componentRef.setInput('situations', text.situations);
      fixture.detectChanges();
      const codes = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('code'));
      expect(codes.length).toBeGreaterThan(5);
      for (const code of codes) expect(code.getAttribute('dir')).toBe('ltr');
    }
  });
});
