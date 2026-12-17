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

export type Place = 'component' | 'store' | 'url' | 'form';

/** A piece of state, and the one place that should own it. */
export interface Scenario {
  id: string;
  text: string;
  answer: Place;
  why: string;
}

export interface DemoProduct {
  id: number;
  name: string;
  price: number;
}

export interface CartLine extends DemoProduct {
  qty: number;
}

export interface CartState {
  items: CartLine[];
}

export type Feature = 'state' | 'computed' | 'methods';
export type LoadStatus = 'idle' | 'loading' | 'loaded' | 'error';

export interface LoadState {
  status: LoadStatus;
  items: string[];
  error: string | null;
}

/** One claim about a store, for the review at the end: a real problem, or something that is fine. */
export interface Candidate {
  id: string;
  text: string;
  real: boolean;
  why: string;
}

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
    <app-lesson-player [topicId]="'state-management'" [section]="section()">
      <!-- ── Why ── -->
      <ng-template appLessonSection="why">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="State Management" illustration="state-management">
            <em>State</em> is the data your app remembers: what is in the cart, which tab is open, whether a request is still loading. State management is deciding where each piece lives, and who is allowed to change it.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · THE PROBLEM" heading="Two components, two answers">
            <p class="mt-2 text-sm text-stone-400">
              The header shows how many items are in the cart. The cart page lists them. If each keeps its own copy, one of them is soon wrong. The fix is not to keep the copies in sync, it is to keep <strong class="text-stone-100">one copy</strong> and let everyone read it.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="2 · THE RULE" heading="One owner for every piece of state">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">One owner.</strong> A piece of state lives in exactly one place. Others read it, they do not copy it.</li>
              <li><strong class="text-stone-100">As close as possible.</strong> Keep it in the component that needs it. Move it up only when a second place needs it too.</li>
              <li><strong class="text-stone-100">Changed in one way.</strong> The owner offers a few methods. Nobody else reaches in.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="3 · THE LADDER" heading="Start at the top, step down only when it hurts">
            <div class="mt-3 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">Kind of state</th><th class="px-4 py-2 font-semibold">Example</th><th class="px-4 py-2 font-semibold">Where it lives</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of ladder; track row.kind) {
                    <tr>
                      <td class="whitespace-nowrap px-4 py-2 font-semibold text-stone-200">{{ row.kind }}</td>
                      <td class="px-4 py-2">{{ row.example }}</td>
                      <td class="px-4 py-2 text-gold-300">{{ row.where }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="TRY IT" heading="Where would you put it?">
            <p class="mt-2 text-sm text-stone-400">Pick the place that should own each piece of state. You see the reason straight away.</p>
            <ul class="mt-4 space-y-4" data-testid="scenarios">
              @for (scenario of scenarios; track scenario.id) {
                <li class="rounded-xl border border-stone-800 p-3" [attr.data-scenario]="scenario.id">
                  <p class="text-sm font-semibold text-stone-200">{{ scenario.text }}</p>
                  <div class="mt-2 flex flex-wrap gap-2" role="group" [attr.aria-label]="scenario.text">
                    @for (place of places; track place.id) {
                      <button type="button" (click)="pick(scenario.id, place.id)"
                        [attr.aria-pressed]="picks()[scenario.id] === place.id"
                        class="min-h-11 rounded-xl border px-3 text-sm font-semibold hover:bg-stone-800"
                        [class]="picks()[scenario.id] === place.id ? 'border-gold-400 text-gold-300' : 'border-stone-600 text-stone-200'">{{ place.label }}</button>
                    }
                  </div>
                  <p class="mt-2 text-sm" aria-live="polite" [attr.data-result]="result(scenario)">
                    @if (picks()[scenario.id]; as chosen) {
                      @if (chosen === scenario.answer) {
                        <span class="font-semibold text-emerald-400">{{ ui.right }}</span>
                      } @else {
                        <span class="font-semibold text-rose-300">{{ ui.notThere }}</span>
                      }
                      <span class="text-stone-400"> {{ scenario.why }}</span>
                    }
                  </p>
                </li>
              }
            </ul>
            <div class="mt-4 flex flex-wrap items-center gap-3">
              <span class="text-sm text-stone-300" data-testid="scenario-score">{{ scoreText() }}</span>
              <button type="button" (click)="resetPicks()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">{{ ui.startAgain }}</button>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="PREDICT" heading="Two components, one count">
            <app-predict-output [challenge]="separateChallenge" />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapWhy" />
        </section>
      </ng-template>

      <!-- ── Service: a store built by hand ── -->
      <ng-template appLessonSection="service">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="THE IDEA" heading="A store is a class that owns state">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              A <em>store</em> is an ordinary service with three jobs: hold the state, offer read-only views of it, and offer the only methods that change it. You already know every piece, because they are just signals.
            </p>
            <pre class="mt-3" [appCode]="storeByHandCode" data-file="cart.store.ts"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="THREE RULES" heading="What makes it a good store">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">The signal is private and holds one object.</strong> Components cannot call <code class="text-gold-300">set()</code> on it.</li>
              <li><strong class="text-stone-100">Components read computed values.</strong> A <code class="text-gold-300">computed()</code> is read-only, and it works out totals and counts from the state, so they can never drift apart.</li>
              <li><strong class="text-stone-100">Every change makes a new object.</strong> A signal only tells the world when its value is a different object. Changing an array in place makes no difference to it.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="TRY IT" heading="Use the store, then break it">
            <p class="mt-2 text-sm text-stone-400">
              Add products and watch the three parts: what the store holds, what was worked out from it, and the log of what happened. Then turn on <strong class="text-stone-200">Change the array in place</strong> and add again.
            </p>
            <div class="mt-3 flex flex-wrap gap-2" role="group" aria-label="Products">
              @for (product of products; track product.id) {
                <button type="button" (click)="addToCart(product)" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800" [attr.data-add]="product.id">{{ ui.add }} {{ product.name }} (\${{ product.price }})</button>
              }
            </div>
            <div class="mt-3 flex flex-wrap items-center gap-3">
              <button type="button" (click)="byHand.set(!byHand())" [attr.aria-pressed]="byHand()" data-testid="by-hand"
                class="min-h-11 rounded-xl border px-4 text-sm font-semibold hover:bg-stone-800"
                [class]="byHand() ? 'border-rose-400 text-rose-300' : 'border-stone-600 text-stone-200'">{{ ui.byHand }}</button>
              <button type="button" (click)="resetCart()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">{{ ui.startAgain }}</button>
            </div>

            <div class="mt-4 grid gap-3 md:grid-cols-3">
              <div class="rounded-xl border border-stone-700 p-3">
                <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ ui.holds }}</p>
                <pre class="mt-2" [appCode]="cartJson()" data-lang="json" data-file="state" data-testid="cart-state"></pre>
              </div>
              <div class="rounded-xl border p-3" [class]="inSync() ? 'border-stone-700' : 'border-rose-400'" aria-live="polite">
                <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ ui.worksOut }}</p>
                <p class="mt-2 text-sm text-stone-200">{{ ui.itemsLabel }}: <strong data-testid="cart-count">{{ cartCount() }}</strong></p>
                <p class="text-sm text-stone-200">{{ ui.totalLabel }}: <strong data-testid="cart-total">\${{ cartTotal() }}</strong></p>
                @if (!inSync()) {
                  <p class="mt-2 text-xs font-semibold text-rose-300" role="alert" data-testid="cart-stale">{{ ui.stale }}</p>
                }
              </div>
              <div class="rounded-xl border border-stone-700 p-3">
                <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ ui.logTitle }}</p>
                <ol class="mt-2 space-y-1 text-xs text-stone-400" data-testid="cart-log">
                  @for (entry of log(); track $index) {
                    <li>{{ entry }}</li>
                  } @empty {
                    <li>{{ ui.nothingYet }}</li>
                  }
                </ol>
              </div>
            </div>
          </app-lesson-card>

          <app-common-mistake class="mt-5" title="Changing the array in place" [wrong]="mutateWrong" [right]="mutateRight">
            The signal still holds the same array, so it sees no change: the computed values stay as they were and the screen does not update. Make a new array with the spread operator, <code class="text-gold-300">filter</code> or <code class="text-gold-300">map</code>, and give it to <code class="text-gold-300">update()</code>.
          </app-common-mistake>

          <app-lesson-card class="mt-5" variant="highlight" label="PREDICT" heading="Same object, no news">
            <app-predict-output [challenge]="mutateChallenge" />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapService" />
        </section>
      </ng-template>

      <!-- ── SignalStore ── -->
      <ng-template appLessonSection="signalstore">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="THE LIBRARY" heading="NgRx SignalStore builds that store from pieces">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              <code class="text-gold-300">&#64;ngrx/signals</code> is a small library from the NgRx team. It does not add anything you could not write by hand. It gives the same store a fixed shape, so every store in a project looks the same and a new teammate can read it at once.
            </p>
            <pre class="mt-3" [appCode]="installCode" data-lang="shell" data-file="Terminal"></pre>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              The editor in this site only knows Angular itself, so the Build it task makes the hand-made store. Here you learn to read the library version, which is built on the same idea.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="THE SAME CART" heading="Four building blocks">
            <pre class="mt-3" [appCode]="signalStoreCode" data-file="cart.store.ts"></pre>
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><code class="text-gold-300">signalStore(...)</code> takes an optional configuration, such as <code class="text-gold-300">providedIn: 'root'</code>, then the features, in order. It returns a class you inject.</li>
              <li><code class="text-gold-300">withState</code> declares the state. Each top-level property becomes a signal on the store, so you read <code class="text-gold-300">store.items()</code>.</li>
              <li><code class="text-gold-300">withComputed</code> adds derived values. It receives the store so far, so it can read <code class="text-gold-300">items</code>.</li>
              <li><code class="text-gold-300">withMethods</code> adds the methods. Inside them, <code class="text-gold-300">patchState</code> is the way to change state.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="HAND-MADE VS SIGNALSTORE" heading="Same idea, side by side">
            <div class="mt-3 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">By hand</th><th class="px-4 py-2 font-semibold">SignalStore</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of mapping; track row.hand) {
                    <tr>
                      <td class="px-4 py-2 font-mono text-xs text-stone-300" lang="en" dir="ltr">{{ row.hand }}</td>
                      <td class="px-4 py-2 text-xs">
                        <code class="font-mono text-gold-300" lang="en" dir="ltr">{{ row.library }}</code>
                        @if (row.note) { <span class="text-stone-400"> {{ row.note }}</span> }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="TRY IT" heading="Assemble a store">
            <p class="mt-2 text-sm text-stone-400">Switch the features on and off. The code changes, and so does what a component is able to use.</p>
            <div class="mt-3 flex flex-wrap gap-2" role="group" aria-label="Features">
              @for (feature of featureList; track feature.id) {
                <button type="button" (click)="toggleFeature(feature.id)" [attr.aria-pressed]="features().has(feature.id)" [attr.data-feature]="feature.id"
                  class="min-h-11 rounded-xl border px-4 text-sm font-semibold hover:bg-stone-800"
                  [class]="features().has(feature.id) ? 'border-gold-400 text-gold-300' : 'border-stone-600 text-stone-200'">{{ feature.label }}</button>
              }
            </div>
            <div class="mt-4 grid gap-3 md:grid-cols-2">
              <pre [appCode]="storeCode()" data-lang="ts" data-file="cart.store.ts" data-testid="store-code"></pre>
              <div class="rounded-xl border border-stone-700 p-3" aria-live="polite">
                <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ ui.canUse }}</p>
                <ul class="mt-2 space-y-2 text-sm" data-testid="store-members">
                  @for (member of members(); track member.name) {
                    <li class="flex flex-wrap items-baseline gap-2">
                      <code class="text-gold-300" lang="en" dir="ltr">{{ member.name }}</code>
                      <span class="text-xs text-stone-400">{{ member.note }}</span>
                    </li>
                  } @empty {
                    <li class="text-stone-400">{{ ui.nothingYet }}</li>
                  }
                </ul>
                @for (warning of warnings(); track warning) {
                  <p class="mt-3 text-xs font-semibold text-rose-300" role="alert" data-testid="store-warning">{{ warning }}</p>
                }
              </div>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="ORDER MATTERS" heading="Each feature sees what came before it">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              <code class="text-gold-300">withComputed</code> and <code class="text-gold-300">withMethods</code> receive the store as built so far. Put <code class="text-gold-300">withState</code> first, or they have nothing to read. Names that start with an underscore stay private to the store.
            </p>
            <pre class="mt-3" [appCode]="hooksCode" data-file="cart.store.ts"></pre>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              <code class="text-gold-300">withHooks</code> runs code when the store is created and when it is destroyed, for example to load data as soon as the store exists.
            </p>
          </app-lesson-card>

          <app-common-mistake class="mt-5" title="Changing state inside patchState" [wrong]="patchWrong" [right]="patchRight">
            <code class="text-gold-300">patchState</code> needs the new values. If the updater changes the old array and returns it, you are back to the same-object problem. Return a new object with only what changed.
          </app-common-mistake>

          <app-lesson-card class="mt-5" variant="highlight" label="PREDICT" heading="Which block adds count?">
            <app-predict-output [challenge]="blockChallenge" />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapStore" />
        </section>
      </ng-template>

      <!-- ── Async ── -->
      <ng-template appLessonSection="async">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="THE STATUS" heading="One status, not three flags">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              Data from a server is never just there. It is waiting, then it arrives, or it fails. Keep that in the state as <strong class="text-stone-100">one</strong> field. Separate flags such as <code class="text-gold-300">isLoading</code> and <code class="text-gold-300">hasError</code> can both be true at once, and then the screen has to guess.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="TRY IT" heading="Load, fail, try again">
            <p class="mt-2 text-sm text-stone-400">Press Load. The store moves through the statuses, and the screen only follows the state.</p>
            <div class="mt-3 flex flex-wrap items-center gap-3">
              <button type="button" (click)="startLoad()" [disabled]="load().status === 'loading'" data-testid="load"
                class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover disabled:opacity-50">{{ load().status === 'error' ? ui.retry : ui.load }}</button>
              <button type="button" (click)="failNext.set(!failNext())" [attr.aria-pressed]="failNext()" data-testid="fail-next"
                class="min-h-11 rounded-xl border px-4 text-sm font-semibold hover:bg-stone-800"
                [class]="failNext() ? 'border-rose-400 text-rose-300' : 'border-stone-600 text-stone-200'">{{ ui.failNext }}</button>
              <button type="button" (click)="resetLoad()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">{{ ui.startAgain }}</button>
            </div>
            <div class="mt-4 grid gap-3 md:grid-cols-2">
              <div class="rounded-xl border border-stone-700 p-3">
                <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ ui.holds }}</p>
                <pre class="mt-2" [appCode]="loadJson()" data-lang="json" data-file="state" data-testid="load-state"></pre>
                <p class="mt-2 text-xs text-stone-400" data-testid="load-history">{{ history().join(' → ') }}</p>
              </div>
              <div class="rounded-xl border border-stone-700 p-3" aria-live="polite" data-testid="load-view" [attr.data-status]="load().status">
                <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ ui.screenShows }}</p>
                @switch (load().status) {
                  @case ('idle') { <p class="mt-2 text-sm text-stone-400">{{ ui.idleText }}</p> }
                  @case ('loading') { <p class="mt-2 text-sm text-stone-300">{{ ui.loadingText }}</p> }
                  @case ('error') { <p class="mt-2 text-sm text-rose-300">{{ load().error }}</p> }
                  @default {
                    <ul class="mt-2 list-disc ps-5 text-sm text-stone-300">
                      @for (item of load().items; track item) { <li>{{ item }}</li> }
                    </ul>
                  }
                }
              </div>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="IN A SIGNALSTORE" heading="A load method, two ways">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">The simplest is an async method. It sets the status, waits, and sets the result.</p>
            <pre class="mt-3" [appCode]="asyncCode" data-file="products.store.ts"></pre>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              When you work with RxJS, <code class="text-gold-300">rxMethod</code> (from <code class="text-gold-300">&#64;ngrx/signals/rxjs-interop</code>) turns a pipeline into a method. <code class="text-gold-300">switchMap</code> cancels the earlier request when a new one starts, which suits a search box.
            </p>
            <pre class="mt-3" [appCode]="rxMethodCode" data-file="products.store.ts"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="LISTS" heading="withEntities keeps lists of items tidy">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              A list of todos, products or users is so common that the library has a feature for it, <code class="text-gold-300">withEntities</code>, from <code class="text-gold-300">&#64;ngrx/signals/entities</code>. It stores the items by id and gives you a ready-made <code class="text-gold-300">entities()</code> signal, with updaters for adding, changing and removing.
            </p>
            <pre class="mt-3" [appCode]="entitiesCode" data-file="todos.store.ts"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="PREDICT" heading="Both flags at once">
            <app-predict-output [challenge]="statusChallenge" />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapAsync" />
        </section>
      </ng-template>

      <!-- ── Choose ── -->
      <ng-template appLessonSection="choose">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="CHOOSING" heading="The smallest tool that keeps one owner">
            <div class="mt-3 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">Option</th><th class="px-4 py-2 font-semibold">Good for</th><th class="px-4 py-2 font-semibold">The cost</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of options; track row.name) {
                    <tr>
                      <td class="whitespace-nowrap px-4 py-2 font-semibold text-stone-200">{{ row.name }}</td>
                      <td class="px-4 py-2">{{ row.goodFor }}</td>
                      <td class="px-4 py-2">{{ row.cost }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              SignalStore is not a requirement. A small app can live happily on signals in components and one or two signal services. Reach for the library when you have several stores, entities to keep, or a team that wants one shape for all of them.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="TESTING" heading="A store is easy to test">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">There is no template to render. Create the store, call its methods, and read its signals.</p>
            <pre class="mt-3" [appCode]="testCode" data-file="cart.store.spec.ts"></pre>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              A SignalStore keeps its state protected, so to start a test from a chosen state, wrap the store with <code class="text-gold-300">unprotected</code> from <code class="text-gold-300">&#64;ngrx/signals/testing</code>.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="REVIEW" heading="Find the problems in this store">
            <pre class="mt-3" [appCode]="reviewCode" data-file="shop.store.ts"></pre>
            <p class="mt-3 text-sm text-stone-400">Tick the statements that point at a real problem. Some are fine.</p>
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

          <app-recap class="mt-5" [items]="recapChoose" />
          <app-knowledge-check [items]="checkItems" />
        </section>
      </ng-template>
    </app-lesson-player>
  `,
})
export class StateManagementComponent {
  readonly section = input<string>();

  /** Words used by the demos, so the Arabic lesson can replace them. */
  protected readonly ui = {
    right: '✓ Yes.',
    notThere: '✕ Not there.',
    startAgain: 'Start again',
    add: 'Add',
    byHand: 'Change the array in place',
    holds: 'The store holds',
    worksOut: 'Worked out from it',
    itemsLabel: 'Items',
    totalLabel: 'Total',
    stale: 'Out of sync: the array has more in it than the screen was told.',
    logTitle: 'What happened',
    nothingYet: 'Nothing yet.',
    canUse: 'A component can use',
    load: 'Load products',
    retry: 'Try again',
    failNext: 'Make the next load fail',
    screenShows: 'The screen shows',
    idleText: 'Nothing loaded yet.',
    loadingText: 'Loading…',
    checkReview: 'Check my review',
    foundSuffix: 'real problems found',
    falseAlarms: 'false alarms',
    problem: 'Problem:',
    fine: 'Fine:',
  };

  // ── Why: the ladder and the scenarios ──────────────────────────────────────────────────────────
  protected readonly ladder = [
    { kind: 'Used by one component', example: 'Is the menu open?', where: 'A signal() in that component' },
    { kind: 'Shared by a few components', example: 'The signed-in user', where: 'A service that holds signals' },
    { kind: 'Shared, with several actions and derived values', example: 'The shopping cart', where: 'A store: a signal service with a clear shape, or SignalStore' },
    { kind: 'Part of the address', example: 'Page 3 of the results, a filter', where: 'The URL: route and query parameters' },
    { kind: 'Typed into a form', example: 'A sign-up form before Submit', where: 'The form (a FormGroup or a signal form)' },
    { kind: 'Fetched and only displayed', example: 'A list of products for one page', where: 'resource() or httpResource() where it is shown' },
  ];

  protected readonly places: { id: Place; label: string }[] = [
    { id: 'component', label: 'In the component' },
    { id: 'store', label: 'In a shared store' },
    { id: 'url', label: 'In the URL' },
    { id: 'form', label: 'In the form' },
  ];

  protected readonly scenarios: Scenario[] = [
    { id: 'menu', text: 'Whether the profile menu is open', answer: 'component', why: 'Only that component cares. Nobody else needs to know, so it stays local.' },
    { id: 'cart', text: 'The items in the cart, shown in the header and on the cart page', answer: 'store', why: 'Two places read it and several actions change it. One shared owner keeps them agreeing.' },
    { id: 'page', text: 'Which page of the results you are on, so a shared link opens the same page', answer: 'url', why: 'State in the address survives a refresh and can be shared as a link.' },
    { id: 'draft', text: 'What the user has typed in the sign-up form so far', answer: 'form', why: 'The form already tracks values, errors and touched fields. Copying them elsewhere gives you two truths.' },
    { id: 'user', text: 'The signed-in user, needed by many pages', answer: 'store', why: 'Many pages read it and only the sign-in and sign-out code changes it: a perfect shared owner.' },
    { id: 'tooltip', text: 'Whether a tooltip is showing', answer: 'component', why: 'A purely visual detail of one component.' },
  ];

  protected readonly picks = signal<Record<string, Place>>({});
  protected readonly right = computed(() => this.scenarios.filter((s) => this.picks()[s.id] === s.answer).length);
  protected readonly scoreText = computed(() => `${this.right()} / ${this.scenarios.length} right`);

  protected pick(id: string, place: Place): void {
    this.picks.update((all) => ({ ...all, [id]: place }));
  }

  protected result(scenario: Scenario): 'none' | 'right' | 'wrong' {
    const chosen = this.picks()[scenario.id];
    return !chosen ? 'none' : chosen === scenario.answer ? 'right' : 'wrong';
  }

  protected resetPicks(): void {
    this.picks.set({});
  }

  // ── Service: a store built by hand, with a switch that breaks it ───────────────────────────────
  protected readonly products: DemoProduct[] = [
    { id: 1, name: 'Notebook', price: 5 },
    { id: 2, name: 'Pen', price: 2 },
    { id: 3, name: 'Backpack', price: 40 },
  ];

  protected readonly cart = signal<CartState>({ items: [] });
  protected readonly byHand = signal(false);
  protected readonly log = signal<string[]>([]);
  /** The in-place mode changes the array without telling the signal, so the view is asked to refresh another way. */
  protected readonly refresh = signal(0);

  protected readonly cartCount = computed(() => this.cart().items.reduce((n, line) => n + line.qty, 0));
  protected readonly cartTotal = computed(() => this.cart().items.reduce((sum, line) => sum + line.price * line.qty, 0));

  /** True when the computed count matches what the array really holds. In-place changes make them differ. */
  protected readonly inSync = computed(() => {
    this.refresh();
    return this.actualCountNow() === this.cartCount();
  });
  protected readonly cartJson = computed(() => {
    this.refresh();
    return JSON.stringify(this.cart(), null, 2);
  });

  private actualCountNow(): number {
    return this.cart().items.reduce((n, line) => n + line.qty, 0);
  }

  protected addedMessage(name: string): string {
    return `add(${name}): made a new object. The signal told its readers.`;
  }

  protected mutatedMessage(name: string): string {
    return `add(${name}): changed the array in place. The signal saw the same object and told nobody.`;
  }

  protected addToCart(product: DemoProduct): void {
    if (this.byHand()) {
      const state = this.cart();
      const line = state.items.find((l) => l.id === product.id);
      if (line) line.qty += 1;
      else state.items.push({ ...product, qty: 1 });
      this.cart.set(state);
      this.note(this.mutatedMessage(product.name));
    } else {
      this.cart.update((state) => ({
        ...state,
        items: state.items.some((l) => l.id === product.id)
          ? state.items.map((l) => (l.id === product.id ? { ...l, qty: l.qty + 1 } : l))
          : [...state.items, { ...product, qty: 1 }],
      }));
      this.note(this.addedMessage(product.name));
    }
    this.refresh.update((n) => n + 1);
  }

  protected resetCart(): void {
    this.cart.set({ items: [] });
    this.log.set([]);
    this.byHand.set(false);
    this.refresh.update((n) => n + 1);
  }

  private note(text: string): void {
    this.log.update((all) => [text, ...all].slice(0, 6));
  }

  protected readonly storeByHandCode = `@Injectable({ providedIn: 'root' })
export class CartStore {
  // 1. state: one private signal that holds one object
  private readonly state = signal<CartState>({ items: [] });

  // 2. read-only views: components can read these and cannot set them
  readonly items = computed(() => this.state().items);
  readonly count = computed(() => this.items().reduce((n, line) => n + line.qty, 0));
  readonly total = computed(() => this.items().reduce((sum, line) => sum + line.price * line.qty, 0));

  // 3. the only code that changes state: each change makes a new object
  add(product: Product) {
    this.state.update((s) => ({ ...s, items: [...s.items, { ...product, qty: 1 }] }));
  }

  remove(id: number) {
    this.state.update((s) => ({ ...s, items: s.items.filter((line) => line.id !== id) }));
  }
}`;

  protected readonly mutateWrong = `add(product: Product) {
  const s = this.state();
  s.items.push({ ...product, qty: 1 }); // same array, same object
  this.state.set(s);                    // the signal sees no change
}`;
  protected readonly mutateRight = `add(product: Product) {
  this.state.update((s) => ({
    ...s,
    items: [...s.items, { ...product, qty: 1 }], // a new array
  }));
}`;

  // ── SignalStore ────────────────────────────────────────────────────────────────────────────────
  protected readonly installCode = `ng add @ngrx/signals     # or: npm install @ngrx/signals`;

  protected readonly signalStoreCode = `import { computed } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';

type CartState = { items: CartLine[] };

export const CartStore = signalStore(
  { providedIn: 'root' },
  withState<CartState>({ items: [] }),
  withComputed(({ items }) => ({
    count: computed(() => items().reduce((n, line) => n + line.qty, 0)),
    total: computed(() => items().reduce((sum, line) => sum + line.price * line.qty, 0)),
  })),
  withMethods((store) => ({
    add(product: Product) {
      patchState(store, (s) => ({ items: [...s.items, { ...product, qty: 1 }] }));
    },
    remove(id: number) {
      patchState(store, (s) => ({ items: s.items.filter((line) => line.id !== id) }));
    },
  })),
);

// in a component
export class CartPage {
  protected readonly store = inject(CartStore);   // store.items(), store.count(), store.add(...)
}`;

  protected readonly mapping: { hand: string; library: string; note?: string }[] = [
    { hand: 'private state = signal({ items: [] })', library: 'withState({ items: [] })' },
    { hand: 'items = computed(() => this.state().items)', library: 'store.items()', note: 'already a signal' },
    { hand: 'count = computed(...)', library: 'withComputed(({ items }) => ({ count: computed(...) }))' },
    { hand: 'add() { ... }', library: 'withMethods((store) => ({ add() { ... } }))' },
    { hand: 'this.state.update((s) => ({ ...s, ... }))', library: 'patchState(store, (s) => ({ ... }))' },
    { hand: 'private readonly state', library: 'protected state', note: 'outside code cannot change it directly' },
  ];

  protected readonly hooksCode = `export const CartStore = signalStore(
  { providedIn: 'root' },
  withState<CartState>({ items: [] }),
  withMethods((store) => ({
    load() { /* ... */ },
  })),
  withHooks({
    onInit(store) {
      store.load();               // runs when the store is created
    },
  }),
);`;

  protected readonly patchWrong = `patchState(store, (s) => {
  s.items.push(item);   // changes the old array
  return s;             // returns the same object
});`;
  protected readonly patchRight = `patchState(store, (s) => ({
  items: [...s.items, item],   // a new array
}));`;

  protected readonly featureList: { id: Feature; label: string }[] = [
    { id: 'state', label: 'withState' },
    { id: 'computed', label: 'withComputed' },
    { id: 'methods', label: 'withMethods' },
  ];
  protected readonly features = signal<ReadonlySet<Feature>>(new Set<Feature>(['state']));

  protected toggleFeature(id: Feature): void {
    this.features.update((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  protected readonly storeCode = computed(() => {
    const on = this.features();
    const lines = ['export const CartStore = signalStore(', "  { providedIn: 'root' },"];
    if (on.has('state')) lines.push('  withState({ items: [] as CartLine[] }),');
    if (on.has('computed')) lines.push('  withComputed(({ items }) => ({', '    count: computed(() => items().length),', '  })),');
    if (on.has('methods')) lines.push('  withMethods((store) => ({', '    clear() {', '      patchState(store, { items: [] });', '    },', '  })),');
    lines.push(');');
    return lines.join('\n');
  });

  protected readonly members = computed(() => {
    const on = this.features();
    const list: { name: string; note: string }[] = [];
    if (on.has('state')) list.push({ name: 'store.items()', note: this.memberNotes.state });
    if (on.has('computed') && on.has('state')) list.push({ name: 'store.count()', note: this.memberNotes.computed });
    if (on.has('methods') && on.has('state')) list.push({ name: 'store.clear()', note: this.memberNotes.methods });
    return list;
  });

  protected readonly warnings = computed(() => {
    const on = this.features();
    const list: string[] = [];
    if (on.has('computed') && !on.has('state')) list.push(this.memberNotes.computedNeedsState);
    if (on.has('methods') && !on.has('state')) list.push(this.memberNotes.methodsNeedState);
    return list;
  });

  protected readonly memberNotes = {
    state: 'a signal with the items',
    computed: 'a computed value, read-only',
    methods: 'a method that changes the state',
    computedNeedsState: 'withComputed reads items, but nothing declared it. Add withState first.',
    methodsNeedState: 'withMethods calls patchState on items, but nothing declared it. Add withState first.',
  };

  // ── Async ──────────────────────────────────────────────────────────────────────────────────────
  protected readonly load = signal<LoadState>({ status: 'idle', items: [], error: null });
  protected readonly history = signal<LoadStatus[]>(['idle']);
  protected readonly failNext = signal(false);
  protected readonly loadJson = computed(() => JSON.stringify(this.load(), null, 2));

  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected readonly loadedItems = ['Notebook', 'Pen', 'Backpack'];
  protected readonly loadError: string = 'The server did not answer.';

  private setLoad(next: LoadState): void {
    this.load.set(next);
    this.history.update((all) => [...all, next.status]);
  }

  protected startLoad(): void {
    if (this.load().status === 'loading') return;
    this.setLoad({ status: 'loading', items: [], error: null });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      if (this.failNext()) this.setLoad({ status: 'error', items: [], error: this.loadError });
      else this.setLoad({ status: 'loaded', items: this.loadedItems, error: null });
    }, 800);
  }

  protected resetLoad(): void {
    clearTimeout(this.timer);
    this.load.set({ status: 'idle', items: [], error: null });
    this.history.set(['idle']);
    this.failNext.set(false);
  }

  protected readonly asyncCode = `export const ProductsStore = signalStore(
  { providedIn: 'root' },
  withState<ProductsState>({ items: [], status: 'idle' }),
  withMethods((store) => {
    const api = inject(ProductApi);
    return {
      async load() {
        patchState(store, { status: 'loading' });
        try {
          patchState(store, { items: await api.list(), status: 'loaded' });
        } catch {
          patchState(store, { status: 'error' });
        }
      },
    };
  }),
);`;

  protected readonly rxMethodCode = `import { rxMethod } from '@ngrx/signals/rxjs-interop';

withMethods((store) => {
  const api = inject(ProductApi);
  return {
    search: rxMethod<string>(
      pipe(
        debounceTime(300),
        tap(() => patchState(store, { status: 'loading' })),
        switchMap((term) =>
          api.search(term).pipe(
            tap((items) => patchState(store, { items, status: 'loaded' })),
            catchError(() => {
              patchState(store, { status: 'error' });
              return EMPTY;
            }),
          ),
        ),
      ),
    ),
  };
}),

// in a component: store.search(this.term)  // a signal works too, and runs again when it changes`;

  protected readonly entitiesCode = `import { addEntity, removeEntity, updateEntity, withEntities } from '@ngrx/signals/entities';

export const TodosStore = signalStore(
  { providedIn: 'root' },
  withEntities<Todo>(),                 // gives store.entities(), store.ids(), store.entityMap()
  withMethods((store) => ({
    add(title: string) {
      patchState(store, addEntity({ id: crypto.randomUUID(), title, done: false }));
    },
    toggle(id: string, done: boolean) {
      patchState(store, updateEntity({ id, changes: { done } }));
    },
    remove(id: string) {
      patchState(store, removeEntity(id));
    },
  })),
);`;

  // ── Choose ─────────────────────────────────────────────────────────────────────────────────────
  protected readonly options = [
    { name: 'Signals in the component', goodFor: 'State used by one component', cost: 'None. Start here.' },
    { name: 'A signal service', goodFor: 'A little shared state, like the signed-in user or a theme', cost: 'You set the conventions yourself.' },
    { name: 'NgRx SignalStore', goodFor: 'Several stores, lists of items, loading flows, or a team that wants one shape', cost: 'One more dependency to learn and keep up to date.' },
    { name: 'NgRx Store (actions, reducers, effects)', goodFor: 'Large apps that want strict one-way flow and time-travel debugging', cost: 'The most code and ceremony of the four.' },
  ];

  protected readonly testCode = `describe('CartStore', () => {
  it('counts the items it holds', () => {
    const store = TestBed.inject(CartStore);

    store.add(notebook);
    store.add(notebook);

    expect(store.count()).toBe(2);
  });
});

// SignalStore: start from a chosen state
patchState(unprotected(store), { items: [{ ...notebook, qty: 3 }] });`;

  protected readonly reviewCode = `@Injectable({ providedIn: 'root' })
export class ShopStore {
  items = signal<Item[]>([]);
  total = signal(0);
  isLoading = signal(false);
  hasError = signal(false);

  add(item: Item) {
    this.items().push(item);
    this.total.set(this.total() + item.price);
  }
}`;

  protected readonly candidates: Candidate[] = [
    { id: 'public', real: true, text: 'items is a public, writable signal.', why: 'Any component can call set() on it and skip the methods. Keep it private and expose a computed.' },
    { id: 'push', real: true, text: 'add() pushes into the array in place.', why: 'The signal holds the same array, so it tells nobody. Make a new array.' },
    { id: 'total', real: true, text: 'total is stored on its own.', why: 'It can drift from items. Work it out with computed() from the items instead.' },
    { id: 'flags', real: true, text: 'isLoading and hasError are two separate flags.', why: 'Both can be true at once. One status field cannot contradict itself.' },
    { id: 'root', real: false, text: "The class is providedIn: 'root'.", why: 'Shared state across the app is exactly what one root instance is for.' },
    { id: 'signal', real: false, text: 'It uses signal() instead of a BehaviorSubject.', why: 'Signals are the modern way to hold state in Angular. This is fine.' },
    { id: 'ctor', real: false, text: 'The class has no constructor.', why: 'A store does not need one. Field initializers are enough.' },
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
  protected readonly separateChallenge: PredictChallenge = {
    question: 'Two components each have count = signal(0) in their own class. One of them adds 1. What does the other one show?',
    options: [
      { id: 'a', text: '1, because signals are shared' },
      { id: 'b', text: '0, because each class made its own signal' },
      { id: 'c', text: 'An error' },
      { id: 'd', text: '1, after the next change detection' },
    ],
    correct: 'b',
    explanation: 'Each component instance has its own field, so there are two separate signals. To share one value, both must read it from a single owner, such as a service.',
  };

  protected readonly mutateChallenge: PredictChallenge = {
    question: 'A store runs  const s = this.state(); s.items.push(item); this.state.set(s);  What do components reading computed(() => this.state().items.length) see?',
    options: [
      { id: 'a', text: 'The new length' },
      { id: 'b', text: 'The old length: the signal was set to the same object, so nothing was told' },
      { id: 'c', text: 'An error about changing state' },
      { id: 'd', text: 'Zero' },
    ],
    correct: 'b',
    explanation: 'A signal compares the new value with the old one. It is the same array and the same object, so it sees no change, and the computed value is not worked out again.',
  };

  protected readonly blockChallenge: PredictChallenge = {
    question: 'You want store.count() to be worked out from the items. Which block adds it?',
    options: [
      { id: 'a', text: 'withState' },
      { id: 'b', text: 'withComputed' },
      { id: 'c', text: 'withMethods' },
      { id: 'd', text: 'patchState' },
    ],
    correct: 'b',
    explanation: 'withComputed adds derived, read-only values. withState holds the data, withMethods adds the ways to change it, and patchState is the call that does the changing.',
  };

  protected readonly statusChallenge: PredictChallenge = {
    question: 'A store has isLoading and hasError as two flags. A request fails after a retry started. What can the screen end up showing?',
    options: [
      { id: 'a', text: 'Always the right thing, flags cannot clash' },
      { id: 'b', text: 'A spinner and an error at once, if both flags are true' },
      { id: 'c', text: 'Nothing, Angular resets the flags' },
      { id: 'd', text: 'Only the error, because errors win' },
    ],
    correct: 'b',
    explanation: 'Two flags allow four combinations and only three make sense. One status field (idle, loading, loaded, error) allows only the states you meant.',
  };

  protected readonly recapWhy = [
    'Every piece of state gets one owner. Others read it instead of copying it.',
    'Keep state as close to where it is used as you can, and move it up only when a second place needs it.',
    'Some state belongs elsewhere: the address bar for links, the form for what is typed, resource() for fetched data.',
  ];
  protected readonly recapService = [
    'A store is a service: a private signal holding one object, computed values to read, and methods to change it.',
    'Every change makes a new object. Changing an array in place is invisible to a signal.',
    'Derived values such as totals belong in computed(), never in the state.',
  ];
  protected readonly recapStore = [
    'SignalStore builds the same store from features: withState, withComputed, withMethods, and withHooks for start and stop.',
    'patchState is the only way to change state, and it expects new values, not changes in place.',
    'Order matters: a feature only sees what came before it.',
  ];
  protected readonly recapAsync = [
    'Keep loading in the state as one status: idle, loading, loaded or error.',
    'A plain async method is enough. rxMethod helps when you need RxJS, such as switchMap or debounce.',
    'withEntities stores lists by id and gives updaters for adding, changing and removing.',
  ];
  protected readonly recapChoose = [
    'Use the smallest tool that keeps one owner per piece of state. SignalStore is a good choice, not a rule.',
    'A store is tested like any class: create it, call its methods, read its signals.',
    'Watch for public writable signals, in-place changes, stored totals and separate flags.',
  ];

  protected readonly checkItems: KnowledgeCheckItem[] = [
    { question: 'Why keep a derived value such as a total in computed() and not in the state?', answer: 'A computed value is worked out from the state every time it changes, so it cannot disagree with it. A stored total is a second copy that you must remember to update.' },
    { question: 'Why does pushing into an array inside a signal not update the screen?', answer: 'A signal only notifies when its value is a different object. The array is the same object after the push, so readers are not told. Make a new array instead.' },
    { question: 'When is SignalStore worth adding?', answer: 'When several stores, lists of items, loading flows or a team make a shared shape useful. For a little shared state, a signal service is enough.' },
    { question: 'Where should the page number of a list live?', answer: 'In the URL, as a query parameter. Then a refresh and a shared link both open the same page.' },
  ];
}
