import { ChangeDetectionStrategy, Component, afterNextRender, computed, effect, inject, input, signal, untracked, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AnalyticsService } from '../core/analytics/analytics.service';
import { TOPIC_GROUPS, TOPICS } from '../core/data/topics';
import { DataTextPipe } from '../core/i18n/data-text.pipe';
import { LanguageService } from '../core/i18n/language.service';
import { TopicTextPipe } from '../core/i18n/topic-text.pipe';
import { translator } from '../core/i18n/translator';
import type { TopicId } from '../core/models/learning.models';
import { FIRE_CONFETTI } from '../core/services/gamification.service';
import { ProgressService } from '../core/services/progress.service';
import { ToastService } from '../core/services/toast.service';
import { IconComponent } from '../shared/icon.component';
import { LessonTabsComponent } from '../learn/player/lesson-tabs.component';
import { ARABIC_TASKS, hasArabicTask } from './arabic-tasks';
import { BuildProgressService } from './build-progress.service';
import { CodeEditorComponent } from './code-editor.component';
import { ConfirmDialogComponent } from './confirm-dialog.component';
import { HintLadderComponent } from './hint-ladder.component';
import { HintLadderService } from './hint-ladder.service';
import { PreviewPaneComponent } from './preview-pane.component';
import { SaveStatusComponent } from './save-status.component';
import { SolutionDiffComponent } from './solution-diff.component';
import { ProjectFiles } from './starters';
import { taskFor } from './topic-tasks';
import { WorkspaceService } from './workspace.service';
import { workspaceEn } from './workspace.en';

/**
 * The "Build it" page of a lesson: a short task, a checklist that ticks as the learner writes, and an editor with a live
 * preview. It edits the same project as /workspace, so what is built here carries into the next lesson.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-task-page',
  imports: [
    RouterLink,
    IconComponent,
    CodeEditorComponent,
    ConfirmDialogComponent,
    HintLadderComponent,
    PreviewPaneComponent,
    SaveStatusComponent,
    SolutionDiffComponent,
    TopicTextPipe,
    DataTextPipe,
    LessonTabsComponent,
  ],
  template: `
    @if (task(); as t) {
      <div class="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <nav [attr.aria-label]="tr('breadcrumbAria')">
          <ol class="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-stone-400">
            <li>{{ groupTitle() | data: 'groups' : topic()!.group }}</li>
            <li aria-hidden="true"><app-icon name="chevron-right" class="h-3.5 w-3.5 text-stone-600 rtl:-scale-x-100" /></li>
            <li><a [routerLink]="['/learn', topicId()]" class="rounded font-medium text-stone-300 underline-offset-4 hover:text-gold-300 hover:underline">{{ topicTitle() | topicText: topicId() }}</a></li>
            <li aria-hidden="true"><app-icon name="chevron-right" class="h-3.5 w-3.5 text-stone-600 rtl:-scale-x-100" /></li>
            <li aria-current="page" class="text-stone-200">{{ tr('buildIt') }}</li>
          </ol>
        </nav>

        <div [attr.lang]="pinEnglish() ? 'en' : null" [attr.dir]="pinEnglish() ? 'ltr' : null">
          <h1 class="mt-3 text-2xl font-bold text-stone-100 [text-wrap:balance] sm:text-3xl" data-testid="task-title">{{ displayTitle() }}</h1>
          <p class="mt-2 max-w-[60ch] text-sm text-stone-400">{{ displayIntro() }}</p>
        </div>

        <!-- The lesson's tab row, as on its section pages, with Build it as the current tab. -->
        <app-lesson-tabs [topicId]="topicId()" active="build" />

        @if (kept().length) {
          <p class="mt-4 max-w-[70ch] rounded-xl border border-stone-800 bg-stone-900 px-4 py-3 text-sm text-stone-300" role="note" data-testid="kept-note">
            {{ tr('keptVersion', { paths: kept().join(', ') }) }}
          </p>
        }

        <section class="mt-5 rounded-2xl border border-stone-800 bg-stone-900 p-5 shadow-card sm:p-6" aria-labelledby="task-steps">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="task-steps" class="text-lg font-bold text-stone-100">{{ tr('yourTask') }}</h2>
            <p class="text-sm text-stone-400" aria-live="polite" data-testid="task-progress">{{ tr('checksDone', { done: doneCount(), total: t.checks.length }) }}</p>
          </div>
          <ul class="mt-3 space-y-2" [attr.lang]="pinEnglish() ? 'en' : null" [attr.dir]="pinEnglish() ? 'ltr' : null">
            @for (check of results(); track $index) {
              <li class="flex items-start gap-3 text-sm" [attr.data-done]="check.ok">
                <span class="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border" [class]="check.ok ? 'border-emerald-400 bg-emerald-400/15 text-emerald-400' : 'border-stone-600'" aria-hidden="true">
                  @if (check.ok) { <app-icon name="check" class="h-3 w-3" /> }
                </span>
                <span [class.text-stone-100]="!check.ok" [class.text-stone-400]="check.ok">
                  {{ check.label }}<span class="sr-only">{{ check.ok ? tr('doneSr') : tr('notYetSr') }}</span>
                  @if ($index === nextIndex()) {
                    <span class="ms-2 inline-block rounded-full border border-gold-400/60 px-2 text-xs font-semibold text-gold-300" data-testid="next-check">{{ tr('nextStep') }}</span>
                  }
                </span>
              </li>
            }
          </ul>
          <p class="mt-3 text-xs text-stone-500">{{ tr('ticksHint') }}</p>

          @if (allDone()) {
            <p class="mt-4 rounded-xl border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm font-semibold text-emerald-400" role="status" data-testid="task-complete">
              {{ tr('taskCompleteBanner') }}
            </p>
            @if (stale()) {
              <p class="mt-2 rounded-xl border border-gold-400/40 bg-gold-500/10 px-4 py-3 text-sm text-gold-200" role="status" data-testid="run-prompt">
                {{ tr('stalePrompt') }}
              </p>
            }
          }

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
            <a routerLink="/workspace" class="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-gold-300 hover:underline">{{ tr('openProject') }}</a>
          </div>
          @if (!unlocked()) {
            <p class="mt-2 text-xs text-stone-400" data-testid="solution-locked" [attr.lang]="pinEnglish() ? 'en' : null" [attr.dir]="pinEnglish() ? 'ltr' : null">{{ pinEnglish() ? 'Open hint 3 first' : tr('ladder.solutionLocked') }}</p>
          }
          @if (showHint()) {
            <div class="mt-3 rounded-xl border border-stone-800 bg-stone-950 p-3 text-sm text-stone-300" data-testid="hint" [attr.lang]="pinEnglish() ? 'en' : null" [attr.dir]="pinEnglish() ? 'ltr' : null">
              <app-hint-ladder
                [rung]="ladderRung()" [lessonLink]="lessonLink()" [lessonTitle]="lessonTitle()" [nudge]="displayNudge()"
                [hint]="displayHint()" [startWith]="startWithLine()" [guess]="ladder.guess(topicId())" [english]="pinEnglish()"
                (next)="openNextHint()" (guessChange)="ladder.setGuess(topicId(), $event)"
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
            @for (path of t.files; track path) {
              <button
                type="button" role="tab" [attr.aria-selected]="path === workspace.active()" (click)="workspace.select(path)"
                class="flex min-h-11 items-center gap-2 rounded-xl px-3 font-mono text-xs transition"
                [class.file-on]="path === workspace.active()" [class.file-off]="path !== workspace.active()" [attr.data-testid]="'task-file-' + path"
              >
                <app-icon name="file" class="h-4 w-4" />
                <span lang="en" dir="ltr">{{ path }}</span>
              </button>
            }
          </div>
          <app-save-status />
          <div class="ms-auto flex items-center gap-2">
            @if (stale()) { <span class="hidden text-xs font-semibold text-gold-300 sm:inline" data-testid="stale-hint">{{ tr('previewStale') }}</span> }
            <button type="button" (click)="askResetFile()" class="min-h-11 rounded-xl border border-stone-700 px-3 text-sm font-semibold text-stone-200 transition hover:bg-stone-800" data-testid="reset-file">{{ tr('resetFile') }}</button>
            <button type="button" (click)="run()" class="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white transition hover:bg-gold-solid-hover" data-testid="run">
              <app-icon name="play" class="h-4 w-4" />
              {{ t.mode === 'tests' ? tr('runTests') : tr('run') }}
            </button>
          </div>
        </div>

        <!-- Code on the left and preview on the right in both languages: the editor is left to right. -->
        <div class="mt-3 grid gap-3 lg:grid-cols-2" dir="ltr">
          <section class="theme-dark-scope h-80 overflow-hidden rounded-xl border border-stone-800 lg:h-[30rem]" [attr.aria-label]="tr('editorAria')">
            <app-code-editor [path]="workspace.active()" [value]="workspace.activeContent()" [paths]="workspace.paths()" [files]="workspace.files()" (valueChange)="workspace.edit($event.path, $event.value)" (run)="run()" />
          </section>
          <section class="theme-dark-scope h-80 lg:h-[30rem]" [attr.dir]="language.dir()" [attr.aria-label]="tr('previewAria')">
            <app-preview-pane />
          </section>
        </div>
      </div>

      <nav class="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pb-10 sm:px-6" [attr.aria-label]="tr('whereNextAria')">
        <a [routerLink]="['/learn', topicId()]" class="inline-flex min-h-11 items-center rounded-xl border border-stone-700 px-4 text-sm font-semibold text-stone-200 transition hover:bg-stone-800" data-testid="back-to-lesson">{{ tr('backLesson') }}</a>
        @if (quizUnlocked()) {
          <a [routerLink]="['/learn', topicId(), 'quiz']" class="inline-flex min-h-11 items-center rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white transition hover:bg-gold-solid-hover" data-testid="take-quiz">{{ tr('takeQuiz') }}</a>
        } @else {
          <p class="text-sm text-stone-400" data-testid="quiz-locked-note">{{ tr('quizLocked') }}</p>
        }
      </nav>

      @if (confirm(); as c) {
        <app-confirm-dialog [title]="c.title" [message]="c.message" [confirmLabel]="c.confirmLabel" (confirmed)="accept()" (cancelled)="confirm.set(null)" />
      }
    } @else {
      <p class="p-6 text-stone-300">{{ tr('noTask') }}</p>
    }
  `,
  styles: `
    .file-on { background: rgb(var(--card-surface)); color: rgb(var(--gold-300)); }
    .file-off { color: rgb(var(--stone-300)); }
    .file-off:hover { background: rgb(var(--stone-800)); }
  `,
})
export class TaskPageComponent {
  protected readonly tr = translator('workspace', workspaceEn);

  /** Set from the route's data. */
  readonly topicId = input.required<TopicId>();

  protected readonly workspace = inject(WorkspaceService);
  protected readonly language = inject(LanguageService);
  private readonly build = inject(BuildProgressService);
  private readonly analytics = inject(AnalyticsService);
  protected readonly ladder = inject(HintLadderService);
  private readonly progress = inject(ProgressService);
  private readonly toast = inject(ToastService);
  private readonly fireConfetti = inject(FIRE_CONFETTI);
  protected readonly task = computed(() => taskFor(this.topicId()));
  protected readonly topic = computed(() => TOPICS.find((t) => t.id === this.topicId()));
  protected readonly topicTitle = computed(() => this.topic()?.title ?? '');
  protected readonly groupTitle = computed(() => TOPIC_GROUPS.find((g) => g.id === this.topic()?.group)?.title ?? '');
  /** Pin the English task prose as a whole group until Arabic copy exists. */
  protected readonly pinEnglish = computed(
    () => this.language.lang() === 'ar' && !hasArabicTask(this.topicId()),
  );
  private readonly arabicCopy = computed(() =>
    this.language.lang() === 'ar' ? ARABIC_TASKS[this.topicId()] : undefined,
  );
  protected readonly displayTitle = computed(() => this.arabicCopy()?.title ?? this.task()?.title ?? '');
  protected readonly displayIntro = computed(() => this.arabicCopy()?.intro ?? this.task()?.intro ?? '');
  protected readonly displayHint = computed(() => this.arabicCopy()?.hint ?? this.task()?.hint ?? '');
  protected readonly displayNudge = computed(() => this.arabicCopy()?.nudge ?? this.task()?.nudge ?? '');
  protected readonly ladderRung = computed(() => this.ladder.rung(this.topicId()));
  protected readonly unlocked = computed(() => this.ladder.solutionUnlocked(this.topicId()));
  /** Rung 1 links to the section of the lesson that teaches this task. */
  protected readonly lessonLink = computed(() => ['/learn', this.topicId(), this.task()?.lessonSection ?? '']);
  protected readonly lessonTitle = computed(() => {
    const section = this.topic()?.sections.find((s) => s.id === this.task()?.lessonSection);
    if (!section) return '';
    return this.pinEnglish() ? section.title : this.language.sectionTitle(this.topicId(), section.id, section.title);
  });
  /** "Start with: <first failing check>", or null when every check passes. */
  protected readonly startWithLine = computed(() => {
    const next = this.results()[this.nextIndex()];
    return next ? `${this.pinEnglish() ? 'Start with:' : this.tr('startWith')} ${next.label}` : null;
  });

  /** Files of this lesson's starter that were not applied because the learner had changed them. */
  protected readonly kept = signal<readonly string[]>([]);
  protected readonly showHint = signal(false);
  protected readonly showSolution = signal(false);
  /** In the solution panel: show the learner's file against the solution, line by line. */
  protected readonly compare = signal(false);
  protected readonly comparing = computed(() => this.showSolution() && this.compare());

  /** Opens the next hint and tells the analytics, with the guess (never its text) when hint 2 opens. */
  protected openNextHint(): void {
    const id = this.topicId();
    const before = this.ladder.rung(id);
    const after = this.ladder.openNext(id);
    if (after === before) return;
    this.analytics.track('hint_step', id, undefined, String(after));
    if (after === 2 && this.ladder.guess(id).trim()) this.analytics.track('guess_written', id);
  }

  /** The first time the solution is shown on this page load, for the analytics. */
  private readonly solutionReported = new Set<string>();

  /** The hint and the solution take turns: opening one closes the other, so the page never holds both. */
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
    this.reportSolution();
  }

  private reportSolution(): void {
    const id = this.topicId();
    if (!this.showSolution() || this.solutionReported.has(id)) return;
    this.solutionReported.add(id);
    this.analytics.track('solution_revealed', id);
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
    this.reportSolution();
    this.analytics.track('compare_used', this.topicId());
  }
  protected readonly confirm = signal<{ title: string; message: string; confirmLabel: string; action: () => void } | null>(null);

  protected readonly results = computed(() => {
    const files = this.workspace.files();
    const ar = this.arabicCopy();
    return (this.task()?.checks ?? []).map((c, i) => ({
      label: ar?.checks[i] ?? c.label,
      ok: c.passes(files),
    }));
  });
  /** The first check that is not done yet: the step to take next. -1 when every check passes. */
  protected readonly nextIndex = computed(() => this.results().findIndex((r) => !r.ok));
  protected readonly doneCount = computed(() => this.results().filter((r) => r.ok).length);
  protected readonly allDone = computed(() => this.results().length > 0 && this.doneCount() === this.results().length);
  protected readonly quizUnlocked = computed(() => this.progress.allSectionsDone(this.topicId()));
  protected readonly solutionFiles = computed(() => Object.entries(this.task()?.solution ?? {}).map(([path, code]) => ({ path, code })));

  private readonly preview = viewChild(PreviewPaneComponent);
  private readonly lastRun = signal<ProjectFiles | null>(null);
  protected readonly stale = computed(() => this.lastRun() !== null && this.lastRun() !== this.workspace.files());

  constructor() {
    // The first time every check passes, celebrate once and remember it, so the lesson list can show a tick.
    effect(() => {
      if (!this.allDone()) return;
      const id = this.topicId();
      untracked(() => {
        if (!this.build.markBuilt(id)) return;
        this.analytics.track('build_done', id);
        this.fireConfetti();
        this.toast.success(this.tr('toastDoneTitle'), this.tr('toastDoneBody'));
      });
    });

    afterNextRender(() => {
      const task = this.task();
      if (!task) return;
      this.build.markSeen(this.topicId());
      this.kept.set(this.workspace.applyCheckpoint(task.checkpoint).kept);
      this.workspace.select(task.files.includes(this.workspace.active()) ? this.workspace.active() : task.files[0]);
      this.run(false);
    });
  }

  /** byLearner is false for the run the page does by itself on opening, which says nothing about the learner. */
  protected run(byLearner = true): void {
    const pane = this.preview();
    if (!pane) return;
    if (byLearner) this.analytics.editorRun(this.topicId());
    this.workspace.flush();
    const files = this.workspace.files();
    this.lastRun.set(files);
    pane.run(files, this.task()?.mode ?? 'app');
    // Only the first failing check, and only for a Run the learner pressed (not the automatic one on opening).
    if (byLearner && this.nextIndex() >= 0) this.analytics.checkFailed(this.topicId(), this.nextIndex());
  }

  protected askResetFile(): void {
    const path = this.workspace.active();
    const starter = this.task()?.checkpoint[path] ?? undefined;
    // Nothing of the learner's to lose when the file already is the starter version.
    if (this.workspace.files()[path] === (starter ?? this.workspace.baseOf(path))) return;
    this.confirm.set({
      title: this.tr('resetFileTitle', { path }),
      message: this.tr('resetTaskBody', { path }),
      confirmLabel: this.tr('resetFileConfirm'),
      action: () => this.workspace.resetFile(path, this.task()?.checkpoint[path]),
    });
  }

  protected accept(): void {
    const pending = this.confirm();
    this.confirm.set(null);
    pending?.action();
  }
}
