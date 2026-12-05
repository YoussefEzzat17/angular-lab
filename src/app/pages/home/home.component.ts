import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { GROUPED_TOPICS, LEVEL_LABEL, TOPIC_GROUPS, TOPICS, topicMinutes, type Topic, type TopicLevel } from '../../core/data/topics';
import { DataTextPipe } from '../../core/i18n/data-text.pipe';
import { TopicTextPipe } from '../../core/i18n/topic-text.pipe';
import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { translator } from '../../core/i18n/translator';
import { ProgressService } from '../../core/services/progress.service';
import { homeEn } from './home.en';
import { SignalNetworkComponent } from './signal-network.component';
import { IconComponent } from '../../shared/icon.component';
import { GROUP_ICONS } from '../../shared/learning-icons';
import { RevealDirective } from '../../shared/reveal.directive';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [RouterLink, SignalNetworkComponent, IconComponent, TranslatePipe, DataTextPipe, TopicTextPipe, RevealDirective],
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

    <!-- ── Why Angular Lab: one slim strip, so the curriculum comes into view sooner ──────────── -->
    <section class="border-b border-stone-800 bg-stone-950/50">
      <ul class="mx-auto grid max-w-6xl gap-x-8 gap-y-4 px-4 py-6 sm:grid-cols-3 sm:px-6">
        @for (item of why; track item.icon) {
          <li class="flex items-start gap-3">
            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gold-500/10 text-gold-400" aria-hidden="true">
              <app-icon [name]="item.icon" class="h-[18px] w-[18px]" />
            </span>
            <span class="min-w-0">
              <h2 class="text-sm font-bold text-stone-100">{{ tr(item.title) }}</h2>
              <p class="mt-0.5 text-xs leading-relaxed text-stone-500">{{ tr(item.body) }}</p>
            </span>
          </li>
        }
      </ul>
    </section>

    <!-- ── Curriculum: one card per group, its topics as compact links (all 34 stay in the page for search engines) ── -->
    <section class="bg-stone-950">
      <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div class="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ tr('curriculum.eyebrow') }}</p>
            <h2 class="mt-2 text-3xl font-bold text-stone-100">{{ tr('curriculum.heading', { count: topics.length }) }}</h2>
            <p class="mt-2 text-stone-400">{{ tr('curriculum.sub') }}</p>
          </div>
          <!-- What the dots on each topic mean. -->
          <ul class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-500" [attr.aria-label]="tr('curriculum.levelsAria')">
            @for (level of levels; track level) {
              <li class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full" [class]="levelDot[level]" aria-hidden="true"></span>{{ levelLabel[level] | data: 'levels' : level }}</li>
            }
          </ul>
        </div>

        <!-- Columns, not a grid: groups have 3 to 9 topics, and columns pack them without gaps. -->
        <div class="gap-4 sm:columns-2 lg:columns-3">
          @for (group of groups; track group.id; let n = $index) {
            <article appReveal="tilt" class="card mb-4 break-inside-avoid p-0" [attr.aria-labelledby]="'group-' + group.id">
              <header class="flex items-start gap-3 border-b border-stone-800 px-4 py-3.5">
                <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gold-500/10 text-gold-400" aria-hidden="true">
                  <app-icon [name]="groupIcons[group.id]" class="h-[18px] w-[18px]" />
                </span>
                <span class="min-w-0 flex-1">
                  <h3 [id]="'group-' + group.id" class="font-bold text-stone-100">
                    <span class="me-1 text-xs font-semibold tabular-nums text-stone-500" aria-hidden="true"><bdi dir="ltr">{{ n + 1 }}.</bdi></span>{{ group.title | data: 'groups' : group.id }}
                  </h3>
                  <p class="mt-0.5 text-xs text-stone-500">{{ group.blurb | data: 'groupBlurbs' : group.id }}</p>
                  <p class="mt-1 text-[11px] font-semibold text-stone-500">{{ tr('curriculum.groupMeta', { count: group.topics.length }) }} · {{ 'common.minutes' | t: { count: groupMinutes(group.topics) } }}</p>
                </span>
              </header>
              <ul class="p-1.5">
                @for (topic of group.topics; track topic.id) {
                  <li>
                    <a [routerLink]="topic.path"
                       class="group flex min-h-11 items-center gap-2.5 rounded-lg px-2.5 text-sm text-stone-300 transition hover:bg-stone-800 hover:text-stone-100">
                      <span class="h-2 w-2 shrink-0 rounded-full" [class]="levelDot[topic.level]" aria-hidden="true"></span>
                      <span class="min-w-0 flex-1 truncate font-medium">{{ topic.title | topicText: topic.id }}</span>
                      @if (progress.isCompleted(topic.path)) {
                        <app-icon name="check" class="h-4 w-4 shrink-0 text-emerald-400" />
                        <span class="sr-only">{{ tr('curriculum.completed') }}</span>
                      }
                      <span class="shrink-0 text-xs tabular-nums text-stone-500">
                        <span class="sr-only">{{ levelLabel[topic.level] | data: 'levels' : topic.level }} · </span>{{ 'common.minutes' | t: { count: minutes(topic) } }}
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

  `,
})
export class HomeComponent {
  readonly progress = inject(ProgressService);
  protected readonly language = inject(LanguageService);
  protected readonly tr = translator('home', homeEn);
  readonly topics = TOPICS;
  readonly groups = GROUPED_TOPICS;
  readonly levelLabel = LEVEL_LABEL;
  readonly minutes = topicMinutes;
  protected readonly groupIcons = GROUP_ICONS;
  protected readonly levels: TopicLevel[] = ['beginner', 'intermediate', 'advanced'];
  /** The colour of a topic's level dot. The legend above the groups says what each colour means. */
  protected readonly levelDot: Record<TopicLevel, string> = { beginner: 'bg-emerald-400', intermediate: 'bg-gold-400', advanced: 'bg-rose-400' };
  protected readonly why = [
    { icon: 'play', title: 'why.tryTitle', body: 'why.tryBody' },
    { icon: 'help', title: 'why.quizTitle', body: 'why.quizBody' },
    { icon: 'gauge', title: 'why.trackTitle', body: 'why.trackBody' },
  ] as const;

  protected groupMinutes(topics: readonly Topic[]): number {
    return topics.reduce((total, topic) => total + topicMinutes(topic), 0);
  }

  continuePath(): string {
    const firstIncomplete = this.topics.find((t) => !this.progress.isCompleted(t.path));
    return firstIncomplete ? firstIncomplete.path : '/dashboard';
  }
}
