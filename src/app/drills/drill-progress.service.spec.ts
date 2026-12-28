import { TestBed } from '@angular/core/testing';

import { ReviewService } from '../core/review/review.service';
import { CLOCK } from '../core/services/clock';
import { ProgressService } from '../core/services/progress.service';
import { DrillProgressService } from './drill-progress.service';

const KEY = 'angular-lab:drills:v1';
const NOW = new Date(2026, 11, 29, 9, 0);

describe('DrillProgressService', () => {
  function create(): DrillProgressService {
    TestBed.configureTestingModule({ providers: [{ provide: CLOCK, useValue: { now: () => NOW } }] });
    return TestBed.inject(DrillProgressService);
  }

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('angular-lab:reviews-seeded', 'true');
  });
  afterEach(() => localStorage.clear());

  it('marks a drill solved once, and adds one review question due in 7 days', () => {
    const service = create();
    const reviews = TestBed.inject(ReviewService);

    expect(service.markSolved('drill-no-provider')).toBeTrue();
    expect(service.markSolved('drill-no-provider')).toBeFalse();

    expect(service.isSolved('drill-no-provider')).toBeTrue();
    expect(service.solved()).toEqual(['drill-no-provider']);
    expect(reviews.items()).toEqual([
      { questionId: 'drill-no-provider', topicId: 'di', level: 0, due: '2027-01-05', updatedAt: NOW.toISOString() },
    ]);
  });

  it('counts runs, keeps them, and they survive a new instance', () => {
    const service = create();
    expect(service.runs('drill-leak')).toBe(0);
    expect([service.countRun('drill-leak'), service.countRun('drill-leak'), service.countRun('drill-leak')]).toEqual([1, 2, 3]);

    TestBed.resetTestingModule();
    expect(create().runs('drill-leak')).toBe(3);
  });

  it('keeps solved drills in the drill list order, and across a reload', () => {
    const service = create();
    service.markSolved('drill-http-error');
    service.markSolved('drill-unknown-element');
    expect(service.solved()).toEqual(['drill-unknown-element', 'drill-http-error']);

    TestBed.resetTestingModule();
    expect(create().solvedCount()).toBe(2);
  });

  it('two devices: a drill solved on each is solved once on both, with one review item', () => {
    const service = create();
    const reviews = TestBed.inject(ReviewService);
    service.markSolved('drill-no-provider');

    service.adoptRemote(['drill-leak', 'drill-no-provider']);
    // The account's review queue holds the same question, solved on the other device.
    reviews.adoptRemote([{ questionId: 'drill-no-provider', topicId: 'di', level: 0, due: '2027-01-05', updatedAt: NOW.toISOString() }]);

    expect(service.solvedCount()).toBe(2);
    expect(reviews.items().length).toBe(1);
    expect(reviews.items()[0].questionId).toBe('drill-no-provider');
  });

  it('adoptRemote never adds a review item, and adopting twice changes nothing', () => {
    const service = create();
    service.adoptRemote(['drill-leak']);
    service.adoptRemote(['drill-leak']);
    expect(service.solved()).toEqual(['drill-leak']);
    expect(TestBed.inject(ReviewService).items()).toEqual([]);
  });

  it('drops unknown or malformed ids from storage and from adoptRemote', () => {
    localStorage.setItem(KEY, JSON.stringify({
      solved: { 'drill-leak': '2026-12-20', 'drill-nope': '2026-12-20', 'Bad Id': '2026-12-20', 'drill-http-error': 'yesterday' },
      runs: { 'drill-leak': 2, 'drill-nope': 4, 'drill-http-error': -1 },
    }));
    const service = create();
    expect(service.solved()).toEqual(['drill-leak']);
    expect(service.runs('drill-leak')).toBe(2);
    expect(service.runs('drill-http-error')).toBe(0);

    service.adoptRemote(['drill-nope', 'x', 'drill-no-provider', 5 as unknown as string]);
    expect(service.solved()).toEqual(['drill-leak', 'drill-no-provider']);
    service.adoptRemote(undefined);
    expect(service.solvedCount()).toBe(2);
  });

  it('Reset progress clears solved drills, runs, storage and the drills\' review items (and only those)', () => {
    const service = create();
    const reviews = TestBed.inject(ReviewService);
    reviews.adoptRemote([{ questionId: 'signals-01', topicId: 'signals', level: 1, due: '2027-01-01', updatedAt: NOW.toISOString() }]);
    service.markSolved('drill-leak');
    service.countRun('drill-leak');

    TestBed.inject(ProgressService).reset();

    expect(service.solvedCount()).toBe(0);
    expect(service.runs('drill-leak')).toBe(0);
    expect(localStorage.getItem(KEY)).toBeNull();
    expect(reviews.items().map((i) => i.questionId)).toEqual(['signals-01']);
  });
});
