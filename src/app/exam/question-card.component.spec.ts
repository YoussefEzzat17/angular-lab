import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LanguageService } from '../core/i18n/language.service';
import { RAW_KEY, physicalClasses, resetLanguage, useArabic, visibleText } from '../testing/arabic';
import { auditArabicScreen } from '../testing/arabic-audit';
import { fakeQuestion } from '../testing/exam-fixtures';
import type { SaveState } from './attempt-store';
import { QuestionCardComponent } from './question-card.component';
import type { QuestionView } from './exam.models';

describe('QuestionCardComponent', () => {
  afterEach(resetLanguage);

  let fixture: ComponentFixture<QuestionCardComponent>;
  let el: HTMLElement;
  let chose: jasmine.Spy;
  let flagged: jasmine.Spy;

  function create(question: QuestionView = fakeQuestion(11), extra: { selected?: number[]; saveState?: SaveState | undefined; isFlagged?: boolean } = {}) {
    fixture = TestBed.createComponent(QuestionCardComponent);
    fixture.componentRef.setInput('question', question);
    fixture.componentRef.setInput('total', 50);
    fixture.componentRef.setInput('selected', extra.selected ?? []);
    fixture.componentRef.setInput('saveState', extra.saveState);
    fixture.componentRef.setInput('isFlagged', extra.isFlagged ?? false);
    chose = jasmine.createSpy('chose');
    flagged = jasmine.createSpy('flagged');
    fixture.componentInstance.chose.subscribe(chose);
    fixture.componentInstance.flagToggled.subscribe(flagged);
    el = fixture.nativeElement;
    fixture.detectChanges();
  }

  const text = () => el.textContent!.replace(/\s+/g, ' ').trim();
  const q = <T extends HTMLElement>(testId: string) => el.querySelector<T>(`[data-testid="${testId}"]`);
  const inputs = () => Array.from(el.querySelectorAll<HTMLInputElement>('input'));

  it('shows the position, the group of the course, the type and the prompt', () => {
    create(fakeQuestion(11));
    expect(text()).toContain('Question 12 of 50');
    expect(q('question-group')!.textContent).toContain('Reactivity');
    expect(q('question-type')!.textContent).toContain('Multiple choice');
    expect(el.querySelector('h2')!.textContent).toContain('English prompt 12');
  });

  it('says what kind of question it is for each type', () => {
    for (const [type, label] of [['predict', 'Predict the output'], ['bug', 'Find the bug'], ['refactor', 'Improve the code'], ['multi', 'Select all']] as const) {
      create(fakeQuestion(0, { type }));
      expect(q('question-type')!.textContent).withContext(type).toContain(label);
    }
  });

  it('single: radio buttons in one group; choosing one reports just that position', () => {
    create(fakeQuestion(0));
    const radios = inputs();
    expect(radios.length).toBe(4);
    expect(radios.every((r) => r.type === 'radio')).toBeTrue();
    expect(new Set(radios.map((r) => r.name)).size).toBe(1);
    expect(text()).toContain('Choose one answer');
    radios[2].click();
    expect(chose).toHaveBeenCalledOnceWith([2]);
  });

  it('shows the saved choice as selected', () => {
    create(fakeQuestion(0), { selected: [1] });
    expect(inputs().map((r) => r.checked)).toEqual([false, true, false, false]);
  });

  it('multi: checkboxes and "choose all that apply"; every change reports the whole sorted selection', () => {
    create(fakeQuestion(0, { type: 'multi' }), { selected: [2] });
    const boxes = inputs();
    expect(boxes.every((b) => b.type === 'checkbox')).toBeTrue();
    expect(text()).toContain('Choose all that apply');
    boxes[0].click();
    expect(chose).toHaveBeenCalledWith([0, 2]);
    fixture.componentRef.setInput('selected', [0, 2]);
    fixture.detectChanges();
    boxes[2].click();
    expect(chose).toHaveBeenCalledWith([0]);
  });

  it('can clear an answer, and offers that only when there is one', () => {
    create(fakeQuestion(0));
    expect(q('question-clear')).toBeNull();
    fixture.componentRef.setInput('selected', [3]);
    fixture.detectChanges();
    q<HTMLButtonElement>('question-clear')!.click();
    expect(chose).toHaveBeenCalledOnceWith([]);
  });

  it('bug: shows the code with line numbers, left to right', () => {
    create(fakeQuestion(0, { type: 'bug', code: 'const a = 1;\nconst b = 2;\nconsole.log(a + b);' }));
    const code = q('question-code')!;
    expect(code.getAttribute('dir')).toBe('ltr');
    const numbers = Array.from(code.querySelectorAll('[data-testid="question-line-number"]')).map((n) => n.textContent!.trim());
    expect(numbers).toEqual(['1', '2', '3']);
    expect(code.textContent).toContain('console.log(a + b);');
  });

  it('refactor: shows the code with line numbers, like bug', () => {
    create(fakeQuestion(0, { type: 'refactor', code: 'const a = 1;\nconsole.log(a);' }));
    const code = q('question-code')!;
    const numbers = Array.from(code.querySelectorAll('[data-testid="question-line-number"]')).map((n) => n.textContent!.trim());
    expect(numbers).toEqual(['1', '2']);
  });

  it('shows code for a predict question too, and none when there is no code', () => {
    create(fakeQuestion(0, { type: 'predict', code: 'let x = 1;' }));
    expect(q('question-code')!.textContent).toContain('let x = 1;');
    create(fakeQuestion(0));
    expect(q('question-code')).toBeNull();
  });

  it('shows the code as text, never as markup', () => {
    create(fakeQuestion(0, { type: 'bug', code: '<img src=x onerror=alert(1)>' }));
    expect(el.querySelector('img')).toBeNull();
    expect(q('question-code')!.textContent).toContain('<img src=x onerror=alert(1)>');
  });

  it('shows how saving is going, and nothing before the first choice', () => {
    create(fakeQuestion(0));
    expect(q('question-save')!.textContent!.trim()).toBe('');
    for (const [state, label] of [['saving', 'Saving'], ['saved', 'Saved'], ['retrying', 'Not saved, retrying']] as const) {
      fixture.componentRef.setInput('saveState', state);
      fixture.detectChanges();
      expect(q('question-save')!.textContent).withContext(state).toContain(label);
    }
    expect(q('question-save')!.getAttribute('aria-live')).toBe('polite');
  });

  it('flags and unflags for review', () => {
    create(fakeQuestion(0));
    const button = q<HTMLButtonElement>('question-flag')!;
    expect(button.getAttribute('aria-pressed')).toBe('false');
    button.click();
    expect(flagged).toHaveBeenCalledTimes(1);
    fixture.componentRef.setInput('isFlagged', true);
    fixture.detectChanges();
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.textContent).toContain('Remove flag');
  });

  it('changing to another question clears nothing it should not: the radios follow the new question', () => {
    create(fakeQuestion(0), { selected: [1] });
    fixture.componentRef.setInput('question', fakeQuestion(1));
    fixture.componentRef.setInput('selected', []);
    fixture.detectChanges();
    expect(el.querySelector('h2')!.textContent).toContain('English prompt 2');
    expect(inputs().some((r) => r.checked)).toBeFalse();
  });

  it('draws the same question in Arabic from the same payload, with the code still left to right', async () => {
    create(fakeQuestion(0, { type: 'bug', code: 'const a = 1;\nconsole.log(a);' }), { selected: [1], saveState: 'saved', isFlagged: true });
    await useArabic();
    TestBed.inject(LanguageService);
    fixture.detectChanges();
    expect(el.querySelector('h2')!.textContent).toContain('سؤال عربي 1');
    expect(el.textContent).toContain('ar-0-b');
    expect(el.textContent).not.toContain('en-0-b');
    expect(q('question-code')!.getAttribute('dir')).toBe('ltr');
    const shown = visibleText(el);
    expect(RAW_KEY.test(shown)).withContext(shown).toBeFalse();
    expect(physicalClasses(el)).toEqual([]);
    const audit = auditArabicScreen(el);
    expect(audit.englishRuns).withContext(audit.englishRuns.join(' | ')).toEqual([]);
    expect(audit.directionMix).withContext(audit.directionMix.join(' | ')).toEqual([]);
  });
});
