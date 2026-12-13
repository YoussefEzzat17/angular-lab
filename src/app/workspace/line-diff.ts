/**
 * A line-by-line comparison of the learner's file with the task's solution, for the "Compare with my code" view.
 * It is a plain longest-common-subsequence diff: small files, no library.
 */

/** `missing`: in the solution but not in the learner's file. `extra`: only in the learner's file. */
export type DiffKind = 'same' | 'missing' | 'extra';

export interface DiffRow {
  kind: DiffKind;
  text: string;
}

export interface DiffGap {
  kind: 'gap';
  /** How many unchanged lines were folded away. */
  count: number;
}

export type DiffChunk = DiffRow | DiffGap;

/** Above this many cells (lines × lines) the table would be slow to fill, so no comparison is made. */
const MAX_CELLS = 250_000;

/** Lines without the line ending, and without the empty line a final newline leaves behind. */
function lines(text: string): string[] {
  const all = text.replace(/\r\n?/g, '\n').split('\n');
  if (all.length && all[all.length - 1] === '') all.pop();
  return all;
}

/**
 * The differences between two versions of a file, in order. Lines are compared without trailing spaces. A line that
 * is the same in both is `same` and shows the solution's text.
 * Returns null when the files are too big to compare quickly.
 */
export function diffLines(mine: string, solution: string): DiffRow[] | null {
  const a = lines(mine);
  const b = lines(solution);
  if (a.length * b.length > MAX_CELLS) return null;
  const ta = a.map((line) => line.trimEnd());
  const tb = b.map((line) => line.trimEnd());

  // longest[i][j]: how many lines the two tails a[i..] and b[j..] share, in order
  const longest: number[][] = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      longest[i][j] = ta[i] === tb[j] ? longest[i + 1][j + 1] + 1 : Math.max(longest[i + 1][j], longest[i][j + 1]);
    }
  }

  const rows: DiffRow[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (ta[i] === tb[j]) {
      rows.push({ kind: 'same', text: b[j] });
      i++;
      j++;
    } else if (longest[i + 1][j] >= longest[i][j + 1]) {
      rows.push({ kind: 'extra', text: a[i++] });
    } else {
      rows.push({ kind: 'missing', text: b[j++] });
    }
  }
  while (i < a.length) rows.push({ kind: 'extra', text: a[i++] });
  while (j < b.length) rows.push({ kind: 'missing', text: b[j++] });
  return rows;
}

/** True when nothing differs. */
export function isSame(rows: readonly DiffRow[]): boolean {
  return rows.every((row) => row.kind === 'same');
}

/**
 * Folds long runs of unchanged lines into one gap, keeping `context` lines next to every change, so a small
 * difference in a long file is easy to find.
 */
export function withGaps(rows: readonly DiffRow[], context = 2): DiffChunk[] {
  const keep = rows.map((row) => row.kind !== 'same');
  rows.forEach((row, index) => {
    if (row.kind === 'same') return;
    for (let d = 1; d <= context; d++) {
      if (index - d >= 0) keep[index - d] = true;
      if (index + d < rows.length) keep[index + d] = true;
    }
  });
  const chunks: DiffChunk[] = [];
  let folded = 0;
  rows.forEach((row, index) => {
    if (keep[index]) {
      if (folded) chunks.push({ kind: 'gap', count: folded });
      folded = 0;
      chunks.push(row);
    } else {
      folded++;
    }
  });
  if (folded) chunks.push({ kind: 'gap', count: folded });
  return chunks;
}
