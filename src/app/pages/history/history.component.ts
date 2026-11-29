import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TOPICS } from '../../core/data/topics';
import { LanguageService } from '../../core/i18n/language.service';
import { translator } from '../../core/i18n/translator';
import {
  ACTIVITY_LIMIT,
  ActivityKindFilter,
  HISTORY_PAGE_SIZE,
  activityIcon,
  activityLink,
  filterActivity,
  groupActivityByDay,
  scoreText,
  sectionTitleOf,
  topicTitleOf,
} from '../../core/services/activity-history';
import { dayKey } from '../../core/services/clock';
import { CLOCK } from '../../core/services/clock';
import { LearningFacade } from '../../core/services/learning.facade';
import type { ActivityKind, TopicId } from '../../core/models/learning.models';
import { EmptyStateComponent } from '../../shared/empty-state.component';
import { progressEn } from '../progress.en';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [RouterLink, EmptyStateComponent],
  template: `
    <section class="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <a routerLink="/dashboard" class="text-sm font-semibold text-gold-400 hover:text-gold-300">{{ tr('history.back') }}</a>
      <h1 class="mt-3 text-3xl font-bold text-stone-100">{{ tr('history.title') }}</h1>
      <p class="mt-2 text-sm text-stone-400">
        {{ tr('history.intro', { limit }) }}
      </p>

      @if (total() === 0) {
        <app-empty-state
          class="mt-8"
          icon="clock"
          [heading]="tr('history.emptyHeading')"
          [message]="tr('history.emptyMessage')"
          [ctaLabel]="tr('history.start')"
          ctaLink="/learn"
        />
      } @else {
        <div class="mt-6 flex flex-wrap items-center gap-2" role="group" [attr.aria-label]="tr('history.filterAria')">
          @for (f of kinds; track f.id) {
            <button
              type="button"
              [attr.data-testid]="'kind-' + f.id"
              [attr.aria-pressed]="kind() === f.id"
              (click)="setKind(f.id)"
              class="min-h-11 rounded-full border px-4 text-sm font-semibold transition"
              [class]="
                kind() === f.id ? 'border-gold-400 bg-gold-500/15 text-gold-300' : 'border-stone-700 text-stone-300 hover:bg-stone-800'
              "
            >
              {{ tr(f.key) }}
            </button>
          }
          <label class="ms-auto flex items-center gap-2 text-sm text-stone-400">
            <span class="sr-only sm:not-sr-only">{{ tr('history.topic') }}</span>
            <select
              data-testid="topic-filter"
              [value]="topic()"
              (change)="setTopic($event)"
              class="min-h-11 rounded-xl border border-stone-700 bg-stone-900 px-3 text-sm text-stone-100 focus:border-gold-400 focus:outline-none"
            >
              <option value="all">{{ tr('history.allTopics') }}</option>
              @for (t of topics; track t.id) {
                <option [value]="t.id">{{ topicOf(t.id) }}</option>
              }
            </select>
          </label>
        </div>

        <p class="mt-4 text-xs text-stone-500" data-testid="history-count" aria-live="polite">
          {{ tr('history.showing', { visible: visibleCount(), total: filteredCount(), count: filteredCount() }) }}
        </p>

        @for (group of groups(); track group.key) {
          <h2 class="mt-6 text-sm font-bold uppercase tracking-wider text-stone-400" [attr.data-testid]="'day-' + group.key">{{ dayHeading(group.key, group.label) }}</h2>
          <ul class="mt-2 space-y-2">
            @for (entry of group.entries; track entry.at + entry.kind + entry.topicId + (entry.sectionId ?? '')) {
              <li>
                <a
                  [routerLink]="linkOf(entry)"
                  data-testid="history-entry"
                  class="flex items-center gap-3 rounded-xl border border-stone-800 bg-stone-900 px-4 py-3 text-sm transition hover:border-stone-700 hover:bg-stone-800/60"
                >
                  <span class="text-lg" aria-hidden="true">{{ iconOf(entry.kind) }}</span>
                  <span class="min-w-0 flex-1 text-stone-300">
                    {{ labelOf(entry.kind) }}<span class="font-semibold text-stone-100">{{ topicOf(entry.topicId) }}</span>
                    @if (sectionOf(entry.topicId, entry.sectionId); as section) {
                      <span class="text-stone-500"> · {{ section }}</span>
                    }
                    @if (scoreOf(entry); as score) {
                      <span class="text-stone-500"> · <bdi dir="ltr">{{ score }}</bdi></span>
                    }
                  </span>
                  <span class="shrink-0 text-xs text-stone-500">{{ timeOf(entry.at) }}</span>
                </a>
              </li>
            }
          </ul>
        } @empty {
          <app-empty-state
            class="mt-8"
            icon="search"
            [heading]="tr('history.noMatchHeading')"
            [message]="tr('history.noMatchMessage')"
          />
        }

        @if (remaining() > 0) {
          <div class="mt-6 text-center">
            <button
              type="button"
              data-testid="show-more"
              (click)="showMore()"
              class="min-h-11 rounded-xl border border-stone-600 px-5 text-sm font-semibold text-stone-200 hover:bg-stone-800"
            >
              {{ tr('history.showMore', { next: nextBatch(), left: remaining() }) }}
            </button>
          </div>
        }
      }
    </section>
  `,
})
export class HistoryComponent {
  private readonly facade = inject(LearningFacade);
  private readonly clock = inject(CLOCK);
  protected readonly language = inject(LanguageService);
  protected readonly tr = translator('progress', progressEn);

  readonly limit = ACTIVITY_LIMIT;
  readonly kinds = [
    { id: 'all' as const, key: 'history.filterAll' as const },
    { id: 'section-done' as const, key: 'history.filterSections' as const },
    { id: 'quiz-passed' as const, key: 'history.filterPassed' as const },
    { id: 'quiz-failed' as const, key: 'history.filterFailed' as const },
  ];
  readonly topics = TOPICS;

  readonly kind = signal<ActivityKindFilter>('all');
  readonly topic = signal<TopicId | 'all'>('all');
  private readonly shown = signal(HISTORY_PAGE_SIZE);

  readonly total = computed(() => this.facade.allActivity().length);
  private readonly filtered = computed(() =>
    filterActivity(this.facade.allActivity(), { kind: this.kind(), topicId: this.topic() }),
  );
  readonly filteredCount = computed(() => this.filtered().length);
  private readonly visible = computed(() => this.filtered().slice(0, this.shown()));
  readonly visibleCount = computed(() => this.visible().length);
  /** Day groups keep English labels from the helper; `dayHeading` swaps Today/Yesterday when Arabic is on. */
  readonly groups = computed(() => groupActivityByDay(this.visible(), this.clock.now()));
  readonly remaining = computed(() => this.filteredCount() - this.visibleCount());
  readonly nextBatch = computed(() => Math.min(HISTORY_PAGE_SIZE, this.remaining()));

  readonly iconOf = activityIcon;
  readonly scoreOf = scoreText;
  readonly linkOf = activityLink;

  topicOf(topicId: TopicId): string {
    return this.language.topicTitle(topicId, topicTitleOf(topicId));
  }

  sectionOf(topicId: TopicId, sectionId: string | undefined): string | undefined {
    const english = sectionTitleOf(topicId, sectionId);
    return english ? this.language.sectionTitle(topicId, sectionId!, english) : undefined;
  }

  labelOf(kind: ActivityKind): string {
    if (kind === 'quiz-passed') return this.tr('history.quizPassed');
    if (kind === 'quiz-failed') return this.tr('history.quizFailed');
    return this.tr('history.sectionDone');
  }

  dayHeading(key: string, englishLabel: string): string {
    const now = this.clock.now();
    if (key === dayKey(now)) return this.tr('history.today');
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    if (key === dayKey(yesterday)) return this.tr('history.yesterday');
    if (this.language.lang() === 'en') return englishLabel;
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('ar', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      numberingSystem: 'latn',
    });
  }

  timeOf(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    const locale = this.language.lang() === 'ar' ? 'ar' : 'en-US';
    return date.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit', numberingSystem: 'latn' });
  }

  setKind(kind: ActivityKindFilter): void {
    this.kind.set(kind);
    this.shown.set(HISTORY_PAGE_SIZE);
  }

  setTopic(event: Event): void {
    this.topic.set((event.target as HTMLSelectElement).value as TopicId | 'all');
    this.shown.set(HISTORY_PAGE_SIZE);
  }

  showMore(): void {
    this.shown.update((n) => n + HISTORY_PAGE_SIZE);
  }
}
