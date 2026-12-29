import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AccountService } from '../../core/auth/account.service';
import { TOPICS } from '../../core/data/topics';
import { DataTextPipe } from '../../core/i18n/data-text.pipe';
import { TopicTextPipe } from '../../core/i18n/topic-text.pipe';
import { LanguageService } from '../../core/i18n/language.service';
import { translator } from '../../core/i18n/translator';
import { dayKey } from '../../core/services/clock';
import { CLOCK } from '../../core/services/clock';
import { GamificationService } from '../../core/services/gamification.service';
import { LearningFacade } from '../../core/services/learning.facade';
import { ProgressService } from '../../core/services/progress.service';
import { ReviewService } from '../../core/review/review.service';
import { topicTitleOf } from '../../core/services/activity-history';
import { DrillsCardComponent } from '../../drills/drills-card.component';
import { BuildProgressService } from '../../workspace/build-progress.service';
import { TOPIC_STATUS_LABELS, TopicStatusIconComponent } from '../../learn/sidebar/topic-status-icon.component';
import { IconComponent, IconName } from '../../shared/icon.component';
import { GROUP_ICONS } from '../../shared/learning-icons';
import { RevealDirective } from '../../shared/reveal.directive';
import type { ActivityKind, TopicId } from '../../core/models/learning.models';
import { ExamApiService } from '../../exam/exam-api.service';
import { DEFAULT_RULES, type ExamStatus } from '../../exam/exam.models';
import { progressEn } from '../progress.en';
import { StudyPlanCardComponent } from '../journey/study-plan-card.component';

const ACTIVITY_ICONS: Record<ActivityKind, { icon: IconName; tone: string }> = {
  'section-done': { icon: 'check', tone: 'text-emerald-400' },
  'quiz-passed': { icon: 'help', tone: 'text-gold-300' },
  'quiz-failed': { icon: 'alert', tone: 'text-stone-400' },
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, IconComponent, DrillsCardComponent, TopicStatusIconComponent, DataTextPipe, TopicTextPipe, RevealDirective, StudyPlanCardComponent],
  template: `
    <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">

      <!-- ── Hero: welcome + topic map ──────────────────────────────────── -->
      <div appReveal class="overflow-hidden rounded-3xl bg-gradient-to-br from-gold-950 via-stone-900 to-stone-950 border border-gold-400/50 shadow-featured">
        <div class="grid grid-cols-1 lg:grid-cols-2">

          <!-- Copy + stats -->
          <div class="px-6 py-10 sm:px-10 sm:py-12">
            <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ tr('dash.eyebrow') }}</p>
            <h1 class="mt-2 text-3xl font-bold text-stone-100 sm:text-4xl">
              <span class="block overflow-hidden pb-1"><span appReveal="line" [revealDelay]="120" class="block">
              @if (facade.name()) {
                {{ tr('dash.welcomeLead') }} <span class="text-gold-400"><bdi dir="auto">{{ facade.name() }}</bdi></span>
                <span aria-hidden="true"> {{ tr('dash.welcomeEmoji') }}</span>
              } @else {
                {{ tr('dash.guestTitle') }}<br/><span class="text-gold-400">{{ tr('dash.guestAccent') }}</span>
              }
              </span></span>
            </h1>

            @if (facade.streak() > 0) {
              <p class="mt-3 flex items-center gap-1.5 text-sm font-semibold text-gold-300"><app-icon name="flame" class="h-4 w-4" />{{ tr('dash.streak', { count: facade.streak() }) }}</p>
              @if (facade.graceUsed()) {
                <p class="mt-1 text-xs text-stone-400" data-testid="streak-grace"><span aria-hidden="true">❄️ </span>{{ tr('dash.graceUsed') }}</p>
              }
            }

            <!-- Progress bar -->
            <div class="mt-6 max-w-xs">
              <div class="flex items-center justify-between text-xs text-stone-400">
                <span>{{ tr('dash.overall') }}</span>
                <span class="font-semibold text-gold-300"><bdi dir="ltr">{{ facade.completedCount() }}/{{ facade.totalCount }}</bdi></span>
              </div>
              <div class="mt-2 h-2 w-full overflow-hidden rounded-full bg-stone-700">
                <!-- Fills from empty when the page opens (fill-bar). At 0% a small stub still shows where the bar starts. -->
                <div class="fill-bar h-full w-full rounded-full bg-gold-500"
                     [style.--fill]="(facade.percent() < 3 ? 3 : facade.percent()) / 100"></div>
              </div>
              <p class="mt-1 text-xs text-stone-500">{{ tr('dash.percentComplete', { percent: facade.percent() }) }}</p>
            </div>

            <!-- The study plan, only once the learner has started one (the offer lives in the Journey). -->
            <app-study-plan-card class="mt-6" [offer]="false" />

            <!-- Today's review: questions from finished quizzes, spaced over days -->
            @if (reviews.dueCount() > 0) {
              <div class="mt-6 rounded-2xl border border-gold-400/30 bg-gold-400/5 p-4" data-testid="review-card">
                <p class="flex items-center gap-2 font-semibold text-stone-100"><app-icon name="refresh" class="h-4 w-4 text-gold-300" />{{ tr('review.title') }}</p>
                <p class="mt-1 text-sm text-stone-400">{{ tr('review.cardBody', { count: reviews.dueCount(), minutes: reviewMinutes() }) }}</p>
                <!-- One .btn-primary per view: the lesson button below keeps it. -->
                <a routerLink="/review" class="btn-secondary mt-3">{{ tr('review.cardStart') }}</a>
              </div>
            } @else if (reviews.nextDue()) {
              <p class="mt-6 text-sm text-stone-500" data-testid="review-next">{{ tr('review.nothingDue') }} {{ tr('review.nextOn', { date: nextReviewDay() }) }}</p>
            }

            <!-- Optional drills: fix a broken app -->
            <app-drills-card />

            <!-- CTA -->
            <div class="mt-7 flex flex-wrap gap-3">
              <a [routerLink]="facade.continueTarget()"
                 class="inline-flex min-h-11 items-center rounded-xl bg-gold-solid px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gold-solid-hover">
                {{ tr(facade.completedCount() === 0 ? 'dash.start' : 'dash.continue') }}
              </a>
            </div>
          </div>

          <!-- Large Progress Ring -->
          <div class="flex items-center justify-center border-t border-gold-500/10 p-6 sm:p-8 lg:border-s lg:border-t-0">
            <div class="flex flex-col items-center gap-6">

              <div class="relative">
                <svg width="160" height="160" viewBox="0 0 160 160"
                     role="progressbar"
                     [attr.aria-valuenow]="facade.percent()"
                     [attr.aria-valuetext]="tr('dash.topicsCompleteAria', { done: facade.completedCount(), total: facade.totalCount, count: facade.totalCount })"
                     class="-rotate-90">
                  <circle cx="80" cy="80" r="68" fill="none"
                          stroke="rgb(var(--stone-800))" stroke-width="12"/>
                  <circle cx="80" cy="80" r="68" fill="none"
                          stroke="rgb(var(--gold-500))"
                          stroke-width="12"
                          stroke-linecap="round"
                          [attr.stroke-dasharray]="circumference"
                          class="fill-ring"
                          [style.--offset]="dashOffset()"
                          [style.--full]="circumference"/>
                </svg>
                <div class="absolute inset-0 flex flex-col items-center justify-center rotate-0">
                  <span class="text-4xl font-bold text-stone-100 leading-none"><bdi dir="ltr">{{ facade.completedCount() }}</bdi></span>
                  <span class="text-sm text-stone-400 mt-1"><bdi dir="ltr">/{{ facade.totalCount }}</bdi></span>
                  <span class="text-xs font-semibold text-gold-400 mt-0.5">{{ tr('dash.topicsUnit', { count: facade.totalCount }) }}</span>
                </div>
              </div>

              <div class="flex items-center gap-3 text-center min-[400px]:gap-5 sm:gap-8">
                <div>
                  <p class="text-xl font-bold text-gold-400"><bdi dir="ltr">{{ facade.percent() }}%</bdi></p>
                  <p class="whitespace-nowrap text-xs text-stone-500">{{ tr('dash.complete') }}</p>
                </div>
                <div class="h-8 w-px bg-stone-800"></div>
                <div>
                  <p class="text-xl font-bold text-stone-100"><bdi dir="ltr">{{ facade.totalCount - facade.completedCount() }}</bdi></p>
                  <p class="whitespace-nowrap text-xs text-stone-500">{{ tr('dash.remaining') }}</p>
                </div>
                @if (facade.streak() > 0) {
                  <div class="h-8 w-px bg-stone-800"></div>
                  <div>
                    <p class="flex items-center justify-center gap-1 text-xl font-bold text-gold-400"><app-icon name="flame" class="h-5 w-5" /><bdi dir="ltr">{{ facade.streak() }}</bdi></p>
                    <p class="whitespace-nowrap text-xs text-stone-500">{{ tr('dash.dayStreak') }}</p>
                  </div>
                }
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- The final exam: a pitch for everyone, and for a learner who has passed, the way to their certificate. -->
      <div appReveal [revealDelay]="150" data-testid="dashboard-exam" class="mt-4 overflow-hidden rounded-3xl border border-gold-400/50 bg-gradient-to-br from-gold-950 via-stone-900 to-stone-950 p-5 shadow-featured sm:p-6">
        <div class="flex flex-wrap items-center gap-x-5 gap-y-4">
          <span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gold-500/15 text-gold-300" aria-hidden="true">
            <app-icon name="award" class="h-6 w-6" />
          </span>
          <div class="min-w-0 flex-1 basis-60">
            <h2 class="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-bold text-stone-100">
              {{ tr('dash.exam.title') }}
              @if (certificate()) {
                <span class="rounded-full border border-gold-400/50 bg-gold-500/10 px-3 py-0.5 text-xs font-semibold text-gold-300">{{ tr('dash.exam.earned') }}</span>
              }
            </h2>
            <p class="mt-1 text-sm text-stone-300">
              {{ certificate() ? tr('dash.exam.earnedBody') : tr('dash.exam.pitch', { questions: rules().questions, minutes: rules().minutes }) }}
            </p>
          </div>
          <div class="flex flex-wrap gap-3">
            @if (certificate(); as cert) {
              <a [routerLink]="['/certificate', cert.id]" class="btn-primary" data-testid="dashboard-certificate">{{ tr('dash.exam.viewCertificate') }}</a>
            }
            <a routerLink="/exam" [class]="certificate() ? 'btn-secondary' : 'btn-primary'" data-testid="dashboard-exam-link">{{ tr('dash.exam.see') }}</a>
          </div>
        </div>
      </div>

      <a appReveal="tilt" revealSheen [revealDelay]="200" routerLink="/workspace" data-testid="open-workspace" class="card interactive-card mt-4 block p-5">
        <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p class="flex items-center gap-2 text-lg font-bold text-stone-100">
            <app-icon name="code" class="h-5 w-5 text-gold-400" />
            {{ tr('dash.buildTasks') }}
          </p>
          <p class="text-sm text-stone-400" data-testid="build-count">{{ tr('dash.buildCount', { done: buildProgress.builtCount(), total: buildProgress.totalTasks, count: buildProgress.totalTasks }) }}</p>
        </div>
      </a>

      <a appReveal="tilt" [revealDelay]="200" routerLink="/capstone" data-testid="open-capstone" class="card interactive-card mt-4 block p-5">
        <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p class="flex items-center gap-2 text-lg font-bold text-stone-100">
            <app-icon name="layers" class="h-5 w-5 text-gold-400" />
            {{ tr('dash.capstone') }}
          </p>
          <p class="text-sm text-stone-400">{{ tr('dash.capstoneBody') }}</p>
        </div>
      </a>

      <a appReveal="tilt" [revealDelay]="200" routerLink="/journey" data-testid="open-journey" class="card interactive-card mt-4 block p-5">
        <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p class="text-lg font-bold text-stone-100">
            {{ tr('dash.levelLine', { number: game.level().level.number }) }}
            <span class="text-gold-300">{{ game.level().level.title | data: 'ranks' : rankId(game.level().level.number) }}</span>
          </p>
          <p class="text-sm text-stone-400">{{ tr('dash.xpBadges', { xp: game.xp(), done: game.earnedCount(), total: game.badges().length, count: game.badges().length }) }}</p>
        </div>
        <div class="mt-3 h-2 overflow-hidden rounded-full bg-stone-700" aria-hidden="true">
          <div class="fill-bar h-full w-full rounded-full bg-gold-400" [style.--fill]="levelBar()"></div>
        </div>
        <p class="mt-3 flex items-center gap-1 text-sm font-semibold text-gold-300">
          {{ tr('dash.openJourney') }} <app-icon name="chevron-right" class="h-4 w-4 rtl:-scale-x-100" />
        </p>
      </a>

      <p class="mt-4">
        <a routerLink="/bookmarks" data-testid="dashboard-saved" class="inline-flex min-h-11 items-center gap-2 rounded-lg px-1 text-sm font-semibold text-gold-300 underline-offset-4 hover:underline">
          <app-icon name="bookmark" class="h-4 w-4" />
          {{ tr('dash.savedTopics') }}
        </a>
      </p>

      <h2 class="mt-12 text-lg font-bold text-stone-100">{{ tr('dash.topicsByGroup') }}</h2>
      <div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        @for (group of facade.groups(); track group.id) {
          <div appReveal="tilt" class="card flex flex-col p-5">
            <div class="flex items-center gap-2.5">
              <app-icon [name]="groupIcons[group.id]" class="h-5 w-5 shrink-0 text-gold-400" />
              <h3 class="flex-1 font-semibold text-stone-100">{{ group.title | data: 'groups' : group.id }}</h3>
              <span class="text-sm font-semibold tabular-nums text-gold-300">
                <bdi dir="ltr">{{ group.completedCount }}/{{ group.topics.length }}</bdi><span class="sr-only">{{ tr('dash.topicsCompletedSr') }}</span>
              </span>
            </div>
            <div class="mt-3 h-1.5 overflow-hidden rounded-full bg-stone-800" aria-hidden="true">
              <div class="fill-bar h-full w-full rounded-full bg-gold-500" [style.--fill]="groupSectionPercent(group.id) / 100"></div>
            </div>
            <ul class="-mx-2 mt-3 space-y-0.5">
              @for (topic of group.topics; track topic.id) {
                <li>
                  <a [routerLink]="['/learn', topic.id]" [attr.title]="topic.title | topicText: topic.id"
                     class="flex min-h-11 items-center gap-2.5 rounded-xl px-2 text-sm text-stone-300 transition hover:bg-stone-800 hover:text-stone-100">
                    <app-topic-status-icon [status]="topic.status" [fraction]="topicFraction(topic.id)" />
                    <span class="min-w-0 flex-1 truncate">{{ topic.title | topicText: topic.id }}</span>
                    <span class="sr-only">, {{ statusLabels[topic.status] | data: 'status' : topic.status }}</span>
                    <span class="shrink-0 text-xs tabular-nums text-stone-500" aria-hidden="true"><bdi dir="ltr">{{ topicDone(topic.id) }}/{{ topic.sections.length }}</bdi></span>
                  </a>
                </li>
              }
            </ul>
          </div>
        }
      </div>

      @if (facade.recentActivity().length) {
        <div class="mt-12">
          <div class="flex items-center justify-between gap-3">
            <h2 class="text-lg font-bold text-stone-100">{{ tr('dash.recent') }}</h2>
            <a routerLink="/history" data-testid="view-history"
               class="flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-gold-300 hover:text-gold-200">
              {{ tr('dash.viewHistory') }} <app-icon name="chevron-right" class="h-4 w-4 rtl:-scale-x-100" />
            </a>
          </div>
          <ul appReveal class="card mt-3 divide-y divide-stone-800 p-0">
            @for (entry of facade.recentActivity(); track entry.at + entry.kind + entry.topicId + (entry.sectionId ?? '')) {
              <li class="flex items-center gap-3 px-5 py-3 text-sm">
                <app-icon [name]="activityIcons[entry.kind].icon" class="h-4 w-4 shrink-0" [class]="activityIcons[entry.kind].tone" />
                <span class="min-w-0 flex-1 text-stone-300">
                  {{ activityLabel(entry.kind) }}
                  <span class="font-semibold text-stone-100">{{ topicLabel(entry.topicId) }}</span>
                </span>
                <span class="shrink-0 text-stone-500">{{ dayOf(entry.at) }}</span>
              </li>
            }
          </ul>
        </div>
      }

    </section>
  `,
})
export class DashboardComponent {
  readonly facade = inject(LearningFacade);
  readonly game = inject(GamificationService);
  /** The level bar as a scale, never quite empty so the learner sees where it starts. */
  protected readonly levelBar = computed(() => Math.max(this.game.level().percent, 3) / 100);
  protected readonly language = inject(LanguageService);
  protected readonly tr = translator('progress', progressEn);
  private readonly progress = inject(ProgressService);
  private readonly clock = inject(CLOCK);
  protected readonly reviews = inject(ReviewService);
  /** About 20 seconds a question, rounded up to whole minutes. */
  protected readonly reviewMinutes = computed(() => Math.max(1, Math.ceil(this.reviews.dueCount() / 3)));
  protected readonly nextReviewDay = computed(() => {
    const day = this.reviews.nextDue();
    if (!day) return '';
    const [y, m, d] = day.split('-').map(Number);
    return new Intl.DateTimeFormat(this.language.lang() === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
      .format(new Date(y, m - 1, d));
  });

  protected readonly groupIcons = GROUP_ICONS;
  protected readonly statusLabels = TOPIC_STATUS_LABELS;
  protected readonly buildProgress = inject(BuildProgressService);
  protected readonly activityIcons = ACTIVITY_ICONS;

  readonly circumference = 2 * Math.PI * 68;

  private readonly account = inject(AccountService);
  private readonly examApi = inject(ExamApiService);
  /** The exam status, read once for a signed-in learner. A guest or a failed call leaves it empty, and the card then just markets the exam. */
  private readonly examStatus = signal<ExamStatus | null>(null);
  private examRequested = false;

  protected readonly rules = computed(() => this.examStatus()?.rules ?? DEFAULT_RULES);
  /** The certificate to show: one with distinction if there is one, else the best score. */
  protected readonly certificate = computed(() => {
    const held = this.examStatus()?.certificates ?? [];
    return held.reduce<(typeof held)[number] | null>((best, c) => (!best || (c.distinction && !best.distinction) || (c.distinction === best.distinction && c.percent > best.percent) ? c : best), null);
  });

  constructor() {
    effect(() => {
      if (this.account.ready() && this.account.signedIn() && !this.examRequested) {
        this.examRequested = true;
        untracked(() => void this.loadExamStatus());
      }
    });
  }

  private async loadExamStatus(): Promise<void> {
    try {
      this.examStatus.set(await this.examApi.status());
    } catch {
      // Nothing to show but the pitch, and that is already there.
    }
  }

  dashOffset(): number {
    return this.circumference * (1 - this.facade.percent() / 100);
  }

  topicDone(topicId: TopicId | string): number {
    const topic = TOPICS.find((t) => t.id === topicId);
    return topic ? topic.sections.filter((s) => this.progress.isSectionDone(topic.id, s.id)).length : 0;
  }

  topicFraction(topicId: TopicId | string): number {
    const topic = TOPICS.find((t) => t.id === topicId);
    return topic?.sections.length ? this.topicDone(topicId) / topic.sections.length : 0;
  }

  groupSectionPercent(groupId: string): number {
    const topics = TOPICS.filter((t) => t.group === groupId);
    const total = topics.reduce((sum, t) => sum + t.sections.length, 0);
    const done = topics.reduce((sum, t) => sum + this.topicDone(t.id), 0);
    return total ? (done / total) * 100 : 0;
  }

  topicLabel(topicId: TopicId | string): string {
    const english = topicTitleOf(topicId as TopicId);
    return this.language.topicTitle(topicId as TopicId, english);
  }

  rankId(n: number): string {
    return String(n);
  }

  activityLabel(kind: ActivityKind): string {
    if (kind === 'quiz-passed') return this.tr('history.quizPassed');
    if (kind === 'quiz-failed') return this.tr('history.quizFailed');
    return this.tr('history.sectionDone');
  }

  dayOf(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    const now = this.clock.now();
    if (dayKey(date) === dayKey(now)) return this.tr('history.today');
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    if (dayKey(date) === dayKey(yesterday)) return this.tr('history.yesterday');
    const locale = this.language.lang() === 'ar' ? 'ar' : 'en-US';
    return date.toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', numberingSystem: 'latn' });
  }
}
