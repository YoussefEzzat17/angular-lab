import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { translator } from '../core/i18n/translator';
import { DiffChunk, diffLines, isSame, withGaps } from './line-diff';
import { workspaceEn } from './workspace.en';

/**
 * The learner's file and the task's solution, line by line. Green lines (+) are in the solution and not in the
 * learner's file; red lines (−) are only in the learner's file. Color is never the only sign: each line also has a
 * mark and a spoken label.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-solution-diff',
  template: `
    @if (same()) {
      <p class="rounded-xl border border-emerald-400/40 bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-300" data-testid="diff-same">{{ tr('diffSame') }}</p>
    }
    @if (chunks(); as rows) {
      <pre class="overflow-x-auto rounded-xl bg-stone-950 py-2 text-xs leading-relaxed" lang="en" dir="ltr" data-testid="diff"><code>@for (chunk of rows; track $index) {@if (chunk.kind === 'gap') {<span class="block px-3 text-stone-500">⋯ {{ tr('diffGap', { count: chunk.count }) }}</span>} @else {<span class="block whitespace-pre px-3" [class]="rowClass(chunk.kind)" [attr.data-kind]="chunk.kind"><span aria-hidden="true">{{ mark(chunk.kind) }}</span><span class="sr-only">{{ label(chunk.kind) }}: </span>{{ chunk.text }}</span>}}</code></pre>
    } @else {
      <p class="text-xs text-stone-400">{{ tr('diffTooBig') }}</p>
    }
  `,
})
export class SolutionDiffComponent {
  /** The learner's version of the file. */
  readonly mine = input.required<string>();
  /** The task's solution for the same file. */
  readonly solution = input.required<string>();

  protected readonly tr = translator('workspace', workspaceEn);

  private readonly rows = computed(() => diffLines(this.mine(), this.solution()));
  protected readonly same = computed(() => {
    const rows = this.rows();
    return rows !== null && isSame(rows);
  });
  /** The rows to show, with long unchanged stretches folded. Null when the files are too big to compare. */
  protected readonly chunks = computed<DiffChunk[] | null>(() => {
    const rows = this.rows();
    return rows === null ? null : withGaps(rows);
  });

  protected mark(kind: 'same' | 'missing' | 'extra'): string {
    return kind === 'missing' ? '+ ' : kind === 'extra' ? '− ' : '  ';
  }

  protected label(kind: 'same' | 'missing' | 'extra'): string {
    return kind === 'missing' ? this.tr('diffMissing') : kind === 'extra' ? this.tr('diffExtra') : this.tr('diffSameLine');
  }

  protected rowClass(kind: 'same' | 'missing' | 'extra'): string {
    return kind === 'missing' ? 'bg-emerald-500/10 text-emerald-200' : kind === 'extra' ? 'bg-rose-500/10 text-rose-200' : 'text-stone-300';
  }
}
