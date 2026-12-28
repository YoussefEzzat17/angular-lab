import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, signal } from '@angular/core';

import { IconComponent } from './icon.component';

/** A starting order that is never already solved: rotate by two (swap, for a pair). */
export function startingOrder(count: number): number[] {
  if (count < 2) {
    return Array.from({ length: count }, (_, i) => i);
  }
  if (count === 2) {
    return [1, 0];
  }
  return Array.from({ length: count }, (_, i) => (i + 2) % count);
}

/**
 * "Put the steps in order": the steps start shuffled, the learner moves them with the arrow buttons
 * (keyboard and touch friendly) and checks. A wrong check only says how many are in the right place.
 * From the second wrong check on, one right step is placed and locked for the learner (never leaving
 * fewer than two free rows). Nothing is saved.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-order-steps',
  imports: [IconComponent],
  template: `
    <ol class="mt-4 space-y-2" data-testid="order-list">
      @for (stepIndex of order(); track stepIndex; let i = $index) {
        <li
          class="flex items-center gap-3 rounded-xl border px-3 py-2"
          [class]="rowClass(i)"
          [attr.data-testid]="'order-row-' + i"
        >
          <span class="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-stone-800 text-xs font-bold text-stone-300" aria-hidden="true">{{ i + 1 }}</span>
          <span class="min-w-0 flex-1 text-sm text-stone-100" data-testid="order-text">{{ steps()[stepIndex] }}</span>
          @if (isLocked(i)) {
            <span class="grid h-11 w-11 shrink-0 place-items-center text-emerald-300" [attr.data-testid]="'order-locked-' + i">
              <app-icon name="lock" class="h-4 w-4" />
            </span>
          } @else {
            <span class="flex shrink-0 gap-1">
              <button
                type="button"
                [attr.data-testid]="'order-up-' + i"
                [attr.aria-label]="moveUpAria() + steps()[stepIndex]"
                (click)="move(i, -1)"
                class="grid h-11 w-11 place-items-center rounded-lg border border-stone-700 text-stone-300 hover:bg-stone-800"
              >↑</button>
              <button
                type="button"
                [attr.data-testid]="'order-down-' + i"
                [attr.aria-label]="moveDownAria() + steps()[stepIndex]"
                (click)="move(i, 1)"
                class="grid h-11 w-11 place-items-center rounded-lg border border-stone-700 text-stone-300 hover:bg-stone-800"
              >↓</button>
            </span>
          }
        </li>
      }
    </ol>

    <div class="mt-4 flex flex-wrap items-center gap-3">
      <button
        type="button"
        data-testid="order-check"
        (click)="check()"
        class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white transition hover:bg-gold-solid-hover"
      >
        {{ checkLabel() }}
      </button>
      <button
        type="button"
        data-testid="order-reset"
        (click)="reset()"
        class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800"
      >
        {{ resetLabel() }}
      </button>
    </div>

    @if (locked().size > 0) {
      <p class="mt-3 text-sm text-stone-300" role="status" data-testid="order-helped">{{ helpedLabel() }}</p>
    }

    @if (checked()) {
      <div
        class="mt-4 rounded-xl p-4 text-sm"
        [class]="solved() ? 'bg-emerald-500/10 text-emerald-200' : 'bg-gold-500/10 text-stone-200'"
        role="status"
        aria-live="polite"
        data-testid="order-result"
      >
        @if (solved()) {
          <p class="font-semibold">{{ rightOrderLabel() }}</p>
          <p class="mt-1 text-stone-300">{{ explanation() }}</p>
        } @else {
          <p class="font-semibold">{{ partialLabel().replace('{{right}}', '' + rightCount()).replace('{{total}}', '' + steps().length) }}</p>
          <p class="mt-1 text-stone-300">{{ partialHint() }}</p>
        }
      </div>
    }
  `,
})
export class OrderStepsComponent {
  /** The steps in their correct order. */
  readonly steps = input.required<string[]>();
  /** Shown once the order is right. */
  readonly explanation = input.required<string>();
  readonly checkLabel = input('Check order');
  readonly resetLabel = input('Start over');
  readonly rightOrderLabel = input('That is the right order.');
  /** Use `{{right}}` and `{{total}}` placeholders. */
  readonly partialLabel = input('{{right}} of {{total}} steps are in the right place.');
  readonly partialHint = input('The green ones are right. Move the others and check again.');
  readonly moveUpAria = input('Move up: ');
  readonly moveDownAria = input('Move down: ');
  /** Shown once a step was placed for the learner. */
  readonly helpedLabel = input('We placed one step for you. Order the rest.');

  /** `order()[position]` is the index into `steps()` currently shown at that position. */
  protected readonly order = linkedSignal(() => startingOrder(this.steps().length));
  protected readonly checked = signal(false);
  private readonly failedChecks = signal(0);
  /** Positions holding a step that was placed for the learner. They cannot be moved. */
  protected readonly locked = signal<ReadonlySet<number>>(new Set());

  protected readonly rightCount = computed(() => this.order().filter((stepIndex, position) => stepIndex === position).length);
  protected readonly solved = computed(() => this.rightCount() === this.steps().length);

  move(position: number, delta: -1 | 1): void {
    if (this.locked().has(position)) {
      return;
    }
    // The nearest free row in that direction: locked rows are jumped over, never changed.
    let target = position + delta;
    while (this.locked().has(target)) {
      target += delta;
    }
    if (target < 0 || target >= this.order().length) {
      return;
    }
    this.order.update((order) => {
      const next = [...order];
      [next[position], next[target]] = [next[target], next[position]];
      return next;
    });
    this.checked.set(false);
  }

  check(): void {
    this.checked.set(true);
    if (!this.solved()) {
      this.failedChecks.update((count) => count + 1);
      if (this.failedChecks() >= 2) {
        this.placeOneStep();
      }
    }
  }

  reset(): void {
    this.order.set(startingOrder(this.steps().length));
    this.failedChecks.set(0);
    this.locked.set(new Set());
    this.checked.set(false);
  }

  protected isLocked(position: number): boolean {
    return this.locked().has(position);
  }

  /** Puts the right step in the topmost wrong row and locks it, unless only two rows are still wrong. */
  private placeOneStep(): void {
    const order = this.order();
    const wrong = order.map((_, position) => position).filter((position) => order[position] !== position);
    if (wrong.length <= 2) {
      return;
    }
    const position = wrong[0];
    const next = [...order];
    const from = next.indexOf(position);
    [next[position], next[from]] = [next[from], next[position]];
    this.order.set(next);
    this.locked.update((set) => new Set(set).add(position));
  }

  protected rowClass(position: number): string {
    if (!this.checked()) {
      return 'border-stone-800 bg-stone-900';
    }
    return this.order()[position] === position ? 'border-emerald-400 bg-emerald-500/10' : 'border-stone-800 bg-stone-900';
  }
}
