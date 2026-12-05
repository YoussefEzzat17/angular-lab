import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TOPICS } from '../../core/data/topics';
import { DataTextPipe } from '../../core/i18n/data-text.pipe';
import { TopicTextPipe } from '../../core/i18n/topic-text.pipe';
import { translator } from '../../core/i18n/translator';
import type { TopicId } from '../../core/models/learning.models';
import { ProgressService } from '../../core/services/progress.service';
import { IconComponent } from '../../shared/icon.component';
import { SECTION_KIND_ICONS, SECTION_KIND_LABELS } from '../../shared/learning-icons';
import { TooltipDirective } from '../../shared/tooltip.directive';
import { BuildProgressService } from '../../workspace/build-progress.service';
import { hasTask } from '../../workspace/task-topics';
import { lessonEn } from './lesson.en';
import { QuizLockTipComponent } from './quiz-lock-tip.component';

/**
 * A lesson's tab row: its sections, then "Build it" (when the lesson has a task), then the quiz. The same row sits on
 * the section pages and on the Build it page, so moving between them never loses it. Links, because each has a URL.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-lesson-tabs',
  standalone: true,
  imports: [RouterLink, IconComponent, DataTextPipe, TopicTextPipe, TooltipDirective, QuizLockTipComponent],
  template: `
    @if (topic(); as t) {
      <!-- relative: the sr-only labels are absolutely positioned; without it they escape the scroll clip and widen the page on phones. -->
      <nav [attr.aria-label]="tr('player.tabsAria')" class="relative -mx-4 mt-6 overflow-x-auto border-b border-stone-800 px-4 sm:-mx-6 sm:px-6">
        <ol class="flex min-w-max gap-1">
          @for (s of t.sections; track s.id) {
            <li>
              <a
                [routerLink]="['/learn', t.id, s.id]"
                [attr.aria-current]="s.id === active() ? 'step' : null"
                [attr.data-section-tab]="s.id"
                class="-mb-px flex min-h-11 items-center gap-2 border-b-2 px-3 text-sm font-semibold transition"
                [class]="s.id === active() ? 'border-gold-400 text-gold-300' : 'border-transparent text-stone-400 hover:border-stone-600 hover:text-stone-100'"
              >
                @if (isDone(s.id)) {
                  <app-icon name="check" class="h-4 w-4 text-emerald-400" />
                } @else {
                  <app-icon [name]="kindIcons[s.kind]" class="h-4 w-4 opacity-70" />
                }
                {{ s.title | topicText: t.id : s.id }}
                <span class="sr-only">({{ kindLabels[s.kind] | data: 'sectionKinds' : s.kind }}{{ isDone(s.id) ? tr('player.doneSuffix') : '' }})</span>
              </a>
            </li>
          }
          @if (hasTask()) {
            <li>
              <a [routerLink]="['/learn', t.id, 'build']" data-testid="build-tab"
                 [attr.aria-current]="active() === 'build' ? 'step' : null"
                 class="-mb-px flex min-h-11 items-center gap-2 border-b-2 px-3 text-sm font-semibold transition"
                 [class]="active() === 'build' ? 'border-gold-400 text-gold-300' : 'border-transparent text-stone-300 hover:border-stone-600 hover:text-gold-300'">
                @if (build.isBuilt(t.id)) {
                  <app-icon name="check" class="h-4 w-4 text-emerald-400" />
                } @else {
                  <app-icon name="code" class="h-4 w-4" />
                }
                {{ tr('player.buildIt') }}
                @if (build.isNew(t.id)) {
                  <span class="rounded-full bg-gold-500/15 px-1.5 text-[10px] font-semibold text-gold-300">{{ tr('player.new') }}</span>
                } @else if (!build.isBuilt(t.id)) {
                  <span class="text-[10px] font-normal text-stone-500">{{ tr('player.optional') }}</span>
                }
              </a>
            </li>
          }
          <li>
            @if (quizUnlocked()) {
              <a [routerLink]="['/learn', t.id, 'quiz']"
                 class="-mb-px flex min-h-11 items-center gap-2 border-b-2 border-transparent px-3 text-sm font-semibold text-stone-300 transition hover:border-stone-600 hover:text-gold-300">
                <app-icon name="help" class="h-4 w-4" />
                {{ tr('player.quiz') }}
              </a>
            } @else {
              <!-- Focusable, so keyboard users get the same tip as a mouse hover. -->
              <span aria-disabled="true" tabindex="0" data-testid="quiz-tab-locked" [appTooltip]="lockTip"
                    class="flex min-h-11 cursor-not-allowed items-center gap-2 rounded-lg px-3 text-sm font-semibold text-stone-500 outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60">
                <app-icon name="lock" class="h-4 w-4" />
                {{ tr('player.quiz') }}
                <span class="sr-only">{{ tr('player.lockedSr', { reason: sectionsLeftLabel() }) }}</span>
              </span>
              <ng-template #lockTip><app-quiz-lock-tip [topicId]="t.id" /></ng-template>
            }
          </li>
        </ol>
      </nav>
    }
  `,
})
export class LessonTabsComponent {
  readonly topicId = input.required<TopicId>();
  /** The section id on screen, or 'build' on the Build it page. */
  readonly active = input<string>('');

  protected readonly tr = translator('lesson', lessonEn);
  protected readonly build = inject(BuildProgressService);
  private readonly progress = inject(ProgressService);
  protected readonly kindIcons = SECTION_KIND_ICONS;
  protected readonly kindLabels = SECTION_KIND_LABELS;

  protected readonly topic = computed(() => TOPICS.find((t) => t.id === this.topicId()) ?? null);
  protected readonly hasTask = computed(() => hasTask(this.topicId()));
  protected readonly quizUnlocked = computed(() => this.progress.allSectionsDone(this.topicId()));
  protected readonly sectionsLeftLabel = computed(() => {
    const left = (this.topic()?.sections ?? []).filter((s) => !this.isDone(s.id)).length;
    return this.tr('player.sectionsLeft', { count: left });
  });

  protected isDone(sectionId: string): boolean {
    return this.progress.isSectionDone(this.topicId(), sectionId);
  }
}
