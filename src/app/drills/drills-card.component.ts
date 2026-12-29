import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TOPICS } from '../core/data/topics';
import { LanguageService } from '../core/i18n/language.service';
import { translator } from '../core/i18n/translator';
import type { TopicId } from '../core/models/learning.models';
import { ProgressService } from '../core/services/progress.service';
import { progressEn } from '../pages/progress.en';
import { IconComponent } from '../shared/icon.component';
import { DRILL_INDEX, DrillIndexEntry } from './drill-index';
import { DrillProgressService } from './drill-progress.service';

/**
 * The drill to suggest: the first unsolved one whose lesson the learner has completed; otherwise the first unsolved one.
 * Null when every drill is solved.
 */
export function suggestedDrill(index: readonly DrillIndexEntry[], solved: readonly string[], completed: ReadonlySet<TopicId>): DrillIndexEntry | null {
  const unsolved = index.filter((entry) => !solved.includes(entry.id));
  return unsolved.find((entry) => completed.has(entry.topicId)) ?? unsolved[0] ?? null;
}

/** The Dashboard's "Fix a broken app" card: how many drills are solved and the next one to try. Hidden when all are solved. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-drills-card',
  imports: [RouterLink, IconComponent],
  template: `
    @if (next(); as drill) {
      <section class="mt-6 rounded-2xl border border-stone-800 bg-stone-900 p-4" aria-labelledby="drills-card-title" data-testid="drills-card">
        <h2 id="drills-card-title" class="flex items-center gap-2 font-semibold text-stone-100"><app-icon name="code" class="h-4 w-4 text-gold-300" />{{ tr('drills.title') }}</h2>
        <p class="mt-1 text-sm text-stone-400">{{ tr('drills.lead') }}</p>
        <p class="mt-1 text-xs text-stone-500" data-testid="drills-count">{{ tr('drills.count', { done: solvedCount(), total: total }) }}</p>
        <div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
          <a [routerLink]="['/drills', drill.id]" class="btn-secondary" data-testid="drills-next">{{ tr('drills.next') }}: {{ title(drill) }}</a>
          <a routerLink="/drills" class="inline-flex min-h-11 items-center text-sm font-semibold text-gold-300 hover:underline">{{ tr('drills.seeAll') }}</a>
        </div>
      </section>
    }
  `,
})
export class DrillsCardComponent {
  protected readonly tr = translator('progress', progressEn);
  private readonly language = inject(LanguageService);
  private readonly drills = inject(DrillProgressService);
  private readonly progress = inject(ProgressService);

  protected readonly total = DRILL_INDEX.length;
  protected readonly solvedCount = this.drills.solvedCount;
  protected readonly next = computed(() => {
    const completed = new Set(TOPICS.filter((t) => this.progress.status(t.id) === 'completed').map((t) => t.id));
    return suggestedDrill(DRILL_INDEX, this.drills.solved(), completed);
  });

  protected title(drill: DrillIndexEntry): string {
    return this.language.lang() === 'ar' ? drill.title.ar : drill.title.en;
  }
}
