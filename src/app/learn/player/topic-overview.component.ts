import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LEVEL_LABEL, TOPICS, TOPIC_GROUPS } from '../../core/data/topics';
import { LanguageService } from '../../core/i18n/language.service';
import { translator } from '../../core/i18n/translator';
import { DataTextPipe } from '../../core/i18n/data-text.pipe';
import { TopicTextPipe } from '../../core/i18n/topic-text.pipe';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { lessonEn } from './lesson.en';
import { ProgressService } from '../../core/services/progress.service';
import { ProgressRingComponent } from '../../shared/progress-ring.component';
import { IconComponent } from '../../shared/icon.component';
import { GROUP_ICONS, SECTION_KIND_ICONS, SECTION_KIND_LABELS, TOPIC_ILLUSTRATIONS } from '../../shared/learning-icons';
import { TopicIllustrationComponent } from '../../shared/topic-illustration.component';
import { TopicStatusIconComponent } from '../sidebar/topic-status-icon.component';
import { TooltipDirective } from '../../shared/tooltip.directive';
import { BuildProgressService } from '../../workspace/build-progress.service';
import { hasTask } from '../../workspace/task-topics';
import { QuizLockTipComponent } from './quiz-lock-tip.component';
import { TopicVideoComponent } from './topic-video.component';
import { sectionPriority, type LessonSection, type SectionPriority, type TopicId, type TopicObjective } from '../../core/models/learning.models';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ProgressRingComponent, IconComponent, TopicStatusIconComponent, TopicIllustrationComponent, TranslatePipe, DataTextPipe, TopicTextPipe, TooltipDirective, QuizLockTipComponent, TopicVideoComponent],
  template: `
    @if (topic(); as t) {
      <section class="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <!-- Header -->
        <nav [attr.aria-label]="tr('overview.breadcrumb')">
          <ol class="flex flex-wrap items-center gap-x-1.5 text-sm text-stone-400">
            <li class="flex items-center gap-1.5"><app-icon [name]="groupIcon()" class="h-4 w-4 text-gold-400" />{{ groupTitle() | data: 'groups' : t.group }}</li>
            <li aria-hidden="true"><app-icon name="chevron-right" class="h-3.5 w-3.5 text-stone-600 rtl:-scale-x-100" /></li>
            <li aria-current="page" class="text-stone-200">{{ t.title | topicText: t.id }}</li>
          </ol>
        </nav>
        <div class="theme-dark-scope mt-4 grid h-44 place-items-center overflow-hidden rounded-2xl border border-gold-400/30 bg-gradient-to-br from-gold-950 via-stone-900 to-stone-950 shadow-featured sm:h-48" aria-hidden="true">
          <app-topic-illustration [name]="illustration()" class="block w-full max-w-[15rem] py-2" />
        </div>
        <h1 class="mt-5 text-3xl font-bold text-stone-100 [text-wrap:balance] sm:text-4xl">{{ t.title | topicText: t.id }}</h1>
        <p class="mt-2 max-w-[60ch] text-stone-400">{{ t.description | topicText: t.id : 'description' }}</p>
        <p class="mt-3 flex flex-wrap items-center gap-2 text-sm text-stone-400">
          <span class="rounded-full border border-stone-700 px-3 py-1 text-xs font-semibold text-stone-300" data-testid="topic-level">{{ levelLabel[t.level] | data: 'levels' : t.level }}</span>
          <span>{{ tr('overview.meta', { minutes: totalMinutes(), count: t.sections.length }) }}</span>
          <a routerLink="/whats-new" data-testid="topic-version" [attr.aria-label]="tr('overview.versionLabel')" [title]="tr('overview.versionLabel')"
             class="rounded-full border border-gold-400/40 px-3 py-1 text-xs font-semibold text-gold-300 transition hover:bg-gold-400/10">{{ tr('overview.version') }}</a>
        </p>
        <app-topic-video [topicId]="t.id" />
        <!-- Before you start -->
        @if (prerequisites().length) {
          <div class="card mt-6 p-5" data-testid="prerequisites">
            <p class="font-semibold text-stone-100">{{ tr('overview.beforeYouStart') }}</p>
            <p class="mt-0.5 text-sm text-stone-400">
              {{ tr(allPrerequisitesDone() ? 'overview.prerequisitesDone' : 'overview.prerequisitesTodo') }}
            </p>
            <ul class="mt-3 flex flex-wrap gap-2">
              @for (pre of prerequisites(); track pre.topic.id) {
                <li>
                  <a [routerLink]="pre.topic.path" [attr.data-testid]="'prereq-' + pre.topic.id"
                     class="inline-flex min-h-11 items-center gap-2 rounded-full border px-3.5 text-sm transition hover:bg-stone-800"
                     [class]="pre.done ? 'border-emerald-500/40 text-emerald-300' : 'border-stone-700 text-stone-300'">
                    <app-topic-status-icon [status]="pre.status" [fraction]="pre.fraction" />
                    {{ pre.topic.title | topicText: pre.topic.id }}<span class="sr-only">{{ tr(pre.done ? 'overview.finished' : 'overview.notFinished') }}</span>
                  </a>
                </li>
              }
            </ul>
          </div>
        }

        <!-- Progress + start -->
        <div class="card card-featured mt-8 flex flex-wrap items-center gap-4 p-5">
          <app-progress-ring [percent]="sectionPercent()" [ariaText]="tr('overview.sectionsDone', { done: doneSections(), count: t.sections.length })" [size]="56" [strokeWidth]="5" />
          <div class="min-w-0 flex-1">
            <p class="font-semibold text-stone-100">{{ tr('overview.sectionsDone', { done: doneSections(), count: t.sections.length }) }}</p>
            <p class="mt-0.5 text-sm text-stone-400">{{ tr(doneSections() === 0 ? 'overview.firstHint' : 'overview.nextHint') }}</p>
          </div>
          <a [routerLink]="startPath()" class="btn-primary w-full sm:w-auto">
            {{ tr(doneSections() === 0 ? 'overview.start' : 'overview.continue') }}<span class="sr-only">{{ tr('overview.startSr', { title: (t.title | topicText: t.id) }) }}</span>
            <app-icon name="chevron-right" class="h-4 w-4 rtl:-scale-x-100" />
          </a>
        </div>
        <!-- Objectives -->
        @if (objectives().length) {
          <div class="mt-8">
            <h2 class="text-lg font-bold">{{ tr('overview.whatYoullLearn') }}</h2>
            <ul class="mt-3 space-y-2">
              @for (obj of objectiveRows(); track obj.key) {
                <li class="flex items-start gap-2.5 text-sm text-stone-300">
                  <app-icon name="check" class="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                  <span>@for (part of obj.parts; track $index) { @if (part.code) { <code dir="ltr" class="[unicode-bidi:isolate]">{{ part.text }}</code> } @else { {{ part.text }} } }</span>
                </li>
              }
            </ul>
          </div>
        }

        <!-- Sections list -->
        <div class="mt-8">
          <h2 class="text-lg font-bold">{{ tr('overview.sections') }}</h2>
          @if (priorityLine(); as line) {
            <p data-testid="priority-line" class="mt-1 text-sm text-stone-400">{{ tr(line) }}</p>
          }
          <div class="mt-3 space-y-2">
            @for (sec of t.sections; track sec.id; let i = $index) {
              <a [routerLink]="['/learn', t.id, sec.id]"
                 class="card interactive-card flex min-h-14 items-center gap-3 px-4 py-3">
                <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums"
                      [class]="isSectionDone(sec.id) ? 'bg-emerald-500/20 text-emerald-400' : 'bg-stone-800 text-stone-400'" aria-hidden="true">
                  @if (isSectionDone(sec.id)) {
                    <app-icon name="check" class="h-4 w-4" />
                  } @else {
                    {{ i + 1 }}
                  }
                </span>
                <span class="min-w-0 flex-1">
                  <span class="block font-semibold text-stone-100">{{ sec.title | topicText: t.id : sec.id }}</span>
                  <span class="mt-0.5 flex items-center gap-1.5 text-xs text-stone-500">
                    <app-icon [name]="kindIcons[sec.kind]" class="h-3.5 w-3.5" />{{ kindLabels[sec.kind] | data: 'sectionKinds' : sec.kind }} · {{ 'common.minutes' | t: { count: sec.minutes } }}
                    @if (priorityOf(sec) !== 'now') {
                      <span data-testid="priority-chip" [attr.data-priority]="priorityOf(sec)"
                            class="rounded-full border px-2 py-0.5 text-[11px] font-semibold"
                            [class]="priorityOf(sec) === 'later' ? 'border-gold-500/30 text-gold-300/80' : 'border-stone-700 text-stone-400'">{{ tr(priorityOf(sec) === 'later' ? 'priority.later' : 'priority.whenSeen') }}</span>
                    }
                  </span>
                </span>
                @if (isSectionDone(sec.id)) {
                  <span class="sr-only">{{ 'common.doneSuffix' | t }}</span>
                }
              </a>
            }
          </div>

          <!-- The optional build task, listed with the sections so it is not missed. -->
          @if (hasTask()) {
            <a [routerLink]="['/learn', t.id, 'build']" data-testid="overview-build"
               class="card interactive-card mt-2 flex min-h-14 items-center gap-3 px-4 py-3">
              <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                    [class]="build.isBuilt(t.id) ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gold-500/15 text-gold-300'" aria-hidden="true">
                <app-icon [name]="build.isBuilt(t.id) ? 'check' : 'code'" class="h-4 w-4" />
              </span>
              <span class="min-w-0 flex-1">
                <span class="flex items-center gap-2 font-semibold text-stone-100">
                  {{ tr('player.buildIt') }}
                  @if (!build.isBuilt(t.id)) {
                    <span class="text-[11px] font-normal text-stone-500">{{ tr('player.optional') }}</span>
                  }
                </span>
                <span class="mt-0.5 block text-xs text-stone-500">{{ tr('overview.buildHint') }}</span>
              </span>
              @if (build.isBuilt(t.id)) {
                <span class="sr-only">{{ 'common.doneSuffix' | t }}</span>
              }
            </a>
          }
        </div>

        <!-- Quiz status -->
        <div class="card mt-6 p-5" [class.card-featured]="allSectionsDone() && !isCompleted()">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p class="font-semibold">{{ tr('overview.finalQuiz') }}</p>
              <p class="mt-0.5 text-sm text-stone-400">
                @if (isCompleted()) {
                  {{ tr('overview.passed', { score: bestScore() + '/6' }) }}
                } @else if (allSectionsDone()) {
                  {{ tr('overview.ready') }}
                } @else {
                  {{ tr('overview.locked') }}
                }
              </p>
            </div>
            @if (allSectionsDone()) {
              <a [routerLink]="['/learn', t.id, 'quiz']" class="btn-secondary">
                <app-icon name="help" class="h-4 w-4" />
                {{ tr(isCompleted() ? 'overview.retake' : 'overview.take') }}
              </a>
            } @else {
              <span tabindex="0" [appTooltip]="lockTip" data-testid="overview-quiz-locked"
                    class="inline-flex min-h-11 cursor-not-allowed items-center gap-2 rounded-xl border border-stone-800 px-4 text-sm text-stone-500 outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60">
                <app-icon name="lock" class="h-4 w-4" /> {{ tr('overview.lockedBadge') }}
              </span>
              <ng-template #lockTip><app-quiz-lock-tip [topicId]="t.id" /></ng-template>
            }
          </div>
        </div>
      </section>
    }
  `,
})
export class TopicOverviewComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly progress = inject(ProgressService);
  protected readonly build = inject(BuildProgressService);
  private readonly router = inject(Router);

  /** Set on the parent route in learn.routes.ts. */
  private readonly topicId = this.route.snapshot.data['topicId'] as TopicId;

  protected readonly tr = translator('lesson', lessonEn);
  private readonly language = inject(LanguageService);
  protected readonly levelLabel = LEVEL_LABEL;
  /** Loaded with this page, so the objectives of all lessons stay out of the first download. */
  protected readonly objectives = signal<TopicObjective[]>([]);
  /** The Arabic objectives, same order as the English ones. Loaded only when the page is Arabic. */
  private readonly arObjectives = signal<string[]>([]);
  /** Each objective as text and code runs: in the Arabic list, a backtick pair marks code that stays left to right. */
  protected readonly objectiveRows = computed(() => {
    const ar = this.language.lang() === 'ar' ? this.arObjectives() : [];
    return this.objectives().map((obj, i) => {
      const text = ar[i] ?? obj.text;
      const parts = ar[i] ? text.split('`').map((part, n) => ({ text: part, code: n % 2 === 1 })) : [{ text, code: false }];
      return { key: obj.text, parts };
    });
  });

  protected readonly topic = computed(() => TOPICS.find((t) => t.id === this.topicId) ?? null);

  protected readonly kindIcons = SECTION_KIND_ICONS;

  protected priorityOf(section: LessonSection): SectionPriority {
    return sectionPriority(section);
  }

  /** The one line above the sections: only when some concept or reference sections can wait. Try-it sections do not count. */
  protected readonly priorityLine = computed<'priority.mixedLine' | 'priority.allLaterLine' | null>(() => {
    const reading = (this.topic()?.sections ?? []).filter((s) => s.kind !== 'try-it');
    const now = reading.filter((s) => sectionPriority(s) === 'now').length;
    if (reading.length === 0 || now === reading.length) return null;
    return now === 0 ? 'priority.allLaterLine' : 'priority.mixedLine';
  });
  protected readonly kindLabels = SECTION_KIND_LABELS;
  protected readonly groupTitle = computed(() => TOPIC_GROUPS.find((g) => g.id === this.topic()?.group)?.title ?? '');
  protected readonly groupIcon = computed(() => GROUP_ICONS[this.topic()?.group ?? 'fundamentals']);
  protected readonly illustration = computed(() => TOPIC_ILLUSTRATIONS[this.topic()?.id as TopicId ?? 'binding']);
  protected readonly prerequisites = computed(() =>
    (this.topic()?.prerequisites ?? []).flatMap((id) => {
      const topic = TOPICS.find((t) => t.id === id);
      if (!topic) return [];
      const doneCount = topic.sections.filter((s) => this.progress.isSectionDone(topic.id, s.id)).length;
      const status = this.progress.status(id);
      return [{ topic, status, done: status === 'completed', fraction: topic.sections.length ? doneCount / topic.sections.length : 0 }];
    }),
  );
  protected readonly allPrerequisitesDone = computed(() => this.prerequisites().every((p) => p.done));
  protected readonly totalMinutes = computed(() => this.topic()?.sections.reduce((s, x) => s + x.minutes, 0) ?? 0);
  protected readonly doneSections = computed(() => {
    const t = this.topic();
    if (!t) return 0;
    return t.sections.filter((s) => this.progress.isSectionDone(t.id, s.id)).length;
  });
  protected readonly sectionPercent = computed(() => {
    const t = this.topic();
    if (!t || !t.sections.length) return 0;
    return Math.round((this.doneSections() / t.sections.length) * 100);
  });
  protected readonly hasTask = computed(() => { const t = this.topic(); return !!t && hasTask(t.id); });

  protected readonly allSectionsDone = computed(() => {
    const t = this.topic();
    return t ? this.progress.allSectionsDone(t.id) : false;
  });
  protected readonly isCompleted = computed(() => {
    const t = this.topic();
    return t ? this.progress.status(t.id) === 'completed' : false;
  });
  protected readonly bestScore = computed(() => {
    const t = this.topic();
    return t ? (this.progress.getBestScore(t.id) ?? 0) : 0;
  });
  protected readonly startPath = computed<string | unknown[]>(() => {
    const t = this.topic();
    if (!t) return '/learn';
    const last = this.progress.getLastSection(t.id);
    const first = t.sections[0]?.id;
    return last ? ['/learn', t.id, last] : first ? ['/learn', t.id, first] : ['/learn', t.id];
  });

  constructor() {
    void import('../../core/data/topic-objectives').then((m) => this.objectives.set(m.TOPIC_OBJECTIVES[this.topicId] ?? []));
    effect(() => {
      if (this.language.lang() !== 'ar' || this.arObjectives().length) return;
      void import('../../core/data/topic-objectives.ar').then((m) => this.arObjectives.set(m.TOPIC_OBJECTIVES_AR[this.topicId] ?? []));
    });
    const t = this.topic();
    if (!t) {
      this.router.navigate(['/learn']);
      return;
    }
    this.progress.markVisited(t.id);
  }

  isSectionDone(sectionId: string): boolean {
    const t = this.topic();
    return t ? this.progress.isSectionDone(t.id, sectionId) : false;
  }
}
