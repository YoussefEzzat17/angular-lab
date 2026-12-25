import { A11yModule } from '@angular/cdk/a11y';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { translator } from '../core/i18n/translator';
import { workspaceEn } from './workspace.en';

/**
 * Asks before something that cannot be undone. Cancel is the button that has focus when it opens, so pressing Enter or
 * Space by accident keeps the learner's work. Escape and a click outside also cancel.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-confirm-dialog',
  imports: [A11yModule],
  styles: `
    .danger {
      background: rgb(var(--panel-danger-bg));
      border: 1px solid rgb(var(--status-rose-strong) / 0.6);
      color: rgb(var(--status-rose));
    }
    .danger:hover { border-color: rgb(var(--status-rose-strong)); }
  `,
  template: `
    <div class="motion-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 p-4 backdrop-blur-sm" data-motion-safe (click)="onBackdrop($event)" data-testid="confirm-backdrop">
      <div
        role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-message"
        cdkTrapFocus [cdkTrapFocusAutoCapture]="true" (keydown.escape)="cancelled.emit()"
        class="motion-modal-in w-full max-w-md rounded-3xl border border-stone-800 bg-stone-900 p-6 shadow-float sm:p-8"
      >
        <h2 id="confirm-title" class="text-xl font-bold text-stone-100">{{ title() }}</h2>
        <p id="confirm-message" class="mt-3 text-sm leading-relaxed text-stone-300">{{ message() }}</p>

        <div class="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" cdkFocusInitial (click)="cancelled.emit()" class="min-h-11 rounded-xl border border-stone-700 px-4 text-sm font-semibold text-stone-100 transition hover:bg-stone-800" data-testid="confirm-cancel">
            {{ cancelLabel() ?? tr('keepWork') }}
          </button>
          <button type="button" (click)="confirmed.emit()" class="danger min-h-11 rounded-xl px-4 text-sm font-semibold transition" data-testid="confirm-ok">
            {{ confirmLabel() }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class ConfirmDialogComponent {
  protected readonly tr = translator('workspace', workspaceEn);

  readonly title = input.required<string>();
  readonly message = input.required<string>();
  readonly confirmLabel = input.required<string>();
  readonly cancelLabel = input<string | undefined>(undefined);

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  protected onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.cancelled.emit();
  }
}
