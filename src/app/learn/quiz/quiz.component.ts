import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { hasArabicQuiz } from '../../core/data/quizzes/arabic-quizzes';
import { TOPICS } from '../../core/data/topics';
import { LanguageService } from '../../core/i18n/language.service';
import { translator } from '../../core/i18n/translator';
import { IconComponent } from '../../shared/icon.component';
import { LessonTabsComponent } from '../player/lesson-tabs.component';
import { QuizService } from '../../core/services/quiz.service';
import { ProgressService } from '../../core/services/progress.service';
import { ReviewService } from '../../core/review/review.service';
import { QuizQuestionComponent } from './quiz-question.component';
import { QuizResultComponent } from './quiz-result.component';
import type { TopicId, QuizQuestion, QuizAttempt } from '../../core/models/learning.models';
import { quizEn } from './quiz.en';

type QuizPhase = 'loading' | 'error' | 'answering' | 'result';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [QuizQuestionComponent, QuizResultComponent, RouterLink, IconComponent, LessonTabsComponent],
  template: `
    <div class="mx-auto max-w-3xl px-4 pb-10 sm:px-6">
      <!-- The lesson's tab row, as on its sections and Build it, so the quiz is never a dead end. -->
      <div class="mb-8"><app-lesson-tabs [topicId]="topicId" active="quiz" /></div>
      @switch (phase()) {
        @case ('loading') {
          <div class="flex items-center justify-center py-20 text-stone-400">{{ tr('loading') }}</div>
        }
        @case ('error') {
          <div class="flex flex-col items-center justify-center gap-4 py-20 text-stone-400">
            <p>{{ tr('loadError') }}</p>
            <button type="button" (click)="startQuiz()" class="btn-primary">{{ tr('retry') }}</button>
          </div>
        }
        @case ('answering') {
          <div>
            <!-- Header -->
            <div class="mb-6 flex items-center justify-between">
              <a [routerLink]="['/learn', topicId]" class="-ms-2 flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm text-stone-400 hover:text-gold-300">
                <app-icon name="chevron-left" class="h-4 w-4 rtl:-scale-x-100" /> {{ tr('backOverview') }}
              </a>
              <p class="text-sm font-semibold text-stone-400">
                {{ tr('questionOf', { current: currentQuestionIndex() + 1, total: drawnQuestions().length }) }}
              </p>
            </div>
            <!-- Progress bar -->
            <div class="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-stone-800">
              <!-- scaleX, not width: the bar fills on the GPU without laying the page out again each frame. -->
              <div class="h-full w-full origin-left [transform:scaleX(0)] rounded-full bg-gold-500 transition-transform ease-out rtl:origin-right duration-300"
                   [style.transform]="'scaleX(' + (currentQuestionIndex() + 1) / drawnQuestions().length + ')'"></div>
            </div>
            <!-- Question body may stay English; chrome (select hint, nav) stays translated outside any lang pin. -->
            <!-- Keyed by question, so each new question is a new card and gets its own entrance. -->
            @if (currentQuestion(); as question) {
              @for (q of [question]; track q.id) {
                <app-quiz-question
                  [question]="q"
                  [arabicContent]="arabicContent()"
                  [answer]="answers()[q.id]"
                  (answerChange)="setAnswer(q.id, $event)"
                />
              }
            }
            <!-- Navigation -->
            <div class="mt-8 flex items-center justify-between gap-4">
              <button
                type="button"
                [disabled]="currentQuestionIndex() === 0"
                (click)="prev()"
                class="btn-secondary"
              ><app-icon name="chevron-left" class="h-4 w-4 rtl:-scale-x-100" /> {{ tr('previous') }}</button>
              @if (currentQuestionIndex() < drawnQuestions().length - 1) {
                <button
                  type="button"
                  (click)="next()"
                  class="btn-primary"
                >{{ tr('next') }} <app-icon name="chevron-right" class="h-4 w-4 rtl:-scale-x-100" /></button>
              } @else {
                <button
                  type="button"
                  [disabled]="!canSubmit()"
                  (click)="submit()"
                  class="btn-primary"
                >{{ tr('submit') }}</button>
              }
            </div>
          </div>
        }
        @case ('result') {
          @if (attempt()) {
            <app-quiz-result
              [attempt]="attempt()!"
              [questions]="drawnQuestions()"
              [topicId]="topicId"
              [arabicContent]="arabicContent()"
              (retry)="startQuiz()"
              (goComplete)="goToComplete()"
            />
          }
        }
      }
    </div>
  `,
})
export class QuizComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly quizService = inject(QuizService);
  private readonly progress = inject(ProgressService);
  private readonly reviews = inject(ReviewService);
  private readonly language = inject(LanguageService);
  protected readonly tr = translator('quiz', quizEn);

  /** Set on the parent topic route in learn.routes.ts (routes use literal topic segments, not a :topic param). */
  readonly topicId = this.route.snapshot.data['topicId'] as TopicId;
  readonly phase = signal<QuizPhase>('loading');
  readonly drawnQuestions = signal<QuizQuestion[]>([]);
  readonly currentQuestionIndex = signal(0);
  readonly answers = signal<Record<string, string[]>>({});
  readonly attempt = signal<QuizAttempt | null>(null);
  private bankVersion = 1;

  readonly arabicContent = computed(
    () => this.language.lang() === 'ar' && hasArabicQuiz(this.topicId),
  );
  readonly currentQuestion = computed(() => this.drawnQuestions()[this.currentQuestionIndex()] ?? null);
  readonly canSubmit = computed(() => {
    const qs = this.drawnQuestions();
    const ans = this.answers();
    return qs.every((q) => (ans[q.id] ?? []).length > 0);
  });

  async ngOnInit() { await this.startQuiz(); }

  async startQuiz() {
    this.phase.set('loading');
    this.currentQuestionIndex.set(0);
    this.answers.set({});
    this.attempt.set(null);
    try {
      const bank = await this.quizService.load(this.topicId);
      this.bankVersion = bank.version;
      const drawn = this.quizService.draw(bank);
      this.drawnQuestions.set(drawn);
      this.phase.set('answering');
    } catch {
      this.phase.set('error');
    }
  }

  setAnswer(questionId: string, choices: string[]): void {
    this.answers.update((a) => ({ ...a, [questionId]: choices }));
  }

  prev(): void { this.currentQuestionIndex.update((i) => Math.max(0, i - 1)); }
  next(): void { this.currentQuestionIndex.update((i) => Math.min(this.drawnQuestions().length - 1, i + 1)); }

  submit(): void {
    const attempt = this.quizService.grade(this.drawnQuestions(), this.answers(), this.topicId, this.bankVersion);
    this.progress.recordQuizAttempt(attempt);
    this.reviews.recordQuiz(attempt);
    this.attempt.set(attempt);
    this.phase.set('result');
  }

  goToComplete(): void {
    void this.router.navigate(['/learn', this.topicId, 'complete']);
  }
}
