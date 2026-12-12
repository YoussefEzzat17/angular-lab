import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import type { QuizQuestion } from '../../core/models/learning.models';
import { LanguageService } from '../../core/i18n/language.service';
import { translator } from '../../core/i18n/translator';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { RevealDirective } from '../../shared/reveal.directive';
import { quizEn } from './quiz.en';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-quiz-question',
  standalone: true,
  imports: [CodeBlockDirective, RevealDirective],
  template: `
    <div appReveal [revealDuration]="0.45" class="card sm:p-8">
      <div
        [attr.lang]="arabicContent() ? null : language.englishOnly()"
        [attr.dir]="arabicContent() ? null : (language.lang() === 'ar' ? 'ltr' : null)"
      >
        <p class="text-lg font-semibold text-stone-100 leading-snug">{{ question().prompt }}</p>
        @if (question().code) {
          <pre class="mt-4" [appCode]="question().code"></pre>
        }
      </div>
      <p class="mt-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
        {{ question().type === 'multi' ? tr('selectAll') : tr('selectOne') }}
      </p>
      <fieldset class="mt-3 space-y-2">
        <legend class="sr-only">{{ question().prompt }}</legend>
        @for (choice of question().choices; track choice.id) {
          <label
            appReveal [revealDelay]="120" [revealStagger]="60" [revealDuration]="0.45"
            class="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-stone-800 p-4 transition hover:border-gold-400/50 hover:bg-stone-800 has-[:focus-visible]:border-gold-400"
            [class.border-gold-400]="isSelected(choice.id) && !isRevealedRight(choice.id)"
            [class.bg-gold-500/10]="isSelected(choice.id) && !isRevealedRight(choice.id)"
            [class.border-emerald-400]="isRevealedRight(choice.id)"
            [class.bg-emerald-500/10]="isRevealedRight(choice.id)"
            [class.pointer-events-none]="reveal() !== null"
            [attr.data-right]="isRevealedRight(choice.id) || null"
          >
            @if (question().type === 'multi') {
              <input
                type="checkbox"
                [value]="choice.id"
                [checked]="isSelected(choice.id)"
                [disabled]="reveal() !== null"
                (change)="toggleMulti(choice.id)"
                class="h-4 w-4 rounded accent-gold-500"
              />
            } @else {
              <input
                type="radio"
                [name]="'q-' + question().id"
                [value]="choice.id"
                [checked]="isSelected(choice.id)"
                [disabled]="reveal() !== null"
                (change)="selectSingle(choice.id)"
                class="h-4 w-4 accent-gold-500"
              />
            }
            <span
              class="min-w-0 break-words text-sm text-stone-200"
              [attr.lang]="arabicContent() ? null : 'en'"
              [attr.dir]="arabicContent() ? null : 'ltr'"
            >{{ choice.text }}</span>
            @if (isRevealedRight(choice.id)) {
              <span class="ms-auto shrink-0 text-xs font-semibold text-emerald-300">{{ tr('rightAnswer') }}</span>
            }
          </label>
        }
      </fieldset>
    </div>
  `,
})
export class QuizQuestionComponent {
  private readonly language = inject(LanguageService);
  protected readonly tr = translator('quiz', quizEn);
  readonly question = input.required<QuizQuestion>();
  /** True when the bank was merged with Arabic (do not pin lang=en on copy). */
  readonly arabicContent = input(false);
  readonly answer = input<string[]>([]);
  readonly answerChange = output<string[]>();
  /** The right choice ids, shown in green once the answer has been checked; null while the learner is answering. */
  readonly reveal = input<readonly string[] | null>(null);

  isRevealedRight(choiceId: string): boolean { return this.reveal()?.includes(choiceId) ?? false; }

  isSelected(choiceId: string): boolean { return (this.answer() ?? []).includes(choiceId); }

  selectSingle(choiceId: string): void { this.answerChange.emit([choiceId]); }

  toggleMulti(choiceId: string): void {
    const current = this.answer() ?? [];
    const next = current.includes(choiceId) ? current.filter((c) => c !== choiceId) : [...current, choiceId];
    this.answerChange.emit(next);
  }
}
