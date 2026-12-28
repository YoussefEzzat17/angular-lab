import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

import { translator } from '../core/i18n/translator';
import type { TranslationParams } from '../core/i18n/types';
import { workspaceEn } from './workspace.en';

type LadderKey = keyof typeof workspaceEn.ladder;

/**
 * The hint ladder of a Build it task, drawn inside the task page's hint panel, top to bottom: a link back to the
 * lesson and a guess box (hint 1), a guiding question (hint 2), then the "Start with" line and the written hint (hint 3).
 * It only draws what the page tells it; the page keeps the rung and sends the analytics.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-hint-ladder',
  imports: [RouterLink],
  template: `
    <div class="space-y-3" [attr.lang]="english() ? 'en' : null" [attr.dir]="english() ? 'ltr' : null" data-testid="ladder">
      <p class="font-semibold text-stone-100">{{ label('title') }}</p>

      @if (rung() >= 1) {
        <div class="space-y-2" data-testid="ladder-1">
          <p class="text-xs font-semibold text-gold-300">{{ label('step', { n: 1 }) }}</p>
          <a [routerLink]="lessonLink()" class="inline-flex min-h-11 items-center font-semibold text-gold-300 underline-offset-4 hover:underline" data-testid="ladder-lesson">{{ label('lesson', { title: lessonTitle() }) }}</a>
          <div>
            <label for="ladder-guess" class="block font-semibold text-stone-200">{{ label('guessLabel') }}</label>
            <textarea
              id="ladder-guess" rows="3" maxlength="500" [value]="guess()" (input)="guessChange.emit($any($event.target).value)"
              class="mt-1 w-full rounded-xl border border-stone-700 bg-stone-900 p-2 text-sm text-stone-100" data-testid="ladder-guess"
            ></textarea>
            <p class="mt-1 text-xs text-stone-500">{{ label('guessNote') }}</p>
          </div>
        </div>
      }

      @if (rung() >= 2) {
        <div data-testid="ladder-2">
          <p class="text-xs font-semibold text-gold-300">{{ label('step', { n: 2 }) }}</p>
          <p class="mt-1 text-stone-100">{{ nudge() }}</p>
        </div>
      }

      @if (rung() >= 3) {
        <div data-testid="ladder-3">
          <p class="text-xs font-semibold text-gold-300">{{ label('step', { n: 3 }) }}</p>
          @if (startWith(); as start) {
            <p class="mt-1 font-semibold text-stone-100" data-testid="hint-next">{{ start }}</p>
          }
          <p class="mt-1">{{ hint() }}</p>
        </div>
      }

      @if (rung() < 3) {
        <button type="button" (click)="next.emit()" class="min-h-11 rounded-xl border border-gold-400/50 px-4 text-sm font-semibold text-gold-300 transition hover:bg-stone-800" data-testid="ladder-next">
          {{ label('next') }}
        </button>
      }
    </div>
  `,
})
export class HintLadderComponent {
  private readonly tr = translator('workspace', workspaceEn);

  /** How many hints are open, 0 to 3. */
  readonly rung = input.required<number>();
  readonly lessonLink = input.required<readonly unknown[]>();
  readonly lessonTitle = input.required<string>();
  readonly nudge = input.required<string>();
  readonly hint = input.required<string>();
  /** The "Start with: <check>" line, already worded, or null when every check passes. */
  readonly startWith = input<string | null>(null);
  readonly guess = input('');
  /** True when the task's prose is pinned to English in an Arabic page: then the labels are English too. */
  readonly english = input(false);

  readonly next = output<void>();
  readonly guessChange = output<string>();

  protected label(key: LadderKey, params?: TranslationParams): string {
    if (!this.english()) return this.tr(`ladder.${key}`, params);
    const text: string = workspaceEn.ladder[key];
    return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, name: string) => (params && name in params ? String(params[name]) : match));
  }
}
