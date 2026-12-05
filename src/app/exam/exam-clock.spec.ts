import { createExamClock } from './exam-clock';

const MINUTE = 60_000;

describe('createExamClock', () => {
  /** The learner's device clock. Tests move it by hand and then tick the timers. */
  let device: number;
  const now = () => device;
  const iso = (ms: number) => new Date(ms).toISOString();

  beforeEach(() => {
    device = Date.parse('2026-12-05T17:00:00Z');
    jasmine.clock().install();
  });

  afterEach(() => jasmine.clock().uninstall());

  it('shows the time left by the server\'s clock when the device clock is 10 minutes fast', () => {
    const serverNow = device - 10 * MINUTE; // the device reads 10 minutes ahead of the server
    const clock = createExamClock(iso(serverNow + 75 * MINUTE), iso(serverNow), now);
    expect(clock.remainingMs()).toBe(75 * MINUTE);
    clock.destroy();
  });

  it('shows the time left by the server\'s clock when the device clock is 10 minutes slow', () => {
    const serverNow = device + 10 * MINUTE;
    const clock = createExamClock(iso(serverNow + 75 * MINUTE), iso(serverNow), now);
    // Not 85 minutes, and not 65: the device being wrong must not move the deadline.
    expect(clock.remainingMs()).toBe(75 * MINUTE);
    expect(clock.remainingMs()).not.toBe(85 * MINUTE);
    expect(clock.remainingMs()).not.toBe(65 * MINUTE);
    clock.destroy();
  });

  it('counts down as the device clock moves, ticking every 250 ms', () => {
    const clock = createExamClock(iso(device + 10_000), iso(device), now);
    device += 250;
    jasmine.clock().tick(250);
    expect(clock.remainingMs()).toBe(9_750);
    device += 3_000;
    jasmine.clock().tick(3_000);
    expect(clock.remainingMs()).toBe(6_750);
    expect(clock.expired()).toBeFalse();
    clock.destroy();
  });

  it('reaches zero, stays there and becomes expired', () => {
    const clock = createExamClock(iso(device + 1_000), iso(device), now);
    expect(clock.expired()).toBeFalse();
    device += 1_000;
    jasmine.clock().tick(1_000);
    expect(clock.remainingMs()).toBe(0);
    expect(clock.expired()).toBeTrue();
    device += 60_000;
    jasmine.clock().tick(60_000);
    expect(clock.remainingMs()).toBe(0);
    clock.destroy();
  });

  it('is already expired when the deadline has passed at the start', () => {
    const clock = createExamClock(iso(device - 5_000), iso(device), now);
    expect(clock.remainingMs()).toBe(0);
    expect(clock.expired()).toBeTrue();
    clock.destroy();
  });

  it('stops ticking after destroy', () => {
    const clock = createExamClock(iso(device + 60_000), iso(device), now);
    clock.destroy();
    device += 30_000;
    jasmine.clock().tick(30_000);
    expect(clock.remainingMs()).toBe(60_000);
  });

  it('does not start ticking again when destroy is called twice', () => {
    const clock = createExamClock(iso(device + 60_000), iso(device), now);
    clock.destroy();
    expect(() => clock.destroy()).not.toThrow();
  });
});
