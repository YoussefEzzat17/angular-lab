import { TestBed } from '@angular/core/testing';

import { fakeAttempt, fakeResult } from '../testing/exam-fixtures';
import { ExamAttemptStore } from './attempt-store';
import { ExamApiError, ExamApiService } from './exam-api.service';

describe('ExamAttemptStore', () => {
  let store: ExamAttemptStore;
  let api: { attempt: jasmine.Spy; saveAnswer: jasmine.Spy; submit: jasmine.Spy };

  /** Lets resolved promises finish; the fake timers do not touch microtasks. */
  const flush = async () => {
    for (let i = 0; i < 10; i++) await Promise.resolve();
  };

  beforeEach(async () => {
    sessionStorage.clear();
    jasmine.clock().install();
    api = {
      attempt: jasmine.createSpy('attempt').and.resolveTo(fakeAttempt(5, { answers: { '1': [2] } })),
      saveAnswer: jasmine.createSpy('saveAnswer').and.resolveTo(undefined),
      submit: jasmine.createSpy('submit').and.resolveTo(fakeResult()),
    };
    TestBed.configureTestingModule({ providers: [ExamAttemptStore, { provide: ExamApiService, useValue: api }] });
    store = TestBed.inject(ExamAttemptStore);
    await store.load('attempt-1');
  });

  afterEach(() => {
    jasmine.clock().uninstall();
    sessionStorage.clear();
  });

  it('loads the questions and the answers already saved, and starts at question 1', () => {
    expect(api.attempt).toHaveBeenCalledOnceWith('attempt-1');
    expect(store.questions().length).toBe(5);
    expect(store.answers().get(1)).toEqual([2]);
    expect(store.answers().has(0)).toBeFalse();
    expect(store.current()).toBe(0);
    expect(store.attemptId()).toBe('attempt-1');
  });

  it('starts a clock from the deadline and the server time that came with the attempt', () => {
    const clock = store.clock()!;
    expect(clock.remainingMs()).toBeGreaterThan(74 * 60_000);
    expect(clock.expired()).toBeFalse();
  });

  it('counts unanswered questions', () => {
    expect(store.unanswered()).toBe(4);
    store.answer(0, [1]);
    expect(store.unanswered()).toBe(3);
    store.answer(0, []);
    expect(store.unanswered()).toBe(4);
  });

  it('shows a choice at once and saves it with one request', async () => {
    store.answer(3, [1]);
    expect(store.answers().get(3)).toEqual([1]);
    expect(store.saveState().get(3)).toBe('saving');
    await flush();
    expect(api.saveAnswer).toHaveBeenCalledOnceWith('attempt-1', 3, [1]);
    expect(store.saveState().get(3)).toBe('saved');
  });

  it('sorts the picked positions and drops repeats', async () => {
    store.answer(2, [3, 1, 3]);
    await flush();
    expect(api.saveAnswer).toHaveBeenCalledOnceWith('attempt-1', 2, [1, 3]);
  });

  it('keeps showing the answer and says "retrying" when a save fails, then saves on the retry', async () => {
    api.saveAnswer.and.rejectWith(new ExamApiError(0, 'unreachable'));
    store.answer(0, [2]);
    await flush();
    expect(store.saveState().get(0)).toBe('retrying');
    expect(store.answers().get(0)).toEqual([2]);

    api.saveAnswer.and.resolveTo(undefined);
    jasmine.clock().tick(1_000);
    await flush();
    expect(api.saveAnswer).toHaveBeenCalledTimes(2);
    expect(store.saveState().get(0)).toBe('saved');
  });

  it('retries after 1 s, 2 s and 4 s, then every 8 s', async () => {
    api.saveAnswer.and.rejectWith(new ExamApiError(503, 'unreachable'));
    store.answer(0, [0]);
    await flush();
    const calls = () => api.saveAnswer.calls.count();
    expect(calls()).toBe(1);

    jasmine.clock().tick(999);
    await flush();
    expect(calls()).toBe(1);
    jasmine.clock().tick(1);
    await flush();
    expect(calls()).toBe(2);

    jasmine.clock().tick(2_000);
    await flush();
    expect(calls()).toBe(3);

    jasmine.clock().tick(4_000);
    await flush();
    expect(calls()).toBe(4);

    jasmine.clock().tick(7_999);
    await flush();
    expect(calls()).toBe(4);
    jasmine.clock().tick(1);
    await flush();
    expect(calls()).toBe(5);

    jasmine.clock().tick(8_000);
    await flush();
    expect(calls()).toBe(6);
  });

  it('sends the newest choice when the learner changed their mind while a save was failing', async () => {
    api.saveAnswer.and.rejectWith(new ExamApiError(0, 'unreachable'));
    store.answer(0, [1]);
    await flush();
    store.answer(0, [3]);
    api.saveAnswer.and.resolveTo(undefined);
    await flush();
    jasmine.clock().tick(1_000);
    await flush();
    expect(api.saveAnswer.calls.mostRecent().args).toEqual(['attempt-1', 0, [3]]);
    expect(store.saveState().get(0)).toBe('saved');
  });

  it('never has two saves of the same question in flight, and the last choice wins', async () => {
    let finish!: () => void;
    api.saveAnswer.and.returnValue(new Promise<void>((resolve) => (finish = resolve)));
    store.answer(0, [0]);
    store.answer(0, [1]);
    store.answer(0, [2]);
    await flush();
    expect(api.saveAnswer).toHaveBeenCalledTimes(1);

    api.saveAnswer.and.resolveTo(undefined);
    finish();
    await flush();
    expect(api.saveAnswer).toHaveBeenCalledTimes(2);
    expect(api.saveAnswer.calls.mostRecent().args).toEqual(['attempt-1', 0, [2]]);
    expect(store.saveState().get(0)).toBe('saved');
  });

  it('sends a waiting answer once when the page goes away, and schedules nothing after that', async () => {
    api.saveAnswer.and.rejectWith(new ExamApiError(0, 'unreachable'));
    store.answer(0, [1]);
    await flush();
    expect(store.hasUnsaved()).toBeTrue();

    store.ngOnDestroy();
    await flush();
    expect(api.saveAnswer).toHaveBeenCalledTimes(2);
    jasmine.clock().tick(60_000);
    await flush();
    expect(api.saveAnswer).toHaveBeenCalledTimes(2);
  });

  it('sends a waiting save at once when the connection comes back', async () => {
    api.saveAnswer.and.rejectWith(new ExamApiError(0, 'unreachable'));
    store.answer(0, [1]);
    await flush();
    jasmine.clock().tick(1_000);
    await flush();
    jasmine.clock().tick(2_000);
    await flush();
    expect(api.saveAnswer).toHaveBeenCalledTimes(3);

    api.saveAnswer.and.resolveTo(undefined);
    window.dispatchEvent(new Event('online'));
    await flush();
    expect(api.saveAnswer).toHaveBeenCalledTimes(4);
    expect(store.saveState().get(0)).toBe('saved');
  });

  it('stops saving and says the attempt is over when the server answers expired or graded', async () => {
    api.saveAnswer.and.rejectWith(new ExamApiError(409, 'expired', { attemptId: 'attempt-1' }));
    store.answer(0, [1]);
    await flush();
    expect(store.closed()).toBe('expired');
    jasmine.clock().tick(60_000);
    await flush();
    expect(api.saveAnswer).toHaveBeenCalledTimes(1);

    store.answer(1, [0]);
    await flush();
    expect(api.saveAnswer).toHaveBeenCalledTimes(1);
  });

  it('flags a question for review, remembers it in the tab, and unflags it', () => {
    store.toggleFlag(2);
    expect(store.flagged().has(2)).toBeTrue();
    expect(JSON.parse(sessionStorage.getItem('angular-lab:exam-flags:attempt-1')!)).toEqual([2]);
    store.toggleFlag(2);
    expect(store.flagged().has(2)).toBeFalse();
    expect(JSON.parse(sessionStorage.getItem('angular-lab:exam-flags:attempt-1')!)).toEqual([]);
  });

  it('brings the flags back after a refresh of the same attempt, and only for that attempt', async () => {
    sessionStorage.setItem('angular-lab:exam-flags:attempt-1', JSON.stringify([1, 4]));
    sessionStorage.setItem('angular-lab:exam-flags:other', JSON.stringify([0]));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [ExamAttemptStore, { provide: ExamApiService, useValue: api }] });
    const again = TestBed.inject(ExamAttemptStore);
    await again.load('attempt-1');
    expect([...again.flagged()].sort()).toEqual([1, 4]);
  });

  it('ignores flags in storage that are not question numbers', async () => {
    sessionStorage.setItem('angular-lab:exam-flags:attempt-1', '"junk"');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [ExamAttemptStore, { provide: ExamApiService, useValue: api }] });
    const again = TestBed.inject(ExamAttemptStore);
    await again.load('attempt-1');
    expect(again.flagged().size).toBe(0);
  });

  describe('the question the learner is on', () => {
    async function reload(): Promise<ExamAttemptStore> {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({ providers: [ExamAttemptStore, { provide: ExamApiService, useValue: api }] });
      const again = TestBed.inject(ExamAttemptStore);
      await again.load('attempt-1');
      return again;
    }

    it('goTo moves there and remembers it in the tab', () => {
      store.goTo(3);
      expect(store.current()).toBe(3);
      expect(JSON.parse(sessionStorage.getItem('angular-lab:exam-position:attempt-1')!)).toBe(3);
    });

    it('stays inside the exam: a position past the ends is brought back to the nearest question', () => {
      store.goTo(99);
      expect(store.current()).toBe(4);
      store.goTo(-5);
      expect(store.current()).toBe(0);
    });

    it('opens on the same question after a refresh, and only for that attempt', async () => {
      store.goTo(2);
      sessionStorage.setItem('angular-lab:exam-position:other', '4');
      const again = await reload();
      expect(again.current()).toBe(2);
    });

    it('starts at question 1 when storage holds something that is not a question number', async () => {
      for (const junk of ['"two"', '-3', '1.5', '40', 'null']) {
        sessionStorage.setItem('angular-lab:exam-position:attempt-1', junk);
        expect((await reload()).current()).withContext(junk).toBe(0);
      }
    });
  });

  it('submits after the saves in flight have finished', async () => {
    let finish!: () => void;
    api.saveAnswer.and.returnValue(new Promise<void>((resolve) => (finish = resolve)));
    store.answer(0, [1]);
    const submitted = store.submit();
    await flush();
    expect(api.submit).not.toHaveBeenCalled();

    finish();
    await flush();
    expect(api.submit).toHaveBeenCalledOnceWith('attempt-1');
    expect((await submitted).percent).toBe(80);
  });

  it('submits anyway when a save cannot get through, rather than hang', async () => {
    api.saveAnswer.and.rejectWith(new ExamApiError(0, 'unreachable'));
    store.answer(0, [1]);
    await flush();
    const submitted = store.submit();
    await flush();
    jasmine.clock().tick(5_000);
    await flush();
    expect(api.submit).toHaveBeenCalledTimes(1);
    await submitted;
  });

  it('lets a load failure through to the page, with the server\'s code', async () => {
    api.attempt.and.rejectWith(new ExamApiError(409, 'graded', { attemptId: 'attempt-1' }));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [ExamAttemptStore, { provide: ExamApiService, useValue: api }] });
    const again = TestBed.inject(ExamAttemptStore);
    await expectAsync(again.load('attempt-1')).toBeRejectedWith(jasmine.objectContaining({ code: 'graded' }));
    expect(again.questions()).toEqual([]);
  });
});
