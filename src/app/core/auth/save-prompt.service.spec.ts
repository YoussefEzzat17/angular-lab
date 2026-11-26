import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { CLOCK } from '../services/clock';
import { ProgressService } from '../services/progress.service';
import { AccountService } from './account.service';
import { SNOOZE_DAYS, SavePromptService } from './save-prompt.service';

describe('SavePromptService', () => {
  let now = new Date('2026-06-01T12:00:00Z');
  const account = { ready: signal(true), signedIn: signal(false) };

  function create(): { prompt: SavePromptService; progress: ProgressService } {
    TestBed.configureTestingModule({
      providers: [
        { provide: AccountService, useValue: account },
        { provide: CLOCK, useValue: { now: () => now } },
      ],
    });
    return { prompt: TestBed.inject(SavePromptService), progress: TestBed.inject(ProgressService) };
  }

  beforeEach(() => {
    localStorage.clear();
    now = new Date('2026-06-01T12:00:00Z');
    account.ready.set(true);
    account.signedIn.set(false);
  });

  afterEach(() => localStorage.clear());

  it('stays quiet until the guest has something worth keeping', () => {
    const { prompt, progress } = create();
    expect(prompt.visible()).toBeFalse();
    progress.completeSection('binding', 'interpolation');
    expect(prompt.visible()).toBeTrue();
  });

  it('never shows to someone signed in, nor before the session check has finished', () => {
    const { prompt, progress } = create();
    progress.completeSection('binding', 'interpolation');
    account.signedIn.set(true);
    expect(prompt.visible()).toBeFalse();
    account.signedIn.set(false);
    account.ready.set(false);
    expect(prompt.visible()).toBeFalse();
  });

  it('goes away after "Not now" and comes back on a visit after the snooze has passed', () => {
    const first = create();
    first.progress.completeSection('binding', 'interpolation');
    first.prompt.dismiss();
    expect(first.prompt.visible()).toBeFalse();

    // A later visit is a fresh app that reads the saved dismissal.
    const visit = (daysLater: number) => {
      TestBed.resetTestingModule();
      now = new Date(new Date('2026-06-01T12:00:00Z').getTime() + daysLater * 86_400_000);
      return create().prompt;
    };
    expect(visit(SNOOZE_DAYS - 1).visible()).toBeFalse();
    expect(visit(SNOOZE_DAYS + 1).visible()).toBeTrue();
  });

  it('remembers "Not now" across visits', () => {
    const first = create();
    first.progress.completeSection('binding', 'interpolation');
    first.prompt.dismiss();

    TestBed.resetTestingModule();
    const second = create();
    second.progress.completeSection('binding', 'interpolation');
    expect(second.prompt.visible()).toBeFalse();
  });
});
