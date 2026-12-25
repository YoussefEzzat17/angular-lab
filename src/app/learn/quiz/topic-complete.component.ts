import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TOPICS } from '../../core/data/topics';
import { TopicTextPipe } from '../../core/i18n/topic-text.pipe';
import { translator } from '../../core/i18n/translator';
import { ProgressService } from '../../core/services/progress.service';
import { FeedbackPromptComponent } from '../../shared/feedback-prompt.component';
import { IconComponent } from '../../shared/icon.component';
import { QUIZ_RULES, type TopicId } from '../../core/models/learning.models';
import { quizEn } from './quiz.en';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, IconComponent, FeedbackPromptComponent, TopicTextPipe],
  template: `
    @if (topic(); as t) {
      <section class="mx-auto max-w-2xl px-4 py-16 sm:px-6 text-center">
        <!-- Completion badge: pops in with one ring of light (a rare moment, so it may celebrate). Fades under reduced motion. -->
        <span class="badge relative mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-500/15 text-emerald-400 shadow-card" aria-hidden="true" data-motion-safe>
          <app-icon name="check" class="h-10 w-10" />
        </span>
        <h1 class="mt-6 text-3xl font-bold sm:text-4xl">{{ tr('topicComplete') }}</h1>
        <p class="mt-3 text-xl font-semibold text-gold-400">{{ t.title | topicText: t.id }}</p>
        <p class="mt-4 text-stone-400">{{ tr('completeBody') }}</p>

        @if (bestScore() !== undefined) {
          <div class="mt-6 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-5 py-2 text-emerald-400">
            <app-icon name="check" class="h-4 w-4" />
            <span class="font-semibold">{{ tr('bestScore', { score: bestScore()!, total: quizSize }) }}</span>
          </div>
        }

        <!-- Next topic -->
        @if (nextTopic(); as next) {
          <div class="card mt-10">
            <p class="text-sm font-semibold text-gold-400">{{ tr('upNext') }}</p>
            <p class="mt-2 text-xl font-bold">{{ next.title | topicText: next.id }}</p>
            <p class="mt-1 text-sm text-stone-400">{{ next.description | topicText: next.id : 'description' }}</p>
            <a [routerLink]="['/learn', next.id]"
               class="btn-primary mt-5">
              {{ tr('startNext', { title: (next.title | topicText: next.id) }) }} <app-icon name="chevron-right" class="h-4 w-4 rtl:-scale-x-100" />
            </a>
          </div>
        } @else {
          <div class="mt-10 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-6">
            <p class="text-2xl font-bold text-emerald-400">{{ tr('allDone') }}</p>
            <a routerLink="/" class="btn-primary mt-5">
              {{ tr('backHome') }}
            </a>
          </div>
        }

        <div class="mt-8 flex justify-center gap-4">
          <a [routerLink]="['/learn', t.id]"
             class="btn-secondary">
            {{ tr('reviewTopic') }}
          </a>
        </div>

        @if (lastOfGroup()) {
          <p class="mt-8 text-sm text-stone-300" data-testid="complete-exam">
            {{ tr('examReady') }}
            <a routerLink="/exam" class="font-semibold text-gold-300 underline-offset-4 hover:underline">{{ tr('examLink') }}</a>
          </p>
        }

        <app-feedback-prompt />
      </section>
    }
  `,
  styles: [`
    .badge { animation: badge-pop 520ms var(--ease-out) both; }
    .badge::after {
      content: ''; position: absolute; inset: 0; border-radius: inherit; border: 2px solid rgb(52 211 153 / 0.5);
      animation: badge-ring 700ms var(--ease-out) 180ms both; pointer-events: none;
    }
    @keyframes badge-pop { 0% { opacity: 0; transform: scale(0.85); } 60% { opacity: 1; transform: scale(1.05); } 100% { transform: scale(1); } }
    @keyframes badge-ring { from { opacity: 1; transform: scale(1); } to { opacity: 0; transform: scale(1.6); } }
    @media (prefers-reduced-motion: reduce) {
      .badge { animation: badge-fade 200ms var(--ease-out) both; }
      .badge::after { animation: none; opacity: 0; }
    }
    @keyframes badge-fade { from { opacity: 0; } }
  `],
})
export class TopicCompleteComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly progress = inject(ProgressService);
  protected readonly tr = translator('quiz', quizEn);

  /** Set on the parent topic route in learn.routes.ts. */
  private readonly topicId = this.route.snapshot.data['topicId'] as TopicId;

  protected readonly quizSize = QUIZ_RULES.draw;

  protected readonly topic = computed(() => TOPICS.find((t) => t.id === this.topicId) ?? null);

  protected readonly nextTopic = computed(() => {
    const t = this.topic();
    if (!t) return null;
    const idx = TOPICS.findIndex((x) => x.id === t.id);
    return idx >= 0 && idx < TOPICS.length - 1 ? TOPICS[idx + 1] : null;
  });

  /** The last topic of its group: a good moment to mention the final exam, once, and not after every topic. */
  protected readonly lastOfGroup = computed(() => {
    const t = this.topic();
    return t ? TOPICS.filter((x) => x.group === t.group).at(-1)?.id === t.id : false;
  });

  protected readonly bestScore = computed(() => {
    const t = this.topic();
    return t ? this.progress.getBestScore(t.id) : undefined;
  });
}
