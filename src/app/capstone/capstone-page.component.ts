import { ChangeDetectionStrategy, Component, Injector, afterNextRender, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';

import { isolateLatin } from '../core/i18n/bidi';
import { LanguageService } from '../core/i18n/language.service';
import { FIRE_CONFETTI } from '../core/services/gamification.service';
import { readStored, writeStored } from '../core/services/safe-storage';
import { ToastService } from '../core/services/toast.service';
import { IconComponent } from '../shared/icon.component';
import { CodeEditorComponent } from '../workspace/code-editor.component';
import { ConfirmDialogComponent } from '../workspace/confirm-dialog.component';
import { PreviewPaneComponent } from '../workspace/preview-pane.component';
import { WORKSPACE_CONFIG, WorkspaceService } from '../workspace/workspace.service';
import { downloadProject } from '../workspace/zip';
import { CAPSTONE_START, CAPSTONE_STEPS, CAPSTONE_STORAGE_KEY, Localized, projectAt } from './capstone-steps';

const PROGRESS_KEY = 'angular-lab:capstone:progress';

interface Saved {
  step: number;
  /** The furthest step opened. A step's starter is only added when moving forward, so going back never undoes work. */
  reached: number;
  done: number[];
}

const WORDS = {
  en: {
    title: 'Capstone: My Library',
    lead: 'Build one small app from start to finish. There are six steps, and each one uses what the lessons taught. The project is saved in this browser, and it is separate from the project of the lessons.',
    stepsAria: 'Steps',
    stepOf: 'Step {n} of {total}',
    locked: 'Finish the steps before this one first',
    yourTask: 'Your task',
    checksDone: '{done} of {total} done',
    ticksHint: 'The ticks come from a quick look at your code. Press Run to see it work.',
    next: 'Next',
    showHint: 'Show a hint',
    hideHint: 'Hide hint',
    showSolution: 'Show the solution',
    hideSolution: 'Hide the solution',
    oneWay: 'One way to do it. Try first, then compare.',
    startWith: 'Start with:',
    kept: 'We kept your own version of {paths}. If the preview does not look the way this step expects, select that file and press Reset file to get the starter version.',
    stepDone: 'Step done. Your project has this step\'s code, and the next step builds on it.',
    stale: 'The ticks come from reading your code. The preview still shows the code from the last run, so press Run to see this working.',
    previewStale: 'The preview is out of date. Press Run.',
    resetFile: 'Reset file',
    run: 'Run',
    runTests: 'Run tests',
    previous: 'Previous step',
    nextStep: 'Next step',
    saving: 'Saving…',
    saved: 'Saved in this browser',
    editorAria: 'Code editor',
    previewAria: 'Preview',
    filesAria: 'Files in this step',
    resetTitle: 'Reset {path}?',
    resetBody: 'Your changes in {path} will be replaced with this step\'s starter version. This cannot be undone.',
    resetConfirm: 'Reset file',
    allDoneTitle: 'You built My Library',
    allDoneBody: 'Components, a store, a form, pages, a server and a test, all in one app. Take the project with you, or start again from step 1.',
    download: 'Download my project (.zip)',
    startOver: 'Start over',
    startOverTitle: 'Start the Capstone over?',
    startOverBody: 'The Capstone project will go back to step 1 and your code in it will be lost. The lessons\' project is not touched. This cannot be undone.',
    startOverConfirm: 'Start over',
    back: 'Back to the dashboard',
  },
  ar: {
    title: 'المشروع الختامي: مكتبتي',
    lead: 'ابنِ تطبيقًا صغيرًا واحدًا من أوله إلى آخره. فيه ست خطوات، وكل واحدة تستخدم ما علّمته الدروس. يُحفظ المشروع في هذا المتصفح، وهو منفصل عن مشروع الدروس.',
    stepsAria: 'الخطوات',
    stepOf: 'الخطوة {n} من {total}',
    locked: 'أنهِ الخطوات التي قبل هذه أولًا',
    yourTask: 'مهمتك',
    checksDone: '{done} من {total} مكتملة',
    ticksHint: 'العلامات تأتي من نظرة سريعة على كودك. اضغط Run لترى النتيجة.',
    next: 'التالي',
    showHint: 'أظهر تلميحًا',
    hideHint: 'اخفِ التلميح',
    showSolution: 'أظهر الحل',
    hideSolution: 'اخفِ الحل',
    oneWay: 'طريقة واحدة للحل. حاول أولًا ثم قارن.',
    startWith: 'ابدأ بـ:',
    kept: 'أبقينا نسختك من {paths}. إن لم تبدُ المعاينة كما تتوقع هذه الخطوة فاختر ذلك الملف واضغط إعادة الملف لتحصل على النسخة الابتدائية.',
    stepDone: 'اكتملت الخطوة. صار في مشروعك كود هذه الخطوة، وتبني عليه الخطوة التالية.',
    stale: 'العلامات تأتي من قراءة كودك. والمعاينة ما زالت تعرض كود آخر تشغيل، فاضغط Run لترى هذا يعمل.',
    previewStale: 'المعاينة قديمة. اضغط Run.',
    resetFile: 'أعد الملف',
    run: 'Run',
    runTests: 'شغّل الاختبارات',
    previous: 'الخطوة السابقة',
    nextStep: 'الخطوة التالية',
    saving: 'جارٍ الحفظ…',
    saved: 'محفوظ في هذا المتصفح',
    editorAria: 'محرر الكود',
    previewAria: 'المعاينة',
    filesAria: 'ملفات هذه الخطوة',
    resetTitle: 'إعادة {path}؟',
    resetBody: 'ستُستبدل تغييراتك في {path} بنسخة هذه الخطوة الابتدائية. لا يمكن التراجع عن هذا.',
    resetConfirm: 'أعد الملف',
    allDoneTitle: 'بنيت مكتبتي',
    allDoneBody: 'مكوّنات، و store، ونموذج، وصفحات، وخادم، واختبار، كلها في تطبيق واحد. خذ المشروع معك، أو ابدأ من الخطوة الأولى.',
    download: 'نزّل مشروعي (.zip)',
    startOver: 'ابدأ من جديد',
    startOverTitle: 'البدء من جديد في المشروع الختامي؟',
    startOverBody: 'سيعود مشروع الـ Capstone إلى الخطوة 1 وسيضيع كودك فيه. ولا يُمسّ مشروع الدروس. لا يمكن التراجع عن هذا.',
    startOverConfirm: 'ابدأ من جديد',
    back: 'ارجع إلى لوحة التقدم',
  },
} as const;

const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));
const clamp = (value: unknown) => (typeof value === 'number' && Number.isInteger(value) ? Math.min(Math.max(value, 0), CAPSTONE_STEPS.length - 1) : 0);

/**
 * The Capstone: one project, My Library, built in six steps with what the lessons taught. It keeps a project of its own
 * (see WORKSPACE_CONFIG), so it never touches the project of the lessons, and it is saved in this browser only.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-capstone-page',
  standalone: true,
  imports: [RouterLink, IconComponent, CodeEditorComponent, ConfirmDialogComponent, PreviewPaneComponent],
  providers: [WorkspaceService, { provide: WORKSPACE_CONFIG, useValue: { storageKey: CAPSTONE_STORAGE_KEY, starter: CAPSTONE_START } }],
  template: `
    <div class="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <h1 class="text-2xl font-bold text-stone-100 [text-wrap:balance] sm:text-3xl" data-testid="capstone-title">{{ ui().title }}</h1>
      <p class="mt-2 max-w-[65ch] text-sm text-stone-400">{{ ui().lead }}</p>

      <ol class="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6" [attr.aria-label]="ui().stepsAria">
        @for (s of steps; track s.id; let i = $index) {
          <li>
            <button type="button" (click)="go(i)" [disabled]="i > maxOpen()" [attr.title]="i > maxOpen() ? ui().locked : null" [attr.aria-current]="i === stepIndex() ? 'step' : null" [attr.data-step]="s.id"
              class="flex min-h-11 w-full items-center gap-2 rounded-xl border px-3 text-start text-sm font-semibold transition hover:bg-stone-800 disabled:opacity-50 disabled:hover:bg-transparent"
              [class]="i === stepIndex() ? 'border-gold-400 text-gold-300' : 'border-stone-700 text-stone-200'">
              <span class="grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs" [class]="isDone(i) ? 'border-emerald-400 bg-emerald-400/15 text-emerald-400' : 'border-stone-600'" aria-hidden="true">
                @if (isDone(i)) { <app-icon name="check" class="h-3 w-3" /> } @else if (i > maxOpen()) { <app-icon name="lock" class="h-3 w-3" /> } @else { {{ i + 1 }} }
              </span>
              <span>{{ text(s.title) }}</span>
            </button>
          </li>
        }
      </ol>

      @if (kept().length) {
        <p class="mt-4 max-w-[70ch] rounded-xl border border-stone-800 bg-stone-900 px-4 py-3 text-sm text-stone-300" role="note" data-testid="kept-note">
          {{ fill(ui().kept, { paths: kept().join(', ') }) }}
        </p>
      }

      <section class="mt-5 rounded-2xl border border-stone-800 bg-stone-900 p-5 shadow-card sm:p-6" aria-labelledby="capstone-step">
        <p class="text-xs font-semibold uppercase tracking-widest text-gold-400">{{ fill(ui().stepOf, { n: stepIndex() + 1, total: steps.length }) }}</p>
        <h2 id="capstone-step" class="mt-1 text-xl font-bold text-stone-100" data-testid="step-title">{{ text(step().title) }}</h2>
        <p class="mt-2 max-w-[65ch] text-sm text-stone-400">{{ text(step().intro) }}</p>

        <div class="mt-4 flex flex-wrap items-baseline justify-between gap-2">
          <h3 class="text-base font-bold text-stone-100">{{ ui().yourTask }}</h3>
          <p class="text-sm text-stone-400" aria-live="polite" data-testid="capstone-progress">{{ fill(ui().checksDone, { done: doneCount(), total: results().length }) }}</p>
        </div>
        <ul class="mt-3 space-y-2">
          @for (check of results(); track $index) {
            <li class="flex items-start gap-3 text-sm" [attr.data-done]="check.ok">
              <span class="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border" [class]="check.ok ? 'border-emerald-400 bg-emerald-400/15 text-emerald-400' : 'border-stone-600'" aria-hidden="true">
                @if (check.ok) { <app-icon name="check" class="h-3 w-3" /> }
              </span>
              <span [class.text-stone-100]="!check.ok" [class.text-stone-400]="check.ok">
                {{ check.label }}
                @if ($index === nextIndex()) {
                  <span class="ms-2 inline-block rounded-full border border-gold-400/60 px-2 text-xs font-semibold text-gold-300" data-testid="next-check">{{ ui().next }}</span>
                }
              </span>
            </li>
          }
        </ul>
        <p class="mt-3 text-xs text-stone-500">{{ ui().ticksHint }}</p>

        @if (allDone()) {
          <p class="mt-4 rounded-xl border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm font-semibold text-emerald-400" role="status" data-testid="step-complete">{{ ui().stepDone }}</p>
          @if (stale()) {
            <p class="mt-2 rounded-xl border border-gold-400/40 bg-gold-500/10 px-4 py-3 text-sm text-gold-200" role="status">{{ ui().stale }}</p>
          }
        }

        <div class="mt-4 flex flex-wrap gap-2">
          <button type="button" (click)="showHint.set(!showHint())" [attr.aria-expanded]="showHint()" class="min-h-11 rounded-xl border border-stone-700 px-4 text-sm font-semibold text-stone-200 transition hover:bg-stone-800" data-testid="hint-toggle">
            {{ showHint() ? ui().hideHint : ui().showHint }}
          </button>
          <button type="button" (click)="showSolution.set(!showSolution())" [attr.aria-expanded]="showSolution()" class="min-h-11 rounded-xl border border-stone-700 px-4 text-sm font-semibold text-stone-200 transition hover:bg-stone-800" data-testid="solution-toggle">
            {{ showSolution() ? ui().hideSolution : ui().showSolution }}
          </button>
        </div>
        @if (showHint()) {
          <div class="mt-3 rounded-xl border border-stone-800 bg-stone-950 p-3 text-sm text-stone-300" data-testid="hint">
            @if (nextIndex() >= 0) {
              <p class="mb-2 font-semibold text-stone-100" data-testid="hint-next">{{ ui().startWith }} {{ results()[nextIndex()].label }}</p>
            }
            <p>{{ text(step().hint) }}</p>
          </div>
        }
        @if (showSolution()) {
          <div class="mt-3 space-y-3" data-testid="solution">
            <p class="text-xs text-stone-400">{{ ui().oneWay }}</p>
            @for (entry of solutionFiles(); track entry.path) {
              <div class="overflow-hidden rounded-xl border border-stone-800">
                <p class="border-b border-stone-800 bg-stone-950 px-3 py-2 font-mono text-xs font-semibold text-stone-300" lang="en" dir="ltr">{{ entry.path }}</p>
                <pre class="overflow-x-auto bg-stone-950 p-3 text-xs leading-relaxed text-stone-200" lang="en" dir="ltr"><code>{{ entry.code }}</code></pre>
              </div>
            }
          </div>
        }
      </section>

      <div class="mt-4 flex flex-wrap items-center gap-2">
        <div class="flex flex-wrap gap-1" role="tablist" [attr.aria-label]="ui().filesAria">
          @for (path of step().files; track path) {
            <button type="button" role="tab" [attr.aria-selected]="path === workspace.active()" (click)="workspace.select(path)"
              class="flex min-h-11 items-center gap-2 rounded-xl px-3 font-mono text-xs transition"
              [class.file-on]="path === workspace.active()" [class.file-off]="path !== workspace.active()" [attr.data-testid]="'capstone-file-' + path">
              <app-icon name="file" class="h-4 w-4" />
              <span lang="en" dir="ltr">{{ path }}</span>
            </button>
          }
        </div>
        <span class="flex items-center gap-1.5 text-xs text-stone-400" aria-live="polite" data-testid="capstone-save">
          <span class="h-2 w-2 rounded-full" [class]="workspace.saveState() === 'saved' ? 'bg-emerald-400' : 'bg-gold-400'" aria-hidden="true"></span>
          {{ workspace.saveState() === 'saved' ? ui().saved : ui().saving }}
        </span>
        <div class="ms-auto flex items-center gap-2">
          @if (stale()) { <span class="hidden text-xs font-semibold text-gold-300 sm:inline">{{ ui().previewStale }}</span> }
          <button type="button" (click)="askResetFile()" class="min-h-11 rounded-xl border border-stone-700 px-3 text-sm font-semibold text-stone-200 transition hover:bg-stone-800" data-testid="reset-file">{{ ui().resetFile }}</button>
          <button type="button" (click)="run()" class="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white transition hover:bg-gold-solid-hover" data-testid="run">
            <app-icon name="play" class="h-4 w-4" />
            {{ step().mode === 'tests' ? ui().runTests : ui().run }}
          </button>
        </div>
      </div>

      <!-- Code on the left and preview on the right in both languages: the editor is left to right. -->
      <div class="mt-3 grid gap-3 lg:grid-cols-2" dir="ltr">
        <section class="theme-dark-scope h-80 overflow-hidden rounded-xl border border-stone-800 lg:h-[30rem]" [attr.aria-label]="ui().editorAria">
          <app-code-editor [path]="workspace.active()" [value]="workspace.activeContent()" [paths]="workspace.paths()" [files]="workspace.files()" (valueChange)="workspace.edit($event.path, $event.value)" (run)="run()" />
        </section>
        <section class="theme-dark-scope h-80 lg:h-[30rem]" [attr.dir]="language.dir()" [attr.aria-label]="ui().previewAria">
          <app-preview-pane />
        </section>
      </div>

      @if (everythingDone()) {
        <div class="mt-6 rounded-2xl border border-emerald-400/40 bg-emerald-400/10 p-5" role="status" data-testid="capstone-complete">
          <h2 class="text-lg font-bold text-emerald-400">{{ ui().allDoneTitle }}</h2>
          <p class="mt-1 max-w-[65ch] text-sm text-stone-300">{{ ui().allDoneBody }}</p>
          <div class="mt-3 flex flex-wrap gap-2">
            <button type="button" (click)="download()" class="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white transition hover:bg-gold-solid-hover" data-testid="capstone-download">
              <app-icon name="download" class="h-4 w-4" />
              {{ ui().download }}
            </button>
            <button type="button" (click)="askStartOver()" class="min-h-11 rounded-xl border border-stone-700 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">{{ ui().startOver }}</button>
          </div>
        </div>
      }

      <nav class="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button type="button" (click)="go(stepIndex() - 1)" [disabled]="stepIndex() === 0" class="min-h-11 rounded-xl border border-stone-700 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800 disabled:opacity-40" data-testid="previous-step">{{ ui().previous }}</button>
        <span class="flex flex-wrap items-center gap-x-4 gap-y-1">
          <a routerLink="/dashboard" class="text-sm font-semibold text-gold-300 hover:underline">{{ ui().back }}</a>
          <button type="button" (click)="askStartOver()" class="text-sm text-stone-400 hover:text-stone-200 hover:underline" data-testid="start-over">{{ ui().startOver }}</button>
        </span>
        <button type="button" (click)="go(stepIndex() + 1)" [disabled]="stepIndex() >= maxOpen()" [attr.title]="stepIndex() >= maxOpen() && stepIndex() < steps.length - 1 ? ui().locked : null" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover disabled:opacity-40" data-testid="next-step">{{ ui().nextStep }}</button>
      </nav>

      @if (confirm(); as c) {
        <app-confirm-dialog [title]="c.title" [message]="c.message" [confirmLabel]="c.confirmLabel" (confirmed)="accept()" (cancelled)="confirm.set(null)" />
      }
    </div>
  `,
  styles: `
    .file-on { background: rgb(var(--card-surface)); color: rgb(var(--gold-300)); }
    .file-off { color: rgb(var(--stone-300)); }
    .file-off:hover { background: rgb(var(--stone-800)); }
  `,
})
export class CapstonePageComponent {
  protected readonly workspace = inject(WorkspaceService);
  protected readonly language = inject(LanguageService);
  private readonly toast = inject(ToastService);
  private readonly fireConfetti = inject(FIRE_CONFETTI);
  private readonly injector = inject(Injector);

  protected readonly steps = CAPSTONE_STEPS;
  protected readonly fill = fill;

  private readonly saved = readStored<Partial<Saved>>(PROGRESS_KEY, {});
  private readonly doneSteps = signal<readonly number[]>(
    Array.isArray(this.saved.done) ? this.saved.done.filter((n) => Number.isInteger(n) && n >= 0 && n < CAPSTONE_STEPS.length) : [],
  );
  /** The furthest step that can be opened: the first one not done. Opening a step brings in the solutions of the ones before it, so none can be skipped. */
  protected readonly maxOpen = computed(() => {
    let n = 0;
    while (n < CAPSTONE_STEPS.length - 1 && this.doneSteps().includes(n)) n++;
    return n;
  });
  protected readonly stepIndex = signal(Math.min(clamp(this.saved.step), this.maxOpen()));
  private readonly reached = signal(Math.min(clamp(this.saved.reached), this.maxOpen()));

  protected readonly step = computed(() => CAPSTONE_STEPS[this.stepIndex()]);
  protected readonly ui = computed(() => WORDS[this.language.lang()]);
  protected readonly kept = signal<readonly string[]>([]);
  protected readonly showHint = signal(false);
  protected readonly showSolution = signal(false);
  protected readonly confirm = signal<{ title: string; message: string; confirmLabel: string; action: () => void } | null>(null);

  /** Arabic text gets its code stretches isolated, so a name like book() keeps its own order. */
  protected text(value: Localized): string {
    return this.language.lang() === 'ar' ? isolateLatin(value.ar) : value.en;
  }

  protected readonly results = computed(() => {
    const files = this.workspace.files();
    return this.step().checks.map((c) => ({ label: this.text(c.label), ok: c.passes(files) }));
  });
  protected readonly doneCount = computed(() => this.results().filter((r) => r.ok).length);
  protected readonly allDone = computed(() => this.results().length > 0 && this.doneCount() === this.results().length);
  /** The first check not done yet: the step to take next. -1 when every check passes. */
  protected readonly nextIndex = computed(() => this.results().findIndex((r) => !r.ok));
  protected readonly everythingDone = computed(() => this.doneSteps().length === CAPSTONE_STEPS.length);
  protected readonly solutionFiles = computed(() => Object.entries(this.step().solution).map(([path, code]) => ({ path, code })));

  private readonly preview = viewChild(PreviewPaneComponent);
  private readonly lastRun = signal<Record<string, string> | null>(null);
  protected readonly stale = computed(() => this.lastRun() !== null && this.lastRun() !== this.workspace.files());

  constructor() {
    // The first time a step's checks all pass, remember it, and celebrate once the last step is done.
    effect(() => {
      if (!this.allDone()) return;
      const index = this.stepIndex();
      untracked(() => {
        if (this.doneSteps().includes(index)) return;
        this.doneSteps.update((all) => [...all, index].sort((a, b) => a - b));
        this.persist();
        if (this.doneSteps().length === CAPSTONE_STEPS.length) {
          this.fireConfetti();
          this.toast.success(this.ui().allDoneTitle, this.ui().allDoneBody);
        }
      });
    });

    afterNextRender(() => this.open(this.stepIndex()));
  }

  protected isDone(index: number): boolean {
    return this.doneSteps().includes(index);
  }

  protected go(index: number): void {
    if (index < 0 || index > this.maxOpen() || index === this.stepIndex()) return;
    this.stepIndex.set(index);
    this.open(index);
  }

  /** Brings a step's starter into the project, but only when moving forward, so going back never undoes work. */
  private open(index: number): void {
    const step = CAPSTONE_STEPS[index];
    let kept: string[] = [];
    if (index >= this.reached()) {
      kept = this.workspace.applyCheckpoint(projectAt(index)).kept;
      this.reached.set(index);
    }
    this.kept.set(kept);
    this.workspace.select(step.files.includes(this.workspace.active()) ? this.workspace.active() : step.files[0]);
    this.showHint.set(false);
    this.showSolution.set(false);
    this.persist();
    afterNextRender(() => this.run(), { injector: this.injector });
  }

  protected run(): void {
    const pane = this.preview();
    if (!pane) return;
    this.workspace.flush();
    const files = this.workspace.files();
    this.lastRun.set(files);
    pane.run(files, this.step().mode);
  }

  protected askResetFile(): void {
    const path = this.workspace.active();
    const starter = projectAt(this.stepIndex())[path];
    if (this.workspace.files()[path] === (starter ?? this.workspace.baseOf(path))) return;
    const ui = this.ui();
    this.confirm.set({
      title: fill(ui.resetTitle, { path }),
      message: fill(ui.resetBody, { path }),
      confirmLabel: ui.resetConfirm,
      action: () => this.workspace.resetFile(path, starter),
    });
  }

  protected askStartOver(): void {
    const ui = this.ui();
    this.confirm.set({ title: ui.startOverTitle, message: ui.startOverBody, confirmLabel: ui.startOverConfirm, action: () => this.startOver() });
  }

  private startOver(): void {
    this.workspace.reset();
    this.doneSteps.set([]);
    this.reached.set(0);
    this.stepIndex.set(0);
    this.open(0);
  }

  protected accept(): void {
    const pending = this.confirm();
    this.confirm.set(null);
    pending?.action();
  }

  /** Takes the project out of the browser as a .zip, so the learner owns their code. */
  protected download(): void {
    this.workspace.flush();
    downloadProject(this.workspace.files());
  }

  private persist(): void {
    writeStored(PROGRESS_KEY, { step: this.stepIndex(), reached: this.reached(), done: [...this.doneSteps()] } satisfies Saved);
  }
}
