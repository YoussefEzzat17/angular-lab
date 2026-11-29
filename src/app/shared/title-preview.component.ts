import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** The "child" in the Component Communication lesson: it receives a title with input() and reports a click with output(). */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-title-preview',
  standalone: true,
  template: `
    <article class="rounded-2xl border border-gold-400/30 bg-stone-900 p-5" data-testid="title-preview">
      <p class="text-xs font-bold tracking-wider text-gold-300">{{ eyebrow() }}</p>
      <h3 class="mt-2 text-xl font-bold" data-testid="title-preview-title"><bdi>{{ title() }}</bdi></h3>
      <p class="mt-2 text-sm text-stone-400">{{ blurbBefore() }}<code class="text-gold-300">input()</code>{{ blurbAfter() }}</p>
      <button
        type="button"
        data-testid="title-preview-add"
        (click)="addToWatchlist.emit(title())"
        class="mt-4 rounded-xl bg-gold-solid px-4 py-2 text-sm font-semibold text-white hover:bg-gold-solid-hover"
      >
        {{ actionLabel() }}
      </button>
    </article>
  `,
})
export class TitlePreviewComponent {
  readonly title = input.required<string>();
  readonly addToWatchlist = output<string>();

  readonly eyebrow = input('CHILD COMPONENT');
  /** Text before the `input()` code chip. */
  readonly blurbBefore = input('This title arrived from the parent through ');
  /** Text after the `input()` code chip (often a period). */
  readonly blurbAfter = input('.');
  readonly actionLabel = input('Add to watchlist');
}
