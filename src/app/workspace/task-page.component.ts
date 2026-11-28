import { ChangeDetectionStrategy, Component, afterNextRender, computed, inject, input, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TOPIC_GROUPS, TOPICS } from '../core/data/topics';
import type { TopicId } from '../core/models/learning.models';
import { IconComponent } from '../shared/icon.component';
import { CodeEditorComponent } from './code-editor.component';
import { ConfirmDialogComponent } from './confirm-dialog.component';
import { PreviewPaneComponent } from './preview-pane.component';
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
  imports: [RouterLink, IconComponent, CodeEditorComponent, ConfirmDialogComponent, PreviewPaneComponent],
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
          <span class="text-xs text-stone-400" aria-live="polite">{{ workspace.saveState() === 'saving' ? 'Saving…' : 'Saved in this browser' }}</span>
          <div class="ml-auto flex items-center gap-2">
            @if (stale()) { <span class="hidden text-xs text-stone-400 sm:inline" data-testid="stale-hint">Edited since the last run</span> }
            <button type="button" (click)="askResetFile()" class="min-h-11 rounded-xl border border-stone-700 px-3 text-sm font-semibold text-stone-200 transition hover:bg-stone-800" data-testid="reset-file">Reset file</button>
            <button type="button" (click)="run()" class="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white transition hover:bg-gold-solid-hover" data-testid="run">
              <app-icon name="play" class="h-4 w-4" />
              Run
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
  protected readonly task = computed(() => taskFor(this.topicId()));
  private readonly topic = computed(() => TOPICS.find((t) => t.id === this.topicId()));
  protected readonly topicTitle = computed(() => this.topic()?.title ?? '');
  protected readonly groupTitle = computed(() => TOPIC_GROUPS.find((g) => g.id === this.topic()?.group)?.title ?? '');

  protected readonly showHint = signal(false);
  protected readonly showSolution = signal(false);
  protected readonly confirm = signal<{ title: string; message: string; confirmLabel: string; action: () => void } | null>(null);

  protected readonly results = computed(() => {
    const files = this.workspace.files();
    return (this.task()?.checks ?? []).map((c) => ({ label: c.label, ok: c.passes(files) }));
  });
  protected readonly doneCount = computed(() => this.results().filter((r) => r.ok).length);
  protected readonly solutionFiles = computed(() => Object.entries(this.task()?.solution ?? {}).map(([path, code]) => ({ path, code })));

  private readonly preview = viewChild(PreviewPaneComponent);
  private readonly lastRun = signal<ProjectFiles | null>(null);
  protected readonly stale = computed(() => this.lastRun() !== null && this.lastRun() !== this.workspace.files());

  constructor() {
    afterNextRender(() => {
      const task = this.task();
      if (!task) return;
      this.workspace.applyCheckpoint(task.checkpoint);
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
    pane.run(files);
  }

  protected askResetFile(): void {
    const path = this.workspace.active();
    if (!this.workspace.changed().has(path)) return; // nothing of the learner's to lose
    this.confirm.set({
      title: `Reset ${path}?`,
      message: `Your changes in ${path} will be replaced with the starter version. This cannot be undone.`,
      confirmLabel: 'Reset this file',
      action: () => this.workspace.resetFile(path),
    });
  }

  protected accept(): void {
    const pending = this.confirm();
    this.confirm.set(null);
    pending?.action();
  }
}
