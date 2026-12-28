import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TOPICS, TOPIC_GROUPS, type TopicGroup } from '../../core/data/topics';
import { DataTextPipe } from '../../core/i18n/data-text.pipe';
import { LanguageService } from '../../core/i18n/language.service';
import { translator } from '../../core/i18n/translator';
import type { PlanPace } from '../../core/plan/study-plan';
import { scheduleStart, weekRange } from '../../core/plan/study-plan';
import { StudyPlanService } from '../../core/plan/study-plan.service';
import { IconComponent } from '../../shared/icon.component';
import { progressEn } from '../progress.en';

/** A day key as a local date, so the month and day shown are the ones the learner lives in. */
function localDate(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/**
 * A week as text: "18–24 Jan" inside one month, "29 Jan – 4 Feb" across two. Latin digits in both languages, the
 * year left out.
 */
export function formatRange(from: string, to: string, locale: string): string {
  const options = { numberingSystem: 'latn' } as const;
  const day = new Intl.DateTimeFormat(locale, { day: 'numeric', ...options });
  const full = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', ...options });
  const start = localDate(from);
  const end = localDate(to);
  if (start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()) {
    return `${day.format(start)}–${full.format(end)}`;
  }
  return `${full.format(start)} – ${full.format(end)}`;
}

/**
 * The learner's study plan: an offer to start one, or this week's lessons with the next one, how far behind they are
 * and the buttons to push, change or stop. Used by the Journey (with the offer) and the Dashboard (`offer` off, so it
 * stays out of the way until a plan exists).
 */
@Component({
  selector: 'app-study-plan-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, IconComponent, DataTextPipe],
  host: { class: 'block empty:hidden' },
  template: `
    @if (state(); as s) {
      @let p = plan()!;
      <section class="card card-featured bg-gold-950/20 p-5" aria-labelledby="plan-heading">
          <h2 id="plan-heading" class="text-lg font-bold text-stone-100" data-testid="plan-title">{{ tr('plan.title', { count: p.pace }) }}</h2>

          @if (s.ended) {
            @if (s.left > 0) {
              <p class="mt-2 text-sm text-stone-300" data-testid="plan-ended">{{ tr('plan.ended', { count: s.left }) }}</p>
              <button type="button" class="btn-secondary mt-3" data-testid="plan-push" (click)="service.push()">{{ tr('plan.push') }}</button>
            } @else {
              <p class="mt-2 text-sm text-stone-300" data-testid="plan-finished">{{ tr('plan.finished') }}</p>
            }
          } @else {
            <p class="mt-1 text-sm text-stone-400" data-testid="plan-week-line">{{ weekLine() }}</p>
            <div class="mt-3 flex items-center justify-between gap-3 text-xs text-stone-400">
              <span data-testid="plan-bar-text">{{ tr('plan.barText', { done: s.thisWeek.done, count: s.thisWeek.total }) }}</span>
            </div>
            <div
              class="mt-2 h-3 overflow-hidden rounded-full bg-stone-700"
              role="progressbar"
              data-testid="plan-bar"
              [attr.aria-label]="tr('plan.barAria')"
              aria-valuemin="0"
              aria-valuemax="100"
              [attr.aria-valuenow]="weekPercent()"
            >
              <div class="fill-bar h-full w-full rounded-full bg-gold-400" [style.--fill]="barFill()"></div>
            </div>

            @if (nextTopic(); as next) {
              <a
                [routerLink]="next.path"
                data-testid="plan-next"
                class="mt-4 flex items-center gap-3 rounded-xl border border-stone-700 bg-stone-900 p-3 transition hover:bg-stone-800"
              >
                <span class="text-xl" aria-hidden="true">{{ next.icon }}</span>
                <span class="min-w-0 flex-1 text-sm font-semibold text-stone-100">{{ tr('plan.next', { lesson: nextTitle() }) }}</span>
                <span class="shrink-0 rounded-full bg-gold-500/15 px-2.5 py-1 text-xs font-bold text-gold-300">{{ tr('plan.continue') }}</span>
              </a>
            }

            @if (s.pushWeeks > 0) {
              <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                <p class="text-sm text-stone-300" data-testid="plan-behind">{{ tr('plan.behind', { count: s.behind }) }}</p>
                <button type="button" class="btn-secondary" data-testid="plan-push" (click)="service.push()">{{ tr('plan.push') }}</button>
              </div>
            }
          }

          <div class="mt-3 flex flex-wrap gap-2">
            @if (!s.ended && otherPace(); as other) {
              <button type="button" class="btn-ghost" data-testid="plan-change" (click)="service.change(other)">{{ tr('plan.change', { count: other }) }}</button>
            }
            <button type="button" class="btn-ghost" data-testid="plan-stop" (click)="service.stop()">{{ tr('plan.stop') }}</button>
          </div>
      </section>
    } @else if (offer() && paces().length > 0) {
      <section class="card card-featured bg-gold-950/20 p-5" aria-labelledby="plan-heading" data-testid="plan-offer">
        <h2 id="plan-heading" class="text-lg font-bold text-stone-100">{{ tr('plan.offerTitle') }}</h2>
        <p class="mt-1 text-sm text-stone-400">{{ tr('plan.offerBody') }}</p>
        <div class="mt-4">
          <label for="plan-from" class="block text-xs font-semibold text-stone-400">{{ tr('plan.startFrom') }}</label>
          <div class="relative mt-1">
            <select id="plan-from" class="field" data-testid="plan-from" (change)="choose($any($event.target).value)">
              @for (group of worlds(); track group.id) {
                <option [value]="group.id" [selected]="group.id === from()">{{ group.title | data: 'groups' : group.id }}</option>
              }
            </select>
            <app-icon name="chevron-down" class="pointer-events-none absolute end-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          </div>
        </div>
        <div class="mt-4 flex flex-wrap gap-3">
          @for (pace of paces(); track pace; let first = $first) {
            <button type="button" [class]="first ? 'btn-primary' : 'btn-secondary'" [attr.data-testid]="'plan-start-' + pace" (click)="service.start(pace, from())">
              {{ tr('plan.pace', { count: pace }) }}
            </button>
          }
        </div>
      </section>
    }
  `,
})
export class StudyPlanCardComponent {
  protected readonly service = inject(StudyPlanService);
  private readonly language = inject(LanguageService);
  protected readonly tr = translator('progress', progressEn);

  /** Whether to offer a plan when there is none. The Dashboard turns it off and shows the card only for a plan. */
  readonly offer = input(true);

  protected readonly plan = this.service.plan;
  private readonly chosen = signal<TopicGroup | null>(null);

  /** The worlds a new plan can start from: those that still leave enough lessons for a plan. */
  protected readonly worlds = computed(() => TOPIC_GROUPS.filter((group) => this.service.pacesFrom(group.id).length > 0));
  protected readonly from = computed<TopicGroup>(() => {
    const chosen = this.chosen();
    return chosen && this.worlds().some((group) => group.id === chosen) ? chosen : this.service.defaultFrom();
  });
  protected readonly paces = computed(() => this.service.pacesFrom(this.from()));

  /** The plan's state, only while the plan runs (never after "Stop plan"). */
  protected readonly state = computed(() => (this.plan()?.stopped ? null : this.service.state()));
  protected readonly nextTopic = computed(() => TOPICS.find((topic) => topic.id === this.state()?.nextTopicId));
  protected readonly nextTitle = computed(() => {
    const topic = this.nextTopic();
    return topic ? this.language.topicTitle(topic.id, topic.title) : '';
  });
  protected readonly otherPace = computed<PlanPace | undefined>(() => {
    const plan = this.plan();
    return plan ? this.service.pacesFrom(plan.from).find((pace) => pace !== plan.pace) : undefined;
  });
  protected readonly weekPercent = computed(() => {
    const { done, total } = this.state()?.thisWeek ?? { done: 0, total: 0 };
    return total ? Math.round((done / total) * 100) : 0;
  });
  /** The bar as a scale, never quite empty so the learner sees where it starts. */
  protected readonly barFill = computed(() => Math.max(this.weekPercent(), 3) / 100);
  protected readonly weekLine = computed(() => {
    const plan = this.plan();
    const state = this.state();
    if (!plan || !state) return '';
    const { from, to } = weekRange(scheduleStart(plan), state.week);
    const range = formatRange(from, to, this.language.lang() === 'ar' ? 'ar' : 'en-GB');
    return this.tr('plan.weekLine', { week: state.week, total: plan.pace, range });
  });

  protected choose(group: string): void {
    this.chosen.set(group as TopicGroup);
  }
}
