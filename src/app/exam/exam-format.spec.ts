import { formatClock, formatWait, isLatinName, normaliseName } from './exam-format';

const units = {
  days: (n: number) => `${n}d`,
  hours: (n: number) => `${n}h`,
  minutes: (n: number) => `${n}m`,
  seconds: (n: number) => `${n}s`,
};
const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

describe('formatClock', () => {
  it('shows minutes and seconds under an hour, and hours as well from one hour up', () => {
    expect(formatClock(75 * MIN)).toBe('1:15:00');
    expect(formatClock(61 * MIN + 24_000)).toBe('1:01:24');
    expect(formatClock(59 * MIN + 59_000)).toBe('59:59');
    expect(formatClock(9_000)).toBe('00:09');
  });

  it('rounds the seconds up, so 0:00 appears only when the time is really gone', () => {
    expect(formatClock(1)).toBe('00:01');
    expect(formatClock(999)).toBe('00:01');
    expect(formatClock(0)).toBe('00:00');
    expect(formatClock(-5)).toBe('00:00');
  });
});

describe('formatWait', () => {
  it('names the two biggest units that are not zero', () => {
    expect(formatWait(DAY + 4 * HOUR + 12 * MIN, units)).toBe('1d 4h');
    expect(formatWait(7 * DAY, units)).toBe('7d');
    expect(formatWait(4 * HOUR + 12 * MIN + 30_000, units)).toBe('4h 12m');
    expect(formatWait(2 * DAY + 5 * MIN, units)).toBe('2d');
  });

  it('counts minutes and then seconds as the wait runs out, rounding up', () => {
    expect(formatWait(12 * MIN + 5_000, units)).toBe('13m');
    expect(formatWait(45_000, units)).toBe('45s');
    expect(formatWait(1, units)).toBe('1s');
    expect(formatWait(0, units)).toBe('0s');
  });
});

describe('isLatinName', () => {
  it('accepts Latin letters with spaces, apostrophes, dots and hyphens, 2 to 60 characters', () => {
    for (const ok of ['Sara Ali', "Zoë O'Brien-Núñez", 'J. R. R. Tolkien', 'Al', 'Ahmed El-Sayed']) {
      expect(isLatinName(ok)).withContext(ok).toBeTrue();
    }
  });

  it('refuses Arabic, digits, symbols, one letter and anything over 60', () => {
    for (const bad of ['يوسف', 'Sara علي', 'A', '', 'Sara 2', 'Sara_Ali', '-Sara', '<b>x</b>', 'a'.repeat(61)]) {
      expect(isLatinName(bad)).withContext(bad).toBeFalse();
    }
    expect(isLatinName('a'.repeat(60))).toBeTrue();
  });
});

describe('normaliseName', () => {
  it('trims, squeezes spaces and turns curly apostrophes straight (the server takes only the straight one)', () => {
    expect(normaliseName('  Sara   Ali ')).toBe('Sara Ali');
    expect(normaliseName('Zoë O\u2019Brien')).toBe("Zoë O'Brien");
  });
});
