import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import { TOPICS, TOPIC_GROUPS } from '../core/data/topics';
import { LanguageService } from '../core/i18n/language.service';
import { translator } from '../core/i18n/translator';
import { IconComponent } from '../shared/icon.component';
import type { SaveState } from './attempt-store';
import { examEn } from './exam.en';
import type { QuestionView } from './exam.models';

/**
 * One question: its position, the group of the course it belongs to, its type, the prompt, the code if there is any,
 * and the choices. It draws only what the server sent for the active language and reports what the learner picks.
 * Choices are reported as positions in the list shown, sorted; the server holds the answer key, so there is nothing
 * here that could say which choice is right.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-question-card',
  standalone: true,
  imports: [IconComponent],
  template: `
    <article class="card" [attr.aria-labelledby]="promptId()">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <p class="font-semibold text-gold-300">{{ tr('q.counter', { n: question().position + 1, total: total() }) }}</p>
        <span class="rounded-full border border-stone-700 px-2.5 py-0.5 text-xs text-stone-300" data-testid="question-group">{{ group() }}</span>
        <span class="rounded-full border border-gold-400/40 bg-gold-500/10 px-2.5 py-0.5 text-xs text-gold-300" data-testid="question-type">{{ tr(typeKey()) }}</span>
      </div>

      <h2 class="mt-4 text-lg font-semibold leading-relaxed text-stone-100 sm:text-xl" [id]="promptId()">{{ view().prompt }}</h2>

      @if (question().code; as code) {
        <div class="mt-4 overflow-x-auto rounded-xl border border-stone-800 bg-stone-950 p-3 font-mono text-sm leading-6 text-stone-200" dir="ltr" lang="en" role="group" [attr.aria-label]="tr('q.code')" data-testid="question-code">
          @for (line of lines(); track $index) {
            <span class="flex">
              @if (question().type === 'bug' || question().type === 'refactor') {
                <span class="w-8 shrink-0 select-none pe-3 text-end text-stone-500" data-testid="question-line-number">{{ $index + 1 }}</span>
              }
              <span class="whitespace-pre">{{ line }}</span>
            </span>
          }
        </div>
      }

      <p class="mt-5 text-sm text-stone-400">{{ tr(question().multi ? 'q.multi' : 'q.single') }}</p>
      <div class="mt-2 space-y-2" [attr.role]="question().multi ? 'group' : 'radiogroup'" [attr.aria-labelledby]="promptId()">
        @for (choice of view().choices; track $index) {
          <label class="flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border border-stone-700 bg-stone-900/60 px-4 py-3 transition hover:border-stone-500 has-[:checked]:border-gold-400 has-[:checked]:bg-gold-500/10 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold-400">
            <input
              class="mt-0.5 h-5 w-5 shrink-0 accent-[rgb(var(--gold-400))]"
              [type]="question().multi ? 'checkbox' : 'radio'"
              [name]="'question-' + question().position"
              [checked]="selected().includes($index)"
              (change)="pick($index)"
            />
            <span class="w-6 shrink-0 font-semibold text-stone-400">{{ letter($index) }}</span>
            <span class="min-w-0 flex-1 break-words text-stone-100"><bdi>{{ choice }}</bdi></span>
          </label>
        }
      </div>

      <div class="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-3">
          <button type="button" class="btn-secondary" [attr.aria-pressed]="isFlagged()" (click)="flagToggled.emit()" data-testid="question-flag">
            <app-icon name="flag" class="h-4 w-4" />
            {{ tr(isFlagged() ? 'q.unflag' : 'q.flag') }}
          </button>
          @if (selected().length > 0) {
            <button type="button" class="rounded px-2 py-2 text-sm text-stone-400 underline-offset-4 hover:text-stone-200 hover:underline" (click)="chose.emit([])" data-testid="question-clear">{{ tr('q.clear') }}</button>
          }
        </div>
        <p class="text-sm text-stone-400" aria-live="polite" data-testid="question-save">
          @if (saveState(); as state) {
            @if (state === 'retrying') {
              <span class="text-[rgb(var(--status-amber))]">{{ tr('q.save.retrying') }}</span>
            } @else {
              {{ tr(state === 'saved' ? 'q.save.saved' : 'q.save.saving') }}
            }
          }
        </p>
      </div>
    </article>
  `,
})
export class QuestionCardComponent {
  private readonly language = inject(LanguageService);
  protected readonly tr = translator('exam', examEn);

  readonly question = input.required<QuestionView>();
  readonly total = input.required<number>();
  /** The choice positions picked so far. */
  readonly selected = input<number[]>([]);
  readonly saveState = input<SaveState | undefined>(undefined);
  readonly isFlagged = input(false);

  /** The whole selection after a change: one position for a single choice, the sorted set for several. */
  readonly chose = output<number[]>();
  readonly flagToggled = output<void>();

  protected readonly promptId = computed(() => `question-prompt-${this.question().position}`);
  protected readonly view = computed(() => (this.language.lang() === 'ar' ? this.question().ar : this.question().en));
  protected readonly lines = computed(() => (this.question().code ?? '').split('\n'));
  protected readonly typeKey = computed(() => `q.type.${this.question().type}` as const);
  protected readonly group = computed(() => {
    const topic = TOPICS.find((t) => t.id === this.question().topicId);
    const group = TOPIC_GROUPS.find((g) => g.id === topic?.group);
    return group ? this.language.data('groups', group.id, group.title) : '';
  });

  protected letter(index: number): string {
    return this.tr('q.letters').split(',')[index] ?? String(index + 1);
  }

  protected pick(index: number): void {
    if (!this.question().multi) {
      this.chose.emit([index]);
      return;
    }
    const now = new Set(this.selected());
    if (!now.delete(index)) now.add(index);
    this.chose.emit([...now].sort((a, b) => a - b));
  }
}
