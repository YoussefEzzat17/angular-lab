import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { GROUPED_TOPICS, LEVEL_LABEL, TOPIC_GROUPS, TOPICS, topicMinutes, type Topic, type TopicLevel } from '../../core/data/topics';
import { DataTextPipe } from '../../core/i18n/data-text.pipe';
import { TopicTextPipe } from '../../core/i18n/topic-text.pipe';
import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { translator } from '../../core/i18n/translator';
import { ProgressService } from '../../core/services/progress.service';
import { ReviewService } from '../../core/review/review.service';
import { homeEn } from './home.en';
import { SignalNetworkComponent } from './signal-network.component';
import { IconComponent } from '../../shared/icon.component';
import { TOPIC_ILLUSTRATIONS } from '../../shared/learning-icons';
import { TopicIllustrationComponent } from '../../shared/topic-illustration.component';
import { RevealDirective } from '../../shared/reveal.directive';
import { DEFAULT_RULES } from '../../exam/exam.models';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [RouterLink, SignalNetworkComponent, IconComponent, TopicIllustrationComponent, TranslatePipe, DataTextPipe, TopicTextPipe, RevealDirective],
  template: `
    <!-- ── Hero ───────────────────────────────────────────────────────── -->
    <!-- The hero and the strip fill the first screen on wide screens (the header is h-14), so the strip ends at the bottom edge -->
    <div class="lg:flex lg:min-h-[calc(100dvh-3.5rem)] lg:flex-col">
    <section class="border-b border-stone-800 bg-stone-950 lg:flex lg:flex-1 lg:items-center">
      <div class="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div class="grid items-center gap-12 lg:grid-cols-2">

          <!-- Left: copy -->
          <div appReveal>
            <h1 class="text-4xl font-bold leading-tight tracking-tight text-stone-100 sm:text-5xl lg:text-6xl">
              {{ tr('hero.title') }}<br/>
              <span class="text-gold-400">{{ tr('hero.accent') }}</span>
            </h1>
            <p class="mt-3 text-sm text-stone-500">{{ tr('hero.by') }} <a href="https://youssef-ezzat.vercel.app/" target="_blank" rel="noopener noreferrer" class="text-gold-400 hover:underline">Youssef Ezzat</a></p>
            <p class="mt-6 max-w-lg text-lg text-stone-400">
              {{ tr('hero.intro') }}
            </p>

            <div class="mt-8 flex flex-wrap gap-3">
              <!-- A new learner is first asked what they know, to be told where to start; a returning one continues. -->
              <a [routerLink]="isNew() ? '/placement' : continuePath()" data-testid="hero-primary"
                 class="w-full rounded-xl bg-gold-solid px-6 py-3 text-center font-semibold text-white shadow-lg shadow-gold-500/20 transition hover:bg-gold-solid-hover sm:w-auto">
                {{ tr(isNew() ? 'hero.placement' : 'hero.continue') }}
              </a>
              <a [routerLink]="isNew() ? continuePath() : '/dashboard'" data-testid="hero-secondary"
                 class="w-full rounded-xl border border-stone-700 px-6 py-3 text-center font-semibold text-stone-300 transition hover:bg-stone-800 sm:w-auto">
                {{ tr(isNew() ? 'hero.start' : 'hero.dashboard') }}
              </a>
            </div>

            @if (reviews.dueCount() > 0) {
              <a routerLink="/review" class="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-gold-300 hover:underline" data-testid="home-review">
                <app-icon name="refresh" class="h-4 w-4" />{{ tr('hero.review', { count: reviews.dueCount() }) }}
              </a>
            }

            @if (progress.completedCount() > 0) {
              <div class="mt-8 max-w-sm">
                <div class="flex items-center justify-between text-xs text-stone-500">
                  <span>{{ tr('hero.progress') }}</span>
                  <span class="font-semibold text-gold-300">{{ tr('hero.progressCount', { done: progress.completedCount(), count: progress.totalCount }) }}</span>
                </div>
                <div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-stone-800">
                  <div class="h-full w-full origin-left [transform:scaleX(0)] rounded-full bg-gold-500 transition-transform ease-out rtl:origin-right duration-500" [style.transform]="'scaleX(' + progress.percent() / 100 + ')'"></div>
                </div>
              </div>
            }
          </div>

          <!-- Right: animated visual -->
          <div appReveal [revealDelay]="150" class="theme-dark-scope relative overflow-hidden rounded-2xl border border-gold-400/30 bg-gradient-to-br from-gold-950 via-stone-900 to-stone-950 p-6 shadow-featured">
            <app-signal-network class="block h-[280px] w-full sm:h-[320px]" />
          </div>
        </div>
      </div>
    </section>

    <!-- ── Why Angular Lab: one slim strip, so the curriculum comes into view sooner ──────────── -->
    <section class="border-b border-stone-800 bg-stone-950/50">
      <ul class="mx-auto grid max-w-6xl gap-x-10 gap-y-6 px-4 py-10 sm:grid-cols-3 sm:px-6">
        @for (item of why; track item.icon) {
          <li class="flex items-start gap-3">
            <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold-500/10 text-gold-400" aria-hidden="true">
              <app-icon [name]="item.icon" class="h-5 w-5" />
            </span>
            <span class="min-w-0">
              <h2 class="font-bold text-stone-100">{{ tr(item.title) }}</h2>
              <p class="mt-1 text-sm leading-relaxed text-stone-400">{{ tr(item.body) }}</p>
            </span>
          </li>
        }
      </ul>
    </section>
    </div>

    <!-- ── Curriculum: one chapter per group. Its title stays in view on wide screens while its topics scroll past. ── -->
    <section class="bg-stone-950">
      <div class="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div class="mb-6 max-w-2xl">
          <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ tr('curriculum.eyebrow') }}</p>
          <h2 class="mt-2 text-3xl font-bold text-stone-100 sm:text-4xl">{{ tr('curriculum.heading', { count: topics.length }) }}</h2>
          <p class="mt-3 text-stone-400">{{ tr('curriculum.sub') }}</p>
        </div>

        <div class="divide-y divide-stone-800/80">
          @for (group of groups; track group.id; let n = $index) {
            <article class="grid gap-6 py-12 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-12" [attr.aria-labelledby]="'group-' + group.id">
              <header class="lg:sticky lg:top-24 lg:self-start">
                <p class="text-sm font-bold tabular-nums text-gold-400" aria-hidden="true"><bdi dir="ltr">{{ n + 1 < 10 ? '0' + (n + 1) : n + 1 }}</bdi></p>
                <h3 [id]="'group-' + group.id" class="mt-1 text-2xl font-bold text-stone-100">{{ group.title | data: 'groups' : group.id }}</h3>
                <p class="mt-2 text-sm text-stone-400">{{ group.blurb | data: 'groupBlurbs' : group.id }}</p>
                <p class="mt-3 text-xs font-semibold text-stone-500">{{ tr('curriculum.groupMeta', { count: group.topics.length }) }} · {{ 'common.minutes' | t: { count: groupMinutes(group.topics) } }}</p>
                <!-- One illustration per chapter (its first topic's), instead of one per topic. -->
                <div class="theme-dark-scope mt-5 hidden h-40 place-items-center overflow-hidden rounded-2xl border border-stone-800 bg-gradient-to-br from-gold-950 via-stone-900 to-stone-950 lg:grid" aria-hidden="true">
                  @defer (on viewport) {
                    <app-topic-illustration [name]="illustrations[group.topics[0].id]" class="block w-full max-w-[12rem] py-1" />
                  } @placeholder {
                    <span class="block h-full w-full"></span>
                  }
                </div>
              </header>

              <ul class="grid content-start gap-3 sm:grid-cols-2">
                @for (topic of group.topics; track topic.id) {
                  <li>
                    <a appReveal="tilt" [routerLink]="topic.path"
                       class="group flex h-full flex-col rounded-xl border border-stone-800 bg-stone-900 p-4 shadow-card transition hover:border-gold-400/40 hover:bg-stone-800 hover:shadow-card-lift motion-safe:hover:-translate-y-0.5">
                      <span class="flex items-start gap-2.5">
                        <span class="text-xl leading-none" aria-hidden="true">{{ topic.icon }}</span>
                        <span class="min-w-0 flex-1 font-semibold text-stone-100">{{ topic.title | topicText: topic.id }}</span>
                        @if (progress.isCompleted(topic.path)) {
                          <app-icon name="check" class="h-4 w-4 shrink-0 text-emerald-400" />
                          <span class="sr-only">{{ tr('curriculum.completed') }}</span>
                        } @else {
                          <span class="inline-block text-gold-400 opacity-0 transition group-hover:opacity-100 rtl:-scale-x-100" aria-hidden="true">→</span>
                        }
                      </span>
                      <span class="mt-1.5 line-clamp-2 text-xs leading-relaxed text-stone-500 max-sm:hidden">{{ topic.description | topicText: topic.id : 'description' }}</span>
                      <span class="mt-auto flex items-center gap-1.5 pt-3 text-[11px] font-semibold text-stone-500">
                        <span class="h-1.5 w-1.5 rounded-full" [class]="levelDot[topic.level]" aria-hidden="true"></span>
                        {{ levelLabel[topic.level] | data: 'levels' : topic.level }} · {{ 'common.minutes' | t: { count: minutes(topic) } }}
                      </span>
                    </a>
                  </li>
                }
              </ul>
            </article>
          }
        </div>
      </div>
    </section>

    <!-- ── Final exam: the goal of the course. Static, so the page is still written as HTML at build time, and the preview is a drawing, not the real certificate. ── -->
    <section data-testid="home-exam" class="border-t border-gold-400/40 bg-stone-900">
      <div class="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2">
        <div appReveal>
          <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ tr('exam.eyebrow') }}</p>
          <h2 class="mt-2 text-3xl font-bold text-stone-100 sm:text-4xl">{{ tr('exam.heading') }}</h2>
          <p class="mt-3 max-w-xl text-stone-400">{{ tr('exam.sub') }}</p>
          <ul class="mt-6 space-y-3 text-stone-200" data-testid="home-exam-facts">
            <li class="flex items-center gap-3">
              <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gold-500/10 text-gold-400" aria-hidden="true"><app-icon name="help" class="h-4 w-4" /></span>
              {{ tr('exam.questions', { count: rules.questions }) }}
            </li>
            <li class="flex items-center gap-3">
              <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gold-500/10 text-gold-400" aria-hidden="true"><app-icon name="clock" class="h-4 w-4" /></span>
              {{ 'common.minutes' | t: { count: rules.minutes } }}
            </li>
            <li class="flex items-center gap-3">
              <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gold-500/10 text-gold-400" aria-hidden="true"><app-icon name="award" class="h-4 w-4" /></span>
              {{ tr('exam.certificate') }}
            </li>
          </ul>
          <a routerLink="/exam" class="btn-primary mt-8">{{ tr('exam.cta') }}</a>
        </div>

        <!-- A small drawing of the certificate: ivory paper and a double gold border, like the real one. -->
        <div appReveal="tilt" revealSheen [revealDelay]="150" class="mx-auto w-full max-w-md" data-testid="home-exam-preview" aria-hidden="true" dir="ltr" lang="en">
          <div class="relative aspect-[842/595] w-full overflow-hidden bg-[#FBF8F1] text-[#1C1917] shadow-featured motion-safe:-rotate-2">
            <div class="absolute inset-[3%] border border-[#C9A263]"></div>
            <div class="absolute inset-[4.6%] border-2 border-[#C9A263]"></div>
            <div class="absolute inset-0 flex flex-col items-center justify-between px-[11%] py-[9%] text-center">
              <p class="text-[0.7rem] font-bold tracking-wide sm:text-xs"><span class="text-[#C9A263]">‹</span> Angular Lab <span class="text-[#C9A263]">›</span></p>
              <div>
                <p class="font-serif text-lg font-semibold uppercase tracking-[0.35em] sm:text-2xl">Certificate</p>
                <p class="font-serif text-xs sm:text-sm">of Completion</p>
              </div>
              <div class="w-full">
                <p class="border-b-2 border-[#C9A263] pb-1 font-serif text-xl font-bold sm:text-3xl">{{ tr('exam.sampleName') }}</p>
              </div>
              <span class="grid h-10 w-10 place-items-center rounded-full bg-[#C9A263] text-[#1C1917] sm:h-12 sm:w-12"><app-icon name="check" class="h-5 w-5" /></span>
            </div>
          </div>
        </div>
      </div>
    </section>

  `,
})
export class HomeComponent {
  protected readonly rules = DEFAULT_RULES;
  readonly progress = inject(ProgressService);
  protected readonly reviews = inject(ReviewService);
  protected readonly language = inject(LanguageService);
  protected readonly tr = translator('home', homeEn);
  readonly topics = TOPICS;
  readonly groups = GROUPED_TOPICS;
  readonly levelLabel = LEVEL_LABEL;
  readonly minutes = topicMinutes;
  readonly illustrations = TOPIC_ILLUSTRATIONS;
  /** The colour of the dot beside a topic's level. */
  protected readonly levelDot: Record<TopicLevel, string> = { beginner: 'bg-emerald-400', intermediate: 'bg-gold-400', advanced: 'bg-rose-400' };
  protected readonly why = [
    { icon: 'play', title: 'why.tryTitle', body: 'why.tryBody' },
    { icon: 'help', title: 'why.quizTitle', body: 'why.quizBody' },
    { icon: 'gauge', title: 'why.trackTitle', body: 'why.trackBody' },
  ] as const;

  protected groupMinutes(topics: readonly Topic[]): number {
    return topics.reduce((total, topic) => total + topicMinutes(topic), 0);
  }

  /** Nothing opened yet: "Start here" goes straight into the first section, with no overview in between. */
  protected isNew(): boolean {
    return Object.keys(this.progress.snapshot().topics).length === 0;
  }

  continuePath(): string {
    if (this.isNew()) return `${this.topics[0].path}/${this.topics[0].sections[0].id}`;
    const firstIncomplete = this.topics.find((t) => !this.progress.isCompleted(t.path));
    return firstIncomplete ? firstIncomplete.path : '/dashboard';
  }
}
