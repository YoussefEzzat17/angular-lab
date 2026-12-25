import { InjectionToken, Signal, signal } from '@angular/core';

/** How often the countdown redraws. A quarter of a second keeps the last seconds honest without busy work. */
export const CLOCK_TICK_MS = 250;

/** A steady clock in milliseconds for the countdown. Tests that fake `Date` provide `Date.now` here. */
export const STEADY_NOW = new InjectionToken<() => number>('STEADY_NOW', { providedIn: 'root', factory: () => () => performance.now() });

export interface ExamClock {
  /** Milliseconds until the deadline by the server's clock. Never below zero. */
  remainingMs: Signal<number>;
  /** True once the deadline has passed. */
  expired: Signal<boolean>;
  /** Stops ticking. Safe to call more than once. */
  destroy(): void;
}

/**
 * The exam countdown. The deadline belongs to the server, and a learner's device clock can be minutes wrong, so the
 * time left is worked out against the server's clock: when the page receives `serverNow` it notes how far the device
 * is from it (the offset), and every tick shows `deadline - (device now + offset)`. A refresh repeats the measurement.
 *
 * Time passing is measured with a steady clock (`performance.now()`), so changing the device clock during the exam
 * (or the system correcting it) does not move the countdown. It stops ticking once the time is up.
 *
 * `now` is only injected by tests; it defaults to the steady clock.
 */
export function createExamClock(deadline: string, serverNow: string, now: () => number = () => performance.now()): ExamClock {
  const start = now();
  const serverStart = Date.parse(serverNow);
  const end = Date.parse(deadline);
  const left = () => Math.max(0, end - (serverStart + (now() - start)));

  const remainingMs = signal(left());
  const expired = signal(remainingMs() === 0);

  let timer: ReturnType<typeof setInterval> | null = setInterval(() => {
    const value = left();
    remainingMs.set(value);
    if (value === 0) {
      expired.set(true);
      stop();
    }
  }, CLOCK_TICK_MS);
  if (expired()) stop();

  function stop(): void {
    if (timer !== null) clearInterval(timer);
    timer = null;
  }

  return {
    remainingMs: remainingMs.asReadonly(),
    expired: expired.asReadonly(),
    destroy: stop,
  };
}
