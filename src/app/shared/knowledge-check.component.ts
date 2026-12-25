import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';

export interface KnowledgeCheckItem {
  question: string;
  answer: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-knowledge-check',
  template: `
    <article class="mt-5 rounded-2xl border border-[rgb(var(--panel-danger-heading))]/30 bg-[rgb(var(--panel-danger-bg))] p-6">
      <p class="text-xs font-bold tracking-wider text-[rgb(var(--panel-danger-heading))]" [class.uppercase]="eyebrow() === 'KNOWLEDGE CHECK'">{{ eyebrow() }}</p>
      <h2 class="mt-2 text-xl font-bold">{{ heading() }}</h2>
      <p class="mt-2 text-sm text-stone-400">{{ lead() }}</p>
      <div class="mt-5 space-y-3">
        @for (item of items(); track item.question; let i = $index) {
          <div class="rounded-xl border border-stone-800 bg-stone-900 p-4">
            <button
              type="button"
              [id]="'kc-btn-' + i"
              [attr.aria-expanded]="isOpen(i)"
              [attr.aria-controls]="'kc-panel-' + i"
              (click)="toggle(i)"
              class="flex w-full items-center justify-between gap-3 text-start"
            >
              <span class="font-semibold text-stone-100">{{ questionPrefix() }}{{ item.question }}</span>
              <span class="shrink-0 text-[rgb(var(--panel-danger-heading))] transition-transform duration-200 ease-in-out" [class.rotate-180]="isOpen(i)">▾</span>
            </button>
            @if (isOpen(i)) {
              <!-- The answer fades in as the arrow turns, so opening reads as one motion. -->
              <div [id]="'kc-panel-' + i" [attr.aria-labelledby]="'kc-btn-' + i" role="region" class="motion-fade-in" data-motion-safe>
                <p class="mt-3 border-t border-stone-800 pt-3 text-sm text-stone-300">
                  <span class="font-semibold text-[rgb(var(--panel-danger-heading))]">{{ answerPrefix() }}</span> {{ item.answer }}
                </p>
              </div>
            }
          </div>
        }
      </div>
    </article>
  `,
})
export class KnowledgeCheckComponent {
  readonly items = input.required<KnowledgeCheckItem[]>();
  readonly eyebrow = input('KNOWLEDGE CHECK');
  readonly heading = input('Quick recap questions');
  readonly lead = input('Think through each answer before revealing it.');
  readonly questionPrefix = input('Q: ');
  readonly answerPrefix = input('A:');
  private readonly openIndexes = signal<Set<number>>(new Set());

  isOpen(i: number): boolean {
    return this.openIndexes().has(i);
  }

  toggle(i: number): void {
    this.openIndexes.update((s) => {
      const next = new Set(s);
      if (next.has(i)) {
        next.delete(i);
      } else {
        next.add(i);
      }
      return next;
    });
  }
}
