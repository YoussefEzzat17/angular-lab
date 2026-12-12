import { InjectionToken } from '@angular/core';

export interface Clock {
  now(): Date;
}

export const CLOCK = new InjectionToken<Clock>('Clock', {
  providedIn: 'root',
  factory: () => ({ now: () => new Date() }),
});

export function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** The day `days` after (or before, when negative) a `YYYY-MM-DD` key, in calendar days (DST-safe). */
export function addDays(key: string, days: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + days));
}

/** A grace day is allowed only when no other day was bridged in the GRACE_WINDOW days before it. */
export const GRACE_WINDOW = 7;

export interface StreakInfo {
  /** Active days in the current run. Bridged days are not counted. */
  days: number;
  /** Missed days the run forgave, newest first. */
  bridged: string[];
}

/**
 * The current run of active days, counting back from today (or from yesterday while today has no activity yet).
 * One missed day is bridged when the day before it was active and no other day was bridged in the 7 days before it,
 * so a single busy day does not reset weeks of learning.
 */
export function streakInfo(activeDays: readonly string[], today: string): StreakInfo {
  const active = new Set(activeDays);
  const bridged: string[] = [];
  let days = 0;
  let cursor = active.has(today) ? today : addDays(today, -1);
  for (let guard = 0; guard < 1000; guard++) {
    if (active.has(cursor)) {
      days++;
    } else {
      const before = addDays(cursor, -1);
      const last = bridged.at(-1);
      const farEnough = !last || dayDistance(cursor, last) >= GRACE_WINDOW;
      if (!active.has(before) || !farEnough) break;
      bridged.push(cursor);
    }
    cursor = addDays(cursor, -1);
  }
  return { days, bridged };
}

export function computeStreak(activeDays: string[], today: string): number {
  return streakInfo(activeDays, today).days;
}

function dayDistance(earlier: string, later: string): number {
  const toTime = (key: string) => {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d).getTime();
  };
  return Math.round((toTime(later) - toTime(earlier)) / 86400000);
}
