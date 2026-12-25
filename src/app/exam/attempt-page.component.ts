import { A11yModule } from '@angular/cdk/a11y';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, effect, inject, input, signal, untracked, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { AnalyticsService } from '../core/analytics/analytics.service';
import { SLOW_AFTER_MS } from '../core/auth/account.service';
import { LanguageService } from '../core/i18n/language.service';
import { TranslatePipe } from '../core/i18n/translate.pipe';
import { translator } from '../core/i18n/translator';
import { IconComponent } from '../shared/icon.component';
import { LogoMarkComponent } from '../shared/logo-mark.component';
import { ExamAttemptStore } from './attempt-store';
import { toExamError } from './exam-api.service';
import { formatClock } from './exam-format';
import { examEn } from './exam.en';
import { QuestionCardComponent } from './question-card.component';

const NO_CHOICES: number[] = [];
const AMBER_UNDER_MS = 10 * 60_000;
const RED_UNDER_MS = 60_000;

/**
 * /exam/attempt/:id: taking the exam. The page shows only what the server sent for this attempt (the questions in both
 * languages, and the answers already saved) and keeps the learner's choices safe: each one is shown at once and saved in
 * the background. The countdown is the server's, corrected for this device's clock; when it reaches zero the page
 * submits by itself. Everything else (what was right, the score) comes from the result page after the server has graded.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-attempt-page',
  imports: [A11yModule, RouterLink, IconComponent, LogoMarkComponent, QuestionCardComponent, TranslatePipe],
  providers: [ExamAttemptStore],
  host: { class: 'theme-dark-scope block', '(window:beforeunload)': 'onBeforeUnload($event)' },
  template: `
    <div class="flex h-dvh min-h-0 flex-col bg-stone-950 text-stone-100">
      <header class="flex items-center gap-2 border-b border-stone-800 bg-stone-900 px-3 py-2 sm:gap-3 sm:px-4">
        <button type="button" (click)="goHome()" data-testid="attempt-home" [attr.aria-label]="'nav.homeAria' | t" class="hidden min-h-11 shrink-0 items-center rounded-lg px-1 text-base sm:flex">
          <app-logo-mark />
        </button>
        <app-icon name="chevron-right" class="hidden h-4 w-4 shrink-0 text-stone-600 rtl:-scale-x-100 sm:block" />
        <h1 class="shrink-0 text-sm font-semibold text-stone-100 sm:text-base">{{ tr('examTitle') }}</h1>

        <div class="ms-auto flex shrink-0 items-center gap-2">
          @if (store.clock()) {
            <p
              role="timer"
              class="flex min-h-11 items-center gap-2 rounded-xl border px-3 text-sm font-semibold"
              [class]="timerClass()"
              [attr.data-urgency]="urgency()"
              data-testid="exam-timer"
            >
              <app-icon name="clock" class="h-4 w-4" />
              <span class="sr-only">{{ tr('take.timeLeft') }}</span>
              <bdi dir="ltr" class="font-mono text-base tabular-nums">{{ clockText() }}</bdi>
            </p>
          }
          <button
            type="button"
            data-testid="language-switch"
            (click)="language.toggle()"
            class="flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl border border-stone-700 px-2.5 text-xs font-semibold text-stone-300 transition hover:bg-stone-800 hover:text-gold-300"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" class="shrink-0">
              <circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
            </svg>
            <span class="hidden sm:inline" [attr.lang]="language.lang() === 'ar' ? 'en' : 'ar'">{{ 'lang.switchTo' | t }}</span>
            <span class="sr-only">{{ 'lang.switchHint' | t }}</span>
          </button>
          @if (phase() === 'ready') {
            <button type="button" class="btn-primary min-h-11" (click)="confirming.set(true)" data-testid="attempt-submit">{{ tr('take.submit') }}</button>
          }
        </div>
      </header>

      <!-- Said once when the time gets short, not on every tick. -->
      <p class="sr-only" aria-live="polite" data-testid="timer-announce">{{ announcement() }}</p>

      @if (phase() === 'loading') {
        <div class="grid flex-1 place-items-center p-6" role="status" data-testid="attempt-loading">
          <div class="text-center">
            <p class="text-stone-300">{{ tr('loading') }}</p>
            @if (slow()) {
              <p class="mt-2 max-w-md text-sm text-stone-400">{{ tr('waking') }}</p>
            }
          </div>
        </div>
      } @else if (phase() === 'failed') {
        <div class="grid flex-1 place-items-center p-6">
          <div class="card max-w-md" role="alert" data-testid="attempt-load-error">
            <p class="text-stone-200">{{ errorText() }}</p>
            <div class="mt-4 flex flex-wrap gap-3">
              @switch (loadError()) {
                @case ('not_found') {
                  <a routerLink="/exam" class="btn-primary" data-testid="attempt-back">{{ tr('take.back') }}</a>
                }
                @case ('unauthorized') {
                  <a routerLink="/login" [queryParams]="{ returnUrl: '/exam' }" class="btn-primary" data-testid="attempt-signin">{{ tr('take.signIn') }}</a>
                }
                @default {
                  <button type="button" class="btn-secondary" (click)="load()" data-testid="attempt-retry">{{ tr('retry') }}</button>
                }
              }
            </div>
          </div>
        </div>
      } @else {
        <div class="flex min-h-0 flex-1 flex-col lg:flex-row">
          <!-- The navigator: a strip on a phone, a grid beside the question on a wide screen. -->
          <aside class="shrink-0 border-b border-stone-800 bg-stone-900/60 p-2 lg:w-72 lg:overflow-y-auto lg:border-b-0 lg:border-e lg:p-4" [attr.aria-label]="tr('take.navigator')">
            <h2 class="sr-only">{{ tr('take.navigator') }}</h2>
            <ol #navList class="flex gap-2 overflow-x-auto p-1 lg:grid lg:grid-cols-5 lg:overflow-visible">
              @for (question of store.questions(); track question.position) {
                <li class="shrink-0">
                  <button
                    type="button"
                    data-testid="nav-item"
                    [class]="navClass(question.position)"
                    [attr.aria-current]="store.current() === $index ? 'true' : null"
                    [attr.aria-label]="navLabel(question.position)"
                    [attr.data-current]="store.current() === $index"
                    [attr.data-answered]="isAnswered(question.position)"
                    [attr.data-flagged]="store.flagged().has(question.position)"
                    (click)="store.goTo($index)"
                  >
                    {{ $index + 1 }}
                    @if (store.flagged().has(question.position)) {
                      <app-icon name="flag" class="absolute end-0.5 top-0.5 h-3 w-3 text-gold-300" />
                    }
                  </button>
                </li>
              }
            </ol>
            <ul class="mt-3 hidden flex-wrap gap-x-4 gap-y-1 px-1 text-xs text-stone-400 lg:flex" aria-hidden="true">
              <li class="flex items-center gap-1.5"><span class="h-3 w-3 rounded border border-gold-400/60 bg-gold-500/15"></span>{{ tr('take.legend.answered') }}</li>
              <li class="flex items-center gap-1.5"><span class="h-3 w-3 rounded border border-stone-700"></span>{{ tr('take.legend.open') }}</li>
              <li class="flex items-center gap-1.5"><app-icon name="flag" class="h-3 w-3 text-gold-300" />{{ tr('take.legend.flagged') }}</li>
            </ul>
          </aside>

          <main #pane class="min-h-0 flex-1 overflow-y-auto p-4 sm:p-8">
            <div class="mx-auto max-w-3xl">
              @if (question(); as current) {
                <app-question-card
                  [question]="current"
                  [total]="store.questions().length"
                  [selected]="store.answers().get(current.position) ?? noChoices"
                  [saveState]="store.saveState().get(current.position)"
                  [isFlagged]="store.flagged().has(current.position)"
                  (chose)="store.answer(current.position, $event)"
                  (flagToggled)="store.toggleFlag(current.position)"
                />
              }
              <div class="mt-4 flex items-center justify-between gap-3">
                <button type="button" class="btn-secondary min-h-11" [disabled]="store.current() === 0" (click)="step(-1)" data-testid="attempt-prev">
                  <app-icon name="chevron-left" class="h-4 w-4 rtl:-scale-x-100" />
                  {{ tr('take.previous') }}
                </button>
                <button type="button" class="btn-secondary min-h-11" [disabled]="store.current() >= store.questions().length - 1" (click)="step(1)" data-testid="attempt-next">
                  {{ tr('take.next') }}
                  <app-icon name="chevron-right" class="h-4 w-4 rtl:-scale-x-100" />
                </button>
              </div>
            </div>
          </main>
        </div>
      }

      @if (timeUp()) {
        <div class="motion-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-stone-950/90 p-4 backdrop-blur-sm" data-motion-safe data-testid="attempt-timeup">
          <div role="alertdialog" aria-modal="true" aria-labelledby="timeup-title" cdkTrapFocus [cdkTrapFocusAutoCapture]="true" class="motion-modal-in w-full max-w-md rounded-3xl border border-stone-800 bg-stone-900 p-6 shadow-float sm:p-8">
            <h2 id="timeup-title" class="text-xl font-bold text-stone-100">{{ tr('take.timeUp') }}</h2>
            @if (submitError()) {
              <p class="mt-3 text-sm leading-relaxed text-[rgb(var(--status-amber))]" role="alert" data-testid="attempt-submit-error">{{ tr('take.submitFailed') }}</p>
              <button type="button" class="btn-primary mt-5" cdkFocusInitial (click)="submit()" data-testid="attempt-submit-again">{{ tr('take.submitAgain') }}</button>
            }
          </div>
        </div>
      } @else if (leaving()) {
        <div class="motion-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 p-4 backdrop-blur-sm" data-motion-safe data-testid="attempt-leave">
          <div
            role="alertdialog" aria-modal="true" aria-labelledby="leave-title" aria-describedby="leave-body"
            cdkTrapFocus [cdkTrapFocusAutoCapture]="true" (keydown.escape)="closeLeave()"
            class="motion-modal-in w-full max-w-md rounded-3xl border border-stone-800 bg-stone-900 p-6 shadow-float sm:p-8"
          >
            <h2 id="leave-title" class="text-xl font-bold text-stone-100">{{ tr('take.leave.title') }}</h2>
            <div id="leave-body" class="mt-3 space-y-3 text-sm leading-relaxed text-stone-300">
              <p>{{ tr('take.leave.body') }}</p>
              <p class="flex items-center gap-2 font-semibold text-stone-100" data-testid="leave-time">
                <app-icon name="clock" class="h-4 w-4 text-gold-300" />
                <span>{{ tr('take.leave.timeLeft') }}</span>
                <bdi dir="ltr" class="font-mono tabular-nums">{{ clockText() }}</bdi>
              </p>
            </div>
            <div class="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" class="btn-secondary min-h-11" (click)="leave()" data-testid="leave-go">{{ tr('take.leave.go') }}</button>
              <button type="button" cdkFocusInitial class="btn-primary min-h-11" (click)="closeLeave()" data-testid="leave-stay">{{ tr('take.leave.stay') }}</button>
            </div>
          </div>
        </div>
      } @else if (confirming()) {
        <div class="motion-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 p-4 backdrop-blur-sm" data-motion-safe data-testid="attempt-confirm">
          <div
            role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-body"
            cdkTrapFocus [cdkTrapFocusAutoCapture]="true" (keydown.escape)="closeConfirm()"
            class="motion-modal-in w-full max-w-md rounded-3xl border border-stone-800 bg-stone-900 p-6 shadow-float sm:p-8"
          >
            <h2 id="confirm-title" class="text-xl font-bold text-stone-100">{{ tr('take.confirm.title') }}</h2>
            <div id="confirm-body" class="mt-3 space-y-2 text-sm leading-relaxed text-stone-300">
              <p data-testid="confirm-unanswered">
                @if (store.unanswered() === 0) {
                  {{ tr('take.confirm.allAnswered') }}
                } @else {
                  {{ tr('take.confirm.unanswered', { count: store.unanswered() }) }}
                }
              </p>
              @if (store.flagged().size > 0) {
                <p data-testid="confirm-flagged">{{ tr('take.confirm.flagged', { count: store.flagged().size }) }}</p>
              }
              <p>{{ tr('take.confirm.body') }}</p>
              @if (submitError()) {
                <p class="text-[rgb(var(--status-amber))]" role="alert" data-testid="attempt-submit-error">{{ tr('take.submitFailed') }}</p>
              }
            </div>
            <div class="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" cdkFocusInitial class="btn-secondary min-h-11" [disabled]="submitting()" (click)="closeConfirm()" data-testid="confirm-keep">{{ tr('take.confirm.keep') }}</button>
              <button type="button" class="btn-primary min-h-11" [disabled]="submitting()" (click)="submit()" data-testid="confirm-yes">
                {{ submitting() ? tr('take.confirm.submitting') : tr('take.confirm.submit') }}
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class AttemptPageComponent {
  private readonly router = inject(Router);
  private readonly analytics = inject(AnalyticsService);
  protected readonly language = inject(LanguageService);
  protected readonly store = inject(ExamAttemptStore);
  protected readonly tr = translator('exam', examEn);
  protected readonly noChoices = NO_CHOICES;

  /** The attempt's id, from the route. */
  readonly id = input.required<string>();

  protected readonly phase = signal<'loading' | 'ready' | 'failed'>('loading');
  protected readonly loadError = signal('server');
  /** Loading has taken longer than SLOW_AFTER_MS: the server is probably waking up. */
  protected readonly slow = signal(false);

  protected readonly confirming = signal(false);
  /** The learner asked to leave the page for the site while the clock is running. */
  protected readonly leaving = signal(false);
  protected readonly submitting = signal(false);
  protected readonly submitError = signal(false);

  private slowTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly navList = viewChild<ElementRef<HTMLElement>>('navList');
  private readonly pane = viewChild<ElementRef<HTMLElement>>('pane');

  protected readonly question = computed(() => this.store.questions()[this.store.current()]);
  private readonly remaining = computed(() => this.store.clock()?.remainingMs() ?? Number.POSITIVE_INFINITY);
  protected readonly clockText = computed(() => formatClock(this.remaining()));
  protected readonly urgency = computed(() => (this.remaining() <= RED_UNDER_MS ? 'red' : this.remaining() <= AMBER_UNDER_MS ? 'amber' : 'normal'));
  protected readonly timerClass = computed(() => {
    switch (this.urgency()) {
      case 'red': return 'border-[rgb(var(--status-rose))] text-[rgb(var(--status-rose))]';
      case 'amber': return 'border-[rgb(var(--status-amber))] text-[rgb(var(--status-amber))]';
      default: return 'border-stone-700 text-stone-100';
    }
  });
  protected readonly announcement = computed(() => {
    if (this.store.clock()?.expired()) return '';
    return this.urgency() === 'red' ? this.tr('take.oneMinute') : this.urgency() === 'amber' ? this.tr('take.tenMinutes') : '';
  });
  /** The time is over, by the countdown or because the server said so while saving. */
  protected readonly timeUp = computed(() => this.store.clock()?.expired() === true || this.store.closed() === 'expired');

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.slowTimer));

    effect(() => {
      const id = this.id();
      untracked(() => void this.load(id));
    });

    // The time is over, or the server has graded this attempt already: the exam screen has nothing left to do.
    effect(() => {
      const closed = this.store.closed();
      const expired = this.store.clock()?.expired();
      untracked(() => {
        if (closed === 'graded') void this.openResult(this.id());
        else if (closed === 'expired' || expired) void this.submit();
      });
    });

    // Keep the current question in view in the strip and start each question at its top.
    effect(() => {
      this.store.current();
      const list = this.navList();
      const pane = this.pane();
      untracked(() =>
        queueMicrotask(() => {
          list?.nativeElement.querySelector('[aria-current="true"]')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
          pane?.nativeElement.scrollTo?.({ top: 0 });
        }),
      );
    });
  }

  protected async load(id: string = this.id()): Promise<void> {
    this.phase.set('loading');
    clearTimeout(this.slowTimer);
    this.slow.set(false);
    this.slowTimer = setTimeout(() => this.slow.set(true), SLOW_AFTER_MS);
    try {
      await this.store.load(id);
      this.phase.set('ready');
    } catch (error) {
      const failure = toExamError(error);
      if (failure.code === 'graded' || failure.code === 'expired') {
        await this.openResult(failure.fields['attemptId'] ?? id);
        return;
      }
      this.loadError.set(failure.code);
      this.phase.set('failed');
    } finally {
      clearTimeout(this.slowTimer);
    }
  }

  protected errorText(): string {
    switch (this.loadError()) {
      case 'not_found': return this.tr('take.notFound');
      case 'unauthorized': return this.tr('errors.unauthorized');
      case 'unreachable': return this.tr('errors.unreachable');
      case 'limited': return this.tr('errors.limited');
      default: return this.tr('errors.server');
    }
  }

  protected step(by: number): void {
    this.store.goTo(this.store.current() + by);
  }

  protected isAnswered(position: number): boolean {
    return (this.store.answers().get(position)?.length ?? 0) > 0;
  }

  protected navClass(position: number): string {
    const base = 'relative grid h-11 w-11 place-items-center rounded-lg border text-sm font-semibold tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400';
    const state = this.isAnswered(position) ? 'border-gold-400/60 bg-gold-500/15 text-gold-200' : 'border-stone-700 text-stone-300 hover:bg-stone-800';
    const current = this.store.questions()[this.store.current()]?.position === position ? ' ring-2 ring-gold-400' : '';
    return `${base} ${state}${current}`;
  }

  protected navLabel(position: number): string {
    const parts = [this.tr('take.goTo', { n: position + 1 }), this.tr(this.isAnswered(position) ? 'take.answered' : 'take.unanswered')];
    if (this.store.flagged().has(position)) parts.push(this.tr('take.flagged'));
    return parts.join(', ');
  }

  /** The logo goes home, but not silently while the exam is running: the clock does not stop, so the learner is asked first. */
  protected goHome(): void {
    if (this.phase() === 'ready' && !this.timeUp()) this.leaving.set(true);
    else void this.router.navigateByUrl('/');
  }

  /** Closing or reloading the tab while an answer is still being saved: the browser asks first. */
  protected onBeforeUnload(event: BeforeUnloadEvent): void {
    if (this.store.hasUnsaved() && !this.timeUp()) event.preventDefault();
  }

  /** Any way out of the page (Back, a link, the logo) waits a few seconds at most for answers still being saved. */
  async beforeLeave(): Promise<boolean> {
    if (this.store.hasUnsaved()) await this.store.settle();
    return true;
  }

  protected closeLeave(): void {
    this.leaving.set(false);
  }

  protected leave(): void {
    this.leaving.set(false);
    void this.router.navigateByUrl('/');
  }

  protected closeConfirm(): void {
    if (!this.submitting()) {
      this.confirming.set(false);
      this.submitError.set(false);
    }
  }

  /** Grades the attempt and opens the result. Once it starts, only a failure lets it start again. */
  protected async submit(): Promise<void> {
    if (this.submitting() || this.phase() !== 'ready') return;
    this.submitting.set(true);
    this.submitError.set(false);
    try {
      const result = await this.store.submit();
      this.analytics.track('exam_submitted', 'final-exam');
      await this.openResult(result.attemptId);
    } catch (error) {
      const failure = toExamError(error);
      if (failure.code === 'graded' || failure.code === 'expired') {
        await this.openResult(failure.fields['attemptId'] ?? this.id());
        return;
      }
      this.submitting.set(false);
      this.submitError.set(true);
    }
  }

  private openResult(id: string): Promise<boolean> {
    return this.router.navigate(['/exam', 'result', id], { replaceUrl: true });
  }
}
