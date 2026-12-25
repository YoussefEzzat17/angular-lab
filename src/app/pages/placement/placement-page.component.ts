import { ChangeDetectionStrategy, Component, OnInit, PendingTasks, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { hasArabicQuiz } from '../../core/data/quizzes/arabic-quizzes';
import { GROUPED_TOPICS } from '../../core/data/topics';
import { LanguageService } from '../../core/i18n/language.service';
import { translator } from '../../core/i18n/translator';
import type { QuizQuestion, TopicId } from '../../core/models/learning.models';
import { ProfileService } from '../../core/services/profile.service';
import { QuizService } from '../../core/services/quiz.service';
import { QuizQuestionComponent } from '../../learn/quiz/quiz-question.component';
import { progressEn } from '../progress.en';

/** One question per lesson group, from the lesson quizzes, in the order the groups are taught. */
export const PLACEMENT_QUESTIONS: Record<string, { topicId: TopicId; questionId: string }> = {
  'fundamentals': { topicId: 'binding', questionId: 'binding-02' },
  'forms-navigation': { topicId: 'routing', questionId: 'routing-03' },
  'reactivity': { topicId: 'signals', questionId: 'signals-03' },
  'services-data': { topicId: 'di', questionId: 'di-03' },
  'performance': { topicId: 'change-detection', questionId: 'change-detection-02' },
  'quality': { topicId: 'testing', questionId: 'testing-04' },
  'advanced': { topicId: 'ssr', questionId: 'ssr-04' },
};

interface Card {
  groupId: string;
  topicId: TopicId;
  question: QuizQuestion;
}

/**
 * An optional check of what a newcomer already knows. It only suggests where to start: nothing is marked done, so
 * the lessons, quizzes and certificate stay exactly as they are.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-placement-page',
  imports: [RouterLink, QuizQuestionComponent],
  template: `
    <section class="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 class="text-3xl font-bold text-stone-100">{{ tr('placement.title') }}</h1>
      <p class="mt-2 text-stone-400">{{ tr('placement.intro', { count: cards().length || groups.length }) }}</p>

      @if (cards().length === 0) {
        <p class="mt-6 text-stone-400" role="status">{{ tr('review.loading') }}</p>
      } @else if (!finished()) {
        @let card = cards()[index()];
        <p class="mt-6 text-sm text-stone-400" data-testid="placement-progress">{{ tr('review.progress', { current: index() + 1, total: cards().length }) }}</p>
        <app-quiz-question class="mt-4 block" [question]="card.question" [arabicContent]="arabic(card.topicId)"
                           [answer]="answers()[card.question.id] ?? []" (answerChange)="setAnswer(card.question.id, $event)" />
        <div class="mt-6 flex justify-between gap-3">
          <button type="button" class="btn-ghost" (click)="skip()">{{ tr('placement.dontKnow') }}</button>
          <button type="button" class="btn-primary" [disabled]="!(answers()[card.question.id]?.length)" (click)="next()">
            {{ tr(index() + 1 < cards().length ? 'review.next' : 'review.finish') }}
          </button>
        </div>
      } @else {
        <div class="card mt-8" data-testid="placement-result">
          <h2 class="text-xl font-semibold text-stone-100">{{ tr('placement.resultTitle') }}</h2>
          <ul class="mt-4 space-y-2">
            @for (row of results(); track row.id) {
              <li class="text-stone-300" [attr.data-group]="row.id">
                <details class="group rounded-xl border border-stone-800 px-3 py-2">
                  <summary class="flex min-h-11 cursor-pointer list-none items-center gap-2">
                    <span aria-hidden="true">{{ row.known ? '✅' : '📘' }}</span>
                    <span class="font-semibold text-stone-100">{{ row.title }}</span>
                    <span class="text-sm text-stone-500">{{ tr(row.known ? 'placement.known' : 'placement.toLearn') }}</span>
                    <span class="ms-auto text-xs font-semibold text-gold-300">{{ tr('placement.why') }}</span>
                  </summary>
                  <div class="mt-2 space-y-2 border-t border-stone-800 pt-2 text-sm" data-testid="placement-explanation"
                       [attr.lang]="row.arabic ? null : language.englishOnly()" [attr.dir]="row.arabic ? null : (language.lang() === 'ar' ? 'ltr' : null)">
                    <p class="font-semibold text-stone-200">{{ row.prompt }}</p>
                    @if (!row.known) {
                      <p class="text-rose-300">{{ tr('placement.yourAnswer') }} {{ row.given || tr('placement.noAnswer') }}</p>
                    }
                    <p class="text-emerald-400">{{ tr('placement.rightAnswer') }} {{ row.right }}</p>
                    <p class="text-stone-400">{{ row.explanation }}</p>
                  </div>
                </details>
              </li>
            }
          </ul>
          @if (suggestion(); as start) {
            <p class="mt-6 text-stone-300">{{ tr('placement.suggest', { group: start.groupTitle }) }}</p>
            <a [routerLink]="start.path" class="btn-primary mt-4">{{ tr('placement.startThere') }}</a>
          } @else {
            <p class="mt-6 text-stone-300">{{ tr('placement.allKnown') }}</p>
            <a routerLink="/exam" class="btn-primary mt-4">{{ tr('placement.toExam') }}</a>
          }
          <p class="mt-4 text-sm text-stone-500">{{ tr('placement.nothingMarked') }}</p>
        </div>
      }
    </section>
  `,
})
export class PlacementPageComponent implements OnInit {
  private readonly quiz = inject(QuizService);
  private readonly profile = inject(ProfileService);
  protected readonly language = inject(LanguageService);
  protected readonly tr = translator('progress', progressEn);
  protected readonly groups = GROUPED_TOPICS;

  protected readonly cards = signal<Card[]>([]);
  protected readonly index = signal(0);
  protected readonly answers = signal<Record<string, string[]>>({});
  protected readonly finished = signal(false);

  /** Each group, and whether its question was answered right. */
  protected readonly results = computed(() =>
    this.cards().map((card) => {
      const group = this.groups.find((g) => g.id === card.groupId)!;
      const given = this.answers()[card.question.id] ?? [];
      const known = this.quiz.grade([card.question], { [card.question.id]: given }, card.topicId, 0).correctIds.length === 1;
      const separator = this.arabic(card.topicId) ? '، ' : ', ';
      const text = (ids: readonly string[]) => card.question.choices.filter((c) => ids.includes(c.id)).map((c) => c.text).join(separator);
      return {
        id: card.groupId,
        title: this.language.data('groups', group.id, group.title),
        known,
        // What the question was, what the learner chose and the right answer with its reason, so the result teaches.
        prompt: card.question.prompt,
        given: text(given),
        right: text(card.question.correct),
        explanation: card.question.explanation,
        arabic: this.arabic(card.topicId),
      };
    }),
  );

  /** The first group missed, opened at its first lesson. */
  protected readonly suggestion = computed(() => {
    const missed = this.results().find((row) => !row.known);
    if (!missed) return null;
    const group = this.groups.find((g) => g.id === missed.id)!;
    return { groupTitle: missed.title, path: group.topics[0].path };
  });

  /** The language the questions were loaded in, so a switch while the page is open can load them again. */
  private loadedLang: string | null = null;

  /** The reload after a language switch counts as work in progress, so the app is not "stable" until it is done. */
  private readonly pending = inject(PendingTasks);

  constructor() {
    // The questions come from the quiz banks in the language of the moment. When the learner switches language on this
    // page, load them again: the answers are kept, because a question keeps its id.
    effect(() => {
      const lang = this.language.lang();
      if (this.loadedLang !== null && lang !== this.loadedLang) void this.pending.run(() => this.loadCards());
    });
  }

  ngOnInit(): Promise<void> {
    return this.loadCards();
  }

  private async loadCards(): Promise<void> {
    const lang = this.language.lang();
    this.loadedLang = lang;
    const cards: Card[] = [];
    for (const group of this.groups) {
      const pick = PLACEMENT_QUESTIONS[group.id];
      if (!pick) continue;
      const question = (await this.quiz.load(pick.topicId)).questions.find((q) => q.id === pick.questionId);
      if (question) cards.push({ groupId: group.id, topicId: pick.topicId, question });
    }
    // The learner switched again while this was loading: a newer load is on its way, and its questions win.
    if (lang === this.loadedLang) this.cards.set(cards);
  }

  protected setAnswer(questionId: string, choices: string[]): void {
    this.answers.update((all) => ({ ...all, [questionId]: choices }));
  }

  /** "I don't know" counts as not known, which is the honest answer for a newcomer. */
  protected skip(): void {
    this.setAnswer(this.cards()[this.index()].question.id, []);
    this.next();
  }

  protected next(): void {
    if (this.index() + 1 >= this.cards().length) {
      this.finished.set(true);
      this.profile.finishPlacement();
    }
    else this.index.update((i) => i + 1);
  }

  protected arabic(topicId: TopicId): boolean {
    return this.language.lang() === 'ar' && hasArabicQuiz(topicId);
  }
}
