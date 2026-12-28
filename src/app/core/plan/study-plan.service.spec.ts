import { TestBed } from '@angular/core/testing';

import { AnalyticsService } from '../analytics/analytics.service';
import { TOPICS } from '../data/topics';
import { CLOCK } from '../services/clock';
import { ProgressService } from '../services/progress.service';
import { type StudyPlan, planLessons } from './study-plan';
import { StudyPlanService } from './study-plan.service';

const KEY = 'angular-lab:study-plan:v1';
const NOW = new Date(2027, 0, 4, 9, 0);

describe('StudyPlanService', () => {
  let now: Date;
  let track: jasmine.Spy;

  function create(): StudyPlanService {
    TestBed.configureTestingModule({ providers: [{ provide: CLOCK, useValue: { now: () => now } }] });
    track = spyOn(TestBed.inject(AnalyticsService), 'track');
    return TestBed.inject(StudyPlanService);
  }

  function remote(overrides: Partial<StudyPlan> = {}): StudyPlan {
    return { pace: 8, start: '2027-01-04', from: 'fundamentals', updatedAt: '2027-01-04T08:00:00.000Z', ...overrides };
  }

  beforeEach(() => {
    localStorage.clear();
    now = NOW;
  });
  afterEach(() => localStorage.clear());

  it('starts a plan today from the chosen world, saves it, and sends plan_started with the pace', () => {
    const service = create();
    service.start(4, 'reactivity');

    expect(service.plan()).toEqual({ pace: 4, start: '2027-01-04', from: 'reactivity', updatedAt: NOW.toISOString() });
    expect(service.active()).toBeTrue();
    expect(service.state()?.week).toBe(1);
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual(service.plan()!);
    expect(track).toHaveBeenCalledOnceWith('plan_started', 'study-plan', undefined, '4');
  });

  it('stays the same after a reload', () => {
    create().start(8, 'fundamentals');
    TestBed.resetTestingModule();
    const reloaded = create();

    expect(reloaded.plan()?.pace).toBe(8);
    expect(reloaded.active()).toBeTrue();
  });

  it('ignores a stored value that is not a valid plan', () => {
    localStorage.setItem(KEY, JSON.stringify({ pace: 6, start: 'soon', from: 'nowhere', updatedAt: 'x' }));
    const service = create();

    expect(service.plan()).toBeNull();
    expect(service.active()).toBeFalse();
    expect(service.state()).toBeNull();
  });

  it('offers the paces that fit the open lessons', () => {
    const service = create();

    expect(service.defaultFrom()).toBe('fundamentals');
    expect(service.paces()).toEqual([8, 4]);
    const lastGroup = TOPICS.at(-1)!.group;
    const inLastGroup = TOPICS.filter((t) => t.group === lastGroup).length;
    expect(service.pacesFrom(lastGroup)).toEqual(inLastGroup >= 8 ? [8, 4] : inLastGroup >= 4 ? [4] : []);
  });

  it('change keeps the world and starts again today', () => {
    const service = create();
    service.start(8, 'reactivity');
    now = new Date(2027, 0, 20, 9, 0);
    service.change(4);

    expect(service.plan()).toEqual({ pace: 4, start: '2027-01-20', from: 'reactivity', updatedAt: now.toISOString() });
    expect(track).toHaveBeenCalledWith('plan_started', 'study-plan', undefined, '4');
  });

  it('stop keeps the plan with stopped and a newer updatedAt', () => {
    const service = create();
    service.start(8, 'fundamentals');
    now = new Date(2027, 0, 5, 9, 0);
    service.stop();

    expect(service.plan()).toEqual(jasmine.objectContaining({ pace: 8, stopped: true, updatedAt: now.toISOString() }));
    expect(service.active()).toBeFalse();
    expect(service.state()).toBeNull();
  });

  it('starting again after a stop makes an active plan', () => {
    const service = create();
    service.start(8, 'fundamentals');
    service.stop();
    now = new Date(2027, 0, 6, 9, 0);
    service.start(4, 'fundamentals');

    expect(service.active()).toBeTrue();
    expect(service.plan()?.stopped).toBeUndefined();
  });

  it('push shifts the weeks by the weeks behind, keeps the start, and sends plan_pushed with that number', () => {
    const service = create();
    service.start(8, 'fundamentals');
    track.calls.reset();
    now = new Date(2027, 0, 25, 9, 0); // three weeks later, nothing done: week 4, first open lesson in week 1
    expect(service.state()?.pushWeeks).toBe(3);
    service.push();

    expect(service.plan()?.start).toBe('2027-01-04');
    expect(service.plan()?.shiftWeeks).toBe(3);
    expect(service.plan()?.updatedAt).toBe(now.toISOString());
    expect(service.state()?.week).toBe(1);
    expect(service.state()?.behind).toBe(0);
    expect(track).toHaveBeenCalledOnceWith('plan_pushed', 'study-plan', undefined, '3');
  });

  it('a second push adds to the shift, and a new plan starts without one', () => {
    const service = create();
    service.start(8, 'fundamentals');
    now = new Date(2027, 0, 18, 9, 0); // week 3
    service.push();
    now = new Date(2027, 1, 8, 9, 0); // three weeks after the first push: week 4 of the shifted schedule, nothing done
    service.push();
    expect(service.plan()?.shiftWeeks).toBe(2 + 3);
    service.change(4);

    expect(service.plan()?.shiftWeeks).toBeUndefined();
  });

  it('push does nothing when nothing is behind', () => {
    const service = create();
    service.start(8, 'fundamentals');
    const before = service.plan();
    track.calls.reset();
    service.push();

    expect(service.plan()).toBe(before);
    expect(track).not.toHaveBeenCalled();
  });

  it('push after the plan ended puts this week at the week of the first open lesson', () => {
    const service = create();
    service.start(8, 'fundamentals');
    now = new Date(2027, 3, 5, 9, 0); // 91 days later
    expect(service.state()?.ended).toBeTrue();
    service.push();

    expect(service.state()?.ended).toBeFalse();
    expect(service.state()?.week).toBe(1);
    expect(planLessons(service.plan()!, TOPICS, {}).length).toBe(TOPICS.length);
  });

  it('adoptRemote takes a newer plan and keeps the local one when the remote is older', () => {
    const service = create();
    service.start(8, 'fundamentals');
    service.adoptRemote(remote({ pace: 4, updatedAt: '2000-01-01T00:00:00.000Z' }));
    expect(service.plan()?.pace).toBe(8);

    service.adoptRemote(remote({ pace: 4, updatedAt: '2099-01-01T00:00:00.000Z' }));
    expect(service.plan()?.pace).toBe(4);
    expect(JSON.parse(localStorage.getItem(KEY)!).pace).toBe(4);
  });

  it('adoptRemote takes any valid plan when there is none locally, and ignores an invalid one or null', () => {
    const service = create();
    service.adoptRemote(null);
    service.adoptRemote({ pace: 5 } as unknown as StudyPlan);
    expect(service.plan()).toBeNull();

    service.adoptRemote(remote());
    expect(service.plan()?.pace).toBe(8);
  });

  it('a stop on another device wins over the older plan here', () => {
    const service = create();
    service.start(8, 'fundamentals');
    expect(service.active()).toBeTrue();
    service.adoptRemote(remote({ stopped: true, updatedAt: '2099-01-01T00:00:00.000Z' }));

    expect(service.active()).toBeFalse();
    expect(service.plan()?.stopped).toBeTrue();
  });

  it('clearLocal removes the plan and what is stored', () => {
    const service = create();
    service.start(8, 'fundamentals');
    service.clearLocal();

    expect(service.plan()).toBeNull();
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('reset progress clears the plan', () => {
    const service = create();
    service.start(8, 'fundamentals');
    TestBed.inject(ProgressService).reset();

    expect(service.plan()).toBeNull();
    expect(service.active()).toBeFalse();
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('counts lessons completed since the start as done', () => {
    const service = create();
    service.start(8, 'fundamentals');
    TestBed.inject(ProgressService).toggleManualComplete(TOPICS[0].id);

    expect(service.state()?.left).toBe(TOPICS.length - 1);
    expect(service.state()?.nextTopicId).toBe(TOPICS[1].id);
  });
});
