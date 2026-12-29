import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TOPICS } from '../core/data/topics';
import { LanguageService } from '../core/i18n/language.service';
import { translator } from '../core/i18n/translator';
import { ProgressService } from '../core/services/progress.service';
import { progressEn } from '../pages/progress.en';
import { DRILL_INDEX, DrillIndexEntry } from './drill-index';
import { DrillProgressService } from './drill-progress.service';

/** /drills: every drill in lesson order. Nothing is locked; a drill whose lesson is not completed only says it is best after it. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-drills-list',
  imports: [RouterLink],
  template: `
    <div class="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <h1 class="text-2xl font-bold text-stone-100 [text-wrap:balance] sm:text-3xl">{{ tr('drills.title') }}</h1>
      <p class="mt-2 max-w-[60ch] text-sm text-stone-400">{{ tr('drills.lead') }}</p>
      <p class="mt-1 text-xs text-stone-500">{{ tr('drills.count', { done: drills.solvedCount(), total: rows().length }) }}</p>

      <ul class="mt-5 space-y-2">
        @for (row of rows(); track row.drill.id) {
          <li>
            <a [routerLink]="['/drills', row.drill.id]" class="flex min-h-11 items-center gap-3 rounded-xl border border-stone-800 bg-stone-900 px-4 py-3 transition hover:bg-stone-800" [attr.data-solved]="row.solved">
              <span class="grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs" [class]="row.solved ? 'border-emerald-400 bg-emerald-400/15 text-emerald-400' : 'border-stone-600'" aria-hidden="true">@if (row.solved) { ✓ }</span>
              <span class="min-w-0 flex-1">
                <span class="block font-semibold text-stone-100">{{ row.title }}<span class="sr-only"> {{ row.solved ? '(' + tr('drills.solved') + ')' : '' }}</span></span>
                <span class="block text-xs text-stone-400">{{ row.lesson }}@if (!row.lessonDone) { · {{ tr('drills.bestAfter', { lesson: row.lesson }) }} }</span>
              </span>
              <span class="shrink-0 text-xs text-stone-400">{{ tr('drills.minutes', { minutes: row.drill.minutes }) }}</span>
            </a>
          </li>
        }
      </ul>
    </div>
  `,
})
export class DrillsListComponent {
  protected readonly tr = translator('progress', progressEn);
  private readonly language = inject(LanguageService);
  private readonly progress = inject(ProgressService);
  protected readonly drills = inject(DrillProgressService);

  protected readonly rows = computed(() => {
    const ar = this.language.lang() === 'ar';
    return DRILL_INDEX.map((drill: DrillIndexEntry) => {
      const topic = TOPICS.find((t) => t.id === drill.topicId)!;
      return {
        drill,
        title: ar ? drill.title.ar : drill.title.en,
        lesson: this.language.topicTitle(topic.id, topic.title),
        lessonDone: this.progress.status(topic.id) === 'completed',
        solved: this.drills.isSolved(drill.id),
      };
    });
  });
}
