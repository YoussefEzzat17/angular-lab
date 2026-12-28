import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { LEVEL_LABEL } from '../../core/data/topics';
import { DataTextPipe } from '../../core/i18n/data-text.pipe';
import { TopicTextPipe } from '../../core/i18n/topic-text.pipe';
import { LanguageService } from '../../core/i18n/language.service';
import { translator } from '../../core/i18n/translator';
import { scheduleStart, weekRange } from '../../core/plan/study-plan';
import { StudyPlanService } from '../../core/plan/study-plan.service';
import { GamificationService } from '../../core/services/gamification.service';
import { LearningFacade } from '../../core/services/learning.facade';
import { IconComponent } from '../../shared/icon.component';
import type { TopicId, TopicStatus } from '../../core/models/learning.models';
import { progressEn } from '../progress.en';
import { StudyPlanCardComponent, formatRange } from './study-plan-card.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, IconComponent, DataTextPipe, TopicTextPipe, StudyPlanCardComponent],
  template: `
    <section class="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 class="text-3xl font-bold text-stone-100 [text-wrap:balance]">{{ tr('journey.title') }}</h1>
      <p class="mt-2 text-sm text-stone-400">
        {{ tr('journey.intro') }}
      </p>

      <!-- Level -->
      <div class="card card-featured mt-6 bg-gold-950/20 p-5">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <p class="text-lg font-bold text-stone-100">
            {{ tr('journey.levelLine', { number: game.level().level.number }) }}
            <span data-testid="level-title" class="text-gold-300">{{ game.level().level.title | data: 'ranks' : rankId(game.level().level.number) }}</span>
          </p>
          <p class="text-sm text-stone-400" data-testid="xp-text">{{ xpText() }}</p>
        </div>
        <div
          class="mt-3 h-3 overflow-hidden rounded-full bg-stone-700"
          role="progressbar"
          [attr.aria-label]="tr('journey.levelProgressAria')"
          aria-valuemin="0"
          aria-valuemax="100"
          [attr.aria-valuenow]="game.level().percent"
        >
          <div class="fill-bar h-full w-full rounded-full bg-gold-400" [style.--fill]="levelBar()"></div>
        </div>
      </div>

      <!-- The study plan: an offer to start one, or this week and the next lesson. -->
      <app-study-plan-card class="mt-6" />

      <!-- Worlds and nodes -->
      @for (group of worlds(); track group.id; let w = $index) {
        <div class="mt-10">
          <div class="flex items-baseline justify-between gap-3">
            <h2 class="text-sm font-bold uppercase tracking-wider text-stone-300">
              {{ tr('journey.world', { number: w + 1 }) }} {{ group.title | data: 'groups' : group.id }}
            </h2>
            <span class="text-xs font-semibold text-stone-500">{{ tr('journey.worldComplete', { done: group.completedCount, total: group.topics.length, count: group.topics.length }) }}</span>
          </div>
          <p class="mt-1 text-xs text-stone-500">{{ group.blurb | data: 'groupBlurbs' : group.id }}</p>

          <ol class="relative mt-4 space-y-4 border-s-2 border-stone-800 ps-6">
            @for (topic of group.topics; track topic.id; let i = $index) {
              @if (weekLabels().get(topic.id); as label) {
                <li class="text-xs text-stone-400" [attr.data-testid]="'plan-week-' + label.week + (label.continued ? '-cont' : '')">{{ label.text }}</li>
              }
              <li class="relative" [class]="i % 2 === 1 ? 'sm:ms-10' : ''">
                <span
                  class="absolute -start-[2.15rem] top-4 grid h-6 w-6 place-items-center rounded-full border-2 bg-stone-950 text-xs font-bold"
                  [class]="nodeClass(topic.status, topic.id === nextTopicId())"
                  aria-hidden="true"
                >
                  @if (topic.status === 'completed') {
                    <app-icon name="check" class="h-3.5 w-3.5" />
                  } @else if (topic.status === 'in-progress') {
                    <span class="h-2 w-2 rounded-full bg-current"></span>
                  }
                </span>
                <a
                  [routerLink]="topic.path"
                  [attr.data-testid]="'journey-node-' + topic.id"
                  class="flex items-center gap-3 rounded-2xl border bg-stone-900 p-4 transition hover:bg-stone-800/70"
                  [class]="topic.id === nextTopicId() ? 'card-featured' : 'border-stone-800 shadow-card'"
                >
                  <span class="text-2xl" aria-hidden="true">{{ topic.icon }}</span>
                  <span class="min-w-0 flex-1">
                    <span class="block font-semibold text-stone-100">{{ topic.title | topicText: topic.id }}</span>
                    <span class="block truncate text-xs text-stone-500">{{ levelLabel[topic.level] | data: 'levels' : topic.level }} · {{ statusText(topic.status) }}</span>
                  </span>
                  @if (topic.id === nextTopicId()) {
                    <span class="shrink-0 rounded-full bg-gold-500/15 px-2.5 py-1 text-xs font-bold text-gold-300">{{ tr('journey.youAreHere') }}</span>
                  } @else if (game.xpForTopic(topic.id) > 0) {
                    <span class="shrink-0 text-xs font-bold text-emerald-300">{{ tr('journey.xpGain', { xp: game.xpForTopic(topic.id) }) }}</span>
                  }
                </a>
              </li>
            }
          </ol>
        </div>
      }

      <!-- The last milestones: after the last world, the Capstone project, then the exam on the whole course. -->
      <ol class="relative mt-10 space-y-4 border-s-2 border-stone-800 ps-6">
        <li class="relative">
          <span class="absolute -start-[2.15rem] top-4 grid h-6 w-6 place-items-center rounded-full border-2 border-stone-600 bg-stone-950 text-stone-300" aria-hidden="true">
            <app-icon name="layers" class="h-3.5 w-3.5" />
          </span>
          <a
            routerLink="/capstone"
            data-testid="journey-capstone"
            class="flex items-center gap-3 rounded-2xl border border-stone-700 bg-stone-900 p-4 transition hover:bg-stone-800"
          >
            <span class="min-w-0 flex-1">
              <span class="block font-semibold text-stone-100">{{ tr('journey.capstone.title') }}</span>
              <span class="block text-xs text-stone-400">{{ tr('journey.capstone.body') }}</span>
            </span>
            <span class="shrink-0 rounded-full bg-gold-500/15 px-2.5 py-1 text-xs font-bold text-gold-300">{{ tr('journey.capstone.open') }}</span>
          </a>
        </li>
        <li class="relative">
          <span class="absolute -start-[2.15rem] top-4 grid h-6 w-6 place-items-center rounded-full border-2 border-gold-400 bg-stone-950 text-gold-300" aria-hidden="true">
            <app-icon name="award" class="h-3.5 w-3.5" />
          </span>
          <a
            routerLink="/exam"
            data-testid="journey-exam"
            class="flex items-center gap-3 rounded-2xl border border-gold-400/50 bg-gold-950/20 p-4 shadow-featured transition hover:bg-gold-950/40"
          >
            <span class="min-w-0 flex-1">
              <span class="block font-semibold text-stone-100">{{ tr('journey.exam.title') }}</span>
              <span class="block text-xs text-stone-400">{{ tr('journey.exam.body') }}</span>
            </span>
            <span class="shrink-0 rounded-full bg-gold-500/15 px-2.5 py-1 text-xs font-bold text-gold-300">{{ tr('journey.exam.open') }}</span>
          </a>
        </li>
      </ol>

      <!-- Badges -->
      <div class="mt-12">
        <div class="flex items-baseline justify-between gap-3">
          <h2 class="text-lg font-bold text-stone-100">{{ tr('journey.badges') }}</h2>
          <span class="text-sm text-stone-400" data-testid="badge-count">{{ tr('journey.badgesEarned', { done: game.earnedCount(), total: game.badges().length, count: game.badges().length }) }}</span>
        </div>
        <ul class="mt-4 grid gap-3 sm:grid-cols-2">
          @for (badge of game.badges(); track badge.id) {
            <li
              class="flex items-center gap-3 rounded-2xl border p-4"
              [attr.data-testid]="'badge-' + badge.id"
              [attr.data-earned]="badge.isEarned"
              [class]="badge.isEarned ? 'border-gold-400/50 bg-gold-950/20 shadow-featured' : 'border-stone-800 bg-stone-900/60'"
            >
              <span class="text-3xl" [class]="badge.isEarned ? '' : 'opacity-50 grayscale'" aria-hidden="true">{{ badge.icon }}</span>
              <span class="min-w-0">
                <span class="block font-semibold text-stone-100">{{ badge.title | data: 'badgeTitles' : badge.id }}</span>
                <span class="block text-xs text-stone-400">{{ badge.description | data: 'badgeDescriptions' : badge.id }}</span>
                <span class="mt-1 block text-xs font-bold" [class]="badge.isEarned ? 'text-emerald-300' : 'text-stone-400'">
                  <span class="inline-flex items-center gap-1">
                    <app-icon [name]="badge.isEarned ? 'check' : 'lock'" class="h-3.5 w-3.5" />{{ badge.isEarned ? tr('journey.earned') : tr('journey.locked') }}
                  </span>
                </span>
              </span>
            </li>
          }
        </ul>
      </div>
    </section>
  `,
})
export class JourneyComponent {
  private readonly facade = inject(LearningFacade);
  readonly game = inject(GamificationService);
  /** The level bar as a scale, never quite empty so the learner sees where it starts. */
  protected readonly levelBar = computed(() => Math.max(this.game.level().percent, 3) / 100);
  protected readonly language = inject(LanguageService);
  protected readonly tr = translator('progress', progressEn);

  readonly levelLabel = LEVEL_LABEL;
  readonly worlds = this.facade.groups;

  private readonly studyPlan = inject(StudyPlanService);

  /** Where the learner should go next: the plan's next lesson while a plan runs, otherwise the first topic not complete yet. */
  readonly nextTopicId = computed(
    () => this.studyPlan.state()?.nextTopicId ?? this.worlds().flatMap((g) => g.topics).find((t) => t.status !== 'completed')?.id,
  );

  /**
   * The week label to show before a topic, while a plan runs: before the first lesson of each week, and again before
   * the first lesson of a week that goes on in the next world (`continued`). Topics outside the plan have none.
   */
  protected readonly weekLabels = computed(() => {
    const plan = this.studyPlan.plan();
    const state = this.studyPlan.state();
    const labels = new Map<TopicId, { week: number; continued: boolean; text: string }>();
    if (!plan || !state) return labels;
    const start = scheduleStart(plan);
    const locale = this.language.lang() === 'ar' ? 'ar' : 'en-GB';
    const groupOf = new Map(this.worlds().flatMap((g) => g.topics.map((t) => [t.id, g.id] as const)));
    state.lessons.forEach((lesson, i) => {
      const previous = state.lessons[i - 1];
      const starts = !previous || previous.week !== lesson.week;
      const continued = !starts && groupOf.get(previous.topicId) !== groupOf.get(lesson.topicId);
      if (!starts && !continued) return;
      const { from, to } = weekRange(start, lesson.week);
      const range = formatRange(from, to, locale);
      const extra = lesson.week === plan.pace ? this.tr('plan.lastWeekExtra') : '';
      labels.set(lesson.topicId, { week: lesson.week, continued, text: this.tr('plan.weekLabel', { week: lesson.week, range }) + extra });
    });
    return labels;
  });

  readonly xpText = computed(() => {
    this.language.lang();
    const { next, xp, xpIntoLevel, xpForLevel } = this.game.level();
    return next
      ? this.tr('journey.xpToNext', { xp, into: xpIntoLevel, for: xpForLevel, next: next.number })
      : this.tr('journey.xpTop', { xp });
  });

  rankId(n: number): string {
    return String(n);
  }

  statusText(status: TopicStatus): string {
    if (status === 'completed') return this.tr('journey.completed');
    if (status === 'in-progress') return this.tr('journey.inProgress');
    return this.tr('journey.notStarted');
  }

  nodeClass(status: TopicStatus, isNext: boolean): string {
    if (status === 'completed') {
      return 'border-emerald-400 text-emerald-300';
    }
    if (status === 'in-progress') {
      return 'border-gold-400 text-gold-300';
    }
    // The next step pulses three times to catch the eye, then rests: an endless pulse is noise on a page read often.
    return isNext ? 'border-gold-400 motion-safe:[animation:pulse_2s_cubic-bezier(0.4,0,0.6,1)_3]' : 'border-stone-700';
  }
}
