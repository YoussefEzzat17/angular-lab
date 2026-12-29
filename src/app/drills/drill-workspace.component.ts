import { ChangeDetectionStrategy, Component, DestroyRef, InjectionToken, Signal, afterNextRender, computed, effect, inject, input, signal, untracked, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AnalyticsService } from '../core/analytics/analytics.service';
import { isolateLatin } from '../core/i18n/bidi';
import { LanguageService } from '../core/i18n/language.service';
import { translator } from '../core/i18n/translator';
import { TOPICS } from '../core/data/topics';
import { FIRE_CONFETTI } from '../core/services/gamification.service';
import { ToastService } from '../core/services/toast.service';
import { IconComponent } from '../shared/icon.component';
import { CodeEditorComponent } from '../workspace/code-editor.component';
import { ConfirmDialogComponent } from '../workspace/confirm-dialog.component';
import { errorPageFor, errorPath } from '../errors/error-index';
import { explainError } from '../workspace/error-explainer';
import { HintLadderComponent } from '../workspace/hint-ladder.component';
import { PreviewPaneComponent } from '../workspace/preview-pane.component';
import { SaveStatusComponent } from '../workspace/save-status.component';
import { SolutionDiffComponent } from '../workspace/solution-diff.component';
import { ProjectFiles } from '../workspace/starters';
import { WORKSPACE_CONFIG, WorkspaceService } from '../workspace/workspace.service';
import { workspaceEn } from '../workspace/workspace.en';
import type { Drill } from './drill';
import { DrillProgressService } from './drill-progress.service';
import { drillSolved } from './drill-rules';
import { ARABIC_DRILLS } from './drills.ar';

/** The drill the page is showing. The page provides it; the workspace's own config below reads it when the project is created. */
export const CURRENT_DRILL = new InjectionToken<Signal<Drill | undefined>>('CURRENT_DRILL');

/** Where a drill's project is saved: its own key, so the lessons' project is never touched. */
export const drillStorageKey = (id: string) => `angular-lab:drill:${id}:v1`;

/** The most Runs the analytics will carry for one drill. */
const MAX_RUNS_SENT = 99;

/**
 * How long a run must stay 'ready' before it counts. The runner reports done once main.ts is imported, before
 * bootstrapApplication settles, and a bootstrap failure (the drill's own error code) is logged after that.
 */
export const SETTLE_MS = 1000;

/**
 * One drill: the report, the checks, the editor and the preview, in a project of its own (the Capstone's pattern).
 * Built like the Build-it page, but the preview explains nothing, and the drill counts as solved only when the
 * checks pass on files that have been run, and that run was clean.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-drill-workspace',
  imports: [
    RouterLink,
    IconComponent,
    CodeEditorComponent,
    ConfirmDialogComponent,
    HintLadderComponent,
    PreviewPaneComponent,
    SaveStatusComponent,
    SolutionDiffComponent,
  ],
  providers: [
    WorkspaceService,
    {
      provide: WORKSPACE_CONFIG,
      useFactory: () => {
        const drill = inject(CURRENT_DRILL)();
        if (!drill) throw new Error('No drill to open');
        return { storageKey: drillStorageKey(drill.id), starter: drill.start };
      },
    },
  ],
  template: `
    <div class="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <nav [attr.aria-label]="tr('breadcrumbAria')">
        <ol class="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-stone-400">
          <li><a routerLink="/drills" class="rounded font-medium text-stone-300 underline-offset-4 hover:text-gold-300 hover:underline">{{ tr('drills.crumb') }}</a></li>
          <li aria-hidden="true"><app-icon name="chevron-right" class="h-3.5 w-3.5 text-stone-600 rtl:-scale-x-100" /></li>
          <li aria-current="page" class="text-stone-200">{{ title() }}</li>
        </ol>
      </nav>

      <h1 class="mt-3 text-2xl font-bold text-stone-100 [text-wrap:balance] sm:text-3xl" data-testid="drill-title">{{ title() }}</h1>

      <section class="mt-4 rounded-2xl border border-stone-800 bg-stone-900 p-5 shadow-card sm:p-6" aria-labelledby="drill-report" [attr.data-trigger-selector]="trigger()?.selector ?? null">
        <h2 id="drill-report" class="text-lg font-bold text-stone-100">{{ tr('drills.reportTitle') }}</h2>
        <p class="mt-2 max-w-[70ch] text-sm text-stone-300">{{ story() }}</p>
        @if (drill().report; as report) {
          @if (report.kind === 'error') {
            <pre class="mt-3 overflow-x-auto whitespace-pre-wrap break-words rounded-xl bg-stone-950 p-3 font-mono text-xs text-rose-300" lang="en" dir="ltr" [attr.aria-label]="tr('drills.errorLabel')" data-testid="drill-error">{{ report.message }}</pre>
            @if (triggerText(); as text) {
              <p class="mt-2 text-sm text-stone-400" data-testid="drill-trigger">{{ text }}</p>
            }
          } @else {
            <p class="mt-3 rounded-xl bg-stone-950 p-3 text-sm text-stone-200" data-testid="drill-behaviour">{{ behaviour() }}</p>
          }
        }
        <p class="mt-3 text-sm font-semibold text-stone-100">{{ tr('drills.job') }}</p>
      </section>

      @if (solved()) {
        <section class="mt-4 rounded-2xl border border-emerald-400/40 bg-emerald-400/10 p-5 sm:p-6" role="status" data-testid="drill-solved">
          <h2 class="text-lg font-bold text-emerald-400">{{ tr('drills.solvedTitle') }}</h2>
          <p class="mt-2 max-w-[70ch] text-sm text-stone-200">{{ cause() }}</p>
          @if (explained(); as help) {
            <p class="mt-2 max-w-[70ch] text-sm text-stone-300">{{ help.means }} {{ help.look }}</p>
          }
          <p class="mt-2 max-w-[70ch] text-sm text-stone-100"><strong>{{ tr('drills.ruleLabel') }}</strong> {{ rule() }}</p>
          @if (errorPage(); as page) {
            <a [routerLink]="page" class="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-gold-300 hover:underline" data-testid="drill-error-page">{{ tr('drills.errorPage') }}</a>
          }
          <p class="mt-2 text-xs text-stone-400">{{ tr('drills.reviewNote') }}</p>
        </section>
      }

      <section class="mt-4 rounded-2xl border border-stone-800 bg-stone-900 p-5 shadow-card sm:p-6" aria-labelledby="drill-checks">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="drill-checks" class="text-lg font-bold text-stone-100">{{ tr('yourTask') }}</h2>
          <p class="text-sm text-stone-400" aria-live="polite" data-testid="drill-progress">{{ tr('checksDone', { done: doneCount(), total: results().length }) }}</p>
        </div>
        <ul class="mt-3 space-y-2">
          @for (check of results(); track $index) {
            <li class="flex items-start gap-3 text-sm" [attr.data-done]="check.ok">
              <span class="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border" [class]="check.ok ? 'border-emerald-400 bg-emerald-400/15 text-emerald-400' : 'border-stone-600'" aria-hidden="true">
                @if (check.ok) { <app-icon name="check" class="h-3 w-3" /> }
              </span>
              <span [class.text-stone-100]="!check.ok" [class.text-stone-400]="check.ok">
                {{ check.label }}<span class="sr-only">{{ check.ok ? tr('doneSr') : tr('notYetSr') }}</span>
              </span>
            </li>
          }
        </ul>
        <p class="mt-3 text-xs text-stone-500">{{ tr('ticksHint') }}</p>

        <div class="mt-4 flex flex-wrap gap-2">
          <button type="button" (click)="toggleHint()" [attr.aria-expanded]="showHint()" class="min-h-11 rounded-xl border border-stone-700 px-4 text-sm font-semibold text-stone-200 transition hover:bg-stone-800" data-testid="hint-toggle">
            {{ showHint() ? tr('hideHint') : tr('showHint') }}
          </button>
          <button type="button" (click)="toggleSolution()" [attr.aria-expanded]="showSolution()" [attr.aria-disabled]="unlocked() ? null : 'true'" [class.opacity-60]="!unlocked()" class="min-h-11 rounded-xl border border-stone-700 px-4 text-sm font-semibold text-stone-200 transition hover:bg-stone-800" data-testid="solution-toggle">
            {{ showSolution() ? tr('hideSolution') : tr('showSolution') }}
          </button>
          <button type="button" (click)="toggleCompare()" [attr.aria-pressed]="comparing()" [attr.aria-disabled]="unlocked() ? null : 'true'" [class.opacity-60]="!unlocked()" class="min-h-11 rounded-xl border border-gold-400/50 px-4 text-sm font-semibold text-gold-300 transition hover:bg-stone-800" data-testid="compare-toggle">
            {{ comparing() ? tr('compareOff') : tr('compare') }}
          </button>
        </div>
        @if (!unlocked()) {
          <p class="mt-2 text-xs text-stone-400" data-testid="solution-locked">{{ tr('ladder.solutionLocked') }}</p>
        }
        @if (showHint()) {
          <div class="mt-3 rounded-xl border border-stone-800 bg-stone-950 p-3 text-sm text-stone-300" data-testid="hint">
            <app-hint-ladder
              [rung]="rung()" [lessonLink]="lessonLink()" [lessonTitle]="lessonTitle()" [nudge]="nudge()"
              [hint]="hint()" [startWith]="startWithLine()" [guess]="guess()"
              (next)="openNextHint()" (guessChange)="guess.set($event)"
            />
          </div>
        }
        @if (showSolution()) {
          <div class="mt-3 space-y-3" data-testid="solution">
            <p class="text-xs text-stone-400">{{ tr('oneWay') }}</p>
            @if (comparing()) {
              <p class="text-xs text-stone-400" data-testid="compare-note">{{ tr('compareNote') }}</p>
            }
            @for (entry of solutionFiles(); track entry.path) {
              <div class="overflow-hidden rounded-xl border border-stone-800">
                <p class="border-b border-stone-800 bg-stone-950 px-3 py-2 font-mono text-xs font-semibold text-stone-300" lang="en" dir="ltr">{{ entry.path }}</p>
                @if (comparing()) {
                  <app-solution-diff [mine]="workspace.files()[entry.path] ?? ''" [solution]="entry.code" />
                } @else {
                  <pre class="overflow-x-auto bg-stone-950 p-3 text-xs leading-relaxed text-stone-200" lang="en" dir="ltr"><code>{{ entry.code }}</code></pre>
                }
              </div>
            }
          </div>
        }
      </section>

      <div class="mt-4 flex flex-wrap items-center gap-2">
        <div class="flex flex-wrap gap-1" role="tablist" [attr.aria-label]="tr('taskFilesAria')">
          @for (path of drill().files; track path) {
            <button
              type="button" role="tab" [attr.aria-selected]="path === workspace.active()" (click)="workspace.select(path)"
              class="flex min-h-11 items-center gap-2 rounded-xl px-3 font-mono text-xs transition"
              [class.file-on]="path === workspace.active()" [class.file-off]="path !== workspace.active()" [attr.data-testid]="'drill-file-' + path"
            >
              <app-icon name="file" class="h-4 w-4" />
              <span lang="en" dir="ltr">{{ path }}</span>
            </button>
          }
        </div>
        <app-save-status />
        <div class="ms-auto flex items-center gap-2">
          @if (stale()) { <span class="hidden text-xs font-semibold text-gold-300 sm:inline" data-testid="stale-hint">{{ tr('previewStale') }}</span> }
          <button type="button" (click)="startOverOpen.set(true)" class="min-h-11 rounded-xl border border-stone-700 px-3 text-sm font-semibold text-stone-200 transition hover:bg-stone-800" data-testid="start-over">{{ tr('drills.startOver') }}</button>
          <button type="button" (click)="run()" class="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white transition hover:bg-gold-solid-hover" data-testid="run">
            <app-icon name="play" class="h-4 w-4" />
            {{ tr('run') }}
          </button>
        </div>
      </div>

      <!-- Code on the left and preview on the right in both languages: the editor is left to right. -->
      <div class="mt-3 grid gap-3 lg:grid-cols-2" dir="ltr">
        <section class="theme-dark-scope h-80 overflow-hidden rounded-xl border border-stone-800 lg:h-[30rem]" [attr.aria-label]="tr('editorAria')">
          <app-code-editor [path]="workspace.active()" [value]="workspace.activeContent()" [paths]="workspace.paths()" [files]="workspace.files()" (valueChange)="workspace.edit($event.path, $event.value)" (run)="run()" />
        </section>
        <section class="theme-dark-scope h-80 lg:h-[30rem]" [attr.dir]="language.dir()" [attr.aria-label]="tr('previewAria')">
          <app-preview-pane [drill]="true" />
        </section>
      </div>
    </div>

    @if (startOverOpen()) {
      <app-confirm-dialog [title]="tr('drills.startOverTitle')" [message]="tr('drills.startOverBody')" [confirmLabel]="tr('drills.startOver')" (confirmed)="startOver()" (cancelled)="startOverOpen.set(false)" />
    }
  `,
  styles: `
    .file-on { background: rgb(var(--card-surface)); color: rgb(var(--gold-300)); }
    .file-off { color: rgb(var(--stone-300)); }
    .file-off:hover { background: rgb(var(--stone-800)); }
  `,
})
export class DrillWorkspaceComponent {
  protected readonly tr = translator('workspace', workspaceEn);

  readonly drill = input.required<Drill>();

  protected readonly workspace = inject(WorkspaceService);
  protected readonly language = inject(LanguageService);
  private readonly drills = inject(DrillProgressService);
  private readonly analytics = inject(AnalyticsService);
  private readonly toast = inject(ToastService);
  private readonly fireConfetti = inject(FIRE_CONFETTI);

  private readonly arabic = computed(() => (this.language.lang() === 'ar' ? ARABIC_DRILLS[this.drill().id] : undefined));
  protected readonly title = computed(() => this.arabic()?.title ?? this.drill().title);
  protected readonly story = computed(() => this.arabic()?.story ?? this.drill().story);
  protected readonly behaviour = computed(() => {
    const report = this.drill().report;
    return report.kind === 'behaviour' ? (this.arabic()?.behaviour ?? report.text) : '';
  });
  protected readonly trigger = computed(() => {
    const report = this.drill().report;
    return report.kind === 'error' ? report.trigger : undefined;
  });
  protected readonly triggerText = computed(() => (this.trigger() ? (this.arabic()?.trigger ?? this.trigger()!.text) : null));
  protected readonly nudge = computed(() => this.arabic()?.nudge ?? this.drill().nudge);
  protected readonly hint = computed(() => this.arabic()?.hint ?? this.drill().hint);
  protected readonly cause = computed(() => this.arabic()?.cause ?? this.drill().cause);
  protected readonly rule = computed(() => this.arabic()?.rule ?? this.drill().rule);

  /** The explainer's reading of the error, shown only once the drill is solved (it would give the answer away before). */
  protected readonly explained = computed(() => {
    const report = this.drill().report;
    if (report.kind !== 'error') return null;
    const lang = this.language.lang();
    const help = explainError(report.message, lang);
    return help && lang === 'ar' ? { ...help, means: isolateLatin(help.means), look: isolateLatin(help.look) } : help;
  });

  /** The full page about the drill's error, shown with the explanation once the drill is solved. */
  protected readonly errorPage = computed(() => {
    const code = this.explained()?.code;
    return code && errorPageFor(code) ? errorPath(code, this.language.lang()) : null;
  });

  protected readonly solved = computed(() => this.drills.isSolved(this.drill().id));

  protected readonly results = computed(() => {
    const files = this.workspace.files();
    const ar = this.arabic();
    return this.drill().checks.map((c, i) => ({ label: ar?.checks[i] ?? c.label, ok: c.passes(files) }));
  });
  protected readonly nextIndex = computed(() => this.results().findIndex((r) => !r.ok));
  protected readonly doneCount = computed(() => this.results().filter((r) => r.ok).length);
  protected readonly allDone = computed(() => this.results().length > 0 && this.doneCount() === this.results().length);
  protected readonly startWithLine = computed(() => {
    const next = this.results()[this.nextIndex()];
    return next ? `${this.tr('startWith')} ${next.label}` : null;
  });

  // The hint ladder is local to this visit: nothing about it is stored or sent.
  protected readonly rung = signal(0);
  protected readonly guess = signal('');
  protected readonly unlocked = computed(() => this.rung() >= 3);
  protected readonly lessonLink = computed(() => ['/learn', this.drill().topicId, this.drill().lessonSection]);
  protected readonly lessonTitle = computed(() => {
    const d = this.drill();
    const section = TOPICS.find((t) => t.id === d.topicId)?.sections.find((s) => s.id === d.lessonSection);
    return section ? this.language.sectionTitle(d.topicId, section.id, section.title) : '';
  });
  protected readonly solutionFiles = computed(() => Object.entries(this.drill().solution).map(([path, code]) => ({ path, code })));

  protected readonly showHint = signal(false);
  protected readonly showSolution = signal(false);
  protected readonly compare = signal(false);
  protected readonly comparing = computed(() => this.showSolution() && this.compare());
  protected readonly startOverOpen = signal(false);

  private readonly preview = viewChild(PreviewPaneComponent);
  private readonly lastRun = signal<ProjectFiles | null>(null);
  /** True when the preview shows a run of the files as they are now. */
  private readonly fresh = computed(() => this.lastRun() !== null && this.lastRun() === this.workspace.files());
  protected readonly stale = computed(() => this.lastRun() !== null && !this.fresh());
  /** The files of the run that has stayed ready for SETTLE_MS (null while a run is starting or still settling). */
  private readonly settled = signal<ProjectFiles | null>(null);
  private readonly settledFresh = computed(() => this.settled() !== null && this.settled() === this.workspace.files());
  private settleTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.settleTimer));

    // A run counts once it has been ready for SETTLE_MS; every new run (or a status change) starts the wait again.
    effect(() => {
      const pane = this.preview();
      const run = this.lastRun();
      const status = pane?.status();
      untracked(() => {
        clearTimeout(this.settleTimer);
        this.settled.set(null);
        if (status === 'ready' && run) this.settleTimer = setTimeout(() => this.settled.set(run), SETTLE_MS);
      });
    });

    // The first time the drill is solved: remember it, tell the analytics (with the Runs it took), celebrate once.
    effect(() => {
      const pane = this.preview();
      if (!pane) return;
      const drill = this.drill();
      const solved = drillSolved({
        checksPass: this.allDone(),
        fresh: this.settledFresh(),
        status: pane.status(),
        error: pane.error(),
        lines: pane.lines(),
        code: drill.report.kind === 'error' ? drill.report.code : null,
      });
      if (!solved) return;
      untracked(() => {
        if (!this.drills.markSolved(drill.id)) return;
        this.analytics.track('drill_solved', drill.id, undefined, String(Math.min(this.drills.runs(drill.id), MAX_RUNS_SENT)));
        this.fireConfetti();
        this.toast.success(this.tr('drills.toastTitle'), this.tr('drills.toastBody'));
      });
    });

    afterNextRender(() => {
      const drill = this.drill();
      this.analytics.track('drill_opened', drill.id);
      this.workspace.select(drill.files.includes(this.workspace.active()) ? this.workspace.active() : drill.files[0]);
      this.run(false);
    });
  }

  /** byLearner is false for the run the page does by itself on opening: it is not counted. */
  protected run(byLearner = true): void {
    const pane = this.preview();
    if (!pane) return;
    if (byLearner) this.drills.countRun(this.drill().id);
    this.workspace.flush();
    const files = this.workspace.files();
    this.lastRun.set(files);
    pane.run(files, 'app');
  }

  protected openNextHint(): void {
    this.rung.update((rung) => Math.min(3, rung + 1));
  }

  /** The hint and the solution take turns: opening one closes the other. */
  protected toggleHint(): void {
    this.showHint.set(!this.showHint());
    if (this.showHint()) {
      this.showSolution.set(false);
      this.compare.set(false);
    }
  }

  protected toggleSolution(): void {
    if (!this.unlocked()) return;
    this.showSolution.set(!this.showSolution());
    this.compare.set(false);
    if (this.showSolution()) this.showHint.set(false);
  }

  /** Compare opens the solution panel when it is closed, so one click is enough from the start. */
  protected toggleCompare(): void {
    if (!this.unlocked()) return;
    if (this.comparing()) {
      this.compare.set(false);
      return;
    }
    this.showSolution.set(true);
    this.compare.set(true);
    this.showHint.set(false);
  }

  protected startOver(): void {
    this.startOverOpen.set(false);
    this.workspace.reset();
    this.workspace.select(this.drill().files[0]);
  }
}
