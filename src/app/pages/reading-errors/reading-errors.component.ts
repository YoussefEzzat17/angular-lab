import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { PredictChallenge, PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';

/** One part of the sample error: the text it covers, and what it tells you. */
export interface ErrorPart {
  id: string;
  label: string;
  text: string;
  explain: string;
}

/** A build error to read, three possible fixes, and why the right one is right. */
export interface FixCase {
  id: string;
  error: string;
  options: { id: string; text: string }[];
  answer: string;
  why: string;
}

/** A runtime error and how to read it. */
export interface Decoded {
  id: string;
  title: string;
  message: string;
  means: string;
  look: string;
  fix: string;
}

/** An HTTP status: what Angular logs, what it means, and which side usually fixes it. */
export interface HttpCase {
  status: number;
  statusText: string;
  means: string;
  side: string;
}

/** One habit, for the review at the end: a real problem, or something that is fine. */
export interface Candidate {
  id: string;
  text: string;
  real: boolean;
  why: string;
}

/** The message Angular puts on an HttpErrorResponse. */
export function httpMessage(url: string, status: number, statusText: string): string {
  return `Http failure response for ${status === 0 ? '(unknown url)' : url}: ${status} ${statusText}`;
}

/** The sample error the anatomy demo takes apart. Kept in English: it is what the terminal prints. */
export const SAMPLE_ERROR = `✘ [ERROR] TS2551: Property 'titel' does not exist on type 'Order'. Did you mean 'title'? [plugin angular-compiler]

    src/app/order-card.ts:14:22:
      14 │     return this.order.titel;
         ╵                       ~~~~~`;

/** The fix-it cases. The error text stays in English; the Arabic lesson replaces the options and reasons. */
export const FIX_CASES: FixCase[] = [
  {
    id: 'ts2551',
    error: `TS2551: Property 'nmae' does not exist on type 'User'. Did you mean 'name'?`,
    options: [
      { id: 'a', text: 'Add a property called nmae to the User interface' },
      { id: 'b', text: 'Fix the spelling to name' },
      { id: 'c', text: 'Add // @ts-ignore above the line' },
    ],
    answer: 'b',
    why: 'The type is right and the code has a typo. Adding the typo to the type, or hiding the error, keeps the bug.',
  },
  {
    id: 'ng8001',
    error: `NG8001: 'app-order-card' is not a known element:
1. If 'app-order-card' is an Angular component, then verify that it is included in the '@Component.imports' of this component.`,
    options: [
      { id: 'a', text: 'Add OrderCard to the imports array of the component that uses it' },
      { id: 'b', text: 'Rename the selector to order-card' },
      { id: 'c', text: 'Add CUSTOM_ELEMENTS_SCHEMA to the component' },
    ],
    answer: 'a',
    why: 'A standalone component only knows the components in its own imports. The schema would silence the error and leave an empty tag on the page.',
  },
  {
    id: 'ng8004',
    error: `NG8004: No pipe found with name 'currency'.`,
    options: [
      { id: 'a', text: 'Write your own currency pipe' },
      { id: 'b', text: 'Remove the pipe and format the number by hand' },
      { id: 'c', text: 'Import CurrencyPipe from @angular/common into the component' },
    ],
    answer: 'c',
    why: 'The pipe exists, the component just has not imported it. Pipes are imported like components.',
  },
  {
    id: 'ts2322',
    error: `TS2322: Type 'string' is not assignable to type 'number'.
    total: number = '0';`,
    options: [
      { id: 'a', text: 'Change the value to the number 0' },
      { id: 'b', text: 'Change the type to any' },
      { id: 'c', text: 'Restart ng serve' },
    ],
    answer: 'a',
    why: 'The value does not match the type you declared. Fix the value (or the type, if the type is the mistake). any only hides the problem.',
  },
];

/** The runtime errors of the decoder. The messages stay in English; the Arabic lesson replaces the explanations. */
export const DECODED: Decoded[] = [
  {
    id: 'injector',
    title: 'NG0201 No provider found',
    message: 'NG0201: No provider found for `BookApi`. Source: Environment Injector.',
    means: 'Something asked for BookApi, with inject() or a constructor, and nothing provides it.',
    look: "The @Injectable decorator of BookApi, and the providers of the app or the component. The message says which injector looked.",
    fix: `@Injectable({ providedIn: 'root' })
export class BookApi {}`,
  },
  {
    id: 'undefined',
    title: 'Cannot read properties of undefined',
    message: `ERROR TypeError: Cannot read properties of undefined (reading 'name')
    at UserCard_Template (user-card.ts:8:20)`,
    means: "The code read .name from something that is undefined, often data that has not arrived yet.",
    look: 'The file and line in the first "at" line: here, the template of UserCard.',
    fix: `@if (user(); as u) {
  <p>{{ u.name }}</p>
}`,
  },
  {
    id: 'changed',
    title: 'NG0100 ExpressionChanged…',
    message: `ERROR RuntimeError: NG0100: ExpressionChangedAfterItHasBeenCheckedError:
Expression has changed after it was checked. Previous value: 'false'. Current value: 'true'.`,
    means: 'A value shown in the template changed while Angular was still checking it, for example set in ngAfterViewInit. It is only reported in development mode.',
    look: 'The code that sets that value after the view was created: lifecycle hooks and child components.',
    fix: `// work the value out instead of setting it late
readonly ready = computed(() => this.items().length > 0);`,
  },
  {
    id: 'route',
    title: 'NG04002 Cannot match any routes',
    message: `ERROR RuntimeError: NG04002: Cannot match any routes. URL Segment: 'orders/7'`,
    means: 'The app navigated to an address that no route matches.',
    look: 'The link or navigate() call that went there, and the paths in app.routes.ts.',
    fix: `{ path: 'orders/:id', component: OrderPage },
{ path: '**', component: NotFound },`,
  },
  {
    id: 'element',
    title: 'NG0304 not a known element',
    message: `NG0304: 'app-order-card' is not a known element (used in the 'OrderPage' component template):
1. If 'app-order-card' is an Angular component, then verify that it is included in the '@Component.imports' of this component.`,
    means: 'The same problem as NG8001, found in the browser instead of by the build. The page shows an empty tag where the card should be.',
    look: 'The imports array of the component named in the message: OrderPage.',
    fix: `@Component({
  selector: 'app-order-page',
  imports: [OrderCard],
  ...
})`,
  },
];

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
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
    RouterLink,
  ],
  template: `
    <app-lesson-player [topicId]="'reading-errors'" [section]="section()">
      <!-- ── Anatomy ── -->
      <ng-template appLessonSection="anatomy">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="Reading Error Messages" illustration="reading-errors">
            Every developer sees red text many times a day. An error message is not a judgement, it is a note from the compiler or the browser telling you <em>what</em> went wrong and <em>where</em>. This lesson teaches you to read it.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · THE IDEA" heading="An error is a set of clues">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              Most errors have the same parts: who is complaining, a code you can look up, a sentence about the problem, and the file and line where it was found. Read them in that order, and the fix is often in the message itself.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="TRY IT" heading="Take an error apart">
            <p class="mt-2 text-sm text-stone-400">This is what ng serve prints for a typo. Pick each part to see what it tells you.</p>
            <pre class="mt-3" [appCode]="sample" data-lang="shell" data-file="Terminal"></pre>
            <div class="mt-3 flex flex-wrap gap-2" role="group" aria-label="Parts">
              @for (part of parts; track part.id) {
                <button type="button" (click)="partId.set(part.id)" [attr.aria-pressed]="partId() === part.id" [attr.data-part]="part.id"
                  class="min-h-11 rounded-xl border px-3 text-sm font-semibold hover:bg-stone-800"
                  [class]="partId() === part.id ? 'border-gold-400 text-gold-300' : 'border-stone-600 text-stone-200'">{{ part.label }}</button>
              }
            </div>
            <div class="mt-4 rounded-xl border border-stone-700 p-3" aria-live="polite" data-testid="part-explain">
              <code class="block whitespace-pre-wrap break-words font-mono text-xs text-gold-300" lang="en" dir="ltr" data-testid="part-text">{{ part().text }}</code>
              <p class="mt-2 text-sm text-stone-300">{{ part().explain }}</p>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="THE RULE" heading="Read the first error first">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              One mistake often causes many errors: a missing import breaks every line that uses it. Scroll up to the first error, fix it, and save. Half of the others usually disappear with it.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="PREDICT" heading="Twelve red lines">
            <app-predict-output [challenge]="firstChallenge" />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapAnatomy" />
        </section>
      </ng-template>

      <!-- ── Build ── -->
      <ng-template appLessonSection="compile">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="BEFORE IT RUNS" heading="Build errors stop the app from starting">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              ng serve and ng build check your code before anything runs. Their errors appear in the terminal, and ng serve also shows them over the page. A code that starts with <code class="text-gold-300">TS</code> comes from TypeScript; a code that starts with <code class="text-gold-300">NG8</code> comes from Angular's template compiler.
            </p>
            <div class="mt-3 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">Code</th><th class="px-4 py-2 font-semibold">It says</th><th class="px-4 py-2 font-semibold">Usual fix</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of buildCodes; track row.code) {
                    <tr>
                      <td class="whitespace-nowrap px-4 py-2 font-semibold text-gold-300" lang="en" dir="ltr">{{ row.code }}</td>
                      <td class="px-4 py-2">{{ row.says }}</td>
                      <td class="px-4 py-2">{{ row.fix }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="SAME PROBLEM, OTHER CODE" heading="NG8 in the build, NG03 in the browser">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              When templates are compiled in the browser, as in this site's editor, the template compiler is not there to stop the build. The same problems then show up in the console with other codes: <code class="text-gold-300">NG0304</code> for an unknown element, <code class="text-gold-300">NG0303</code> for an unknown property, <code class="text-gold-300">NG0302</code> for a missing pipe. The words are the same, so the fix is too.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="TRY IT" heading="Read it, then fix it">
            <p class="mt-2 text-sm text-stone-400">Each error has one good fix. The others make it go away or hide it, and keep the bug.</p>
            <ul class="mt-4 space-y-4">
              @for (c of fixCases; track c.id) {
                <li class="rounded-xl border border-stone-800 p-3" [attr.data-case]="c.id">
                  <pre [appCode]="c.error" data-lang="shell" data-file="Terminal"></pre>
                  <div class="mt-2 flex flex-col gap-2" role="group" [attr.aria-label]="c.id">
                    @for (o of c.options; track o.id) {
                      <button type="button" (click)="pickFix(c.id, o.id)" [attr.aria-pressed]="fixPicks()[c.id] === o.id" [attr.data-option]="o.id"
                        class="min-h-11 rounded-xl border px-3 py-2 text-start text-sm font-semibold hover:bg-stone-800"
                        [class]="fixPicks()[c.id] === o.id ? 'border-gold-400 text-gold-300' : 'border-stone-600 text-stone-200'">{{ o.text }}</button>
                    }
                  </div>
                  <p class="mt-2 text-sm" aria-live="polite" [attr.data-result]="fixResult(c)">
                    @if (fixPicks()[c.id]; as chosen) {
                      @if (chosen === c.answer) {
                        <span class="font-semibold text-emerald-400">{{ ui.right }}</span>
                      } @else {
                        <span class="font-semibold text-rose-300">{{ ui.wrong }}</span>
                      }
                      <span class="text-stone-400"> {{ c.why }}</span>
                    }
                  </p>
                </li>
              }
            </ul>
            <div class="mt-4 flex flex-wrap items-center gap-3">
              <span class="text-sm text-stone-300" data-testid="fix-score">{{ fixScoreText() }}</span>
              <button type="button" (click)="fixPicks.set({})" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">{{ ui.startAgain }}</button>
            </div>
          </app-lesson-card>

          <app-common-mistake class="mt-5" title="Silencing the error instead of fixing it" [wrong]="silenceWrong" [right]="silenceRight">
            <code class="text-gold-300">any</code>, <code class="text-gold-300">// &#64;ts-ignore</code> and <code class="text-gold-300">CUSTOM_ELEMENTS_SCHEMA</code> make the red text go away, and the bug stays. The error was the cheapest moment to find it.
          </app-common-mistake>

          <app-recap class="mt-5" [items]="recapBuild" />
        </section>
      </ng-template>

      <!-- ── Runtime ── -->
      <ng-template appLessonSection="runtime">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="WHILE IT RUNS" heading="Runtime errors live in the console">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              Some mistakes only show when the code runs: data that is not there yet, a service nobody provides, a route that does not exist. Open the browser's developer tools (F12, or Cmd+Option+I on a Mac) and look at the Console tab. Angular prints these with <code class="text-gold-300">ERROR</code> in front.
            </p>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              Every Angular error with a code has its own page at <code class="text-gold-300">angular.dev/errors</code>, such as <code class="text-gold-300">angular.dev/errors/NG0100</code>, with the common causes and fixes.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="TRY IT" heading="The error decoder">
            <p class="mt-2 text-sm text-stone-400">Pick an error you will meet. The decoder says what it means, where to look, and a usual fix.</p>
            <div class="mt-3 flex flex-wrap gap-2" role="group" aria-label="Errors">
              @for (d of decoded; track d.id) {
                <button type="button" (click)="decodedId.set(d.id)" [attr.aria-pressed]="decodedId() === d.id" [attr.data-error]="d.id"
                  class="min-h-11 rounded-xl border px-3 text-sm font-semibold hover:bg-stone-800"
                  [class]="decodedId() === d.id ? 'border-gold-400 text-gold-300' : 'border-stone-600 text-stone-200'"><span lang="en" dir="ltr">{{ d.title }}</span></button>
              }
            </div>
            <pre class="mt-4" [appCode]="current().message" data-lang="shell" data-file="Console" data-testid="decoder-message"></pre>
            <div class="mt-3 grid gap-3 md:grid-cols-2" aria-live="polite">
              <div class="rounded-xl border border-stone-700 p-3">
                <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ ui.means }}</p>
                <p class="mt-2 text-sm text-stone-300" data-testid="decoder-means">{{ current().means }}</p>
                <p class="mt-3 text-xs font-bold uppercase tracking-widest text-gold-400">{{ ui.look }}</p>
                <p class="mt-2 text-sm text-stone-300">{{ current().look }}</p>
              </div>
              <div>
                <p class="text-xs font-bold uppercase tracking-widest text-emerald-400">{{ ui.fix }}</p>
                <pre class="mt-2" [appCode]="current().fix" data-file="fix.ts" data-testid="decoder-fix"></pre>
              </div>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="THE STACK" heading="Read the stack from the top, and look for your files">
            <pre class="mt-3" [appCode]="stackSample" data-lang="shell" data-file="Console"></pre>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              The lines under the message are the <em>stack</em>: the chain of calls that led to the error, newest first. Skip the lines from Angular and other libraries, and stop at the first line that names one of your files. That is where to look.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="PREDICT" heading="Gone in production?">
            <app-predict-output [challenge]="devModeChallenge" />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapRuntime" />
        </section>
      </ng-template>

      <!-- ── HTTP ── -->
      <ng-template appLessonSection="http">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="THE RESPONSE" heading="An HTTP error carries a status">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              When a request fails, HttpClient gives you an <code class="text-gold-300">HttpErrorResponse</code>. Its <code class="text-gold-300">status</code> is the most useful field: it tells you whether the problem is on your side, on the server's side, or between them.
            </p>
            <pre class="mt-3" [appCode]="httpFields" data-file="HttpErrorResponse"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="TRY IT" heading="What does the status say?">
            <p class="mt-2 text-sm text-stone-400">Pick a status. You see the message Angular logs, what it means, and who usually fixes it.</p>
            <div class="mt-3 flex flex-wrap gap-2" role="group" aria-label="Statuses">
              @for (h of httpCases; track h.status) {
                <button type="button" (click)="status.set(h.status)" [attr.aria-pressed]="status() === h.status" [attr.data-status]="h.status"
                  class="min-h-11 min-w-14 rounded-xl border px-3 text-sm font-semibold hover:bg-stone-800"
                  [class]="status() === h.status ? 'border-gold-400 text-gold-300' : 'border-stone-600 text-stone-200'">{{ h.status }}</button>
              }
            </div>
            <pre class="mt-4" [appCode]="httpLog()" data-lang="shell" data-file="Console" data-testid="http-message"></pre>
            <div class="mt-3 rounded-xl border border-stone-700 p-3" aria-live="polite">
              <p class="text-sm text-stone-300" data-testid="http-means">{{ httpCase().means }}</p>
              <p class="mt-2 text-sm font-semibold text-gold-300" data-testid="http-side">{{ httpCase().side }}</p>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="THE NETWORK TAB" heading="See the request itself">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              In the developer tools, the Network tab lists every request. Click the red one to see the address it went to, what was sent, and what the server answered. The server's answer often explains a 400 or a 500 in plain words.
            </p>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              A message that mentions <code class="text-gold-300">CORS</code> comes from the browser, not from Angular: the server did not allow your site's address. It is fixed on the server, and the request shows status 0 in your code.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="PREDICT" heading="Status 0">
            <app-predict-output [challenge]="zeroChallenge" />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapHttp" />
        </section>
      </ng-template>

      <!-- ── Method ── -->
      <ng-template appLessonSection="method">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="THE ROUTINE" heading="The same steps for any error">
            <ol class="mt-3 list-decimal space-y-2 ps-5 text-sm text-stone-300">
              @for (step of steps; track step) {
                <li>{{ step }}</li>
              }
            </ol>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="ASKING FOR HELP" heading="A question that gets a good answer">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              @for (tip of helpTips; track tip) {
                <li>{{ tip }}</li>
              }
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="REVIEW" heading="Find the problems in this approach">
            <p class="mt-2 text-sm text-stone-400">A teammate is stuck on an error. Tick the habits that are a real problem. Some are fine.</p>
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

          <a [routerLink]="ui.errorsPath" class="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-gold-300 hover:underline" data-testid="all-error-pages">{{ ui.errorsLink }}</a>

          <app-recap class="mt-5" [items]="recapMethod" />
          <app-knowledge-check [items]="checkItems" />
        </section>
      </ng-template>
    </app-lesson-player>
  `,
})
export class ReadingErrorsComponent {
  readonly section = input<string>();

  /** Words used by the demos, so the Arabic lesson can replace them. */
  protected readonly ui = {
    right: '✓ Yes.',
    wrong: '✕ Not that one.',
    startAgain: 'Start again',
    means: 'What it means',
    look: 'Where to look',
    fix: 'A usual fix',
    checkReview: 'Check my review',
    foundSuffix: 'real problems found',
    falseAlarms: 'false alarms',
    problem: 'Problem:',
    fine: 'Fine:',
    errorsLink: 'All the error pages',
    errorsPath: '/errors',
  };

  // ── Anatomy ────────────────────────────────────────────────────────────────────────────────────
  protected readonly sample = SAMPLE_ERROR;

  protected readonly parts: ErrorPart[] = [
    { id: 'source', label: 'Who complains', text: '[ERROR] … [plugin angular-compiler]', explain: 'The build found it, before the app ran. "angular-compiler" means it came from compiling your TypeScript and templates.' },
    { id: 'code', label: 'The code', text: 'TS2551', explain: 'TS means TypeScript. Search for the code, or for NG codes open angular.dev/errors, to see the usual causes.' },
    { id: 'message', label: 'The message', text: "Property 'titel' does not exist on type 'Order'.", explain: "The problem in one sentence: you asked an Order for titel, and Order has no such property." },
    { id: 'hint', label: 'The hint', text: "Did you mean 'title'?", explain: 'Many errors suggest the fix. Here it is a typo, and the right name is given to you.' },
    { id: 'location', label: 'The place', text: 'src/app/order-card.ts:14:22', explain: 'File, line 14, column 22. In most editors you can click it, or press Cmd+P (Ctrl+P) and paste it.' },
    { id: 'frame', label: 'The code frame', text: '14 │     return this.order.titel;\n   ╵                       ~~~~~', explain: 'The line itself, with the exact word underlined.' },
  ];
  protected readonly partId = signal('message');
  protected readonly part = computed(() => this.parts.find((p) => p.id === this.partId()) ?? this.parts[0]);

  // ── Build ──────────────────────────────────────────────────────────────────────────────────────
  protected readonly buildCodes = [
    { code: 'TS2551', says: 'Property x does not exist on type Y. Did you mean z?', fix: 'A typo: use the name it suggests.' },
    { code: 'TS2339', says: 'Property x does not exist on type Y', fix: 'A property the type does not have, and no similar name.' },
    { code: 'TS2322', says: 'Type A is not assignable to type B', fix: 'The value and the declared type disagree. Fix whichever is wrong.' },
    { code: 'TS2304', says: 'Cannot find name x', fix: 'A missing import, or a typo in the name.' },
    { code: 'TS2345', says: 'Argument of type A is not assignable to parameter of type B', fix: 'You pass the wrong kind of value to a function.' },
    { code: 'NG8001', says: 'x is not a known element', fix: "Add the component to this component's imports." },
    { code: 'NG8002', says: "Can't bind to x since it isn't a known property of y", fix: 'A typo in the input name, or the component (or directive) is not imported.' },
    { code: 'NG8004', says: 'No pipe found with name x', fix: "Import the pipe into the component's imports." },
  ];

  protected readonly fixCases: FixCase[] = FIX_CASES;
  protected readonly fixPicks = signal<Record<string, string>>({});
  protected readonly fixRight = computed(() => this.fixCases.filter((c) => this.fixPicks()[c.id] === c.answer).length);
  protected readonly fixScoreText = computed(() => `${this.fixRight()} / ${this.fixCases.length} right`);

  protected pickFix(id: string, option: string): void {
    this.fixPicks.update((all) => ({ ...all, [id]: option }));
  }

  protected fixResult(c: FixCase): 'none' | 'right' | 'wrong' {
    const chosen = this.fixPicks()[c.id];
    return !chosen ? 'none' : chosen === c.answer ? 'right' : 'wrong';
  }

  protected readonly silenceWrong = `// @ts-ignore
return this.order.titel;

total: any = '0';`;
  protected readonly silenceRight = `return this.order.title;

total = 0;`;

  // ── Runtime ────────────────────────────────────────────────────────────────────────────────────
  protected readonly decoded: Decoded[] = DECODED;
  protected readonly decodedId = signal('injector');
  protected readonly current = computed(() => this.decoded.find((d) => d.id === this.decodedId()) ?? this.decoded[0]);

  protected readonly stackSample = `ERROR TypeError: Cannot read properties of undefined (reading 'name')
    at UserCard_Template (user-card.ts:8:20)        ← your file: look here
    at executeTemplate (core.mjs:12034:9)
    at refreshView (core.mjs:13541:13)
    at detectChangesInView (core.mjs:13765:9)`;

  // ── HTTP ───────────────────────────────────────────────────────────────────────────────────────
  protected readonly httpFields = `{
  status: 404,                      // the HTTP status, 0 if there was no answer
  statusText: 'Not Found',
  url: 'https://api.example.com/orders/7',
  error: { message: 'Order 7 not found' },   // the server's own answer, if any
  message: 'Http failure response for https://api.example.com/orders/7: 404 Not Found'
}`;

  protected readonly httpCases: HttpCase[] = [
    { status: 0, statusText: 'Unknown Error', means: 'No answer came back: the server is down, the address is wrong, you are offline, or the browser blocked it (CORS).', side: 'Check the server and the address first. CORS is fixed on the server.' },
    { status: 400, statusText: 'Bad Request', means: 'The server did not accept what you sent: a missing field, or the wrong format.', side: 'Usually your code: compare what you send with what the API expects.' },
    { status: 401, statusText: 'Unauthorized', means: 'The server does not know who you are: you are not signed in, or the session has run out.', side: 'Sign in again. In code: send the token or cookie.' },
    { status: 403, statusText: 'Forbidden', means: 'The server knows who you are, and you are not allowed to do this.', side: 'Permissions on the server, or the wrong account.' },
    { status: 404, statusText: 'Not Found', means: 'Nothing at that address: a typo in the URL, or the item does not exist.', side: 'Check the URL in the Network tab first.' },
    { status: 500, statusText: 'Internal Server Error', means: 'The server failed while handling the request.', side: 'The server side: its logs say why.' },
  ];
  protected readonly status = signal(404);
  protected readonly httpCase = computed(() => this.httpCases.find((h) => h.status === this.status()) ?? this.httpCases[0]);
  protected readonly httpLog = computed(() => {
    const h = this.httpCase();
    return `ERROR HttpErrorResponse\n${httpMessage('https://api.example.com/orders/7', h.status, h.statusText)}`;
  });

  // ── Method ─────────────────────────────────────────────────────────────────────────────────────
  protected readonly steps = [
    'Read the whole first error, slowly, including the hint.',
    'Go to the file and line it names. For a runtime error, the first line of the stack that is one of your files.',
    'Make it happen again on purpose, so you know when it is fixed.',
    'Change one thing at a time, and check after each change.',
    'If the code is new to you, look it up: angular.dev/errors for NG codes, the TS code for TypeScript.',
    'Still stuck after a while? Ask for help, with the details below.',
  ];

  protected readonly helpTips = [
    'Paste the full error as text, not a photo of the screen.',
    'Say what you did, what you expected, and what happened instead.',
    'Share the smallest piece of code that still shows the error.',
    'Say what you already tried.',
  ];

  protected readonly candidates: Candidate[] = [
    { id: 'last', real: true, text: 'Starts with the last error in the terminal, because it is the newest.', why: 'The first error is often the cause of the rest. Fix it first.' },
    { id: 'many', real: true, text: 'Changes five things at once, then reloads.', why: 'If it works, you do not know which change fixed it. If it does not, you do not know which one broke more.' },
    { id: 'ignore', real: true, text: 'Adds // @ts-ignore so the build passes.', why: 'The error goes, the bug stays, and now nothing warns you.' },
    { id: 'photo', real: true, text: 'Sends a phone photo of the screen to ask for help.', why: 'Nobody can copy, search or read it well. Paste the error as text.' },
    { id: 'docs', real: false, text: 'Opens angular.dev/errors/NG0201 for an NG0201.', why: 'That page lists the usual causes and fixes.' },
    { id: 'repeat', real: false, text: 'Makes the error happen again before changing anything.', why: 'Now they can tell when it is really fixed.' },
    { id: 'network', real: false, text: 'Opens the Network tab for a failed request.', why: 'It shows the address, the status and the server\'s answer.' },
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
  protected readonly firstChallenge: PredictChallenge = {
    question: 'ng serve prints twelve errors. The first says Cannot find name OrderCard. Where do you start?',
    options: [
      { id: 'a', text: 'With the last one, it is the newest' },
      { id: 'b', text: 'With the first one: a missing import can cause many of the others' },
      { id: 'c', text: 'With the shortest one' },
      { id: 'd', text: 'Restart ng serve and hope' },
    ],
    correct: 'b',
    explanation: 'Errors often come in chains. Every line that uses OrderCard fails because the name is missing, so one import can clear most of the list.',
  };

  protected readonly devModeChallenge: PredictChallenge = {
    question: 'NG0100 ExpressionChangedAfterItHasBeenCheckedError shows during ng serve, and not in the production build. What does that mean?',
    options: [
      { id: 'a', text: 'The bug is gone in production' },
      { id: 'b', text: 'The check only runs in development mode. The value still changes late in production, so the screen can show an old value' },
      { id: 'c', text: 'Production builds fix the code' },
      { id: 'd', text: 'It was a false alarm' },
    ],
    correct: 'b',
    explanation: 'Angular runs an extra check in development mode to catch values that change during a check. Production skips the check, not the problem.',
  };

  protected readonly zeroChallenge: PredictChallenge = {
    question: 'A request fails with status 0 and statusText Unknown Error. What is the most likely cause?',
    options: [
      { id: 'a', text: 'The item does not exist' },
      { id: 'b', text: 'You are not signed in' },
      { id: 'c', text: 'No answer reached the app: the server is down, the address is wrong, or CORS blocked it' },
      { id: 'd', text: 'The server crashed while answering' },
    ],
    correct: 'c',
    explanation: 'Status 0 means there was no HTTP answer at all. 404, 401 and 500 are answers. Look at the Network tab and the console for a CORS message.',
  };

  protected readonly recapAnatomy = [
    'An error has parts: who complains, a code, the message, often a hint, and the file and line.',
    'Read the first error first. One mistake can cause many errors.',
    'The hint and the underlined word often tell you the fix.',
  ];
  protected readonly recapBuild = [
    'TS codes come from TypeScript, NG8 codes from the template compiler. Both stop the build.',
    'In the browser the same template problems appear as NG0304, NG0303 and NG0302.',
    'Fix the cause. any, @ts-ignore and schemas only hide the error.',
  ];
  protected readonly recapRuntime = [
    'Runtime errors appear in the Console tab of the developer tools.',
    'angular.dev/errors explains every NG code.',
    'In a stack, skip library lines and stop at the first line from your own files.',
  ];
  protected readonly recapHttp = [
    'HttpErrorResponse.status tells you where the problem is.',
    '0 means no answer; 4xx usually your request; 5xx the server.',
    'The Network tab shows the request, the status and the server\'s own message.',
  ];
  protected readonly recapMethod = [
    'Read, go to the line, reproduce, change one thing, check.',
    'Ask for help with the full error as text, what you expected, and a small example.',
  ];

  protected readonly checkItems: KnowledgeCheckItem[] = [
    { question: 'Why fix the first error before the others?', answer: 'Later errors are often caused by the first one, such as every use of a name that failed to import. Fixing it can clear many at once.' },
    { question: "What does NG8001: 'app-x' is not a known element usually mean?", answer: "The component with that selector is not in the imports of the component whose template uses it. Add it to that component's imports." },
    { question: 'A request fails with status 401. What does that tell you?', answer: 'The server does not know who you are: you are not signed in, or the session or token is missing or expired.' },
    { question: 'Where do you find what an NG code means?', answer: 'At angular.dev/errors, followed by the code, for example angular.dev/errors/NG0100.' },
  ];
}
