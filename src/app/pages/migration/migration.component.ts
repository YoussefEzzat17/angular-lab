import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, signal } from '@angular/core';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { PredictChallenge, PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';

export type Era = 'old' | 'modern';

/** A short piece of code, and whether it was written the old way or the modern way. */
export interface EraSnippet {
  id: string;
  code: string;
  answer: Era;
  why: string;
}

/** One old pattern, its modern form, and the schematic that rewrites it. */
export interface Pattern {
  id: string;
  title: string;
  before: string;
  after: string;
  schematic: string;
  note: string;
}

/** One step of a migration plan, for the review at the end: a real problem, or something that is fine. */
export interface Candidate {
  id: string;
  text: string;
  real: boolean;
  why: string;
}

/** The commands for moving from one major version to another, and whether the jump was too big for one run. */
export interface UpdatePlan {
  commands: string[];
  skipped: boolean;
}

/** The Angular CLI refuses to jump more than one major version in one run. */
export function planUpdate(from: number, to: number): UpdatePlan {
  const commands: string[] = [];
  for (let v = from + 1; v <= to; v++) commands.push(`ng update @angular/core@${v} @angular/cli@${v}`);
  return { commands, skipped: to - from > 1 };
}

/** The lines of the "old or modern" demo. The Arabic lesson keeps the code and replaces the reasons. */
export const SNIPPETS: EraSnippet[] = [
  { id: 'ngif', code: `<p *ngIf="user">Hello, {{ user.name }}</p>`, answer: 'old', why: 'The * syntax is a structural directive. Since v17 the template has @if built in.' },
  { id: 'for', code: `@for (item of items(); track item.id) {\n  <li>{{ item.name }}</li>\n}`, answer: 'modern', why: 'Built-in control flow with a track expression, reading a signal.' },
  { id: 'ctor', code: `constructor(private http: HttpClient) {}`, answer: 'old', why: 'It still works, but inject() is the modern way, and it works in functions too.' },
  { id: 'input', code: `readonly name = input.required<string>();`, answer: 'modern', why: 'A signal input: typed, read-only, and read as name().' },
  { id: 'module', code: `@NgModule({\n  declarations: [OrderCard],\n  imports: [CommonModule],\n})\nexport class OrdersModule {}`, answer: 'old', why: 'Components are standalone now and list their own imports.' },
  { id: 'zoneless', code: `providers: [provideZonelessChangeDetection()]`, answer: 'modern', why: 'The app runs without zone.js and redraws when signals tell it to.' },
];

/** The before-and-after pairs. The Arabic lesson keeps the code and replaces the titles and notes. */
export const PATTERNS: Pattern[] = [
  {
    id: 'standalone',
    title: 'NgModule → standalone',
    before: `@NgModule({
declarations: [App, OrderCard],
imports: [BrowserModule, HttpClientModule],
bootstrap: [App],
})
export class AppModule {}

platformBrowserDynamic().bootstrapModule(AppModule);`,
    after: `@Component({
selector: 'app-order-card',
imports: [DatePipe],
template: \`...\`,
})
export class OrderCard {}

bootstrapApplication(App, {
providers: [provideHttpClient()],
});`,
    schematic: 'ng generate @angular/core:standalone',
    note: 'Run it three times and pick a mode each time, in this order: convert the components, remove the NgModules nobody needs, then switch to bootstrapApplication.',
  },
  {
    id: 'control-flow',
    title: '*ngIf, *ngFor → @if, @for',
    before: `<p *ngIf="loading; else list">Loading…</p>
<ng-template #list>
<li *ngFor="let order of orders; trackBy: byId">{{ order.id }}</li>
</ng-template>`,
    after: `@if (loading) {
<p>Loading…</p>
} @else {
@for (order of orders; track order.id) {
  <li>{{ order.id }}</li>
}
}`,
    schematic: 'ng generate @angular/core:control-flow',
    note: 'The new blocks need no import, and @for always asks for a track expression.',
  },
  {
    id: 'inject',
    title: 'constructor → inject()',
    before: `export class OrdersPage {
constructor(
  private http: HttpClient,
  private router: Router,
) {}
}`,
    after: `export class OrdersPage {
private readonly http = inject(HttpClient);
private readonly router = inject(Router);
}`,
    schematic: 'ng generate @angular/core:inject',
    note: 'inject() also works in functional guards, interceptors and resolvers, where there is no constructor.',
  },
  {
    id: 'inputs',
    title: '@Input → input()',
    before: `@Input() label = '';
@Input({ required: true }) orderId!: number;`,
    after: `readonly label = input('');
readonly orderId = input.required<number>();
// read as label() and orderId()`,
    schematic: 'ng generate @angular/core:signal-input-migration',
    note: 'Reads change from label to label(). The migration updates the places it can follow, and skips inputs it cannot move safely.',
  },
  {
    id: 'outputs',
    title: '@Output → output()',
    before: `@Output() saved = new EventEmitter<Order>();`,
    after: `readonly saved = output<Order>();
// this.saved.emit(order) stays the same`,
    schematic: 'ng generate @angular/core:output-migration',
    note: 'The parent still listens with (saved)="...", so its template does not change.',
  },
  {
    id: 'queries',
    title: '@ViewChild → viewChild()',
    before: `@ViewChild('box') box!: ElementRef<HTMLDivElement>;`,
    after: `readonly box = viewChild<ElementRef<HTMLDivElement>>('box');
// read as this.box()`,
    schematic: 'ng generate @angular/core:signal-queries-migration',
    note: 'It moves @ViewChild, @ViewChildren, @ContentChild and @ContentChildren to their signal forms.',
  },
];

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CodeBlockDirective,
    CommonMistakeComponent,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    PageHeaderComponent,
    PredictOutputComponent,
    RecapComponent,
  ],
  template: `
    <app-lesson-player [topicId]="'migration'" [section]="section()">
      <!-- ── Why ── -->
      <ng-template appLessonSection="why">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="Migrating to Modern Angular" illustration="migration">
            This site teaches Angular as it is written today. Most jobs start in an app that is a few years old. This lesson teaches you to <em>read</em> that code, and to move it to modern Angular safely, mostly with tools that do the typing for you.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · THE PROBLEM" heading="Angular changed how it is written">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              An app started in 2020 still works today, but it looks different: NgModules, <code class="text-gold-300">*ngIf</code>, <code class="text-gold-300">&#64;Input()</code>, services in the constructor, and zone.js. None of that is wrong. It is the older way, and the newer way is shorter, faster and easier to reason about.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="2 · THE TIMELINE" heading="When each modern feature arrived">
            <div class="mt-3 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">Version</th><th class="px-4 py-2 font-semibold">What it brought</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of timeline; track row.version) {
                    <tr>
                      <td class="whitespace-nowrap px-4 py-2 font-semibold text-gold-300" lang="en" dir="ltr">{{ row.version }}</td>
                      <td class="px-4 py-2">{{ row.change }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              Old and new can live in one app. A standalone component can use an NgModule, and an NgModule can import a standalone component, so you can move one piece at a time.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="TRY IT" heading="Old or modern?">
            <p class="mt-2 text-sm text-stone-400">Decide how each line was written. You see the reason straight away.</p>
            <ul class="mt-4 space-y-4" data-testid="snippets">
              @for (snippet of snippets; track snippet.id) {
                <li class="rounded-xl border border-stone-800 p-3" [attr.data-snippet]="snippet.id">
                  <pre [appCode]="snippet.code" data-file="snippet.ts"></pre>
                  <div class="mt-2 flex flex-wrap gap-2" role="group" [attr.aria-label]="snippet.id">
                    @for (era of eras; track era.id) {
                      <button type="button" (click)="pickEra(snippet.id, era.id)"
                        [attr.aria-pressed]="eraPicks()[snippet.id] === era.id"
                        class="min-h-11 rounded-xl border px-3 text-sm font-semibold hover:bg-stone-800"
                        [class]="eraPicks()[snippet.id] === era.id ? 'border-gold-400 text-gold-300' : 'border-stone-600 text-stone-200'">{{ era.label }}</button>
                    }
                  </div>
                  <p class="mt-2 text-sm" aria-live="polite" [attr.data-result]="eraResult(snippet)">
                    @if (eraPicks()[snippet.id]; as chosen) {
                      @if (chosen === snippet.answer) {
                        <span class="font-semibold text-emerald-400">{{ ui.right }}</span>
                      } @else {
                        <span class="font-semibold text-rose-300">{{ ui.wrong }}</span>
                      }
                      <span class="text-stone-400"> {{ snippet.why }}</span>
                    }
                  </p>
                </li>
              }
            </ul>
            <div class="mt-4 flex flex-wrap items-center gap-3">
              <span class="text-sm text-stone-300" data-testid="era-score">{{ eraScoreText() }}</span>
              <button type="button" (click)="resetEras()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">{{ ui.startAgain }}</button>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="PREDICT" heading="An NgModule component meets Angular 19">
            <app-predict-output [challenge]="standaloneChallenge" />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapWhy" />
        </section>
      </ng-template>

      <!-- ── Update ── -->
      <ng-template appLessonSection="update">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="THE TOOL" heading="ng update moves the versions and fixes the code">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              <code class="text-gold-300">ng update</code> does two jobs. It changes the versions in <code class="text-gold-300">package.json</code> and installs them. Then it runs <em>migrations</em>: small programs that rewrite your code for the changes in that version, such as a renamed function.
            </p>
            <pre class="mt-3" [appCode]="updateCode" data-lang="shell" data-file="Terminal"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="THE STEPS" heading="Every major version, the same five steps">
            <ol class="mt-3 list-decimal space-y-2 ps-5 text-sm text-stone-300">
              @for (step of updateSteps; track step) {
                <li>{{ step }}</li>
              }
            </ol>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="TRY IT" heading="Plan an update">
            <p class="mt-2 text-sm text-stone-400">Pick the version the app is on and the one you want. The terminal shows the commands, one major version per run.</p>
            <div class="mt-3 flex flex-wrap items-end gap-4">
              <label class="text-sm text-stone-300">{{ ui.fromLabel }}
                <select class="ms-2 min-h-11 rounded-xl border border-stone-600 bg-stone-900 px-3 text-stone-100" data-testid="update-from" (change)="setFrom($any($event.target).value)">
                  @for (v of fromVersions; track v) { <option [value]="v" [selected]="v === fromVersion()">{{ v }}</option> }
                </select>
              </label>
              <label class="text-sm text-stone-300">{{ ui.toLabel }}
                <select class="ms-2 min-h-11 rounded-xl border border-stone-600 bg-stone-900 px-3 text-stone-100" data-testid="update-to" (change)="setTo($any($event.target).value)">
                  @for (v of toVersions; track v) { <option [value]="v" [selected]="v === toVersion()">{{ v }}</option> }
                </select>
              </label>
              <button type="button" (click)="dirtyTree.set(!dirtyTree())" [attr.aria-pressed]="dirtyTree()" data-testid="dirty-tree"
                class="min-h-11 rounded-xl border px-4 text-sm font-semibold hover:bg-stone-800"
                [class]="dirtyTree() ? 'border-rose-400 text-rose-300' : 'border-stone-600 text-stone-200'">{{ ui.dirty }}</button>
            </div>
            <div class="mt-4" aria-live="polite">
              <pre [appCode]="terminal()" data-lang="shell" data-file="Terminal" data-testid="update-commands"></pre>
              @if (dirtyTree()) {
                <p class="mt-2 text-xs font-semibold text-rose-300" role="alert" data-testid="update-dirty">{{ ui.dirtyNote }}</p>
              } @else if (plan().skipped) {
                <p class="mt-2 text-xs font-semibold text-amber-300" data-testid="update-skip">{{ skipNote() }}</p>
              } @else if (!plan().commands.length) {
                <p class="mt-2 text-xs text-stone-400" data-testid="update-none">{{ ui.nothingToDo }}</p>
              }
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="THE GUIDE" heading="update.angular.dev">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              The official update guide asks which version you are on, which one you want, and how complex the app is. It then lists what to do before, during and after each step, including the changes no migration can make for you. Libraries such as Angular Material update with the same command: add <code class="text-gold-300">&#64;angular/material&#64;N</code> to it.
            </p>
          </app-lesson-card>

          <app-common-mistake class="mt-5" title="Jumping several versions at once" [wrong]="jumpWrong" [right]="jumpRight">
            The CLI refuses to move more than one major version in one run, because each version's migrations expect the code the version before it left. Run one command per version, and test in between.
          </app-common-mistake>

          <app-lesson-card class="mt-5" variant="highlight" label="PREDICT" heading="From 16 to 18 in one go">
            <app-predict-output [challenge]="jumpChallenge" />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapUpdate" />
        </section>
      </ng-template>

      <!-- ── Patterns ── -->
      <ng-template appLessonSection="patterns">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="THE SCHEMATICS" heading="Angular ships the rewrites">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              A <em>schematic</em> is a program that edits your code. Angular has one for each big change in style. You run it with <code class="text-gold-300">ng generate</code>, read the diff, run the tests, and commit. You can point most of them at one folder with <code class="text-gold-300">--path</code>, to move a little at a time.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="TRY IT" heading="Before and after">
            <p class="mt-2 text-sm text-stone-400">Pick a pattern to see the old code, the modern code, and the command that does the change.</p>
            <div class="mt-3 flex flex-wrap gap-2" role="group" aria-label="Patterns">
              @for (p of patterns; track p.id) {
                <button type="button" (click)="patternId.set(p.id)" [attr.aria-pressed]="patternId() === p.id" [attr.data-pattern]="p.id"
                  class="min-h-11 rounded-xl border px-3 text-sm font-semibold hover:bg-stone-800"
                  [class]="patternId() === p.id ? 'border-gold-400 text-gold-300' : 'border-stone-600 text-stone-200'">{{ p.title }}</button>
              }
            </div>
            <div class="mt-4 grid gap-3 md:grid-cols-2">
              <div>
                <p class="text-xs font-bold uppercase tracking-widest text-rose-300">{{ ui.before }}</p>
                <pre class="mt-2" [appCode]="pattern().before" data-file="old.ts" data-testid="pattern-before"></pre>
              </div>
              <div>
                <p class="text-xs font-bold uppercase tracking-widest text-emerald-400">{{ ui.after }}</p>
                <pre class="mt-2" [appCode]="pattern().after" data-file="modern.ts" data-testid="pattern-after"></pre>
              </div>
            </div>
            <div class="mt-4 rounded-xl border border-stone-700 p-3" aria-live="polite">
              <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ ui.command }}</p>
              <pre class="mt-2" [appCode]="pattern().schematic" data-lang="shell" data-file="Terminal" data-testid="pattern-schematic"></pre>
              <p class="mt-2 text-sm text-stone-400">{{ pattern().note }}</p>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="ONE AT A TIME" heading="A good order">
            <ol class="mt-3 list-decimal space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">Standalone first.</strong> It touches every file's imports, so do it while the rest is still familiar.</li>
              <li><strong class="text-stone-100">Then control flow and inject().</strong> They are safe and mechanical.</li>
              <li><strong class="text-stone-100">Then signal inputs, outputs and queries.</strong> These change how the values are read (<code class="text-gold-300">name()</code>), so check the places the migration could not convert.</li>
            </ol>
          </app-lesson-card>

          <app-common-mistake class="mt-5" title="Reading a signal input like a field" [wrong]="readWrong" [right]="readRight">
            After <code class="text-gold-300">&#64;Input() name</code> becomes <code class="text-gold-300">name = input()</code>, the value is a function. Code that still reads <code class="text-gold-300">this.name</code> gets the signal itself, not the text. The migration fixes the places it can see, and leaves a note where it cannot.
          </app-common-mistake>

          <app-lesson-card class="mt-5" variant="highlight" label="PREDICT" heading="Which schematic?">
            <app-predict-output [challenge]="schematicChallenge" />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapPatterns" />
        </section>
      </ng-template>

      <!-- ── Zoneless ── -->
      <ng-template appLessonSection="zoneless">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="WHAT ZONE.JS DID" heading="It watched everything, and checked everything">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              zone.js wraps the browser's timers, promises and events. After any of them finished, it told Angular to check every component for changes. That is why old code could set a plain field inside <code class="text-gold-300">setTimeout</code> and the screen still followed: zone.js noticed the timer.
            </p>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              Without it, Angular redraws when it is told something changed: a signal the template reads, an event in the template, a new input, or the <code class="text-gold-300">async</code> pipe. The app downloads less, does fewer needless checks, and the error stack traces are easier to read. New apps are zoneless from Angular 21.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="TRY IT" heading="Turn zone.js off">
            <p class="mt-2 text-sm text-stone-400">
              Both counters add one after a short timer. The first keeps the number in a plain field, the second in a signal. Press the button with zone.js on, then turn it off and press again.
            </p>
            <div class="mt-3 flex flex-wrap items-center gap-3">
              <button type="button" (click)="zoneOn.set(!zoneOn())" [attr.aria-pressed]="zoneOn()" data-testid="zone-toggle"
                class="min-h-11 rounded-xl border px-4 text-sm font-semibold hover:bg-stone-800"
                [class]="zoneOn() ? 'border-gold-400 text-gold-300' : 'border-stone-600 text-stone-200'">{{ zoneOn() ? ui.zoneOn : ui.zoneOff }}</button>
              <button type="button" (click)="tick()" data-testid="zone-tick" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">{{ ui.addLater }}</button>
              <button type="button" (click)="resetCounters()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">{{ ui.startAgain }}</button>
            </div>
            <div class="mt-4 grid gap-3 md:grid-cols-2" aria-live="polite">
              <div class="rounded-xl border p-3" [class]="plainStale() ? 'border-rose-400' : 'border-stone-700'">
                <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ ui.plainTitle }}</p>
                <p class="mt-2 text-sm text-stone-200">{{ ui.screenShows }} <strong data-testid="plain-count">{{ plainShown() }}</strong></p>
                <p class="text-xs text-stone-400">{{ ui.fieldHolds }} <span data-testid="plain-real">{{ plainReal() }}</span></p>
                @if (plainStale()) {
                  <p class="mt-2 text-xs font-semibold text-rose-300" role="alert" data-testid="plain-stale">{{ ui.stale }}</p>
                }
              </div>
              <div class="rounded-xl border border-stone-700 p-3">
                <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ ui.signalTitle }}</p>
                <p class="mt-2 text-sm text-stone-200">{{ ui.screenShows }} <strong data-testid="signal-count">{{ signalCount() }}</strong></p>
              </div>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="SWITCHING IT OFF" heading="Two changes in an older app">
            <pre class="mt-3" [appCode]="zonelessCode" data-file="app.config.ts"></pre>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              Then remove <code class="text-gold-300">zone.js</code> from the <code class="text-gold-300">polyfills</code> in <code class="text-gold-300">angular.json</code>, for the build and for the tests. In Angular 18 and 19 the function was still experimental and was called <code class="text-gold-300">provideExperimentalZonelessChangeDetection()</code>.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="WHAT BREAKS" heading="Changes Angular is no longer told about">
            <div class="mt-3 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">Old code</th><th class="px-4 py-2 font-semibold">Fix</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of breakers; track row.old) {
                    <tr>
                      <td class="px-4 py-2 font-mono text-xs text-stone-300" lang="en" dir="ltr">{{ row.old }}</td>
                      <td class="px-4 py-2">{{ row.fix }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              A good test before you switch: move components to <code class="text-gold-300">OnPush</code>. A component that works with OnPush almost always works without zone.js, because OnPush already only redraws when it is told.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="PREDICT" heading="A field set in a timer">
            <app-predict-output [challenge]="zoneChallenge" />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapZoneless" />
        </section>
      </ng-template>

      <!-- ── Plan ── -->
      <ng-template appLessonSection="plan">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="THE PLAN" heading="Small steps, each one green">
            <ol class="mt-3 list-decimal space-y-2 ps-5 text-sm text-stone-300">
              @for (step of planSteps; track step) {
                <li>{{ step }}</li>
              }
            </ol>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="NEW CODE" heading="Stop adding old code first">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              The cheapest step comes before any migration: write every new component the modern way. Then the old part of the app only shrinks. You can make it the default for <code class="text-gold-300">ng generate</code> in <code class="text-gold-300">angular.json</code>, and add a lint rule to the review.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="REVIEW" heading="Find the problems in this plan">
            <p class="mt-2 text-sm text-stone-400">A teammate wrote these steps for moving an Angular 15 app to 18. Tick the ones that are a real problem. Some are fine.</p>
            <ul class="mt-3 space-y-2">
              @for (c of candidates; track c.id) {
                <li>
                  <label class="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-stone-800 p-3 text-sm text-stone-300 hover:bg-stone-800">
                    <input type="checkbox" class="mt-1" [checked]="ticked().has(c.id)" (change)="toggle(c.id)" [attr.data-candidate]="c.id" />
                    <span>{{ c.text }}</span>
                  </label>
                </li>
              }
            </ul>
            <div class="mt-3 flex flex-wrap gap-3">
              <button type="button" (click)="checked.set(true)" data-testid="check-review" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">{{ ui.checkReview }}</button>
              <button type="button" (click)="reset()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">{{ ui.startAgain }}</button>
            </div>
            @if (checked()) {
              <div class="mt-4 space-y-2 text-sm" aria-live="polite" data-testid="review-result">
                <p class="font-semibold text-stone-100">{{ score().found }} / {{ score().total }} {{ ui.foundSuffix }}@if (score().falseAlarms) { · {{ score().falseAlarms }} {{ ui.falseAlarms }} }</p>
                @for (c of candidates; track c.id) {
                  <p class="text-stone-400">
                    <strong [class]="c.real ? 'text-rose-300' : 'text-emerald-400'">{{ c.real ? ui.problem : ui.fine }}</strong> {{ c.text }} {{ c.why }}
                  </p>
                }
              </div>
            }
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapPlan" />
          <app-knowledge-check [items]="checkItems" />
        </section>
      </ng-template>
    </app-lesson-player>
  `,
})
export class MigrationComponent {
  readonly section = input<string>();

  /** Words used by the demos, so the Arabic lesson can replace them. */
  protected readonly ui = {
    right: '✓ Yes.',
    wrong: '✕ Not quite.',
    startAgain: 'Start again',
    fromLabel: 'The app is on',
    toLabel: 'Update to',
    dirty: 'Uncommitted changes',
    dirtyNote: 'ng update stops: commit or stash your changes first, so the migrations can be reviewed and undone.',
    nothingToDo: 'Pick a newer version to update to.',
    before: 'Old',
    after: 'Modern',
    command: 'The command',
    zoneOn: 'zone.js: on',
    zoneOff: 'zone.js: off',
    addLater: 'Add 1 after a timer',
    plainTitle: 'count = 0 (a plain field)',
    signalTitle: 'count = signal(0)',
    screenShows: 'The screen shows',
    fieldHolds: 'The field really holds',
    stale: 'Out of date: nothing told Angular the field changed.',
    checkReview: 'Check my review',
    foundSuffix: 'real problems found',
    falseAlarms: 'false alarms',
    problem: 'Problem:',
    fine: 'Fine:',
  };

  // ── Why: the timeline and old-or-modern ─────────────────────────────────────────────────────────
  protected readonly timeline = [
    { version: 'v14', change: 'Standalone components, as a preview' },
    { version: 'v15', change: 'Standalone components are stable' },
    { version: 'v16', change: 'Signals, as a preview' },
    { version: 'v17', change: 'Built-in control flow (@if, @for) and @defer. Later in 17: input(), model() and output()' },
    { version: 'v18', change: 'Zoneless change detection, as an experiment' },
    { version: 'v19', change: 'Standalone is the default: no standalone: true needed' },
    { version: 'v20', change: 'The signal APIs are stable, and zoneless is stable from 20.2' },
    { version: 'v21', change: 'New apps are zoneless by default' },
  ];

  protected readonly eras: { id: Era; label: string }[] = [
    { id: 'old', label: 'Old style' },
    { id: 'modern', label: 'Modern' },
  ];

  protected readonly snippets: EraSnippet[] = SNIPPETS;

  protected readonly eraPicks = signal<Record<string, Era>>({});
  protected readonly eraRight = computed(() => this.snippets.filter((s) => this.eraPicks()[s.id] === s.answer).length);
  protected readonly eraScoreText = computed(() => `${this.eraRight()} / ${this.snippets.length} right`);

  protected pickEra(id: string, era: Era): void {
    this.eraPicks.update((all) => ({ ...all, [id]: era }));
  }

  protected eraResult(snippet: EraSnippet): 'none' | 'right' | 'wrong' {
    const chosen = this.eraPicks()[snippet.id];
    return !chosen ? 'none' : chosen === snippet.answer ? 'right' : 'wrong';
  }

  protected resetEras(): void {
    this.eraPicks.set({});
  }

  // ── Update: the planner ────────────────────────────────────────────────────────────────────────
  protected readonly updateCode = `ng update                                   # lists what can be updated
ng update @angular/core@18 @angular/cli@18  # moves to 18 and runs its migrations`;

  protected readonly updateSteps = [
    'Commit everything. ng update wants a clean git tree, so the migrations show up as their own change.',
    'Open update.angular.dev for this one step, and do the "before" items.',
    'Check the Node.js and TypeScript versions the new Angular needs.',
    'Run ng update for the next major version only, with the libraries that follow Angular.',
    'Build, run the tests, try the app, commit. Then start again for the next version.',
  ];

  protected readonly fromVersions = [12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
  protected readonly toVersions = [13, 14, 15, 16, 17, 18, 19, 20, 21, 22];
  protected readonly fromVersion = signal(16);
  protected readonly toVersion = signal(17);
  protected readonly dirtyTree = signal(false);
  protected readonly plan = computed(() => planUpdate(this.fromVersion(), this.toVersion()));

  protected readonly jumpError = "Updating multiple major versions of '@angular/core' at once is not supported. Please migrate each major version individually.";
  protected readonly dirtyError = 'Repository is not clean. Please commit or stash any changes before updating.';

  protected readonly terminal = computed(() => {
    const { commands, skipped } = this.plan();
    if (!commands.length) return '# nothing to do';
    const to = this.toVersion();
    if (this.dirtyTree()) return [`$ ng update @angular/core@${to} @angular/cli@${to}`, this.dirtyError].join('\n');
    const lines: string[] = [];
    if (skipped) lines.push(`$ ng update @angular/core@${to} @angular/cli@${to}`, this.jumpError, '', '# one version per run:');
    for (const command of commands) lines.push(`$ ${command}`, '# build, test, commit');
    return lines.join('\n');
  });

  protected skipNote(): string {
    return `That is ${this.plan().commands.length} major versions: ${this.plan().commands.length} runs, with a test and a commit after each.`;
  }

  protected setFrom(value: string): void {
    this.fromVersion.set(Number(value));
  }

  protected setTo(value: string): void {
    this.toVersion.set(Number(value));
  }

  protected readonly jumpWrong = `# on Angular 15
ng update @angular/core@18 @angular/cli@18`;
  protected readonly jumpRight = `ng update @angular/core@16 @angular/cli@16   # test, commit
ng update @angular/core@17 @angular/cli@17   # test, commit
ng update @angular/core@18 @angular/cli@18   # test, commit`;

  // ── Patterns ───────────────────────────────────────────────────────────────────────────────────
  protected readonly patterns: Pattern[] = PATTERNS;

  protected readonly patternId = signal('standalone');
  protected readonly pattern = computed(() => this.patterns.find((p) => p.id === this.patternId()) ?? this.patterns[0]);

  protected readonly readWrong = `readonly name = input('');

greeting() {
  return 'Hi ' + this.name;      // the signal, not the text
}`;
  protected readonly readRight = `readonly name = input('');

greeting() {
  return 'Hi ' + this.name();    // call it to read it
}`;

  // ── Zoneless ───────────────────────────────────────────────────────────────────────────────────
  protected readonly zoneOn = signal(true);
  /** What the plain field really holds. */
  protected readonly plainReal = signal(0);
  /** What the screen shows for the plain field: it only follows when zone.js would have run change detection. */
  protected readonly plainShown = signal(0);
  protected readonly signalCount = signal(0);
  protected readonly plainStale = computed(() => this.plainShown() !== this.plainReal());

  private readonly timers = new Set<ReturnType<typeof setTimeout>>();

  constructor() {
    inject(DestroyRef).onDestroy(() => this.timers.forEach((t) => clearTimeout(t)));
  }

  protected tick(): void {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      this.plainReal.update((n) => n + 1);
      if (this.zoneOn()) this.plainShown.set(this.plainReal());
      this.signalCount.update((n) => n + 1);
    }, 500);
    this.timers.add(timer);
  }

  protected resetCounters(): void {
    this.timers.forEach((t) => clearTimeout(t));
    this.timers.clear();
    this.plainReal.set(0);
    this.plainShown.set(0);
    this.signalCount.set(0);
  }

  protected readonly zonelessCode = `import { provideZonelessChangeDetection } from '@angular/core';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter(routes),
  ],
};`;

  protected readonly breakers = [
    { old: 'setTimeout(() => this.count = 5)', fix: 'Keep count in a signal and call set().' },
    { old: 'http.get(url).subscribe(d => this.data = d)', fix: 'Use a signal, toSignal(), httpResource(), or the async pipe.' },
    { old: 'promise.then(v => this.value = v)', fix: 'Set a signal inside then().' },
    { old: 'zone.onStable / onMicrotaskEmpty', fix: 'Use afterNextRender() or afterEveryRender().' },
    { old: 'fakeAsync() and tick() in tests', fix: 'They need zone.js. Use real waits, jasmine.clock() or await fixture.whenStable().' },
  ];

  // ── Plan ───────────────────────────────────────────────────────────────────────────────────────
  protected readonly planSteps = [
    'Make sure the tests pass before you start, and add a few for the screens that matter most.',
    'Update Angular one major version at a time, with a commit after each.',
    'Run one schematic at a time, on one folder if the app is big. Read the diff, test, commit.',
    'Move components to OnPush and their changing state to signals.',
    'Switch to zoneless last, when the app already works with OnPush.',
  ];

  protected readonly candidates: Candidate[] = [
    { id: 'jump', real: true, text: 'Run ng update @angular/core@18 straight away.', why: 'The CLI refuses jumps of more than one major version. Go through 16 and 17.' },
    { id: 'all', real: true, text: 'Run every schematic, then test once at the end.', why: 'If something breaks, you cannot tell which change did it. One schematic, one test run, one commit.' },
    { id: 'zone', real: true, text: 'Remove zone.js first, then move the timers to signals.', why: 'Every screen that relied on zone.js stops redrawing at once. Move to signals and OnPush first, and remove zone.js last.' },
    { id: 'dirty', real: true, text: 'Use --allow-dirty to update in the middle of other work.', why: 'The migrations mix with unrelated edits, so the change cannot be reviewed or undone on its own.' },
    { id: 'guide', real: false, text: 'Read update.angular.dev for each version step.', why: 'It lists the changes no migration makes for you.' },
    { id: 'mixed', real: false, text: 'Leave some NgModules for later, and write every new component standalone.', why: 'Old and new work together, so moving step by step is safe.' },
    { id: 'tests', real: false, text: 'Run the tests and try the app after each step.', why: 'That is what makes each step safe.' },
  ];
  protected readonly ticked = signal<ReadonlySet<string>>(new Set());
  protected readonly checked = signal(false);
  protected readonly score = computed(() => {
    const real = this.candidates.filter((c) => c.real);
    const found = real.filter((c) => this.ticked().has(c.id)).length;
    const falseAlarms = this.candidates.filter((c) => !c.real && this.ticked().has(c.id)).length;
    return { found, total: real.length, falseAlarms };
  });

  protected toggle(id: string): void {
    this.ticked.update((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    this.checked.set(false);
  }

  protected reset(): void {
    this.ticked.set(new Set());
    this.checked.set(false);
  }

  // ── Challenges, recaps, questions ──────────────────────────────────────────────────────────────
  protected readonly standaloneChallenge: PredictChallenge = {
    question: 'An Angular 18 app has a component with no standalone flag, declared in an NgModule. You run ng update to 19, where standalone is the default. What happens to that component?',
    options: [
      { id: 'a', text: 'It becomes standalone and the NgModule breaks' },
      { id: 'b', text: 'The update adds standalone: false to it, so it keeps working in its NgModule' },
      { id: 'c', text: 'The build fails until you convert it by hand' },
      { id: 'd', text: 'Nothing: NgModules are ignored from 19' },
    ],
    correct: 'b',
    explanation: 'The migration that comes with version 19 writes standalone: false on components that are declared in an NgModule. The app works as before, and you convert them when you are ready.',
  };

  protected readonly jumpChallenge: PredictChallenge = {
    question: 'The app is on Angular 16. You run ng update @angular/core@18 @angular/cli@18. What happens?',
    options: [
      { id: 'a', text: 'It updates to 18 and runs the migrations of 17 and 18' },
      { id: 'b', text: 'It refuses: one major version at a time is supported' },
      { id: 'c', text: 'It updates to 17 and stops' },
      { id: 'd', text: 'It updates to 18 without any migrations' },
    ],
    correct: 'b',
    explanation: 'The CLI says that updating multiple major versions at once is not supported. Update to 17, test and commit, then update to 18.',
  };

  protected readonly schematicChallenge: PredictChallenge = {
    question: 'You want to replace every constructor(private x: X) with inject(). Which command does it?',
    options: [
      { id: 'a', text: 'ng update @angular/core' },
      { id: 'b', text: 'ng generate @angular/core:standalone' },
      { id: 'c', text: 'ng generate @angular/core:inject' },
      { id: 'd', text: 'ng generate service' },
    ],
    correct: 'c',
    explanation: 'Each style change has its own schematic in @angular/core. The inject schematic moves constructor parameters to inject() calls.',
  };

  protected readonly zoneChallenge: PredictChallenge = {
    question: 'In a zoneless app, a component sets  this.count = 5  inside setTimeout. count is a plain field shown in the template. What does the screen show after the timer?',
    options: [
      { id: 'a', text: '5, straight away' },
      { id: 'b', text: 'The old value, until something else makes Angular check the component' },
      { id: 'c', text: 'An error about change detection' },
      { id: 'd', text: '5, but only in development builds' },
    ],
    correct: 'b',
    explanation: 'Without zone.js, nothing tells Angular that the timer changed a field. A signal would tell it. So would an event in the template, which is why the next click often "fixes" the screen.',
  };

  protected readonly recapWhy = [
    'Old Angular uses NgModules, *ngIf, @Input, constructor injection and zone.js. It still works.',
    'Standalone, control flow, signal inputs and zoneless arrived between versions 14 and 21.',
    'Old and new can live in one app, so a migration can go one piece at a time.',
  ];
  protected readonly recapUpdate = [
    'ng update changes the versions and runs migrations that rewrite your code.',
    'One major version per run, from a clean git tree, with a test and a commit after each.',
    'update.angular.dev lists what to do by hand before and after each step.',
  ];
  protected readonly recapPatterns = [
    'Angular ships a schematic for each style change: standalone, control-flow, inject, and the signal inputs, outputs and queries.',
    'Run one at a time, read the diff, test, commit. --path limits one to a folder.',
    'Signal inputs and queries are read by calling them: name(), box().',
  ];
  protected readonly recapZoneless = [
    'zone.js ran change detection after every timer, promise and event. Without it, Angular redraws when it is told.',
    'Signals, template events, inputs and the async pipe tell it. A plain field set in a timer or subscribe() does not.',
    'Turn it on with provideZonelessChangeDetection() and remove zone.js from the polyfills. OnPush first makes it safe.',
  ];
  protected readonly recapPlan = [
    'Tests first, then one version, one schematic and one commit at a time.',
    'Write all new code the modern way, so the old part only shrinks.',
    'Zoneless comes last, after OnPush and signals.',
  ];

  protected readonly checkItems: KnowledgeCheckItem[] = [
    { question: 'Why does ng update want a clean git tree?', answer: 'So the changes the migrations make are a commit of their own, which you can read, test and undo without mixing them with other work.' },
    { question: 'Why can old and new Angular code live in the same app?', answer: 'A standalone component can import an NgModule, and an NgModule can import a standalone component. So you can move one component, or one folder, at a time.' },
    { question: 'A screen stopped updating after you removed zone.js. What do you look for?', answer: 'Plain fields changed in timers, subscribe() callbacks or promises. Move them to signals, or use the async pipe.' },
    { question: 'What changes in a component after @Input() name becomes name = input()?', answer: 'The value is read by calling it: name() in the template and this.name() in the class. It is also read-only: the component cannot assign it.' },
  ];
}
