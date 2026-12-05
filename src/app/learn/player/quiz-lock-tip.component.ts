import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';

import { TOPICS } from '../../core/data/topics';
import { TopicTextPipe } from '../../core/i18n/topic-text.pipe';
import { translator } from '../../core/i18n/translator';
import type { TopicId } from '../../core/models/learning.models';
import { ProgressService } from '../../core/services/progress.service';
import { IconComponent } from '../../shared/icon.component';
import { lessonEn } from './lesson.en';

/** What a locked quiz says when the learner points at it: how far they are, how many sections are left, and what is next. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-quiz-lock-tip',
  standalone: true,
  imports: [IconComponent, TopicTextPipe],
  template: `
    <p class="flex items-center gap-2 font-semibold text-stone-100">
      <span class="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-gold-500/15 text-gold-300" aria-hidden="true">
        <app-icon name="lock" class="h-4 w-4" />
      </span>
      {{ tr('player.quizLockedTitle') }}
    </p>
    <div class="mt-3 flex items-center justify-between text-xs text-stone-400">
      <span>{{ tr('player.sectionsDone', { done: done(), total: total() }) }}</span>
      <bdi dir="ltr" class="font-semibold tabular-nums text-gold-300">{{ done() }}/{{ total() }}</bdi>
    </div>
    <div class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-stone-800" aria-hidden="true">
      <div class="h-full origin-left rounded-full bg-gold-500 rtl:origin-right" [style.transform]="'scaleX(' + fraction() + ')'"></div>
    </div>
    <p class="mt-3 text-stone-300">{{ tr('player.sectionsLeft', { count: total() - done() }) }}</p>
    @if (next(); as n) {
      <p class="mt-1 text-xs text-stone-500">{{ tr('player.nextSection', { title: (n.title | topicText: topicId() : n.id) }) }}</p>
    }
  `,
})
export class QuizLockTipComponent {
  readonly topicId = input.required<TopicId>();

  protected readonly tr = translator('lesson', lessonEn);
  private readonly progress = inject(ProgressService);
  private readonly sections = computed(() => TOPICS.find((t) => t.id === this.topicId())?.sections ?? []);
  protected readonly total = computed(() => this.sections().length);
  protected readonly done = computed(() => this.sections().filter((s) => this.progress.isSectionDone(this.topicId(), s.id)).length);
  protected readonly fraction = computed(() => (this.total() ? this.done() / this.total() : 0));
  protected readonly next = computed(() => this.sections().find((s) => !this.progress.isSectionDone(this.topicId(), s.id)) ?? null);
}
