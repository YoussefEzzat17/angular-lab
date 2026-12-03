import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { AccountService } from '../../core/auth/account.service';
import { TOPICS } from '../../core/data/topics';
import { AnalyticsSummary, TopicFunnel, topicFunnel } from './admin-funnel';

type State = { kind: 'loading' } | { kind: 'hidden' } | { kind: 'error' } | { kind: 'ready'; data: AnalyticsSummary };

/**
 * Where learners stop, for the accounts in ADMIN_EMAILS. Anyone else gets the same "not found" as a missing page. It is
 * a tool for the site's owner, so it stays in English and outside the translated interface.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-admin',
  standalone: true,
  host: { lang: 'en', dir: 'ltr', class: 'block' },
  template: `
    <section class="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      @switch (state().kind) {
        @case ('loading') {
          <p class="text-stone-400" aria-live="polite">Loading…</p>
        }
        @case ('hidden') {
          <h1 class="text-3xl font-bold">Page not found</h1>
          <p class="mt-3 text-stone-400">This page does not exist.</p>
        }
        @case ('error') {
          <h1 class="text-3xl font-bold">Analytics</h1>
          <p role="alert" class="mt-3 text-stone-400">The numbers could not be loaded. Try again in a moment.</p>
          <button type="button" (click)="load()" class="mt-4 min-h-11 rounded-xl border border-stone-700 px-4 text-sm font-semibold">Try again</button>
        }
        @case ('ready') {
          @if (summary(); as s) {
            <div class="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 class="text-3xl font-bold">Analytics</h1>
                <p class="mt-1 text-sm text-stone-400">Distinct visitors, guests and accounts together. Events older than 90 days are deleted.</p>
              </div>
              <label class="flex items-center gap-2 text-sm text-stone-300">
                Period
                <select class="min-h-11 rounded-lg border border-stone-700 bg-stone-900 px-3" [value]="days()" (change)="setDays($event)" data-testid="admin-days">
                  <option value="7">Last 7 days</option>
                  <option value="30">Last 30 days</option>
                  <option value="90">Last 90 days</option>
                </select>
              </label>
            </div>

            <dl class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4" data-testid="admin-kpis">
              @for (kpi of kpis(); track kpi.label) {
                <div class="rounded-2xl border border-stone-800 bg-stone-900 p-4">
                  <dt class="text-sm text-stone-400">{{ kpi.label }}</dt>
                  <dd class="mt-1 text-2xl font-bold tabular-nums">{{ kpi.value }}</dd>
                </div>
              }
            </dl>

            <h2 class="mt-10 text-xl font-semibold">Visitors per day</h2>
            @if (s.daily.length) {
              <ol class="mt-3 space-y-1 text-sm">
                @for (d of s.daily; track d.date) {
                  <li class="grid grid-cols-[6.5rem_1fr_3rem] items-center gap-3">
                    <span class="tabular-nums text-stone-400">{{ d.date }}</span>
                    <span class="h-2.5 rounded-full bg-gold-400" [style.width.%]="(d.visitors / maxDaily()) * 100" aria-hidden="true"></span>
                    <span class="text-end tabular-nums">{{ d.visitors }}</span>
                  </li>
                }
              </ol>
            } @else {
              <p class="mt-3 text-sm text-stone-400">No visits in this period yet.</p>
            }

            <h2 class="mt-10 text-xl font-semibold">Where learners stop</h2>
            <p class="mt-1 text-sm text-stone-400">Each lesson in course order. The biggest drop is the step that lost the most learners compared with the step before it. Open a lesson for every step.</p>
            @if (funnels().length) {
              <div class="mt-4 overflow-x-auto">
                <table class="w-full min-w-[44rem] text-sm" data-testid="admin-topics">
                  <thead class="text-start text-stone-400">
                    <tr class="border-b border-stone-800">
                      <th scope="col" class="py-2 pe-3 text-start font-medium">Lesson</th>
                      <th scope="col" class="px-3 py-2 text-end font-medium">Opened</th>
                      <th scope="col" class="px-3 py-2 text-end font-medium">All sections</th>
                      <th scope="col" class="px-3 py-2 text-end font-medium">Quiz passed / failed</th>
                      <th scope="col" class="px-3 py-2 text-end font-medium">Build it</th>
                      <th scope="col" class="py-2 ps-3 text-start font-medium">Biggest drop</th>
                    </tr>
                  </thead>
                  @for (f of funnels(); track f.topic.id) {
                    <tbody class="border-b border-stone-800">
                      <tr>
                        <th scope="row" class="py-2 pe-3 text-start font-medium">
                          <button type="button" class="min-h-11 text-start underline-offset-4 hover:underline" [attr.aria-expanded]="open() === f.topic.id" (click)="toggle(f.topic.id)">{{ f.topic.title }}</button>
                        </th>
                        <td class="px-3 py-2 text-end tabular-nums">{{ f.stats.started }}</td>
                        <td class="px-3 py-2 text-end tabular-nums">{{ f.steps[f.steps.length - 2].count }}</td>
                        <td class="px-3 py-2 text-end tabular-nums">{{ f.stats.quizPassed }} / {{ f.stats.quizFailed }}</td>
                        <td class="px-3 py-2 text-end tabular-nums">{{ f.stats.buildDone }}</td>
                        <td class="py-2 ps-3" data-testid="admin-drop">
                          @if (f.biggestDrop; as d) {
                            <span class="text-rose-300">−{{ d.lost }} ({{ d.percent }}%)</span> before {{ d.step }}
                          } @else {
                            <span class="text-stone-500">None</span>
                          }
                        </td>
                      </tr>
                      @if (open() === f.topic.id) {
                        <tr>
                          <td colspan="6" class="pb-4">
                            <ol class="space-y-1">
                              @for (step of f.steps; track $index) {
                                <li class="grid grid-cols-[minmax(0,16rem)_1fr_3rem] items-center gap-3">
                                  <span class="truncate text-stone-300">{{ step.label }}</span>
                                  <span class="h-2.5 rounded-full bg-gold-400" [style.width.%]="f.stats.started ? (step.count / f.stats.started) * 100 : 0" aria-hidden="true"></span>
                                  <span class="text-end tabular-nums">{{ step.count }}</span>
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
            } @else {
              <p class="mt-3 text-sm text-stone-400">No lesson activity in this period yet.</p>
            }

            <p class="mt-8 text-sm text-stone-400">Ran code in the workspace: {{ workspaceRuns() }} visitors.</p>
          }
        }
      }
    </section>
  `,
})
export class AdminComponent {
  private readonly http = inject(HttpClient);
  private readonly account = inject(AccountService);

  protected readonly days = signal(30);
  protected readonly state = signal<State>({ kind: 'loading' });
  protected readonly open = signal<string | null>(null);

  protected readonly summary = computed(() => {
    const s = this.state();
    return s.kind === 'ready' ? s.data : null;
  });
  protected readonly kpis = computed(() => {
    const s = this.summary();
    if (!s) return [];
    return [
      { label: 'Today', value: s.visitorsToday },
      { label: 'Last 7 days', value: s.visitorsWeek },
      { label: 'Last 30 days', value: s.visitorsMonth },
      { label: 'Signed in (period)', value: s.signedInInRange },
    ];
  });
  protected readonly maxDaily = computed(() => Math.max(1, ...(this.summary()?.daily ?? []).map((d) => d.visitors)));
  protected readonly funnels = computed<TopicFunnel[]>(() => {
    const byId = new Map((this.summary()?.topics ?? []).map((t) => [t.topicId, t]));
    return TOPICS.filter((t) => byId.has(t.id)).map((t) => topicFunnel(t, byId.get(t.id)!));
  });
  protected readonly workspaceRuns = computed(() => this.summary()?.topics.find((t) => t.topicId === 'workspace')?.editorRuns ?? 0);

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
    this.state.set({ kind: 'loading' });
    try {
      const data = await firstValueFrom(this.http.get<AnalyticsSummary>(`/api/admin/analytics?days=${this.days()}`));
      this.state.set({ kind: 'ready', data });
    } catch (error) {
      const hidden = error instanceof HttpErrorResponse && (error.status === 401 || error.status === 404);
      this.state.set(hidden ? { kind: 'hidden' } : { kind: 'error' });
    }
  }

  protected setDays(event: Event): void {
    this.days.set(Number((event.target as HTMLSelectElement).value));
    void this.load();
  }

  protected toggle(id: string): void {
    this.open.update((current) => (current === id ? null : id));
  }
}
