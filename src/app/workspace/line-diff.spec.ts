import { diffLines, isSame, withGaps } from './line-diff';

const kinds = (rows: { kind: string }[]) => rows.map((row) => row.kind);

describe('diffLines', () => {
  it('says every line is the same for two equal files, whatever the line endings or trailing spaces', () => {
    const rows = diffLines('a\nb  \r\nc\n', 'a\nb\nc')!;
    expect(kinds(rows)).toEqual(['same', 'same', 'same']);
    expect(isSame(rows)).toBeTrue();
  });

  it('marks a line only the solution has as missing, and one only the learner has as extra', () => {
    const rows = diffLines('one\nthree\nfour', 'one\ntwo\nthree\nfive')!;
    expect(rows.map((r) => `${r.kind}:${r.text}`)).toEqual([
      'same:one',
      'missing:two',
      'same:three',
      'extra:four',
      'missing:five',
    ]);
  });

  it('shows a changed line as the learner\'s line removed and the solution\'s line added', () => {
    const rows = diffLines('const a = 1;', 'const a = 2;')!;
    expect(rows.map((r) => `${r.kind}:${r.text}`).sort()).toEqual(['extra:const a = 1;', 'missing:const a = 2;']);
  });

  it('treats an empty learner file as everything missing', () => {
    expect(kinds(diffLines('', 'x\ny')!)).toEqual(['missing', 'missing']);
  });

  it('gives up on files too big to compare quickly', () => {
    const big = Array.from({ length: 600 }, (_, n) => `line ${n}`).join('\n');
    expect(diffLines(big, big + '\nmore')).toBeNull();
  });
});

describe('withGaps', () => {
  const numbered = (count: number) => Array.from({ length: count }, (_, n) => `line ${n}`).join('\n');

  it('folds long unchanged stretches and keeps two lines around each change', () => {
    const mine = numbered(20);
    const solution = mine.replace('line 10', 'line ten');
    const chunks = withGaps(diffLines(mine, solution)!);
    // 8 unchanged lines, 2 of context, the change (a pair), 2 of context, then 7 more folded
    expect(chunks[0]).toEqual({ kind: 'gap', count: 8 });
    expect(chunks.filter((c) => c.kind === 'gap').length).toBe(2);
    expect(chunks.filter((c) => c.kind === 'extra' || c.kind === 'missing').length).toBe(2);
    expect(chunks.at(-1)).toEqual({ kind: 'gap', count: 7 });
  });

  it('folds nothing when the changes are close together', () => {
    const chunks = withGaps(diffLines('a\nb\nc', 'a\nx\nc')!);
    expect(chunks.some((c) => c.kind === 'gap')).toBeFalse();
  });
});
