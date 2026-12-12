import { computeStreak, dayKey, streakInfo } from './clock';

function daysAgo(n: number): string {
  return dayKey(new Date(Date.now() - n * 86400000));
}

describe('computeStreak', () => {
  it('returns 0 for no active days', () => {
    expect(computeStreak([], daysAgo(0))).toBe(0);
  });

  it('returns 1 when only today is active', () => {
    expect(computeStreak([daysAgo(0)], daysAgo(0))).toBe(1);
  });

  it('returns 2 for today and yesterday', () => {
    expect(computeStreak([daysAgo(1), daysAgo(0)], daysAgo(0))).toBe(2);
  });

  it('stops counting at a gap', () => {
    // today, yesterday, then a gap, then 4 days ago
    expect(computeStreak([daysAgo(4), daysAgo(1), daysAgo(0)], daysAgo(0))).toBe(2);
  });

  it('returns 0 when the last active day is more than one missed day ago', () => {
    expect(computeStreak([daysAgo(3), daysAgo(4)], daysAgo(0))).toBe(0);
  });

  it('forgives one missed day: active 2 and 3 days ago still counts while today is open', () => {
    expect(streakInfo([daysAgo(2), daysAgo(3)], daysAgo(0))).toEqual({ days: 2, bridged: [daysAgo(1)] });
  });

  it('bridges a single gap inside a run but stops at two missed days in a row', () => {
    expect(streakInfo([daysAgo(0), daysAgo(2), daysAgo(3)], daysAgo(0))).toEqual({ days: 3, bridged: [daysAgo(1)] });
    expect(computeStreak([daysAgo(0), daysAgo(3), daysAgo(4)], daysAgo(0))).toBe(1);
  });

  it('forgives at most one day in any 7, so a second gap within the week ends the run', () => {
    // active 0, missed 1, active 2-3, missed 4, active 5: the second gap is only 3 days after the first
    expect(streakInfo([daysAgo(0), daysAgo(2), daysAgo(3), daysAgo(5)], daysAgo(0))).toEqual({ days: 3, bridged: [daysAgo(1)] });
    // the same gaps 7 days apart are both forgiven
    const days = [0, 2, 3, 4, 5, 6, 7, 9].map(daysAgo);
    expect(streakInfo(days, daysAgo(0))).toEqual({ days: 8, bridged: [daysAgo(1), daysAgo(8)] });
  });
});
