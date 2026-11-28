import { ChangeDetectionStrategy, Component, afterNextRender, computed, effect, inject, input, signal, untracked, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TOPIC_GROUPS, TOPICS } from '../core/data/topics';
import type { TopicId } from '../core/models/learning.models';
import { FIRE_CONFETTI } from '../core/services/gamification.service';
import { ProgressService } from '../core/services/progress.service';
import { ToastService } from '../core/services/toast.service';
import { IconComponent } from '../shared/icon.component';
import { BuildProgressService } from './build-progress.service';
import { CodeEditorComponent } from './code-editor.component';
import { ConfirmDialogComponent } from './confirm-dialog.component';
import { PreviewPaneComponent } from './preview-pane.component';
import { SaveStatusComponent } from './save-status.component';
import { ProjectFiles } from './starters';
import { taskFor } from './topic-tasks';
import { WorkspaceService } from './workspace.service';

/**
 * The "Build it" page of a lesson: a short task, a checklist that ticks as the learner writes, and an editor with a live
 * preview. It edits the same project as /workspace, so what is built here carries into the next lesson.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-task-page',
  standalone: true,
  imports: [RouterLink, IconComponent, CodeEditorComponent, ConfirmDialogComponent, PreviewPaneComponent, SaveStatusComponent],
  template: `
    @if (task(); as t) {
      <div class="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <nav aria-label="Breadcrumb">
          <ol class="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-stone-400">
            <li>{{ groupTitle() }}</li>
            <li aria-hidden="true"><app-icon name="chevron-right" class="h-3.5 w-3.5 text-stone-600" /></li>
            <li><a [routerLink]="['/learn', topicId()]" class="rounded font-medium text-stone-300 underline-offset-4 hover:text-gold-300 hover:underline">{{ topicTitle() }}</a></li>
            <li aria-hidden="true"><app-icon name="chevron-right" class="h-3.5 w-3.5 text-stone-600" /></li>
            <li aria-current="page" class="text-stone-200">Build it</li>
          </ol>
        </nav>

        <h1 class="mt-3 text-2xl font-bold text-stone-100 [text-wrap:balance] sm:text-3xl" data-testid="task-title">{{ t.title }}</h1>
        <p class="mt-2 max-w-[60ch] text-sm text-stone-400">{{ t.intro }}</p>

        @if (kept().length) {
          <p class="mt-4 max-w-[70ch] rounded-xl border border-stone-800 bg-stone-900 px-4 py-3 text-sm text-stone-300" role="note" data-testid="kept-note">
            We kept your own version of {{ kept().join(', ') }}. If the preview does not look the way this task expects, select that file and press Reset file to get the lesson's starter version.
          </p>
        }

        <section class="mt-5 rounded-2xl border border-stone-800 bg-stone-900 p-5 shadow-card sm:p-6" aria-labelledby="task-steps">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="task-steps" class="text-lg font-bold text-stone-100">Your task</h2>
            <p class="text-sm text-stone-400" aria-live="polite" data-testid="task-progress">{{ doneCount() }} of {{ t.checks.length }} done</p>
          </div>
          <ul class="mt-3 space-y-2">
            @for (check of results(); track check.label) {
              <li class="flex items-start gap-3 text-sm" [attr.data-done]="check.ok">
                <span class="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border" [class]="check.ok ? 'border-emerald-400 bg-emerald-400/15 text-emerald-400' : 'border-stone-600'" aria-hidden="true">
                  @if (check.ok) { <app-icon name="check" class="h-3 w-3" /> }
                </span>
                <span [class.text-stone-100]="!check.ok" [class.text-stone-400]="check.ok">
                  {{ check.label }}<span class="sr-only">{{ check.ok ? ' (done)' : ' (not yet)' }}</span>
                </span>
              </li>
            }
          </ul>
          <p class="mt-3 text-xs text-stone-500">The ticks come from a quick look at your code. Press Run to see it work.</p>

          @if (allDone()) {
            <p class="mt-4 rounded-xl border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm font-semibold text-emerald-400" role="status" data-testid="task-complete">
              Task complete. Your project now has this lesson's code, and the next lesson builds on it.
            </p>
            @if (stale()) {
              <p class="mt-2 rounded-xl border border-gold-400/40 bg-gold-500/10 px-4 py-3 text-sm text-gold-200" role="status" data-testid="run-prompt">
                The ticks come from reading your code. The preview is still showing the code from the last run, so press Run to see this working.
              </p>
            }
          }

          <div class="mt-4 flex flex-wrap gap-2">
            <button type="button" (click)="showHint.set(!showHint())" [attr.aria-expanded]="showHint()" class="min-h-11 rounded-xl border border-stone-700 px-4 text-sm font-semibold text-stone-200 transition hover:bg-stone-800" data-testid="hint-toggle">
              {{ showHint() ? 'Hide hint' : 'Show a hint' }}
            </button>
            <button type="button" (click)="showSolution.set(!showSolution())" [attr.aria-expanded]="showSolution()" class="min-h-11 rounded-xl border border-stone-700 px-4 text-sm font-semibold text-stone-200 transition hover:bg-stone-800" data-testid="solution-toggle">
              {{ showSolution() ? 'Hide the solution' : 'Show the solution' }}
            </button>
            <a routerLink="/workspace" class="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-gold-300 hover:underline">Open the whole project</a>
          </div>
          @if (showHint()) {
            <p class="mt-3 rounded-xl border border-stone-800 bg-stone-950 p-3 text-sm text-stone-300" data-testid="hint">{{ t.hint }}</p>
          }
          @if (showSolution()) {
            <div class="mt-3 space-y-3" data-testid="solution">
              <p class="text-xs text-stone-400">One way to do it. Try first, then compare.</p>
              @for (entry of solutionFiles(); track entry.path) {
                <div class="overflow-hidden rounded-xl border border-stone-800">
                  <p class="border-b border-stone-800 bg-stone-950 px-3 py-2 font-mono text-xs font-semibold text-stone-300">{{ entry.path }}</p>
                  <pre class="overflow-x-auto bg-stone-950 p-3 text-xs leading-relaxed text-stone-200"><code>{{ entry.code }}</code></pre>
                </div>
              }
            </div>
          }
        </section>

        <div class="mt-4 flex flex-wrap items-center gap-2">
          <div class="flex flex-wrap gap-1" role="tablist" aria-label="Files in this task">
            @for (path of t.files; track path) {
              <button
                type="button" role="tab" [attr.aria-selected]="path === workspace.active()" (click)="workspace.select(path)"
                class="flex min-h-11 items-center gap-2 rounded-xl px-3 font-mono text-xs transition"
                [class.file-on]="path === workspace.active()" [class.file-off]="path !== workspace.active()" [attr.data-testid]="'task-file-' + path"
              >
                <app-icon name="file" class="h-4 w-4" />
                {{ path }}
              </button>
            }
          </div>
          <app-save-status />
          <div class="ml-auto flex items-center gap-2">
            @if (stale()) { <span class="hidden text-xs font-semibold text-gold-300 sm:inline" data-testid="stale-hint">The preview is out of date. Press Run</span> }
            <button type="button" (click)="askResetFile()" class="min-h-11 rounded-xl border border-stone-700 px-3 text-sm font-semibold text-stone-200 transition hover:bg-stone-800" data-testid="reset-file">Reset file</button>
            <button type="button" (click)="run()" class="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white transition hover:bg-gold-solid-hover" data-testid="run">
              <app-icon name="play" class="h-4 w-4" />
              {{ t.mode === 'tests' ? 'Run tests' : 'Run' }}
            </button>
          </div>
        </div>

        <div class="mt-3 grid gap-3 lg:grid-cols-2">
          <section class="theme-dark-scope h-80 overflow-hidden rounded-xl border border-stone-800 lg:h-[30rem]" aria-label="Editor">
            <app-code-editor [path]="workspace.active()" [value]="workspace.activeContent()" [paths]="workspace.paths()" (valueChange)="workspace.edit($event.path, $event.value)" (run)="run()" />
          </section>
          <section class="theme-dark-scope h-80 lg:h-[30rem]" aria-label="Preview">
            <app-preview-pane />
          </section>
        </div>
      </div>

      <nav class="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pb-10 sm:px-6" aria-label="Where next">
        <a [routerLink]="['/learn', topicId()]" class="inline-flex min-h-11 items-center rounded-xl border border-stone-700 px-4 text-sm font-semibold text-stone-200 transition hover:bg-stone-800" data-testid="back-to-lesson">Back to the lesson</a>
        @if (quizUnlocked()) {
          <a [routerLink]="['/learn', topicId(), 'quiz']" class="inline-flex min-h-11 items-center rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white transition hover:bg-gold-solid-hover" data-testid="take-quiz">Take the quiz</a>
        } @else {
          <p class="text-sm text-stone-400" data-testid="quiz-locked-note">Finish the lesson's sections to unlock the quiz. Build it is optional and does not count toward it.</p>
        }
      </nav>

      @if (confirm(); as c) {
        <app-confirm-dialog [title]="c.title" [message]="c.message" [confirmLabel]="c.confirmLabel" (confirmed)="accept()" (cancelled)="confirm.set(null)" />
      }
    } @else {
      <p class="p-6 text-stone-300">This lesson has no build task yet.</p>
    }
  `,
  styles: `
    .file-on { background: rgb(var(--card-surface)); color: rgb(var(--gold-300)); }
    .file-off { color: rgb(var(--stone-300)); }
    .file-off:hover { background: rgb(var(--stone-800)); }
  `,
})
export class TaskPageComponent {
  /** Set from the route's data. */
  readonly topicId = input.required<TopicId>();

  protected readonly workspace = inject(WorkspaceService);
  private readonly build = inject(BuildProgressService);
  private readonly progress = inject(ProgressService);
  private readonly toast = inject(ToastService);
  private readonly fireConfetti = inject(FIRE_CONFETTI);
  protected readonly task = computed(() => taskFor(this.topicId()));
  private readonly topic = computed(() => TOPICS.find((t) => t.id === this.topicId()));
  protected readonly topicTitle = computed(() => this.topic()?.title ?? '');
  protected readonly groupTitle = computed(() => TOPIC_GROUPS.find((g) => g.id === this.topic()?.group)?.title ?? '');

  /** Files of this lesson's starter that were not applied because the learner had changed them. */
  protected readonly kept = signal<readonly string[]>([]);
  protected readonly showHint = signal(false);
  protected readonly showSolution = signal(false);
  protected readonly confirm = signal<{ title: string; message: string; confirmLabel: string; action: () => void } | null>(null);

  protected readonly results = computed(() => {
    const files = this.workspace.files();
    return (this.task()?.checks ?? []).map((c) => ({ label: c.label, ok: c.passes(files) }));
  });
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
        this.fireConfetti();
        this.toast.success('Task complete', 'Nice work. What you built stays in your project.');
      });
    });

    afterNextRender(() => {
      const task = this.task();
      if (!task) return;
      this.build.markSeen(this.topicId());
      this.kept.set(this.workspace.applyCheckpoint(task.checkpoint).kept);
      this.workspace.select(task.files.includes(this.workspace.active()) ? this.workspace.active() : task.files[0]);
      this.run();
    });
  }

  protected run(): void {
    const pane = this.preview();
    if (!pane) return;
    this.workspace.flush();
    const files = this.workspace.files();
    this.lastRun.set(files);
    pane.run(files, this.task()?.mode ?? 'app');
  }

  protected askResetFile(): void {
    const path = this.workspace.active();
    const starter = this.task()?.checkpoint[path] ?? undefined;
    // Nothing of the learner's to lose when the file already is the starter version.
    if (this.workspace.files()[path] === (starter ?? this.workspace.baseOf(path))) return;
    this.confirm.set({
      title: `Reset ${path}?`,
      message: `Your changes in ${path} will be replaced with this lesson's starter version. This cannot be undone.`,
      confirmLabel: 'Reset this file',
      action: () => this.workspace.resetFile(path, this.task()?.checkpoint[path]),
    });
  }

  protected accept(): void {
    const pending = this.confirm();
    this.confirm.set(null);
    pending?.action();
  }
}
