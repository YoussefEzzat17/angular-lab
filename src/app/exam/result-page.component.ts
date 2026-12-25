import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SLOW_AFTER_MS } from '../core/auth/account.service';
import { FIRE_CONFETTI } from '../core/services/gamification.service';
import { TOPICS, TOPIC_GROUPS, type Topic } from '../core/data/topics';
import { LanguageService } from '../core/i18n/language.service';
import { TopicTextPipe } from '../core/i18n/topic-text.pipe';
import { translator } from '../core/i18n/translator';
import { IconComponent } from '../shared/icon.component';
import { ExamApiService, toExamError } from './exam-api.service';
import { WaitUnits, formatWait } from './exam-format';
import { examEn } from './exam.en';
import type { ExamResult } from './exam.models';

/** The most topics the page suggests: a short list gets read. */
const MAX_STUDY_TOPICS = 5;

interface StudyItem {
  topic: Topic;
  sections: { id: string; title: string }[];
  missed: number;
}

/**
 * /exam/result/:id: how the exam went. The score, whether it passed, how the learner did in each part of the course and
 * which lessons to read again. It never shows a question, a choice or an answer: the server sends only counts and
 * topic ids, so this page could not show them even if it tried.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-result-page',
  imports: [RouterLink, IconComponent, TopicTextPipe],
  template: `
    <section class="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <p class="text-sm font-semibold text-gold-400">{{ tr('examTitle') }}</p>
      <h1 class="mt-1 text-3xl font-bold text-stone-100 sm:text-4xl">{{ tr('result.title') }}</h1>

      @if (phase() === 'loading') {
        <div class="card mt-8" role="status" data-testid="result-loading">
          <p class="text-stone-300">{{ tr('result.loading') }}</p>
          @if (slow()) {
            <p class="mt-2 text-sm text-stone-400">{{ tr('waking') }}</p>
          }
        </div>
      } @else if (phase() === 'failed') {
        <div class="card mt-8" role="alert" data-testid="result-error">
          <p class="text-stone-200">{{ errorText() }}</p>
          <div class="mt-4 flex flex-wrap gap-3">
            @switch (loadError()) {
              @case ('in_progress') {
                <a [routerLink]="['/exam', 'attempt', id()]" class="btn-primary" data-testid="result-resume">{{ tr('result.resume') }}</a>
              }
              @case ('not_found') {
                <a routerLink="/exam" class="btn-primary" data-testid="result-back">{{ tr('result.back') }}</a>
              }
              @case ('unauthorized') {
                <a routerLink="/login" [queryParams]="{ returnUrl: '/exam' }" class="btn-primary" data-testid="result-signin">{{ tr('take.signIn') }}</a>
              }
              @default {
                <button type="button" class="btn-secondary" (click)="load()" data-testid="result-retry">{{ tr('retry') }}</button>
              }
            }
          </div>
        </div>
      } @else if (result(); as r) {
        <!-- The score. -->
        <div
          class="mt-8 overflow-hidden rounded-3xl border p-6 sm:p-8"
          [class]="r.passed ? 'border-gold-400/50 bg-gradient-to-br from-gold-950 via-stone-900 to-stone-950 shadow-featured' : 'border-stone-800 bg-stone-900'"
        >
          <p class="text-sm font-semibold text-stone-400">{{ tr('result.score') }}</p>
          <p class="mt-1 text-6xl font-bold tabular-nums text-stone-100" data-testid="result-score"><bdi dir="ltr">{{ r.percent }}%</bdi></p>
          <p class="mt-2 text-stone-300">{{ tr('result.outOf', { correct: r.correctCount, total: r.total }) }}</p>
          <div class="mt-4 flex flex-wrap items-center gap-3">
            <p class="flex items-center gap-2 text-lg font-bold" [class]="r.passed ? 'text-gold-300' : 'text-stone-200'" data-testid="result-verdict">
              @if (r.passed) {
                <app-icon name="check" class="h-5 w-5" />
              }
              {{ tr(r.passed ? 'result.passed' : 'result.failed') }}
            </p>
            @if (r.distinction) {
              <span class="rounded-full border border-gold-400/50 bg-gold-500/10 px-3 py-1 text-sm font-semibold text-gold-300" data-testid="result-distinction">{{ tr('result.distinction') }}</span>
            }
          </div>
          @if (r.passed && r.certificateId) {
            <a [routerLink]="['/certificate', r.certificateId]" class="btn-primary mt-6" data-testid="result-certificate">{{ tr('result.certificate') }}</a>
          }
        </div>

        <!-- When the next try is possible: only after a fail. -->
        @if (!r.passed && r.nextAttemptAt) {
          <div class="card mt-6" data-testid="result-cooldown">
            @if (waitMs() > 0) {
              <h2 class="text-lg font-bold text-stone-100">{{ tr('cooldown.title') }} <bdi dir="ltr" class="text-gold-300">{{ wait() }}</bdi></h2>
              <p class="mt-1 text-sm text-stone-400">{{ tr('cooldown.at', { date: dateOf(r.nextAttemptAt) }) }}</p>
            } @else {
              <p class="text-stone-200">{{ tr('result.again.ready') }}</p>
              <a routerLink="/exam" class="btn-primary mt-4" data-testid="result-again">{{ tr('result.again.button') }}</a>
            }
          </div>
        }

        <!-- Counts only, per part of the course. The bar grows with scaleX, which costs no layout. -->
        @if (groups().length > 0) {
          <div class="card mt-6">
            <h2 class="text-lg font-bold text-stone-100">{{ tr('result.groups.title') }}</h2>
            <ul class="mt-4 space-y-4">
              @for (g of groups(); track g.groupId) {
                <li data-testid="result-group">
                  <div class="flex items-baseline justify-between gap-3 text-sm">
                    <span class="font-semibold text-stone-200">{{ g.title }}</span>
                    <span class="text-stone-400">{{ tr('result.groups.score', { correct: g.correct, total: g.total }) }}</span>
                  </div>
                  <div class="mt-2 h-2 w-full overflow-hidden rounded-full bg-stone-700" aria-hidden="true">
                    <!-- Each bar fills from empty as the result appears, one shortly after the other. -->
                    <div
                      class="fill-bar h-full w-full rounded-full bg-gold-500"
                      [style.--fill]="g.percent / 100"
                      [style.transition-delay.ms]="$index * 70"
                      data-testid="result-bar"
                    ></div>
                  </div>
                </li>
              }
            </ul>
          </div>
        }

        <!-- What to read again: the lessons behind the missed questions, never the questions. -->
        @if (study().length > 0) {
          <div class="card mt-6" data-testid="result-study-list">
            <h2 class="text-lg font-bold text-stone-100">{{ tr('result.study.title') }}</h2>
            <p class="mt-1 text-sm text-stone-400">{{ tr('result.study.body') }}</p>
            <ul class="mt-4 divide-y divide-stone-800">
              @for (item of study(); track item.topic.id) {
                <li class="py-4 first:pt-0 last:pb-0" data-testid="result-study">
                  <div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <span class="font-semibold text-stone-100">{{ item.topic.title | topicText: item.topic.id }}</span>
                    <span class="text-xs text-stone-400">{{ tr('result.study.missed', { count: item.missed }) }}</span>
                  </div>
                  <ul class="mt-2 flex flex-wrap gap-2">
                    @for (section of item.sections; track section.id) {
                      <li>
                        <a
                          [routerLink]="['/learn', item.topic.id, section.id]"
                          class="inline-flex min-h-11 items-center rounded-xl border border-stone-700 px-3 text-sm text-gold-300 transition hover:bg-stone-800"
                        >{{ section.title | topicText: item.topic.id : section.id }}</a>
                      </li>
                    } @empty {
                      <li>
                        <a [routerLink]="['/learn', item.topic.id]" class="inline-flex min-h-11 items-center rounded-xl border border-stone-700 px-3 text-sm text-gold-300 transition hover:bg-stone-800">{{ item.topic.title | topicText: item.topic.id }}</a>
                      </li>
                    }
                  </ul>
                </li>
              }
            </ul>
          </div>
        }

        <p class="mt-8">
          <a routerLink="/exam" class="text-sm font-semibold text-gold-300 underline-offset-4 hover:underline" data-testid="result-exam">{{ tr('result.back') }}</a>
        </p>
      }
    </section>
  `,
})
export class ResultPageComponent {
  private readonly api = inject(ExamApiService);
  private readonly language = inject(LanguageService);
  private readonly fireConfetti = inject(FIRE_CONFETTI);
  protected readonly tr = translator('exam', examEn);

  /** The attempt's id, from the route. */
  readonly id = input.required<string>();

  protected readonly phase = signal<'loading' | 'ready' | 'failed'>('loading');
  protected readonly result = signal<ExamResult | null>(null);
  protected readonly loadError = signal('server');
  protected readonly slow = signal(false);
  /** When the result arrived, for working out how long is left to wait. */
  private readonly loadedAt = signal(0);

  /** By the server's clock when it says what time it is (a device clock can be hours off), else by this device's. */
  protected readonly waitMs = computed(() => {
    const result = this.result();
    const next = result?.nextAttemptAt;
    if (!next) return 0;
    const now = result.serverNow ? Date.parse(result.serverNow) : this.loadedAt();
    return Math.max(0, Date.parse(next) - now);
  });

  protected readonly groups = computed(() =>
    (this.result()?.breakdown.groups ?? []).flatMap((g) => {
      const info = TOPIC_GROUPS.find((t) => t.id === g.groupId);
      return info ? [{ ...g, title: this.language.data('groups', info.id, info.title) }] : [];
    }),
  );

  /** Topics the course has, with the sections that exist: a stale id from the server never becomes a broken link. */
  protected readonly study = computed<StudyItem[]>(() =>
    (this.result()?.breakdown.study ?? [])
      .flatMap((s) => {
        const topic = TOPICS.find((t) => t.id === s.topicId);
        if (!topic) return [];
        const sections = s.sectionIds.flatMap((id) => topic.sections.filter((section) => section.id === id).map((section) => ({ id: section.id, title: section.title })));
        return [{ topic, sections, missed: s.missed }];
      })
      .slice(0, MAX_STUDY_TOPICS),
  );

  private readonly units: WaitUnits = {
    days: (n) => this.tr('time.days', { n }),
    hours: (n) => this.tr('time.hours', { n }),
    minutes: (n) => this.tr('time.minutes', { n }),
    seconds: (n) => this.tr('time.seconds', { n }),
  };

  constructor() {
    effect(() => {
      const id = this.id();
      untracked(() => void this.load(id));
    });
  }

  /** A pass gets confetti once (FIRE_CONFETTI skips it under reduced motion), not again on every later visit. */
  private celebrateOnce(attemptId: string): void {
    const key = `angular-lab:exam-celebrated:${attemptId}`;
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, '1');
    } catch {
      // Storage blocked: celebrate anyway; at worst it happens again on a later visit.
    }
    this.fireConfetti();
  }

  protected async load(id: string = this.id()): Promise<void> {
    this.phase.set('loading');
    this.slow.set(false);
    const slowTimer = setTimeout(() => this.slow.set(true), SLOW_AFTER_MS);
    try {
      const result = await this.api.result(id);
      this.loadedAt.set(Date.now());
      this.result.set(result);
      this.phase.set('ready');
      if (result.passed) this.celebrateOnce(result.attemptId);
    } catch (error) {
      this.loadError.set(toExamError(error).code);
      this.phase.set('failed');
    } finally {
      clearTimeout(slowTimer);
    }
  }

  protected errorText(): string {
    switch (this.loadError()) {
      case 'in_progress': return this.tr('result.inProgress');
      case 'not_found': return this.tr('result.notFound');
      case 'unauthorized': return this.tr('errors.unauthorized');
      case 'unreachable': return this.tr('errors.unreachable');
      case 'limited': return this.tr('errors.limited');
      default: return this.tr('errors.server');
    }
  }

  protected wait(): string {
    return formatWait(this.waitMs(), this.units);
  }

  protected dateOf(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    const locale = this.language.lang() === 'ar' ? 'ar' : 'en-GB';
    return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', numberingSystem: 'latn' }).format(date);
  }
}
