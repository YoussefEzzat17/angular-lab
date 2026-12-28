import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { AccountService } from '../../core/auth/account.service';
import { TOPICS } from '../../core/data/topics';
import { LanguageService } from '../../core/i18n/language.service';
import { translator } from '../../core/i18n/translator';
import type { TopicId } from '../../core/models/learning.models';
import { ARABIC_TASKS } from '../../workspace/arabic-tasks';
import { taskFor } from '../../workspace/topic-tasks';
import { adminEn } from './admin.en';
import { AnalyticsSummary, DayStats, FunnelStep, TopicFunnel, fillDays, niceScale, topicFunnel } from './admin-funnel';

type State = { kind: 'loading' } | { kind: 'hidden' } | { kind: 'error' } | { kind: 'ready'; data: AnalyticsSummary };

const PERIODS = [7, 30, 90] as const;
const POPULAR_COUNT = 8;
/** The daily chart's drawing box. The SVG stretches to its card, so only the ratio matters. */
const PLOT_W = 600;
const PLOT_H = 200;

/**
 * Where learners stop, for the accounts in ADMIN_EMAILS. Anyone else gets the same "not found" as a missing page, so
 * the page does not reveal that it exists.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-admin',
  host: { class: 'block' },
  // Chart pieces only this page uses stay here rather than in the global Tailwind CSS every page downloads.
  styles: `
    .chart { display: grid; grid-template-columns: auto 1fr; column-gap: 0.75rem; }
    .y-axis, .plot { position: relative; height: 12rem; }
    .y-axis { width: 1.5rem; }
    .y-tick { position: absolute; right: 0; transform: translateY(-50%); }
    .plot { cursor: crosshair; touch-action: none; border-radius: 0.25rem; outline: none; }
    .plot:focus-visible { box-shadow: 0 0 0 2px rgb(var(--gold-400)); }
    .plot svg { overflow: visible; }
    .crosshair { position: absolute; top: 0; bottom: 0; width: 1px; background: rgb(var(--stone-600)); pointer-events: none; }
    .dot { position: absolute; width: 10px; height: 10px; border-radius: 9999px; background: rgb(var(--gold-400)); box-shadow: 0 0 0 2px rgb(var(--stone-900)); transform: translate(-50%, -50%); pointer-events: none; }
    .tip { position: absolute; top: 0.5rem; z-index: 10; white-space: nowrap; pointer-events: none; }
    .day-table { max-height: 16rem; overflow-y: auto; }
    .funnel-table { min-width: 46rem; }
    .drop-step { display: block; max-width: 14rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .steps { background: rgb(var(--stone-950) / 0.4); }
    .step { display: grid; grid-template-columns: minmax(0, 15rem) 1fr auto; align-items: center; gap: 0.75rem; }
    .step-value { min-width: 6.5rem; text-align: end; }
    .chevron { transition: transform 150ms var(--ease-in-out); }
    .chevron.open { transform: rotate(180deg); }
    .fade { transition: opacity 150ms var(--ease-out); }
    .bar { min-width: 0.25rem; }
    .kpi-last { grid-column: span 2; }
    @media (min-width: 1024px) { .kpi-last { grid-column: auto; } }
  `,
  template: `
    <section class="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      @switch (state().kind) {
        @case ('loading') {
          <p class="text-stone-400" aria-live="polite">{{ tr('loading') }}</p>
        }
        @case ('hidden') {
          <h1 class="text-3xl font-bold">{{ tr('notFoundTitle') }}</h1>
          <p class="mt-3 text-stone-400">{{ tr('notFoundBody') }}</p>
        }
        @case ('error') {
          <h1 class="text-3xl font-bold">{{ tr('title') }}</h1>
          <p role="alert" class="mt-3 text-stone-400">{{ tr('loadError') }}</p>
          <button type="button" (click)="load()" class="mt-4 min-h-11 rounded-xl border border-stone-700 px-4 text-sm font-semibold">{{ tr('retry') }}</button>
        }
        @case ('ready') {
          @if (summary(); as s) {
            <header class="flex flex-wrap items-end justify-between gap-4">
              <div class="max-w-xl">
                <h1 class="text-3xl font-bold text-stone-100">{{ tr('title') }}</h1>
                <p class="mt-2 text-sm leading-relaxed text-stone-400">{{ tr('intro') }}</p>
              </div>
              <div role="group" [attr.aria-label]="tr('period')" class="inline-flex rounded-xl border border-stone-800 bg-stone-900 p-1" data-testid="admin-days">
                @for (p of periods; track p) {
                  <button type="button" (click)="setDays(p)" [attr.aria-pressed]="days() === p"
                          class="min-h-10 rounded-lg px-3.5 text-sm font-semibold transition"
                          [class]="days() === p ? 'bg-gold-solid text-white' : 'text-stone-400 hover:text-stone-100'">
                    {{ tr('periodDays', { count: p }) }}
                  </button>
                }
              </div>
            </header>

            <div class="fade" [class.opacity-60]="refreshing()" [attr.aria-busy]="refreshing()">
              <dl class="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-5" data-testid="admin-kpis">
                @for (kpi of kpis(); track kpi.label) {
                  <div class="rounded-2xl border border-stone-800 bg-stone-900 p-5" [class.kpi-last]="$last">
                    <dt class="text-sm text-stone-400">{{ kpi.label }}</dt>
                    <dd class="mt-2 text-3xl font-semibold text-stone-100">{{ kpi.value }}</dd>
                    @if (kpi.note) {
                      <dd class="mt-1 text-xs text-stone-500">{{ kpi.note }}</dd>
                    }
                  </div>
                }
              </dl>

              <dl class="mt-3 grid gap-3 sm:grid-cols-2" data-testid="admin-outcomes">
                @for (outcome of outcomes(); track outcome.label) {
                  <div class="rounded-2xl border border-stone-800 bg-stone-900 p-5">
                    <dt class="text-sm text-stone-400">{{ outcome.label }}</dt>
                    <dd class="mt-2 text-3xl font-semibold text-stone-100">{{ outcome.value }}</dd>
                    <dd class="mt-1 text-xs text-stone-500">{{ outcome.note }}</dd>
                  </div>
                }
              </dl>

              @if (empty()) {
                <div class="mt-6 rounded-2xl border border-dashed border-stone-700 p-8 text-center" data-testid="admin-empty">
                  <p class="text-lg font-semibold text-stone-200">{{ tr('empty.title') }}</p>
                  <p class="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-stone-400">{{ tr('empty.body') }}</p>
                </div>
              } @else {
                <div class="mt-6 grid gap-4 md:grid-cols-3" data-testid="admin-breakdowns">
                  @for (b of breakdowns(); track b.id) {
                    <article class="rounded-2xl border border-stone-800 bg-stone-900 p-5">
                      <h2 class="text-base font-semibold text-stone-100">{{ b.title }}</h2>
                      <p class="mt-1 text-xs leading-relaxed text-stone-500">{{ b.sub }}</p>
                      @if (b.rows.length) {
                        <ul class="mt-4 space-y-3">
                          @for (r of b.rows; track r.label) {
                            <li>
                              <div class="flex items-baseline justify-between gap-3 text-sm">
                                <bdi class="truncate text-stone-200">{{ r.label }}</bdi>
                                <span class="shrink-0 text-stone-100"><span class="font-semibold tabular-nums">{{ r.visitors }}</span> <span class="text-xs text-stone-500">· {{ r.percent }}%</span></span>
                              </div>
                              <div class="mt-1.5 h-2 rounded-full bg-stone-800" aria-hidden="true">
                                <div class="bar h-full rounded-full bg-gold-400" [style.width.%]="r.percent"></div>
                              </div>
                            </li>
                          }
                        </ul>
                      } @else {
                        <p class="mt-4 text-xs leading-relaxed text-stone-500">{{ tr('where.empty') }}</p>
                      }
                    </article>
                  }
                </div>

                <div class="mt-6 grid gap-6 lg:grid-cols-5">
                  <!-- Visitors per day: one series, so no legend; the title names it. -->
                  <article class="rounded-2xl border border-stone-800 bg-stone-900 p-5 sm:p-6 lg:col-span-3" data-testid="admin-daily">
                    <div class="flex flex-wrap items-baseline justify-between gap-2">
                      <h2 class="text-lg font-semibold text-stone-100">{{ tr('daily.title') }}</h2>
                      @if (peak(); as pk) {
                        <p class="text-xs text-stone-400">{{ tr('daily.peak', { count: pk.visitors, date: formatDay(pk.date) }) }}</p>
                      }
                    </div>
                    <p class="mt-1 text-xs text-stone-500">{{ tr('daily.sub') }}</p>

                    <!-- Time runs left to right in both languages. -->
                    <div dir="ltr" class="chart mt-5">
                      <div class="y-axis text-[11px] tabular-nums text-stone-500" aria-hidden="true">
                        @for (t of yTicks(); track t) {
                          <span class="y-tick" [style.top.%]="(1 - t / yMax()) * 100">{{ t }}</span>
                        }
                      </div>
                      <div class="plot"
                           tabindex="0" role="img" [attr.aria-label]="tr('daily.chartLabel')"
                           (pointermove)="hoverAt($event)" (pointerleave)="hover.set(null)"
                           (focus)="hover.set(series().length - 1)" (blur)="hover.set(null)" (keydown)="step($event)">
                        <svg class="absolute inset-0 h-full w-full" [attr.viewBox]="'0 0 ' + plotW + ' ' + plotH" preserveAspectRatio="none" aria-hidden="true">
                          @for (t of yTicks(); track t) {
                            <line x1="0" [attr.x2]="plotW" [attr.y1]="y(t)" [attr.y2]="y(t)" stroke="rgb(var(--stone-800))" stroke-width="1" vector-effect="non-scaling-stroke" />
                          }
                          <path [attr.d]="areaPath()" fill="rgb(var(--gold-400) / 0.14)" />
                          <path [attr.d]="linePath()" fill="none" stroke="rgb(var(--gold-400))" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" />
                        </svg>
                        @if (hovered(); as h) {
                          <div class="crosshair" [style.left.%]="h.x"></div>
                          <div class="dot"
                               [style.left.%]="h.x" [style.top.%]="h.y"></div>
                          <div class="tip rounded-lg border border-stone-700 bg-stone-950 px-3 py-2 text-xs shadow-card"
                               [style.left.%]="h.x" [style.transform]="h.shift" role="status">
                            <p class="text-stone-400" [attr.dir]="language.dir()">{{ formatDay(h.day.date) }}</p>
                            <p class="mt-0.5 font-semibold text-stone-100" [attr.dir]="language.dir()">{{ tr('daily.tooltip', { count: h.day.visitors }) }}</p>
                          </div>
                        }
                      </div>
                      <div></div>
                      <div class="mt-2 flex justify-between text-[11px] text-stone-500" aria-hidden="true">
                        @for (d of xLabels(); track d) {
                          <span>{{ formatDay(d) }}</span>
                        }
                      </div>
                    </div>

                    <details class="mt-4 text-sm">
                      <summary class="cursor-pointer text-xs font-semibold text-gold-300">{{ tr('daily.showTable') }}</summary>
                      <div class="day-table mt-2">
                        <table class="w-full text-xs">
                          <thead class="text-stone-400">
                            <tr><th scope="col" class="py-1 text-start font-medium">{{ tr('daily.date') }}</th><th scope="col" class="py-1 text-end font-medium">{{ tr('daily.visitors') }}</th></tr>
                          </thead>
                          <tbody>
                            @for (d of seriesNewestFirst(); track d.date) {
                              <tr class="border-t border-stone-800"><td class="py-1 text-stone-300">{{ formatDay(d.date) }}</td><td class="py-1 text-end tabular-nums">{{ d.visitors }}</td></tr>
                            }
                          </tbody>
                        </table>
                      </div>
                    </details>
                  </article>

                  <article class="rounded-2xl border border-stone-800 bg-stone-900 p-5 sm:p-6 lg:col-span-2" data-testid="admin-popular">
                    <h2 class="text-lg font-semibold text-stone-100">{{ tr('popular.title') }}</h2>
                    <p class="mt-1 text-xs text-stone-500">{{ tr('popular.sub', { count: popular().length }) }}</p>
                    @if (!popular().length) {
                      <p class="mt-5 text-sm text-stone-500">{{ tr('popular.empty') }}</p>
                    }
                    <ol class="mt-5 space-y-3">
                      @for (f of popular(); track f.topic.id) {
                        <li>
                          <div class="flex items-baseline justify-between gap-3 text-sm">
                            <span class="truncate text-stone-200">{{ lessonTitle(f) }}</span>
                            <span class="tabular-nums font-semibold text-stone-100">{{ f.stats.started }}</span>
                          </div>
                          <div class="mt-1.5 h-2 rounded-full bg-stone-800" aria-hidden="true">
                            <div class="bar h-full rounded-full bg-gold-400" [style.width.%]="(f.stats.started / popularMax()) * 100"></div>
                          </div>
                        </li>
                      }
                    </ol>
                  </article>
                </div>

                <article class="mt-6 rounded-2xl border border-stone-800 bg-stone-900 p-5 sm:p-6">
                  <h2 class="text-lg font-semibold text-stone-100">{{ tr('funnel.title') }}</h2>
                  <p class="mt-1 max-w-3xl text-xs leading-relaxed text-stone-500">{{ tr('funnel.sub') }}</p>
                  <div class="mt-4 overflow-x-auto">
                    <table class="funnel-table w-full text-sm" data-testid="admin-topics">
                      <thead class="text-xs text-stone-400">
                        <tr class="border-b border-stone-800">
                          <th scope="col" class="py-2 pe-3 text-start font-medium">{{ tr('funnel.lesson') }}</th>
                          <th scope="col" class="px-3 py-2 text-end font-medium">{{ tr('funnel.opened') }}</th>
                          <th scope="col" class="px-3 py-2 text-end font-medium">{{ tr('funnel.finished') }}</th>
                          <th scope="col" class="px-3 py-2 text-end font-medium">{{ tr('funnel.quiz') }}</th>
                          <th scope="col" class="px-3 py-2 text-end font-medium">{{ tr('funnel.build') }}</th>
                          <th scope="col" class="py-2 ps-3 text-start font-medium">{{ tr('funnel.drop') }}</th>
                        </tr>
                      </thead>
                      @for (f of funnels(); track f.topic.id) {
                        <tbody class="border-b border-stone-800">
                          <tr>
                            <th scope="row" class="py-1 pe-3 text-start font-medium">
                              <button type="button" class="inline-flex min-h-11 items-center gap-2 text-start text-stone-100 hover:text-gold-300"
                                      [attr.aria-expanded]="open() === f.topic.id" (click)="toggle(f.topic.id)">
                                <svg class="chevron h-3 w-3 shrink-0 text-stone-500" [class.open]="open() === f.topic.id" viewBox="0 0 12 12" aria-hidden="true">
                                  <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
                                </svg>
                                {{ lessonTitle(f) }}
                              </button>
                            </th>
                            <td class="px-3 py-2 text-end tabular-nums">{{ f.stats.started }}</td>
                            <td class="px-3 py-2 text-end tabular-nums">{{ f.steps[f.steps.length - 2].count }}</td>
                            <td class="px-3 py-2 text-end tabular-nums"><bdi dir="ltr">{{ f.stats.quizPassed }} / {{ f.stats.quizFailed }}</bdi></td>
                            <td class="px-3 py-2 text-end tabular-nums">{{ f.stats.buildDone }}</td>
                            <td class="py-2 ps-3" data-testid="admin-drop">
                              @if (f.biggestDrop; as d) {
                                <bdi dir="ltr" class="font-semibold text-rose-300">{{ tr('funnel.lost', { lost: d.lost, percent: d.percent }) }}</bdi>
                                <span class="drop-step text-xs text-stone-500">{{ tr('funnel.before', { step: stepLabel(f, f.steps[d.index]) }) }}</span>
                              } @else {
                                <span class="text-stone-500">{{ tr('funnel.none') }}</span>
                              }
                            </td>
                          </tr>
                          @if (open() === f.topic.id) {
                            <tr>
                              <td colspan="6" class="pb-4">
                                <ol class="steps space-y-3 rounded-xl p-4">
                                  @for (st of f.steps; track st.id; let i = $index) {
                                    <li class="step text-sm">
                                      <span class="truncate" [class]="f.biggestDrop?.index === i ? 'text-rose-300' : 'text-stone-300'">{{ stepLabel(f, st) }}</span>
                                      <span class="h-2 rounded-full bg-stone-800" aria-hidden="true">
                                        <span class="block h-full rounded-full bg-gold-400" [class.bar]="st.count > 0"
                                              [style.width.%]="f.stats.started ? (st.count / f.stats.started) * 100 : 0"></span>
                                      </span>
                                      <span class="step-value text-xs text-stone-400">
                                        <span class="font-semibold tabular-nums text-stone-100">{{ st.count }}</span>
                                        @if (i > 0 && f.stats.started) {
                                          · {{ percentOf(st.count, f.stats.started) }}%
                                        }
                                      </span>
                                    </li>
                                  }
                                </ol>
                              </td>
                            </tr>
                          }
                        </tbody>
                      }
                    </table>
                  </div>
                </article>
              }

              <p class="mt-6 text-sm text-stone-400">{{ tr('workspace', { count: workspaceRuns() }) }}</p>
            </div>
          }

          <div class="mt-6 grid gap-4 lg:grid-cols-2">
            <article class="rounded-2xl border border-stone-800 bg-stone-900 p-5 sm:p-6" data-testid="admin-failing-checks">
              <h2 class="text-lg font-semibold text-stone-100">{{ tr('checks.title') }}</h2>
              <p class="mt-1 text-sm text-stone-400">{{ tr('checks.sub') }}</p>
              @if (failingChecks().length) {
                <table class="mt-4 w-full text-sm">
                  <thead><tr class="text-start text-xs text-stone-500">
                    <th class="py-1 text-start font-medium">{{ tr('checks.check') }}</th>
                    <th class="py-1 text-end font-medium">{{ tr('checks.people') }}</th>
                  </tr></thead>
                  <tbody>
                    @for (c of failingChecks(); track c.key) {
                      <tr class="border-t border-stone-800">
                        <td class="py-2 text-stone-200">{{ c.label }}<span class="block text-xs text-stone-500">{{ c.lesson }}</span></td>
                        <td class="py-2 text-end text-stone-300"><bdi dir="ltr">{{ c.people }}</bdi></td>
                      </tr>
                    }
                  </tbody>
                </table>
              } @else {
                <p class="mt-4 text-sm text-stone-500">{{ tr('checks.empty') }}</p>
              }
            </article>

            <article class="rounded-2xl border border-stone-800 bg-stone-900 p-5 sm:p-6" data-testid="admin-help">
              <h2 class="text-lg font-semibold text-stone-100">{{ tr('help.title') }}</h2>
              <p class="mt-1 text-sm text-stone-400">{{ tr('help.sub') }}</p>
              @if (help().length) {
                <table class="mt-4 w-full text-sm">
                  <thead><tr class="text-start text-xs text-stone-500">
                    <th class="py-1 text-start font-medium">{{ tr('help.task') }}</th>
                    <th class="py-1 text-end font-medium">{{ tr('help.cols.firstHint') }}</th>
                    <th class="py-1 text-end font-medium">{{ tr('help.cols.thirdHint') }}</th>
                    <th class="py-1 text-end font-medium">{{ tr('help.cols.solution') }}</th>
                    <th class="py-1 text-end font-medium">{{ tr('help.cols.guesses') }}</th>
                  </tr></thead>
                  <tbody>
                    @for (h of help(); track h.topicId) {
                      <tr class="border-t border-stone-800">
                        <td class="py-2 text-stone-200">{{ h.lesson }}</td>
                        <td class="py-2 text-end text-stone-300"><bdi dir="ltr">{{ h.firstHint }}</bdi></td>
                        <td class="py-2 text-end text-stone-300"><bdi dir="ltr">{{ h.thirdHint }}</bdi></td>
                        <td class="py-2 text-end text-stone-300"><bdi dir="ltr">{{ h.solution }}</bdi></td>
                        <td class="py-2 text-end text-stone-300"><bdi dir="ltr">{{ h.guesses }}</bdi></td>
                      </tr>
                    }
                  </tbody>
                </table>
              } @else {
                <p class="mt-4 text-sm text-stone-500">{{ tr('help.empty') }}</p>
              }
            </article>
          </div>

          <div class="mt-4 grid gap-4 lg:grid-cols-2">
            <article class="rounded-2xl border border-stone-800 bg-stone-900 p-5 sm:p-6" data-testid="admin-exam-questions">
              <h2 class="text-lg font-semibold text-stone-100">{{ tr('examQuestions.title') }}</h2>
              <p class="mt-1 text-sm text-stone-400">{{ tr('examQuestions.sub') }}</p>
              @if (examQuestions().length) {
                <table class="mt-4 w-full text-sm">
                  <thead><tr class="text-start text-xs text-stone-500">
                    <th class="py-1 text-start font-medium">{{ tr('examQuestions.question') }}</th>
                    <th class="py-1 text-start font-medium">{{ tr('examQuestions.difficulty') }}</th>
                    <th class="py-1 text-end font-medium">{{ tr('examQuestions.right') }}</th>
                  </tr></thead>
                  <tbody>
                    @for (q of examQuestions(); track q.questionId) {
                      <tr class="border-t border-stone-800">
                        <td class="py-2"><bdi dir="ltr" class="font-mono text-xs text-stone-200">{{ q.questionId }}</bdi></td>
                        <td class="py-2 text-stone-400">{{ q.difficulty }}</td>
                        <td class="py-2 text-end" [class]="q.right / q.seen < 0.5 ? 'text-rose-300' : 'text-emerald-300'">
                          <bdi dir="ltr">{{ percentOf(q.right, q.seen) }}% · {{ q.right }}/{{ q.seen }}</bdi>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              } @else {
                <p class="mt-4 text-sm text-stone-500">{{ tr('examQuestions.none') }}</p>
              }
            </article>

            <article class="rounded-2xl border border-stone-800 bg-stone-900 p-5 sm:p-6" data-testid="admin-errors">
              <h2 class="text-lg font-semibold text-stone-100">{{ tr('errors.title') }}</h2>
              <p class="mt-1 text-sm text-stone-400">{{ tr('errors.sub') }}</p>
              @if (errors().length) {
                <ul class="mt-4 space-y-3">
                  @for (e of errors(); track e.message) {
                    <li class="border-t border-stone-800 pt-3 first:border-0 first:pt-0">
                      <p class="break-words font-mono text-xs text-rose-200" dir="ltr">{{ e.message }}</p>
                      <p class="mt-1 text-xs text-stone-500">{{ tr('errors.meta', { count: e.count, path: e.lastPath ?? '—' }) }}</p>
                    </li>
                  }
                </ul>
              } @else {
                <p class="mt-4 text-sm text-stone-500">{{ tr('errors.none') }}</p>
              }
            </article>
          </div>
        }
      }
    </section>
  `,
})
export class AdminComponent {
  private readonly http = inject(HttpClient);
  private readonly account = inject(AccountService);
  protected readonly language = inject(LanguageService);
  protected readonly tr = translator('admin', adminEn);

  protected readonly periods = PERIODS;
  protected readonly plotW = PLOT_W;
  protected readonly plotH = PLOT_H;

  protected readonly days = signal<number>(30);
  protected readonly state = signal<State>({ kind: 'loading' });
  /** True while a new period loads. The old numbers stay on screen, dimmed, instead of a blank page. */
  protected readonly refreshing = signal(false);
  protected readonly open = signal<string | null>(null);
  protected readonly hover = signal<number | null>(null);

  protected readonly summary = computed(() => {
    const s = this.state();
    return s.kind === 'ready' ? s.data : null;
  });

  protected readonly kpis = computed(() => {
    const s = this.summary();
    if (!s) return [];
    const share = s.visitorsInRange ? Math.round((s.signedInInRange / s.visitorsInRange) * 100) : 0;
    return [
      { label: this.tr('kpi.today'), value: s.visitorsToday, note: '' },
      { label: this.tr('kpi.week'), value: s.visitorsWeek, note: '' },
      { label: this.tr('kpi.month'), value: s.visitorsMonth, note: '' },
      { label: this.tr('kpi.learners'), value: s.learnersInRange, note: this.tr('kpi.learnersShare', { percent: this.percentOf(s.learnersInRange, s.visitorsInRange), total: s.visitorsInRange }) },
      { label: this.tr('kpi.signedIn'), value: s.signedInInRange, note: this.tr('kpi.signedInShare', { percent: share, total: s.visitorsInRange }) },
    ];
  });

  protected readonly examQuestions = computed(() => this.summary()?.examQuestions ?? []);
  /** The checks learners fail first, labelled from the task data; an index the task no longer has shows as #n. */
  protected readonly failingChecks = computed(() =>
    (this.summary()?.failingChecks ?? []).map((c) => {
      const id = c.topicId as TopicId;
      const label = this.language.lang() === 'ar' ? ARABIC_TASKS[id]?.checks[c.checkIndex] : taskFor(id)?.checks[c.checkIndex]?.label;
      return { key: `${c.topicId}#${c.checkIndex}`, lesson: this.language.topicTitle(id, TOPICS.find((t) => t.id === id)?.title ?? c.topicId), label: label ?? `#${c.checkIndex + 1}`, people: c.people };
    }),
  );
  protected readonly help = computed(() =>
    (this.summary()?.help ?? []).map((h) => ({ ...h, lesson: this.language.topicTitle(h.topicId as TopicId, TOPICS.find((t) => t.id === h.topicId)?.title ?? h.topicId) })),
  );
  protected readonly errors = computed(() => this.summary()?.errors ?? []);

  /** Whether learners come back, and how the final exam goes: the two numbers the learning changes are judged by. */
  protected readonly outcomes = computed(() => {
    const s = this.summary();
    if (!s) return [];
    // An API that predates these fields (Vercel can deploy before Render) shows dashes instead of failing.
    const { cohort, active } = s.firstWeek ?? { cohort: 0, active: 0 };
    const { started, submitted, passed } = s.exam ?? { started: 0, submitted: 0, passed: 0 };
    return [
      {
        label: this.tr('outcome.firstWeek'),
        value: cohort ? `${this.percentOf(active, cohort)}%` : '–',
        note: cohort ? this.tr('outcome.firstWeekNote', { active, cohort }) : this.tr('outcome.firstWeekTooSoon'),
      },
      {
        label: this.tr('outcome.exam'),
        value: submitted ? `${this.percentOf(passed, submitted)}%` : '–',
        note: this.tr('outcome.examNote', { started, submitted, passed }),
      },
    ];
  });

  /** Sources, devices and languages as lists of a label, a count and a share of everyone who visited. */
  protected readonly breakdowns = computed(() => {
    const s = this.summary();
    if (!s) return [];
    const rows = (list: { name: string; visitors: number }[], label: (name: string) => string) =>
      list.map((b) => ({ label: label(b.name), visitors: b.visitors, percent: this.percentOf(b.visitors, s.visitorsInRange) }));
    const devices: Record<string, string> = { mobile: this.tr('device.mobile'), tablet: this.tr('device.tablet'), desktop: this.tr('device.desktop') };
    const languages: Record<string, string> = { en: this.tr('language.en'), ar: this.tr('language.ar') };
    return [
      { id: 'sources', title: this.tr('where.title'), sub: this.tr('where.sub', { count: 8 }), rows: rows(s.sources, (n) => (n === 'direct' ? this.tr('where.direct') : n)) },
      { id: 'devices', title: this.tr('device.title'), sub: this.tr('device.sub'), rows: rows(s.devices, (n) => devices[n] ?? n) },
      { id: 'languages', title: this.tr('language.title'), sub: this.tr('language.sub'), rows: rows(s.languages, (n) => languages[n] ?? n) },
    ];
  });

  protected readonly funnels = computed<TopicFunnel[]>(() => {
    const byId = new Map((this.summary()?.topics ?? []).map((t) => [t.topicId, t]));
    return TOPICS.filter((t) => byId.has(t.id)).map((t) => topicFunnel(t, byId.get(t.id)!));
  });
  protected readonly popular = computed(() =>
    this.funnels().filter((f) => f.stats.started > 0).sort((a, b) => b.stats.started - a.stats.started).slice(0, POPULAR_COUNT),
  );
  protected readonly popularMax = computed(() => Math.max(1, ...this.popular().map((f) => f.stats.started)));
  protected readonly workspaceRuns = computed(() => this.summary()?.topics.find((t) => t.topicId === 'workspace')?.editorRuns ?? 0);
  protected readonly empty = computed(() => {
    const s = this.summary();
    return !!s && s.visitorsInRange === 0 && this.funnels().length === 0;
  });

  // The daily chart.
  protected readonly series = computed<DayStats[]>(() => {
    const s = this.summary();
    return s ? fillDays(s.daily, s.days, new Date().toISOString().slice(0, 10)) : [];
  });
  protected readonly seriesNewestFirst = computed(() => [...this.series()].reverse());
  private readonly yScale = computed(() => niceScale(Math.max(0, ...this.series().map((d) => d.visitors))));
  protected readonly yMax = computed(() => this.yScale().max);
  protected readonly yTicks = computed(() => this.yScale().ticks);
  protected readonly peak = computed(() => {
    return this.series().reduce<DayStats | null>((best, d) => (d.visitors > (best?.visitors ?? 0) ? d : best), null);
  });
  protected readonly xLabels = computed(() => {
    const s = this.series();
    return s.length ? [s[0].date, s[Math.floor((s.length - 1) / 2)].date, s[s.length - 1].date] : [];
  });
  protected readonly linePath = computed(() => this.points().map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join(''));
  protected readonly areaPath = computed(() => {
    const pts = this.points();
    return pts.length ? `${this.linePath()}L${pts.at(-1)![0]},${PLOT_H}L${pts[0][0]},${PLOT_H}Z` : '';
  });
  protected readonly hovered = computed(() => {
    const i = this.hover();
    const s = this.series();
    if (i === null || !s[i]) return null;
    const x = this.xPercent(i);
    const shift = x > 70 ? 'translateX(calc(-100% - 10px))' : x < 30 ? 'translateX(10px)' : 'translateX(-50%)';
    return { day: s[i], x, y: (1 - s[i].visitors / this.yMax()) * 100, shift };
  });

  private readonly points = computed(() => this.series().map((d, i): [number, number] => [(this.xPercent(i) / 100) * PLOT_W, this.y(d.visitors)]));

  constructor() {
    // Wait for the "who am I?" answer, so a signed-in admin is not shown "not found" while it is on its way.
    effect(() => {
      if (!this.account.ready()) return;
      if (!this.account.signedIn()) {
        this.state.set({ kind: 'hidden' });
        return;
      }
      untracked(() => void this.load());
    });
  }

  async load(): Promise<void> {
    if (this.state().kind === 'ready') this.refreshing.set(true);
    else this.state.set({ kind: 'loading' });
    try {
      const data = await firstValueFrom(this.http.get<AnalyticsSummary>(`/api/admin/analytics?days=${this.days()}`));
      this.state.set({ kind: 'ready', data });
    } catch (error) {
      const hidden = error instanceof HttpErrorResponse && (error.status === 401 || error.status === 404);
      this.state.set(hidden ? { kind: 'hidden' } : { kind: 'error' });
    } finally {
      this.refreshing.set(false);
    }
  }

  protected setDays(days: number): void {
    if (days === this.days()) return;
    this.days.set(days);
    this.hover.set(null);
    void this.load();
  }

  protected toggle(id: string): void {
    this.open.update((current) => (current === id ? null : id));
  }

  protected lessonTitle(f: TopicFunnel): string {
    return this.language.topicTitle(f.topic.id as TopicId, f.topic.title);
  }

  protected stepLabel(f: TopicFunnel, step: FunnelStep): string {
    if (step.kind === 'opened') return this.tr('funnel.openedStep');
    if (step.kind === 'quiz') return this.tr('funnel.quizStep');
    return this.language.sectionTitle(f.topic.id as TopicId, step.id, step.label);
  }

  protected percentOf(part: number, whole: number): number {
    return whole ? Math.round((part / whole) * 100) : 0;
  }

  /** "3 Dec" or "3 ديسمبر", always with Western digits like the rest of the site. */
  protected formatDay(date: string): string {
    const locale = this.language.lang() === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB';
    return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));
  }

  protected y(value: number): number {
    return PLOT_H - (value / this.yMax()) * PLOT_H;
  }

  protected hoverAt(event: PointerEvent): void {
    const n = this.series().length;
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    if (!n || !box.width) return;
    const fraction = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    this.hover.set(Math.round(fraction * (n - 1)));
  }

  protected step(event: KeyboardEvent): void {
    const last = this.series().length - 1;
    const current = this.hover() ?? last;
    const next = event.key === 'ArrowLeft' ? current - 1 : event.key === 'ArrowRight' ? current + 1 : event.key === 'Home' ? 0 : event.key === 'End' ? last : null;
    if (next === null) return;
    event.preventDefault();
    this.hover.set(Math.min(last, Math.max(0, next)));
  }

  private xPercent(i: number): number {
    const n = this.series().length;
    return n > 1 ? (i / (n - 1)) * 100 : 50;
  }
}
