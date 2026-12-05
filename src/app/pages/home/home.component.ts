import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { GROUPED_TOPICS, LEVEL_LABEL, TOPIC_GROUPS, TOPICS, topicMinutes } from '../../core/data/topics';
import { DataTextPipe } from '../../core/i18n/data-text.pipe';
import { TopicTextPipe } from '../../core/i18n/topic-text.pipe';
import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { translator } from '../../core/i18n/translator';
import { ProgressService } from '../../core/services/progress.service';
import { homeEn } from './home.en';
import { SignalNetworkComponent } from './signal-network.component';
import { IconComponent } from '../../shared/icon.component';
import { TOPIC_ILLUSTRATIONS } from '../../shared/learning-icons';
import { TopicIllustrationComponent } from '../../shared/topic-illustration.component';
import { RevealDirective } from '../../shared/reveal.directive';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [RouterLink, SignalNetworkComponent, IconComponent, TopicIllustrationComponent, TranslatePipe, DataTextPipe, TopicTextPipe, RevealDirective],
  template: `
    <!-- ── Hero ───────────────────────────────────────────────────────── -->
    <section class="border-b border-stone-800 bg-stone-950">
      <div class="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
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
              <a [routerLink]="continuePath()"
                 class="w-full rounded-xl bg-gold-solid px-6 py-3 text-center font-semibold text-white shadow-lg shadow-gold-500/20 transition hover:bg-gold-solid-hover sm:w-auto">
                {{ tr(progress.completedCount() === 0 ? 'hero.start' : 'hero.continue') }}
              </a>
              <a routerLink="/dashboard"
                 class="w-full rounded-xl border border-stone-700 px-6 py-3 text-center font-semibold text-stone-300 transition hover:bg-stone-800 sm:w-auto">
                {{ tr('hero.dashboard') }}
              </a>
            </div>

            @if (progress.completedCount() > 0) {
              <div class="mt-8 max-w-sm">
                <div class="flex items-center justify-between text-xs text-stone-500">
                  <span>{{ tr('hero.progress') }}</span>
                  <span class="font-semibold text-gold-300">{{ tr('hero.progressCount', { done: progress.completedCount(), count: progress.totalCount }) }}</span>
                </div>
                <div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-stone-800">
                  <div class="h-full rounded-full bg-gold-500 transition-all duration-500" [style.width.%]="progress.percent()"></div>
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

    <!-- ── Why Angular Lab ────────────────────────────────────────────── -->
    <section class="border-b border-stone-800 bg-stone-950/50">
      <div class="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div class="grid gap-6 sm:grid-cols-3">
          <div appReveal="tilt" class="card">
            <app-icon name="play" class="mb-3 h-6 w-6 text-gold-400" />
            <h2 class="font-bold text-stone-100">{{ tr('why.tryTitle') }}</h2>
            <p class="mt-2 text-sm text-stone-400">{{ tr('why.tryBody') }}</p>
          </div>
          <div appReveal="tilt" class="card">
            <app-icon name="help" class="mb-3 h-6 w-6 text-gold-400" />
            <h2 class="font-bold text-stone-100">{{ tr('why.quizTitle') }}</h2>
            <p class="mt-2 text-sm text-stone-400">{{ tr('why.quizBody') }}</p>
          </div>
          <div appReveal="tilt" class="card">
            <app-icon name="gauge" class="mb-3 h-6 w-6 text-gold-400" />
            <h2 class="font-bold text-stone-100">{{ tr('why.trackTitle') }}</h2>
            <p class="mt-2 text-sm text-stone-400">{{ tr('why.trackBody') }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ── Topics ─────────────────────────────────────────────────────── -->
    <section class="bg-stone-950">
      <div class="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div class="mb-10">
          <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ tr('curriculum.eyebrow') }}</p>
          <h2 class="mt-2 text-3xl font-bold text-stone-100">{{ tr('curriculum.heading', { count: topics.length }) }}</h2>
          <p class="mt-2 text-stone-400">{{ tr('curriculum.sub') }}</p>
        </div>

        <div class="space-y-10">
          @for (group of groups; track group.id) {
            <div>
              <div class="mb-4 flex items-baseline gap-3">
                <h3 class="font-bold text-stone-100">{{ group.title | data: 'groups' : group.id }}</h3>
                <span class="text-xs text-stone-500">{{ group.blurb | data: 'groupBlurbs' : group.id }}</span>
              </div>
              <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                @for (topic of group.topics; track topic.id) {
                  <a appReveal="tilt" [routerLink]="topic.path"
                     class="group flex flex-col gap-3 rounded-xl border border-stone-800 bg-stone-900 p-4 shadow-card transition hover:border-gold-400/40 hover:bg-stone-800 hover:shadow-card-lift motion-safe:hover:-translate-y-0.5">
                    <div class="theme-dark-scope grid h-[10.5rem] place-items-center overflow-hidden rounded-lg border border-stone-800 bg-gradient-to-br from-gold-950 via-stone-900 to-stone-950" aria-hidden="true">
                      @defer (on viewport) {
                        <app-topic-illustration [name]="illustrations[topic.id]" class="block w-full max-w-[13rem] py-1" />
                      } @placeholder {
                        <span class="block h-full w-full"></span>
                      }
                    </div>
                    <div class="flex items-start gap-3">
                    <span class="text-2xl">{{ topic.icon }}</span>
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center justify-between gap-2">
                        <p class="font-semibold text-stone-100">{{ topic.title | topicText: topic.id }}</p>
                        @if (progress.isCompleted(topic.path)) {
                          <app-icon name="check" class="h-4 w-4 shrink-0 text-emerald-400" />
                          <span class="sr-only">{{ tr('curriculum.completed') }}</span>
                        } @else {
                          <span class="inline-block text-gold-400 opacity-0 transition group-hover:opacity-100 rtl:-scale-x-100">→</span>
                        }
                      </div>
                      <p class="mt-0.5 text-xs text-stone-500 line-clamp-3">{{ topic.description | topicText: topic.id : 'description' }}</p>
                      <p class="mt-1 text-[11px] font-semibold text-stone-500">{{ levelLabel[topic.level] | data: 'levels' : topic.level }} · {{ 'common.minutes' | t: { count: minutes(topic) } }}</p>
                    </div>
                    </div>
                  </a>
                }
              </div>
            </div>
          }
        </div>
      </div>
    </section>

  `,
})
export class HomeComponent {
  readonly progress = inject(ProgressService);
  protected readonly language = inject(LanguageService);
  protected readonly tr = translator('home', homeEn);
  readonly topics = TOPICS;
  readonly groups = GROUPED_TOPICS;
  readonly levelLabel = LEVEL_LABEL;
  readonly illustrations = TOPIC_ILLUSTRATIONS;
  readonly minutes = topicMinutes;

  continuePath(): string {
    const firstIncomplete = this.topics.find((t) => !this.progress.isCompleted(t.path));
    return firstIncomplete ? firstIncomplete.path : '/dashboard';
  }
}
