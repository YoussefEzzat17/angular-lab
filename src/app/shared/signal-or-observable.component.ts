import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

export type StateTool = 'signal' | 'observable' | 'to-signal';

/** A run of copy. `code: true` stays left to right, so code names read correctly inside Arabic text. */
export interface CopyPart {
  text: string;
  code?: boolean;
}

export interface StateSituation {
  id: string;
  text: CopyPart[];
  answer: StateTool;
  why: CopyPart[];
}

export interface SignalOrObservableCopy {
  title: string;
  /** The decision picture, top to bottom. */
  boxes: { signal: CopyPart[]; observable: CopyPart[]; bridge: CopyPart[] };
  /** What a screen reader says about the picture. */
  caption: string;
  classifyTitle: string;
  /** Button labels. */
  choices: Record<StateTool, string>;
  right: string;
  wrong: string;
  /** With `{{right}}` and `{{total}}`. */
  counter: string;
}

const TOOLS: readonly StateTool[] = ['signal', 'observable', 'to-signal'];

interface Pick {
  pick: StateTool;
  /** Was the very first pick for this situation the right one? Retries never change it. */
  firstRight: boolean;
}

/**
 * "Signal or Observable?": a three-box picture of when to use which, then a classify exercise.
 * All text comes in as inputs, so the English and Arabic lessons each pass their own. Nothing is saved or sent.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-signal-or-observable',
  imports: [NgTemplateOutlet],
  host: { class: 'block min-w-0' },
  template: `
    <ng-template #parts let-list>@for (part of list; track $index) {@if (part.code) {<code dir="ltr" class="[unicode-bidi:isolate]">{{ part.text }}</code>} @else {<span>{{ part.text }}</span>}}</ng-template>

    <section class="rounded-2xl border border-stone-800 bg-stone-900 p-4 shadow-card sm:p-5">
      <p class="font-bold text-stone-100">{{ copy().title }}</p>

      <figure class="m-0 mt-4">
        <ol class="m-0 grid list-none gap-1 p-0">
          <li data-testid="soo-box" class="rounded-xl border border-gold-500/30 bg-gold-500/10 px-4 py-3 text-sm text-stone-200">
            <ng-container *ngTemplateOutlet="parts; context: { $implicit: copy().boxes.signal }" />
          </li>
          <li aria-hidden="true" class="text-center text-stone-500">↓</li>
          <li data-testid="soo-box" class="rounded-xl border border-stone-700 bg-stone-800/60 px-4 py-3 text-sm text-stone-200">
            <ng-container *ngTemplateOutlet="parts; context: { $implicit: copy().boxes.observable }" />
          </li>
          <li aria-hidden="true" class="text-center text-stone-500">↓</li>
          <li data-testid="soo-box" class="rounded-xl border border-dashed border-stone-600 px-4 py-3 text-sm text-stone-200">
            <ng-container *ngTemplateOutlet="parts; context: { $implicit: copy().boxes.bridge }" />
          </li>
        </ol>
        <figcaption data-testid="soo-caption" class="sr-only">{{ copy().caption }}</figcaption>
      </figure>

      <p class="mt-6 font-bold text-stone-100">{{ copy().classifyTitle }}</p>
      <ol class="m-0 mt-3 grid list-none gap-4 p-0">
        @for (situation of situations(); track situation.id) {
          <li class="min-w-0 rounded-xl border border-stone-800 p-3" [attr.data-testid]="'soo-situation-' + situation.id">
            <p class="text-sm font-semibold text-stone-100">
              <ng-container *ngTemplateOutlet="parts; context: { $implicit: situation.text }" />
            </p>
            <div class="mt-3 flex flex-wrap gap-2">
              @for (tool of tools; track tool) {
                <button
                  type="button"
                  [attr.data-testid]="'soo-choice-' + situation.id + '-' + tool"
                  [attr.aria-pressed]="picks()[situation.id]?.pick === tool"
                  (click)="choose(situation, tool)"
                  class="min-h-11 rounded-xl border px-4 py-2 text-sm font-semibold transition"
                  [class]="choiceClass(situation, tool)"
                >
                  <bdi>{{ copy().choices[tool] }}</bdi>
                </button>
              }
            </div>
            <div role="status" aria-live="polite" [attr.data-testid]="'soo-result-' + situation.id" class="mt-3 text-sm">
              @if (picks()[situation.id]; as picked) {
                @if (picked.pick === situation.answer) {
                  <div class="rounded-xl bg-emerald-500/10 p-3 text-emerald-200">
                    <p class="font-semibold">{{ copy().right }}</p>
                    <p class="mt-1 text-stone-300"><ng-container *ngTemplateOutlet="parts; context: { $implicit: situation.why }" /></p>
                  </div>
                } @else {
                  <p class="rounded-xl bg-gold-500/10 p-3 font-semibold text-gold-200">{{ copy().wrong }}</p>
                }
              }
            </div>
          </li>
        }
      </ol>

      <p data-testid="soo-counter" class="mt-4 text-sm text-stone-400">{{ counterText() }}</p>
    </section>
  `,
})
export class SignalOrObservableComponent {
  readonly copy = input.required<SignalOrObservableCopy>();
  readonly situations = input.required<readonly StateSituation[]>();

  protected readonly tools = TOOLS;
  protected readonly picks = signal<Record<string, Pick>>({});

  protected readonly rightFirstTime = computed(() => Object.values(this.picks()).filter((p) => p.firstRight).length);
  protected readonly counterText = computed(() =>
    this.copy().counter.replace('{{right}}', String(this.rightFirstTime())).replace('{{total}}', String(this.situations().length)),
  );

  protected choose(situation: StateSituation, tool: StateTool): void {
    const before = this.picks()[situation.id];
    // Once a situation is right it stays right: later clicks change nothing.
    if (before?.pick === situation.answer) return;
    this.picks.update((all) => ({ ...all, [situation.id]: { pick: tool, firstRight: before ? before.firstRight : tool === situation.answer } }));
  }

  protected choiceClass(situation: StateSituation, tool: StateTool): string {
    const picked = this.picks()[situation.id]?.pick;
    if (picked !== tool) return 'border-stone-700 text-stone-200 hover:bg-stone-800';
    return tool === situation.answer ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-200' : 'border-gold-500/50 bg-gold-500/10 text-gold-200';
  }
}
