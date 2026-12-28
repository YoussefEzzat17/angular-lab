import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AnalyticsService } from '../core/analytics/analytics.service';
import { LanguageService } from '../core/i18n/language.service';
import { ARABIC_TASKS } from './arabic-tasks';
import { BuildProgressService } from './build-progress.service';
import { EDITOR_TYPES_URL } from './code-editor.component';
import { TaskPageComponent } from './task-page.component';

const ID = 'getting-started';

describe('TaskPageComponent hint ladder', () => {
  let track: jasmine.Spy;
  let checkFailed: jasmine.Spy;

  function open() {
    const analytics = TestBed.inject(AnalyticsService);
    track = spyOn(analytics, 'track');
    checkFailed = spyOn(analytics, 'checkFailed');
    const fixture = TestBed.createComponent(TaskPageComponent);
    fixture.componentRef.setInput('topicId', ID);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const q = (id: string) => root.querySelector<HTMLElement>(`[data-testid=${id}]`);
    const click = (id: string) => {
      q(id)!.click();
      fixture.detectChanges();
    };
    return { fixture, root, q, click };
  }

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: EDITOR_TYPES_URL, useValue: null }] });
  });
  afterEach(() => localStorage.clear());

  it('keeps the solution and Compare locked, with the reason, until hint 3 is open', () => {
    const { q, click } = open();
    expect(q('solution-locked')!.textContent).toContain('Open hint 3 first');
    expect(q('solution-toggle')!.getAttribute('aria-disabled')).toBe('true');

    click('solution-toggle');
    click('compare-toggle');
    expect(q('solution')).toBeNull();

    click('hint-toggle');
    click('ladder-next');
    click('ladder-next');
    expect(q('solution-locked')).not.toBeNull();
    click('ladder-next');
    expect(q('solution-locked')).toBeNull();
    expect(q('solution-toggle')!.getAttribute('aria-disabled')).toBeNull();

    click('solution-toggle');
    expect(q('solution')).not.toBeNull();
  });

  it('records each hint once, the guess only as a fact, and the solution and Compare', () => {
    const { q, click, fixture } = open();
    click('hint-toggle');
    click('ladder-next');
    const box = q('ladder-guess') as HTMLTextAreaElement;
    box.value = 'my private idea';
    box.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    click('ladder-next');
    click('ladder-next');
    click('solution-toggle');
    click('solution-toggle');
    click('solution-toggle');
    click('compare-toggle');

    expect(track.calls.allArgs()).toEqual([
      ['hint_step', ID, undefined, '1'],
      ['hint_step', ID, undefined, '2'],
      ['guess_written', ID],
      ['hint_step', ID, undefined, '3'],
      ['solution_revealed', ID],
      ['compare_used', ID],
    ]);
    expect(JSON.stringify(track.calls.allArgs())).not.toContain('my private idea');
  });

  it('does not send guess_written when the box is empty', () => {
    const { click } = open();
    click('hint-toggle');
    click('ladder-next');
    click('ladder-next');
    expect(track.calls.allArgs().map((a) => a[0])).toEqual(['hint_step', 'hint_step']);
  });

  it('opens the solution at once on a task already finished', () => {
    TestBed.inject(BuildProgressService).markBuilt(ID);
    const { q, click } = open();
    expect(q('solution-locked')).toBeNull();
    click('solution-toggle');
    expect(q('solution')).not.toBeNull();
  });

  it('sends check_failed only for a Run the learner pressed, not the automatic one', async () => {
    const { fixture, click } = open();
    await fixture.whenStable();
    expect(checkFailed).not.toHaveBeenCalled();
    click('run');
    expect(checkFailed).toHaveBeenCalledWith(ID, 0);
  });

  it('keeps the ladder in English on a task whose prose is pinned to English in the Arabic site', () => {
    const saved = ARABIC_TASKS[ID];
    delete ARABIC_TASKS[ID];
    try {
      TestBed.inject(LanguageService).lang.set('ar');
      const { q, click } = open();
      click('hint-toggle');
      click('ladder-next');
      click('ladder-next');
      expect(q('ladder')!.getAttribute('lang')).toBe('en');
      expect(q('ladder')!.textContent).toContain('Need help?');
      expect(q('ladder-2')!.textContent).toContain('?');
      expect(q('solution-locked')!.textContent).toContain('Open hint 3 first');
      expect(q('solution-locked')!.getAttribute('lang')).toBe('en');
    } finally {
      ARABIC_TASKS[ID] = saved;
    }
  });

  it('opens the hint and the solution in turns, so only one panel is open at a time', () => {
    const { q, click } = open();
    click('hint-toggle');
    click('ladder-next');
    click('ladder-next');
    click('ladder-next');

    click('solution-toggle');
    expect(q('solution')).not.toBeNull();
    expect(q('hint')).toBeNull();

    click('hint-toggle');
    expect(q('hint')).not.toBeNull();
    expect(q('solution')).toBeNull();

    click('compare-toggle');
    expect(q('solution')).not.toBeNull();
    expect(q('compare-toggle')!.textContent).toContain('Hide the comparison');
    expect(q('hint')).toBeNull();
  });
});
