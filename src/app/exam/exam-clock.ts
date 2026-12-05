import { Signal, signal } from '@angular/core';

/** How often the countdown redraws. A quarter of a second keeps the last seconds honest without busy work. */
export const CLOCK_TICK_MS = 250;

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
 * `now` is only injected by tests; it defaults to the device clock.
 */
export function createExamClock(deadline: string, serverNow: string, now: () => number = Date.now): ExamClock {
  const offset = Date.parse(serverNow) - now();
  const end = Date.parse(deadline);
  const left = () => Math.max(0, end - (now() + offset));

  const remainingMs = signal(left());
  const expired = signal(remainingMs() === 0);

  let timer: ReturnType<typeof setInterval> | null = setInterval(() => {
    const value = left();
    remainingMs.set(value);
    if (value === 0) expired.set(true);
  }, CLOCK_TICK_MS);

  return {
    remainingMs: remainingMs.asReadonly(),
    expired: expired.asReadonly(),
    destroy() {
      if (timer !== null) clearInterval(timer);
      timer = null;
    },
  };
}
