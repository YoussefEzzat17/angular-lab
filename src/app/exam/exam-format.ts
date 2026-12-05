const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const two = (n: number) => String(n).padStart(2, '0');

/**
 * The exam timer: `mm:ss`, or `h:mm:ss` from one hour up. Seconds round up, so `00:00` shows only when the time is
 * really gone (the last millisecond still reads `00:01`).
 */
export function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / SECOND));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${h}:${two(m)}:${two(s)}` : `${two(m)}:${two(s)}`;
}

/** How a number of a unit is written; the page supplies these from its translations ("{{n}}d" in English). */
export interface WaitUnits {
  days(n: number): string;
  hours(n: number): string;
  minutes(n: number): string;
  seconds(n: number): string;
}

/**
 * A wait in words for a person, not a stopwatch: the biggest unit and the one below it ("1d 4h", "4h 12m"), then
 * minutes (rounded up) and seconds as it runs out. A zero second unit is left out ("2d", not "2d 0h").
 */
export function formatWait(ms: number, units: WaitUnits): string {
  const wait = Math.max(0, ms);
  if (wait >= DAY) {
    const d = Math.floor(wait / DAY);
    const h = Math.floor((wait % DAY) / HOUR);
    return h > 0 ? `${units.days(d)} ${units.hours(h)}` : units.days(d);
  }
  if (wait >= HOUR) {
    const h = Math.floor(wait / HOUR);
    const m = Math.floor((wait % HOUR) / MINUTE);
    return m > 0 ? `${units.hours(h)} ${units.minutes(m)}` : units.hours(h);
  }
  if (wait >= MINUTE) return units.minutes(Math.ceil(wait / MINUTE));
  return units.seconds(Math.ceil(wait / SECOND));
}

/** The same rule the server applies: 2 to 60 characters, Latin letters first, then letters, spaces, apostrophes, dots, hyphens. */
const LATIN_NAME = /^\p{Script=Latin}[\p{Script=Latin} .'-]{1,59}$/u;

export function isLatinName(name: string): boolean {
  return LATIN_NAME.test(name);
}

/** Trims, squeezes runs of spaces, and turns curly apostrophes straight (the server accepts only the straight one). */
export function normaliseName(name: string): string {
  return name.replace(/[\u2018\u2019\u02BC]/g, "'").replace(/\s+/g, ' ').trim();
}
