import { ChangeDetectionStrategy, Component, OnInit, PendingTasks, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { hasArabicQuiz } from '../../core/data/quizzes/arabic-quizzes';
import { TOPICS } from '../../core/data/topics';
import { LanguageService } from '../../core/i18n/language.service';
import { translator } from '../../core/i18n/translator';
import type { QuizQuestion, TopicId } from '../../core/models/learning.models';
import { drillQuestion } from '../../drills/drill-questions';
import { ReviewService } from '../../core/review/review.service';
import { ProfileService } from '../../core/services/profile.service';
import { QuizService } from '../../core/services/quiz.service';
import { QuizQuestionComponent } from '../../learn/quiz/quiz-question.component';
import { progressEn } from '../progress.en';

interface Card {
  topicId: TopicId;
  /** A drill's "what caused it?" question, which lives in the drills' data and not in a lesson's quiz bank. */
  drill?: boolean;
  bankVersion: number;
  question: QuizQuestion;
}

type Phase = 'loading' | 'empty' | 'answering' | 'checked' | 'done';

/** A drill's review id is the drill's id. */
const isDrill = (questionId: string) => questionId.startsWith('drill-');

function shuffled<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Today's review: the due questions, one at a time, checked as soon as they are answered. The session's list is fixed
 * when the page opens, so answering (which moves an item's due date) never changes what is left.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-review-page',
  imports: [RouterLink, QuizQuestionComponent],
  template: `
    <section class="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 class="text-3xl font-bold text-stone-100">{{ tr('review.title') }}</h1>

      @switch (phase()) {
        @case ('loading') {
          <p class="mt-6 text-stone-400" role="status">{{ tr('review.loading') }}</p>
        }
        @case ('empty') {
          <div class="card mt-8 text-center" data-testid="review-empty">
            <h2 class="text-xl font-semibold text-stone-100">{{ tr('review.emptyTitle') }}</h2>
            <p class="mt-2 text-stone-400">{{ reviews.nextDue() ? tr('review.nextOn', { date: formatDay(reviews.nextDue()!) }) : tr('review.emptyBody') }}</p>
            <p class="mt-4 text-sm text-stone-500">{{ tr('review.why') }}</p>
            <a routerLink="/dashboard" class="btn-secondary mt-6">{{ tr('review.toDashboard') }}</a>
          </div>
        }
        @case ('done') {
          <div class="card mt-8 text-center" data-testid="review-done">
            <h2 class="text-xl font-semibold text-stone-100">{{ tr('review.doneTitle') }}</h2>
            <p class="mt-2 text-2xl font-bold text-gold-300">{{ tr('review.doneBody', { right: rightCount(), total: cards().length }) }}</p>
            @if (reviews.nextDue()) {
              <p class="mt-2 text-stone-400">{{ tr('review.nextOn', { date: formatDay(reviews.nextDue()!) }) }}</p>
            }
            <a routerLink="/dashboard" class="btn-primary mt-6">{{ tr('review.toDashboard') }}</a>
          </div>
        }
        @default {
          @let card = current();
          <p class="mt-2 text-sm text-stone-400" data-testid="review-progress">{{ tr('review.progress', { current: index() + 1, total: cards().length }) }}</p>
          <app-quiz-question class="mt-6 block" [question]="card.question" [arabicContent]="arabic(card)"
                             [answer]="answer()" [reveal]="phase() === 'checked' ? card.question.correct : null"
                             (answerChange)="phase() === 'answering' && answer.set($event)" />

          @if (phase() === 'checked') {
            <div class="mt-4 rounded-2xl border p-5" role="status" data-testid="review-feedback"
                 [class]="lastRight() ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-rose-500/40 bg-rose-500/5'">
              <p class="font-semibold" [class]="lastRight() ? 'text-emerald-300' : 'text-rose-300'">{{ tr(lastRight() ? 'review.right' : 'review.wrong') }}</p>
              <p class="mt-2 text-sm leading-relaxed text-stone-300">{{ card.question.explanation }}</p>
              <a [routerLink]="sectionPath(card)" class="mt-3 inline-block text-sm font-semibold text-gold-300 hover:underline">{{ tr('review.readAgain') }}</a>
            </div>
          }

          <div class="mt-6 flex justify-end">
            @if (phase() === 'answering') {
              <button type="button" class="btn-primary" [disabled]="answer().length === 0" (click)="check()">{{ tr('review.check') }}</button>
            } @else {
              <button type="button" class="btn-primary" (click)="next()">{{ tr(index() + 1 < cards().length ? 'review.next' : 'review.finish') }}</button>
            }
          </div>
        }
      }
    </section>
  `,
})
export class ReviewPageComponent implements OnInit {
  protected readonly reviews = inject(ReviewService);
  private readonly quiz = inject(QuizService);
  private readonly profile = inject(ProfileService);
  private readonly language = inject(LanguageService);
  protected readonly tr = translator('progress', progressEn);

  protected readonly phase = signal<Phase>('loading');
  protected readonly cards = signal<Card[]>([]);
  protected readonly index = signal(0);
  protected readonly answer = signal<string[]>([]);
  protected readonly lastRight = signal(false);
  protected readonly rightCount = signal(0);
  protected readonly current = computed(() => this.cards()[this.index()]);

  /** The language the questions were loaded in, so a switch while the page is open can load their text again. */
  private loadedLang: string | null = null;

  /** The reload after a language switch counts as work in progress, so the app is not "stable" until it is done. */
  private readonly pending = inject(PendingTasks);

  constructor() {
    // The question text comes from the quiz banks in the language of the moment. After a switch on this page the cards
    // keep their place, their answer and their choice order, and only their words change.
    effect(() => {
      const lang = this.language.lang();
      if (this.loadedLang !== null && lang !== this.loadedLang) void this.pending.run(() => this.translateCards(lang));
    });
  }

  private async translateCards(lang: string): Promise<void> {
    this.loadedLang = lang;
    const current = this.cards();
    const banks = new Map(
      await Promise.all([...new Set(current.filter((card) => !card.drill).map((card) => card.topicId))].map(async (topicId) => [topicId, await this.quiz.load(topicId)] as const)),
    );
    // Switched again while loading: a newer pass is on its way.
    if (lang !== this.loadedLang) return;
    this.cards.set(
      current.map((card) => {
        const fresh = card.drill ? drillQuestion(card.question.id, lang === 'ar' ? 'ar' : 'en') : banks.get(card.topicId)?.questions.find((q) => q.id === card.question.id);
        if (!fresh) return card;
        const choices = card.question.choices.map((c) => fresh.choices.find((f) => f.id === c.id) ?? c);
        return { ...card, question: { ...fresh, choices } };
      }),
    );
  }

  async ngOnInit(): Promise<void> {
    this.loadedLang = this.language.lang();
    const due = this.reviews.due();
    const banks = new Map(
      await Promise.all([...new Set(due.filter((item) => !isDrill(item.questionId)).map((item) => item.topicId))].map(async (topicId) => [topicId, await this.quiz.load(topicId)] as const)),
    );
    const cards: Card[] = [];
    for (const item of due) {
      if (isDrill(item.questionId)) {
        const question = drillQuestion(item.questionId, this.language.lang() === 'ar' ? 'ar' : 'en');
        if (!question) {
          this.reviews.retire(item.questionId);
          continue;
        }
        cards.push({ topicId: item.topicId, drill: true, bankVersion: 1, question: { ...question, choices: shuffled(question.choices) } });
        continue;
      }
      const bank = banks.get(item.topicId);
      const question = bank?.questions.find((q) => q.id === item.questionId);
      if (!bank || !question) {
        this.reviews.retire(item.questionId);
        continue;
      }
      const choices = question.type === 'true-false' ? question.choices : shuffled(question.choices);
      cards.push({ topicId: item.topicId, bankVersion: bank.version, question: { ...question, choices } });
    }
    this.cards.set(cards);
    this.phase.set(cards.length ? 'answering' : 'empty');
  }

  protected check(): void {
    const card = this.current();
    const right = this.quiz.grade([card.question], { [card.question.id]: this.answer() }, card.topicId, card.bankVersion).correctIds.length === 1;
    this.reviews.answer(card.question.id, right);
    this.profile.recordActiveDay();
    this.lastRight.set(right);
    if (right) this.rightCount.update((n) => n + 1);
    this.phase.set('checked');
  }

  protected next(): void {
    if (this.index() + 1 >= this.cards().length) {
      this.phase.set('done');
      return;
    }
    this.index.update((i) => i + 1);
    this.answer.set([]);
    this.phase.set('answering');
  }

  protected arabic(card: Card): boolean {
    return this.language.lang() === 'ar' && (!!card.drill || hasArabicQuiz(card.topicId));
  }

  protected sectionPath(card: Card): string {
    const topic = TOPICS.find((t) => t.id === card.topicId);
    return `${topic?.path ?? '/learn'}/${card.question.sectionId}`;
  }

  protected formatDay(day: string): string {
    const [y, m, d] = day.split('-').map(Number);
    return new Intl.DateTimeFormat(this.language.lang() === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
      .format(new Date(y, m - 1, d));
  }
}
