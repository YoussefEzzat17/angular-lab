import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, signal, untracked } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { AnalyticsService } from '../core/analytics/analytics.service';
import { AccountService, SLOW_AFTER_MS } from '../core/auth/account.service';
import { LanguageService } from '../core/i18n/language.service';
import { translator } from '../core/i18n/translator';
import { IconComponent } from '../shared/icon.component';
import { ExamClock, STEADY_NOW, createExamClock } from './exam-clock';
import { ExamApiService, toExamError } from './exam-api.service';
import { WaitUnits, formatClock, formatWait, isLatinName, normaliseName } from './exam-format';
import { DEFAULT_RULES, type ExamStatus } from './exam.models';
import { examEn } from './exam.en';

type Phase = 'idle' | 'loading' | 'ready' | 'failed';

/**
 * /exam: the rules, and what this learner can do about the exam right now: start it (after confirming the name the
 * certificate will carry), resume it, wait for the next attempt, or come back when the bank is ready. Everything the
 * page says about the rules and the times comes from the server's status; a guest sees the standard rules and a way in.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-exam-page',
  imports: [RouterLink, IconComponent],
  template: `
    <section class="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <p class="text-sm font-semibold text-gold-400">{{ tr('examTitle') }}</p>
      <h1 class="mt-1 text-3xl font-bold text-stone-100 sm:text-4xl">{{ tr('examTitle') }}</h1>
      <p class="mt-3 max-w-2xl text-stone-400">{{ tr('lead') }}</p>

      @if (!account.ready() || phase() === 'loading') {
        <div class="card mt-8" role="status" data-testid="exam-loading">
          <p class="text-stone-300">{{ tr('loading') }}</p>
          <p class="mt-2 text-sm text-stone-400" aria-live="polite" data-testid="exam-waking">
            @if (slow() || account.waking()) {
              {{ tr('waking') }}
            }
          </p>
        </div>
      } @else if (!account.signedIn()) {
        <div class="mt-8 overflow-hidden rounded-3xl border border-gold-400/50 bg-gradient-to-br from-gold-950 via-stone-900 to-stone-950 p-6 shadow-featured sm:p-8">
          <h2 class="text-xl font-bold text-stone-100">{{ tr('guest.title') }}</h2>
          <p class="mt-2 text-stone-300">{{ tr('guest.body') }}</p>
          <a routerLink="/login" [queryParams]="{ returnUrl: '/exam' }" class="btn-primary mt-5" data-testid="exam-signin">{{ tr('guest.signIn') }}</a>
        </div>
      } @else if (phase() === 'failed') {
        <div class="card mt-8" role="alert" data-testid="exam-load-error">
          <p class="text-stone-200">{{ errorText(loadError()) }}</p>
          <button type="button" class="btn-secondary mt-4" (click)="load()" data-testid="exam-retry">{{ tr('retry') }}</button>
        </div>
      } @else if (status(); as s) {
        <!-- What this learner can do now: exactly one of these. -->
        @if (s.openAttempt; as open) {
          <div class="mt-8 rounded-3xl border border-gold-400/50 bg-gradient-to-br from-gold-950 via-stone-900 to-stone-950 p-6 shadow-featured sm:p-8" data-testid="exam-open">
            <h2 class="text-xl font-bold text-stone-100">{{ tr('resume.title') }}</h2>
            @if (left() > 0) {
              <p class="mt-2 text-stone-300">
                {{ tr('resume.timeLeft') }}:
                <bdi dir="ltr" class="font-mono text-lg font-semibold tabular-nums text-gold-300" data-testid="exam-time-left">{{ clock(left()) }}</bdi>
              </p>
            } @else {
              <p class="mt-2 text-stone-300">{{ tr('resume.over') }}</p>
            }
            <a [routerLink]="['/exam', 'attempt', open.id]" class="btn-primary mt-5" data-testid="exam-resume">{{ tr('resume.button') }}</a>
          </div>
        } @else if (!s.available) {
          <div class="card mt-8" data-testid="exam-soon">
            <h2 class="text-xl font-bold text-stone-100">{{ tr('soon.title') }}</h2>
            <p class="mt-2 text-stone-300">{{ tr('soon.body') }}</p>
          </div>
        } @else if (holdsDistinction()) {
          <div class="mt-8 rounded-3xl border border-emerald-500/30 bg-emerald-500/5 p-6 sm:p-8" data-testid="exam-distinction">
            <h2 class="text-xl font-bold text-emerald-400">{{ tr('distinction.title') }}</h2>
            <p class="mt-2 text-stone-300">{{ tr('distinction.body') }}</p>
          </div>
        } @else if (s.cooldownUntil; as until) {
          <div class="card mt-8" data-testid="exam-cooldown">
            <h2 class="text-xl font-bold text-stone-100">
              {{ tr('cooldown.title') }}
              <bdi dir="ltr" class="text-gold-300">{{ wait(left()) }}</bdi>
            </h2>
            <p class="mt-2 text-stone-300">{{ tr('cooldown.at', { date: dateOf(until) }) }}</p>
            <p class="mt-1 text-sm text-stone-400">{{ tr('cooldown.body') }}</p>
          </div>
        } @else if (s.canStart) {
          <div class="mt-8 rounded-3xl border border-gold-400/50 bg-gradient-to-br from-gold-950 via-stone-900 to-stone-950 p-6 shadow-featured sm:p-8" data-testid="exam-action">
            @if (!naming()) {
              <h2 class="text-xl font-bold text-stone-100">{{ tr('start.title') }}</h2>
              <p class="mt-2 text-stone-300">{{ tr('start.body', { minutes: s.rules.minutes }) }}</p>
              <button type="button" class="btn-primary mt-5" (click)="openNameStep()" data-testid="exam-start">{{ tr('start.button') }}</button>
            } @else {
              <form (submit)="begin($event)" novalidate data-testid="exam-name-form">
                <h2 class="text-xl font-bold text-stone-100">{{ tr('name.title') }}</h2>
                <p class="mt-2 text-stone-300">{{ tr('name.body') }}</p>
                <label for="exam-name" class="mt-5 block text-sm font-semibold text-stone-200">{{ tr('name.label') }}</label>
                <input
                  id="exam-name" type="text" autocomplete="name" spellcheck="false" dir="ltr" lang="en"
                  [value]="name()" (input)="onName($event)" [placeholder]="tr('name.placeholder')"
                  [attr.aria-invalid]="nameError() ? 'true' : null" aria-describedby="exam-name-hint exam-name-error"
                  class="mt-1.5 block min-h-11 w-full max-w-sm rounded-xl border border-stone-700 bg-stone-950 px-3 text-base text-stone-100 outline-none focus:border-gold-400"
                  data-testid="exam-name"
                />
                <p id="exam-name-hint" class="mt-1.5 text-xs text-stone-400">{{ tr('name.hint') }}</p>
                <p id="exam-name-error" class="mt-1.5 text-sm font-semibold text-red-300" aria-live="polite" data-testid="exam-name-error">
                  @if (nameError(); as e) {
                    {{ tr(e === 'latin' ? 'name.errorLatin' : 'name.errorLength') }}
                  }
                </p>
                @if (startError(); as code) {
                  <p class="mt-3 text-sm font-semibold text-red-300" role="alert" data-testid="exam-start-error">{{ errorText(code) }}</p>
                }
                <div class="mt-5 flex flex-wrap gap-3">
                  <button type="submit" class="btn-primary" [disabled]="starting()" data-testid="exam-begin">
                    {{ starting() ? tr('name.starting') : tr('name.begin') }}
                  </button>
                  <button type="button" class="btn-secondary" (click)="naming.set(false)" [disabled]="starting()" data-testid="exam-cancel">{{ tr('name.cancel') }}</button>
                </div>
              </form>
            }
          </div>
        }

        @if (s.lastResult; as last) {
          <div class="card mt-4 flex flex-wrap items-center justify-between gap-3" data-testid="exam-last">
            <div>
              <p class="text-sm font-semibold text-gold-400">{{ tr('last.title') }}</p>
              <p class="mt-1 font-semibold text-stone-100">
                {{ last.passed ? tr('last.passed', { percent: last.percent }) : tr('last.failed', { percent: last.percent }) }}
              </p>
            </div>
            <a [routerLink]="['/exam', 'result', last.attemptId]" class="btn-secondary">{{ tr('last.view') }}</a>
          </div>
        }

        @if (s.certificates.length) {
          <div class="mt-8">
            <h2 class="text-lg font-bold text-stone-100">{{ tr('certs.title') }}</h2>
            <ul class="card mt-3 divide-y divide-stone-800 p-0" data-testid="exam-certificates">
              @for (c of s.certificates; track c.id) {
                <li>
                  <a [routerLink]="['/certificate', c.id]" class="flex min-h-14 flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 transition hover:bg-stone-800/60">
                    <app-icon name="check" class="h-5 w-5 shrink-0 text-gold-400" />
                    <span class="min-w-0 flex-1">
                      <bdi dir="ltr" class="font-mono text-sm font-semibold text-stone-100">{{ c.id }}</bdi>
                      <span class="block text-xs text-stone-400">{{ tr('certs.score', { percent: c.percent }) }} · {{ tr('certs.issued', { date: dateOf(c.issuedAt) }) }}</span>
                    </span>
                    @if (c.distinction) {
                      <span class="rounded-full border border-gold-400/50 bg-gold-500/10 px-3 py-1 text-xs font-semibold text-gold-300">{{ tr('certs.distinction') }}</span>
                    }
                    <span class="text-sm font-semibold text-gold-300">{{ tr('certs.open') }}</span>
                  </a>
                </li>
              }
            </ul>
          </div>
        }
      }

      <!-- The rules are the same for everybody, and the page shows them in every state. -->
      @if (account.ready() && phase() !== 'loading' && phase() !== 'failed') {
        <div class="card mt-8" data-testid="exam-rules">
          <h2 class="text-lg font-bold text-stone-100">{{ tr('rules.title') }}</h2>
          <ul class="mt-4 space-y-3 text-stone-300">
            @for (rule of ruleLines(); track $index) {
              <li class="flex items-start gap-3">
                <app-icon name="check" class="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <span>{{ rule }}</span>
              </li>
            }
          </ul>
        </div>
      }
    </section>
  `,
})
export class ExamPageComponent {
  private readonly api = inject(ExamApiService);
  private readonly now = inject(STEADY_NOW);
  private readonly router = inject(Router);
  private readonly analytics = inject(AnalyticsService);
  private readonly language = inject(LanguageService);
  protected readonly account = inject(AccountService);
  protected readonly tr = translator('exam', examEn);

  protected readonly phase = signal<Phase>('idle');
  protected readonly status = signal<ExamStatus | null>(null);
  /** The status call has taken longer than SLOW_AFTER_MS: the server is probably waking up. */
  protected readonly slow = signal(false);
  protected readonly loadError = signal('server');

  protected readonly naming = signal(false);
  protected readonly name = signal('');
  protected readonly nameError = signal<'latin' | 'length' | null>(null);
  protected readonly starting = signal(false);
  protected readonly startError = signal<string | null>(null);

  /** Counts down to the cooldown's end, or to the open attempt's deadline: whichever applies. */
  private readonly timer = signal<ExamClock | null>(null);
  protected readonly left = computed(() => this.timer()?.remainingMs() ?? 0);
  /** A learner holding a distinction certificate cannot start again. */
  protected readonly holdsDistinction = computed(() => this.status()?.certificates.some((c) => c.distinction) ?? false);

  protected readonly ruleLines = computed(() => {
    const r = this.status()?.rules ?? DEFAULT_RULES;
    return [
      this.tr('rules.questions', { questions: r.questions }),
      this.tr('rules.minutes', { minutes: r.minutes }),
      this.tr('rules.pass', { pass: r.passPercent, distinction: r.distinctionPercent }),
      this.tr('rules.saved'),
      this.tr('rules.retake'),
      this.tr('rules.certificate'),
    ];
  });

  private readonly units: WaitUnits = {
    days: (n) => this.tr('time.days', { n }),
    hours: (n) => this.tr('time.hours', { n }),
    minutes: (n) => this.tr('time.minutes', { n }),
    seconds: (n) => this.tr('time.seconds', { n }),
  };

  /** The status the cooldown's end already triggered a reload for, so a server that disagrees cannot make a loop. */
  private reloadedFor: ExamStatus | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.timer()?.destroy());

    // Once the account check is done and the visitor is signed in, ask what they can do.
    effect(() => {
      if (this.account.ready() && this.account.signedIn()) untracked(() => void this.load());
    });

    // When a cooldown runs out, ask again: Start is there now.
    effect(() => {
      const clock = this.timer();
      const current = untracked(() => this.status());
      if (clock?.expired() && current?.cooldownUntil && this.reloadedFor !== current) {
        this.reloadedFor = current;
        untracked(() => void this.load(true));
      }
    });
  }

  /** Loads the status. A quiet load (after a refusal or a finished cooldown) keeps the page as it is while it runs. */
  protected async load(quiet = false): Promise<void> {
    if (!quiet) {
      this.phase.set('loading');
      this.slow.set(false);
    }
    const slowTimer = quiet ? null : setTimeout(() => this.slow.set(true), SLOW_AFTER_MS);
    try {
      const status = await this.api.status();
      this.timer()?.destroy();
      this.timer.set(this.clockFor(status));
      this.status.set(status);
      this.phase.set('ready');
    } catch (error) {
      if (!quiet) {
        this.loadError.set(toExamError(error).code);
        this.phase.set('failed');
      }
    } finally {
      if (slowTimer) clearTimeout(slowTimer);
      this.slow.set(false);
    }
  }

  private clockFor(status: ExamStatus): ExamClock | null {
    if (status.openAttempt) return createExamClock(status.openAttempt.deadline, status.serverNow, this.now);
    if (status.cooldownUntil) return createExamClock(status.cooldownUntil, status.serverNow, this.now);
    return null;
  }

  protected openNameStep(): void {
    const display = this.account.user()?.displayName ?? '';
    const suggestion = normaliseName(display);
    // The account name is offered only when the certificate could carry it: Arabic names are not accepted.
    this.name.set(isLatinName(suggestion) ? suggestion : '');
    this.nameError.set(null);
    this.startError.set(null);
    this.naming.set(true);
  }

  protected onName(event: Event): void {
    this.name.set((event.target as HTMLInputElement).value);
    this.nameError.set(null);
  }

  protected async begin(event: Event): Promise<void> {
    event.preventDefault();
    if (this.starting()) return;
    const name = normaliseName(this.name());
    if (name.length < 2 || name.length > 60) return this.nameError.set('length');
    if (!isLatinName(name)) return this.nameError.set('latin');

    this.starting.set(true);
    this.startError.set(null);
    try {
      const attempt = await this.api.start(name);
      this.analytics.track('exam_started', 'final-exam');
      await this.router.navigate(['/exam', 'attempt', attempt.id]);
    } catch (error) {
      await this.refused(toExamError(error));
    } finally {
      this.starting.set(false);
    }
  }

  /** What to do when the server will not start an attempt. */
  private async refused(error: ReturnType<typeof toExamError>): Promise<void> {
    switch (error.code) {
      case 'open_attempt': {
        const id = error.fields['attemptId'];
        if (id) await this.router.navigate(['/exam', 'attempt', id]);
        else await this.load(true);
        return;
      }
      case 'cooldown':
      case 'has_distinction':
      case 'bank_not_ready':
        this.naming.set(false);
        await this.load(true);
        return;
      case 'invalid_name':
        this.nameError.set('latin');
        return;
      default:
        this.startError.set(error.code);
    }
  }

  protected errorText(code: string): string {
    const known = ['unreachable', 'server', 'limited', 'unauthorized', 'validation'] as const;
    return this.tr(`errors.${known.find((k) => k === code) ?? 'server'}`);
  }

  protected clock(ms: number): string {
    return formatClock(ms);
  }

  protected wait(ms: number): string {
    return formatWait(ms, this.units);
  }

  protected dateOf(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    const locale = this.language.lang() === 'ar' ? 'ar' : 'en-GB';
    return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', numberingSystem: 'latn' }).format(date);
  }
}
