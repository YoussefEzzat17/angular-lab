import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

import { DemoAuthService } from '../../core/services/demo-auth.service';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { RecapComponent } from '../../shared/recap.component';
import { FlowDiagramComponent } from '../../shared/flow-diagram.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { OrderStepsComponent } from '../../shared/order-steps.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { PredictOutputComponent } from '../../shared/predict-output.component';
import type { PredictChallenge } from '../../shared/predict-output.component';
import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { GuardGateDemoComponent } from './guard-gate-demo.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CommonMistakeComponent,
    RecapComponent,
    RouterLink,
    FlowDiagramComponent,
    CodeBlockDirective,
    GuardGateDemoComponent,
    PageHeaderComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    KnowledgeCheckComponent,
    OrderStepsComponent,
    PredictOutputComponent,
  ],
  template: `
    <app-lesson-player [topicId]="'guards'" [section]="section()">

      <!-- ── Section 1 · Why guards ── -->
      <ng-template appLessonSection="why">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="Route Guards" illustration="guards">
            Routing decides <em>which</em> page to show; a guard decides <em>whether the user may see it at all</em>. A guard is
            a small function the router runs before it activates a route. Return <code class="text-gold-300">true</code> to let
            the user in, or a redirect to send them somewhere else.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · THE PROBLEM" heading="Anyone can type a URL">
            <p class="mt-2 text-sm text-stone-400">
              In a single-page app the router lives in the browser. If a visitor types <code class="text-gold-300">/admin</code> into the address bar, the router opens the admin page,
              because nothing told it not to. A guard is the thing that tells it.
            </p>
            <app-flow-diagram class="mt-4 block" from="visitor types /admin" to="router asks the guard first" direction="right" />
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="2 · THE MENTAL MODEL" heading="A bouncer at the door" tone="amber">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">The route</strong> is a room. <strong class="text-stone-100">The guard</strong> is the bouncer who checks you before you go in.</li>
              <li><strong class="text-stone-100">"Come in"</strong> is <code class="text-gold-300">true</code>. The page opens.</li>
              <li><strong class="text-stone-100">"Go to the other door"</strong> is a <code class="text-gold-300">UrlTree</code>. The router sends you somewhere else, such as the login page.</li>
              <li><strong class="text-stone-100">"Not tonight"</strong> is <code class="text-gold-300">false</code>. You stay where you were, and nothing happens.</li>
            </ul>
          </app-lesson-card>
          <app-recap class="mt-5" [items]="recapWhy" />
        </section>
      </ng-template>

      <!-- ── Section 2 · canActivate ── -->
      <ng-template appLessonSection="can-activate">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="3 · CANACTIVATE" heading="A function that answers yes or no">
            <p class="mt-2 text-sm text-stone-400">
              Attach a guard to a route with <code class="text-gold-300">canActivate</code>. Before the page loads, the router calls it.
            </p>
            <app-flow-diagram class="mt-4 block" from="navigate to /guards/members" to="membersGuard() → true / redirect" direction="right" />
            <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200">{{ guardCode }}</pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="4 · WHAT A GUARD CAN RETURN" heading="Three answers, in four wrappers">
            <div class="mt-4 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">Return value</th><th class="px-4 py-2 font-semibold">What the router does</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of returnTypes; track row.value) {
                    <tr>
                      <td class="whitespace-nowrap px-4 py-2 font-mono text-gold-300">{{ row.value }}</td>
                      <td class="px-4 py-2">{{ row.effect }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            <p class="mt-3 text-sm text-stone-400">
              A guard may also return an <code class="text-gold-300">Observable</code> or a <code class="text-gold-300">Promise</code> of those answers, which is how a guard waits for a server check.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="5 · THE MODERN WAY" heading="A plain function that uses inject()">
            <p class="mt-2 text-sm text-stone-400">
              Guards are functions now. They use <code class="text-gold-300">inject()</code> to get what they need. Class-based guards still exist but are deprecated.
              A function that returns a guard lets you reuse one check with different settings.
            </p>
            <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200">{{ factoryCode }}</pre>
          </app-lesson-card>
          <app-recap class="mt-5" [items]="recapCan" />
        </section>
      </ng-template>

      <!-- ── Section 3 · Simulator ── -->
      <ng-template appLessonSection="simulator">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="6 · SEE IT" heading="Send visitors to three pages and watch the guard decide">
            <ol class="mt-2 list-decimal space-y-1 ps-5 text-sm text-stone-400">
              <li>A <strong class="text-stone-200">guest</strong> opens <strong class="text-stone-200">/members</strong>: the guard redirects.</li>
              <li>A <strong class="text-stone-200">member</strong> opens <strong class="text-stone-200">/admin</strong>: the guard returns false, so nothing happens.</li>
              <li>An <strong class="text-stone-200">admin</strong> opens <strong class="text-stone-200">/admin</strong>: the guard returns true.</li>
            </ol>
            <app-guard-gate-demo />
          </app-lesson-card>
          <app-recap class="mt-5" [items]="recapSim" />
        </section>
      </ng-template>

      <!-- ── Section 4 · Try it ── -->
      <ng-template appLessonSection="try-it">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <div class="grid gap-5 md:grid-cols-2">
            <app-lesson-card variant="highlight" label="7 · TRY IT FOR REAL" heading="Log in, then open the members page">
              <p class="mt-2 text-sm text-stone-400">
                This one uses this app's own router and guard. The "login" is only a switch (no real account). With it off, the guard blocks the page and redirects you back here.
              </p>

              <div class="mt-5 flex items-center justify-between gap-3 rounded-xl bg-stone-800 p-4">
                <span class="text-sm text-stone-300">
                  Status:
                  <strong [class]="auth.loggedIn() ? 'text-emerald-400' : 'text-[rgb(var(--panel-danger-heading))]'">
                    {{ auth.loggedIn() ? 'logged in' : 'logged out' }}
                  </strong>
                </span>
                <button
                  type="button"
                  role="switch"
                  [attr.aria-checked]="auth.loggedIn()"
                  (click)="auth.toggle()"
                  class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold hover:bg-stone-700"
                >
                  {{ auth.loggedIn() ? 'Log out' : 'Log in' }}
                </button>
              </div>

              <a routerLink="/guards/members" class="mt-4 inline-block rounded-xl bg-gold-solid px-4 py-2.5 font-semibold text-white hover:bg-gold-solid-hover">
                Open the members page →
              </a>

              @if (denied()) {
                <p role="alert" class="mt-4 rounded-xl border border-[rgb(var(--panel-danger-heading))]/30 bg-[rgb(var(--panel-danger-bg))] p-4 text-sm text-stone-200">
                  <strong class="text-[rgb(var(--panel-danger-heading))]">Blocked.</strong> The guard returned a redirect to
                  <code class="text-gold-300">/learn/guards/try-it?denied=1</code> because you are logged out. Log in and try again.
                </p>
              }
            </app-lesson-card>
          </div>

          <app-lesson-card class="mt-5" variant="highlight" label="PREDICT" heading="What does the visitor see?">
            <app-predict-output [challenge]="falseChallenge" />
          </app-lesson-card>
          <app-recap class="mt-5" [items]="recapTry" />
        </section>
      </ng-template>

      <!-- ── Section 5 · The five kinds ── -->
      <ng-template appLessonSection="five-kinds">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="8 · THE FIVE KINDS" heading="Pick the guard that matches the question">
            <div class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              @for (kind of kinds; track kind.name) {
                <div class="rounded-xl bg-stone-800 p-4">
                  <p class="font-mono text-sm font-semibold text-gold-300">{{ kind.name }}</p>
                  <p class="mt-1 text-sm text-stone-400">{{ kind.when }}</p>
                </div>
              }
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="PUT IT IN ORDER" heading="What the router does with a guard">
            <p class="mt-2 text-sm text-stone-400">Put these four steps in the order they happen when someone navigates to a protected page.</p>
            <app-order-steps
              [steps]="routerSteps"
              explanation="The router first finds the route for the URL, then asks its canActivate guards. Resolvers run only after every guard said yes, and the component is created last. A page that is turned away never gets built."
            />
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="THE EXIT GUARD" heading="canDeactivate asks before you leave">
            <p class="mt-2 text-sm text-stone-400">
              <code class="text-gold-300">canActivate</code> guards the door in. <code class="text-gold-300">canDeactivate</code> guards the door out, most often to protect unsaved work.
              Type something, then try to leave.
            </p>
            <label class="mt-3 block text-xs text-stone-400" for="draft-note">Draft note</label>
            <textarea id="draft-note" rows="2" [value]="draft()" (input)="draft.set($any($event.target).value); leaveAsked.set(false); left.set(false)"
                      class="mt-1 w-full rounded-xl border border-stone-600 bg-stone-800 px-3 py-2 text-sm text-stone-100 focus:border-gold-400 focus:outline-none"></textarea>
            <div class="mt-3 flex flex-wrap gap-2">
              <button type="button" (click)="tryLeave()" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">Leave this page</button>
              @if (leaveAsked()) {
                <button type="button" (click)="confirmLeave()" class="min-h-11 rounded-xl border border-rose-400/60 px-4 text-sm font-semibold text-rose-200 hover:bg-stone-800">Discard and leave</button>
                <button type="button" (click)="leaveAsked.set(false)" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">Stay</button>
              }
            </div>
            <p class="mt-3 text-sm" aria-live="polite" [class]="left() ? 'text-emerald-300' : leaveAsked() ? 'text-amber-300' : 'text-stone-400'">
              {{ left() ? 'You left the page.' : leaveAsked() ? 'The guard returned false and asks: leave and lose the note?' : 'You are on the page.' }}
            </p>
            <pre class="mt-3" [appCode]="deactivateCode"></pre>
          </app-lesson-card>

          <app-common-mistake class="mt-5" title="Treating a guard as security" [wrong]="mistakeSecurityWrong" [right]="mistakeSecurityRight">
            A guard only controls the browser. Anyone can call your API directly, so the server must check permissions again.
          </app-common-mistake>

          <app-common-mistake class="mt-5" title="Calling router.navigate() inside the guard" [wrong]="mistakeNavigateWrong" [right]="mistakeNavigateRight">
            Return a <code class="text-gold-300">UrlTree</code> so the redirect is part of the same navigation, with no half-finished route in between.
          </app-common-mistake>

          <app-lesson-card class="mt-5" variant="danger" label="TWO MORE" heading="Other guard mistakes to avoid">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">Returning false and leaving the user stuck.</strong> <code class="text-gold-300">false</code> only cancels the navigation. Return a <code class="text-gold-300">UrlTree</code> to send the visitor somewhere useful, such as the login page.</li>
              <li><strong class="text-stone-100">Checking inside the component instead.</strong> By then the component has already been created, so protected content can flash on screen first.</li>
            </ul>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapFive" />

          <app-knowledge-check [items]="recapItems" />
        </section>
      </ng-template>

    </app-lesson-player>
  `,
})
export class GuardsComponent {
  /** Set by the router from the :section URL param (withComponentInputBinding). */
  readonly section = input<string>();

  readonly auth = inject(DemoAuthService);
  private readonly route = inject(ActivatedRoute);

  readonly denied = toSignal(this.route.queryParamMap.pipe(map((params) => params.get('denied') === '1')), { initialValue: false });

  readonly guardCode = `export const membersGuard: CanActivateFn = () => {
  const auth = inject(DemoAuthService);
  const router = inject(Router);

  return auth.loggedIn()
    ? true
    : router.createUrlTree(['/learn', 'guards', 'try-it'], { queryParams: { denied: '1' } });
};

// in app.routes.ts
{ path: 'guards/members', canActivate: [membersGuard], loadComponent: ... }`;

  readonly factoryCode = `// one function, many routes
export const roleGuard = (role: string): CanActivateFn => () => {
  const auth = inject(AuthService);
  return auth.role() === role ? true : inject(Router).createUrlTree(['/login']);
};

{ path: 'admin',   canActivate: [roleGuard('admin')],   loadComponent: ... }
{ path: 'billing', canActivate: [roleGuard('finance')], loadComponent: ... }`;

  readonly returnTypes = [
    { value: 'true', effect: 'The navigation goes ahead and the page opens.' },
    { value: 'false', effect: 'The navigation is cancelled. The user stays where they were.' },
    { value: 'UrlTree', effect: 'The navigation is cancelled and the router goes to that URL instead.' },
    { value: 'Observable | Promise', effect: 'The router waits for it, then treats the result like one of the above.' },
  ];

  readonly kinds = [
    { name: 'canActivate', when: 'May this user open this route?' },
    { name: 'canActivateChild', when: 'Same question, for every child route under a parent.' },
    { name: 'canDeactivate', when: 'May the user leave? (e.g. unsaved changes)' },
    { name: 'canMatch', when: 'Should this route even exist for this user? (feature flags, roles)' },
    { name: 'resolve', when: 'Not a yes/no — load the data the page needs before it shows.' },
  ];

  readonly falseChallenge: PredictChallenge = {
    question: 'A guard returns false for /admin. What does the visitor see?',
    code: 'export const adminGuard: CanActivateFn = () => {\n  return false;\n};',
    options: [
      { id: 'login', text: 'They are sent to the login page' },
      { id: 'error', text: 'An error page appears' },
      { id: 'stay', text: 'Nothing: they stay on the page they were on' },
      { id: 'open', text: 'The admin page opens anyway' },
    ],
    correct: 'stay',
    explanation: 'false only cancels the navigation. If you want the visitor to land somewhere useful, return a UrlTree such as the login page.',
  };

  readonly routerSteps = [
    'The router finds the route that matches the URL',
    'The router runs the canActivate guards of that route',
    'The router runs the resolvers, if there are any',
    'The component is created and shown',
  ];

  protected readonly draft = signal('');
  protected readonly leaveAsked = signal(false);
  protected readonly left = signal(false);

  protected tryLeave(): void {
    if (this.draft().trim()) this.leaveAsked.set(true);
    else this.left.set(true);
  }

  protected confirmLeave(): void {
    this.leaveAsked.set(false);
    this.left.set(true);
    this.draft.set('');
  }

  protected readonly deactivateCode = `export interface HasUnsavedChanges { hasUnsavedChanges(): boolean; }

export const unsavedGuard: CanDeactivateFn<HasUnsavedChanges> = (page) =>
  !page.hasUnsavedChanges() || confirm('Leave and lose your changes?');

{ path: 'notes/new', component: NewNoteComponent, canDeactivate: [unsavedGuard] }`;

  protected readonly mistakeSecurityWrong = `// the guard hides the admin page, but the API is open
this.http.delete('/api/users/7')     // anyone can call this`;
  protected readonly mistakeSecurityRight = `// guard for the user experience, server check for the security
{ path: 'admin', canActivate: [adminGuard], component: AdminComponent }
// and the server rejects /api/users/7 unless the caller is an admin`;
  protected readonly mistakeNavigateWrong = `export const authGuard: CanActivateFn = () => {
  if (!inject(Auth).loggedIn()) inject(Router).navigate(['/login']);
  return false;
};`;
  protected readonly mistakeNavigateRight = `export const authGuard: CanActivateFn = () =>
  inject(Auth).loggedIn() || inject(Router).createUrlTree(['/login']);`;

  protected readonly recapWhy = [
    'Anyone can type a URL, so some routes need a check first.',
    'A guard is a function the router runs before it opens a route.',
    'It answers yes, no, or "go there instead".',
  ];
  protected readonly recapCan = [
    'canActivate returns true, false or a UrlTree.',
    'Write guards as plain functions that use inject().',
    'Return a UrlTree to redirect, for example to the login page.',
  ];
  protected readonly recapSim = [
    'The same guard gives different answers for different visitors.',
    'false cancels; a UrlTree redirects.',
    'The visitor never sees a page the guard turned away.',
  ];
  protected readonly recapTry = [
    'A guard can read your login state before the page is created.',
    'The members page opens only after you log in.',
    'The server must still check permissions.',
  ];
  protected readonly recapFive = [
    'canActivate, canActivateChild, canDeactivate, canMatch and canLoad ask different questions.',
    'canDeactivate protects unsaved work when leaving a page.',
    'A guard is for user experience; the server is for security.',
  ];

  readonly recapItems: KnowledgeCheckItem[] = [
    {
      question: 'What can a canActivate guard return, and what does each result do?',
      answer: 'true lets the navigation continue; false cancels it and the user stays where they were; a UrlTree cancels it and redirects to that URL instead.',
    },
    {
      question: 'Why return a UrlTree instead of calling router.navigate() inside the guard?',
      answer: 'A UrlTree lets the router handle the redirect as part of the same navigation, so history stays clean and there is no race between your navigate() call and the original one.',
    },
    {
      question: 'Does a guard make a page secure?',
      answer: 'No. Guards only control what the browser shows — anyone can change client-side code. Real protection must also happen on the server, for example by checking the token on every API call.',
    },
  ];
}
