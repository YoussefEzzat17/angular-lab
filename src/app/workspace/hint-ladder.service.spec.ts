import { TestBed } from '@angular/core/testing';

import { BuildProgressService } from './build-progress.service';
import { HintLadderService } from './hint-ladder.service';

const KEY = 'angular-lab:hint-ladder:v1';

describe('HintLadderService', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  const make = () => TestBed.inject(HintLadderService);

  it('starts every task at rung 0 with an empty guess and a locked solution', () => {
    const s = make();
    expect(s.rung('signals')).toBe(0);
    expect(s.guess('signals')).toBe('');
    expect(s.solutionUnlocked('signals')).toBeFalse();
  });

  it('opens rungs one at a time up to 3 and unlocks the solution at 3', () => {
    const s = make();
    expect([s.openNext('signals'), s.openNext('signals'), s.openNext('signals'), s.openNext('signals')]).toEqual([1, 2, 3, 3]);
    expect(s.solutionUnlocked('signals')).toBeTrue();
  });

  it("keeps each task's rung and guess apart", () => {
    const s = make();
    s.openNext('signals');
    s.setGuess('signals', 'a guess');
    expect(s.rung('di')).toBe(0);
    expect(s.guess('di')).toBe('');
    expect(s.guess('signals')).toBe('a guess');
  });

  it('remembers the rung and the guess after a reload', () => {
    const first = make();
    first.openNext('signals');
    first.openNext('signals');
    first.setGuess('signals', 'the signal is read wrongly');
    expect(localStorage.getItem(KEY)).toContain('signals');

    TestBed.resetTestingModule();
    const again = make();
    expect(again.rung('signals')).toBe(2);
    expect(again.guess('signals')).toBe('the signal is read wrongly');
  });

  it('unlocks the solution of a task already built, with no rung opened', () => {
    const build = TestBed.inject(BuildProgressService);
    spyOn(build, 'isBuilt').and.callFake((id) => id === 'signals');
    const s = make();
    expect(s.rung('signals')).toBe(0);
    expect(s.solutionUnlocked('signals')).toBeTrue();
    expect(s.solutionUnlocked('di')).toBeFalse();
  });

  it('ignores a stored value that is not an object of known tasks, and works when storage throws', () => {
    localStorage.setItem(KEY, JSON.stringify({ nope: { rung: 3, guess: 'x' }, signals: { rung: 99, guess: 5 }, di: 'bad' }));
    const s = make();
    expect(s.rung('signals')).toBe(3);
    expect(s.guess('signals')).toBe('');
    expect(s.rung('di')).toBe(0);

    TestBed.resetTestingModule();
    localStorage.setItem(KEY, '[1,2');
    const broken = make();
    spyOn(Storage.prototype, 'setItem').and.throwError('full');
    expect(broken.rung('signals')).toBe(0);
    expect(broken.openNext('signals')).toBe(1);
    expect(broken.rung('signals')).toBe(1);
  });

  it('cuts a guess to 500 characters', () => {
    const s = make();
    s.setGuess('signals', 'x'.repeat(600));
    expect(s.guess('signals').length).toBe(500);
  });
});
