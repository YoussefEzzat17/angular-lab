import { ChangeDetectionStrategy, Component, computed, DestroyRef, ElementRef, inject, input, signal, viewChild } from '@angular/core';

import { RouterLink } from '@angular/router';

import { isolateLatin } from '../core/i18n/bidi';
import { LanguageService } from '../core/i18n/language.service';
import { translator } from '../core/i18n/translator';
import { errorPageFor, errorPath } from '../errors/error-index';
import { explainError, firstError } from './error-explainer';
import { ENTRY_FILE, ProjectFiles } from './starters';
import { workspaceEn } from './workspace.en';

/** The sandbox page (public/editor/runner/runner.html). It is shipped with the site as a static file. */
const RUNNER_URL = '/editor/runner/runner.html';
/** If the sandbox has not reported back by then, stop waiting: the app probably never starts (or the network failed). */
const WATCHDOG_MS = 20_000;
const MAX_LOG_LINES = 200;

/**
 * The hint lines the runner adds under an error (HINTS in public/editor/runner/runner.html), word for word. A drill
 * hides them, because they would give the fix away. Keep this list in step with the runner.
 */
export const RUNNER_HINT_LINES: readonly string[] = [
  'A required input has no value. Give it one where the component is used, for example <app-task-card title="Write it" />, or make the input optional.',
];

export function withoutRunnerHints(text: string): string {
  return text
    .split('\n')
    .filter((line) => !RUNNER_HINT_LINES.includes(line))
    .join('\n');
}

export type RunStatus = 'idle' | 'running' | 'ready' | 'error';
export interface ConsoleLine {
  level: 'log' | 'warn' | 'error';
  text: string;
}

export type RunMode = 'app' | 'tests';
export interface TestSpec {
  name: string;
  status: 'passed' | 'failed' | 'pending' | 'excluded';
  messages: string[];
}

type RunnerMessage =
  | { type: 'ready' }
  | { type: 'tests'; specs: TestSpec[]; files: string[] }
  | { type: 'log'; level: ConsoleLine['level']; text: string }
  | { type: 'error'; message: string }
  | { type: 'done'; timing: { loadCompiler: number; compile: number; boot: number } };

/**
 * Runs the learner's project in a sandboxed iframe and shows the result. The iframe has `sandbox="allow-scripts allow-forms"` and no
 * `allow-same-origin`, so the learner's code cannot read this app's cookies, storage or page. Each run starts a fresh
 * iframe, which also stops whatever the previous run left behind.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-preview-pane',
  imports: [RouterLink],
  host: { class: 'flex h-full min-h-0 flex-col gap-2' },
  template: `
    <div class="relative min-h-0 flex-1 overflow-hidden rounded-xl border border-stone-800 bg-white" data-testid="preview-frame">
      <div #frames class="absolute inset-0"></div>
      @if (status() === 'idle') {
        <p class="absolute inset-0 grid place-items-center text-sm text-stone-500">{{ mode() === 'tests' ? tr('pressRunTests') : tr('pressRunApp') }}</p>
      }
      @if (tests(); as results) {
        <div class="absolute inset-0 overflow-auto bg-stone-950 p-4 text-sm text-stone-200" role="region" [attr.aria-label]="tr('testResultsAria')" data-testid="test-results">
          @if (!results.length) {
            <p class="text-stone-300" data-testid="test-summary">{{ tr('noTests') }}</p>
          } @else {
            <p class="font-semibold" [class.text-emerald-400]="failedCount() === 0" [class.text-rose-300]="failedCount() > 0" data-testid="test-summary">{{ summary() }}</p>
            <ul class="mt-3 space-y-2">
              @for (spec of results; track spec.name) {
                <li [attr.data-status]="spec.status">
                  <span class="me-1.5" [class.text-emerald-400]="spec.status === 'passed'" [class.text-rose-300]="spec.status === 'failed'" aria-hidden="true">{{ spec.status === 'passed' ? '✓' : spec.status === 'failed' ? '✕' : '–' }}</span>
                  <span lang="en" dir="ltr">{{ spec.name }}</span><span class="sr-only"> ({{ statusLabel(spec.status) }})</span>
                  @for (message of spec.messages; track $index) {
                    <pre class="mt-1 whitespace-pre-wrap break-words rounded-lg bg-stone-900 p-2 font-mono text-xs text-rose-300" lang="en" dir="ltr">{{ message }}</pre>
                  }
                </li>
              }
            </ul>
          }
        </div>
      }
      @if (status() === 'running') {
        <p class="absolute end-3 top-3 rounded-lg bg-stone-900/90 px-3 py-1.5 text-xs text-stone-300" role="status">{{ tr('running') }}</p>
      }
    </div>

    @if (error(); as message) {
      <p role="alert" class="error-panel rounded-xl px-3 py-2.5 font-mono text-xs" data-testid="preview-error" lang="en" dir="ltr">{{ shown(message) }}</p>
    }

    <!-- A plain-words reading of the first error, so a beginner knows what it means and where to look. -->
    @if (help(); as h) {
      <div class="help-panel rounded-xl px-3 py-2 text-xs leading-relaxed" role="note" data-testid="error-help">
        <p class="font-semibold text-stone-100">
          <span class="font-mono text-gold-300" lang="en" dir="ltr">{{ h.code }}</span>
          {{ tr('errorHelpTitle') }}
        </p>
        <p class="mt-1 text-stone-300" data-testid="error-help-means">{{ h.means }}</p>
        <p class="mt-1 text-stone-300"><strong class="text-stone-100">{{ tr('errorHelpLook') }}</strong> {{ h.look }}</p>
        <div class="mt-1 flex flex-wrap gap-x-4">
          <a routerLink="/learn/reading-errors" class="inline-flex min-h-8 items-center font-semibold text-gold-300 hover:underline">{{ tr('errorHelpLesson') }}</a>
          @if (errorPage(); as page) {
            <a [routerLink]="page" class="inline-flex min-h-8 items-center font-semibold text-gold-300 hover:underline" data-testid="error-help-page">{{ tr('errorHelpPage') }}</a>
          }
        </div>
      </div>
    }

    <div class="max-h-40 min-h-14 overflow-auto rounded-xl border border-stone-800 bg-stone-950 p-2 font-mono text-xs" [attr.aria-label]="tr('consoleAria')" data-testid="preview-console" role="log">
      @if (!lines().length) {
        <p class="px-1 text-stone-500">{{ tr('consoleEmpty') }}</p>
      }
      @for (line of lines(); track $index) {
        <p class="whitespace-pre-wrap break-words px-1 py-0.5" [class.text-stone-300]="line.level === 'log'" [class.log-warn]="line.level === 'warn'" [class.log-error]="line.level === 'error'" lang="en" dir="ltr">{{ shown(line.text) }}</p>
      }
    </div>
  `,
  styles: `
    .error-panel {
      background: rgb(var(--panel-danger-bg));
      border: 1px solid rgb(var(--status-rose-strong) / 0.5);
      color: rgb(var(--status-rose));
    }
    .help-panel { background: rgb(var(--stone-900)); border: 1px solid rgb(var(--stone-700)); }
    .log-warn { color: rgb(var(--gold-300)); }
    .log-error { color: rgb(var(--status-rose)); }
  `,
})
export class PreviewPaneComponent {
  protected readonly tr = translator('workspace', workspaceEn);
  private readonly language = inject(LanguageService);

  /** In a drill the pane keeps quiet about the fix: no plain-words explanation, no runner hint lines. */
  readonly drill = input(false);

  readonly status = signal<RunStatus>('idle');
  readonly error = signal<string | null>(null);
  readonly lines = signal<readonly ConsoleLine[]>([]);
  readonly timing = signal<{ loadCompiler: number; compile: number; boot: number } | null>(null);
  readonly mode = signal<RunMode>('app');
  /** The results of the last test run, or null when the project was run as an app. */
  readonly tests = signal<readonly TestSpec[] | null>(null);
  protected readonly failedCount = computed(() => (this.tests() ?? []).filter((spec) => spec.status === 'failed').length);
  protected readonly summary = computed(() => {
    const specs = this.tests() ?? [];
    const failed = this.failedCount();
    const passed = specs.filter((spec) => spec.status === 'passed').length;
    return failed
      ? this.tr('testsFailed', { failed, total: specs.length, passed })
      : this.tr('testsPassed', { count: passed });
  });

  /** What the first error means, when it is one the explainer knows. Test runs show their own failures instead. */
  protected readonly help = computed(() => {
    if (this.tests() || this.drill()) return null;
    const text = firstError(this.error(), this.lines());
    const lang = this.language.lang();
    const help = text ? explainError(text, lang) : null;
    return help && lang === 'ar' ? { ...help, means: isolateLatin(help.means), look: isolateLatin(help.look) } : help;
  });

  /** The address of the full page for the explained error, when it has one. Never set in a drill: `help` is null there. */
  protected readonly errorPage = computed(() => {
    const code = this.help()?.code;
    return code && errorPageFor(code) ? errorPath(code, this.language.lang()) : null;
  });

  protected shown(text: string): string {
    return this.drill() ? withoutRunnerHints(text) : text;
  }

  protected statusLabel(status: TestSpec['status']): string {
    if (status === 'passed') return this.tr('passed');
    if (status === 'failed') return this.tr('failed');
    return status;
  }

  private readonly frames = viewChild.required<ElementRef<HTMLElement>>('frames');
  private iframe?: HTMLIFrameElement;
  private listener?: (event: MessageEvent) => void;
  private watchdog?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  /** Starts the project in a fresh sandbox. In 'tests' mode it runs the .spec.ts files instead of the app. */
  run(files: ProjectFiles, mode: RunMode = 'app'): void {
    this.stop();
    this.mode.set(mode);
    this.tests.set(null);
    this.status.set('running');
    this.error.set(null);
    this.lines.set([]);
    this.timing.set(null);

    const iframe = document.createElement('iframe');
    // allow-forms lets a <form> fire its submit event (without it the browser blocks the submit and (ngSubmit) never runs).
    // The runner cancels the native submit afterwards, so a form can never navigate the preview away.
    iframe.setAttribute('sandbox', 'allow-scripts allow-forms');
    iframe.title = this.tr('iframeTitle');
    iframe.className = 'h-full w-full border-0 bg-white';
    this.iframe = iframe;

    this.listener = (event: MessageEvent) => {
      if (event.source !== iframe.contentWindow) return;
      const message = event.data as RunnerMessage;
      switch (message?.type) {
        case 'ready':
          iframe.contentWindow?.postMessage({ type: 'run', files, entry: ENTRY_FILE, mode }, '*');
          break;
        case 'tests':
          this.tests.set(message.specs);
          break;
        case 'log':
          this.addLine({ level: message.level, text: message.text });
          break;
        case 'error':
          if (this.status() === 'running') {
            this.status.set('error');
            this.error.set(message.message);
            clearTimeout(this.watchdog);
          } else {
            this.addLine({ level: 'error', text: message.message });
          }
          break;
        case 'done':
          clearTimeout(this.watchdog);
          this.timing.set(message.timing);
          if (this.status() === 'running') this.status.set('ready');
          break;
      }
    };
    addEventListener('message', this.listener);
    this.watchdog = setTimeout(() => {
      if (this.status() !== 'running') return;
      this.status.set('error');
      this.error.set(this.tr('previewWatchdog'));
      this.dropFrame();
    }, WATCHDOG_MS);

    iframe.src = RUNNER_URL;
    this.frames().nativeElement.append(iframe);
  }

  private addLine(line: ConsoleLine): void {
    this.lines.update((lines) => [...lines, line].slice(-MAX_LOG_LINES));
  }

  private stop(): void {
    clearTimeout(this.watchdog);
    if (this.listener) removeEventListener('message', this.listener);
    this.listener = undefined;
    this.dropFrame();
  }

  private dropFrame(): void {
    this.iframe?.remove();
    this.iframe = undefined;
  }
}
