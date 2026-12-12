import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { TOPICS, type Topic } from '../../core/data/topics';
import { TopicTextPipe } from '../../core/i18n/topic-text.pipe';
import { translator } from '../../core/i18n/translator';
import { LearningFacade } from '../../core/services/learning.facade';
import { SearchPaletteService } from '../../core/services/search-palette.service';
import { homeEn } from '../home/home.en';

/**
 * Up to three lessons whose id shares a word with the broken address ("/learn/signal" → Signals, Signal Forms),
 * or the first three lessons when nothing matches.
 */
export function suggestTopics(url: string, topics: readonly Topic[] = TOPICS): Topic[] {
  const words = url.toLowerCase().split(/[/?#&=._-]+/).filter((word) => word.length >= 3 && word !== 'learn');
  const matches = topics.filter((topic) =>
    words.some((word) => topic.id.includes(word) || (topic.id.length >= 3 && word.includes(topic.id.replace(/-/g, '')))),
  );
  return (matches.length ? matches : topics).slice(0, 3);
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-not-found',
  imports: [RouterLink, TopicTextPipe],
  template: `
    <section class="mx-auto max-w-2xl px-4 py-20 text-center sm:py-24">
      <p class="text-sm font-bold text-gold-400">404</p>
      <h1 class="mt-2 text-4xl font-bold">{{ tr('notFound.title') }}</h1>
      <p class="mt-4 text-stone-400">{{ tr('notFound.body') }}</p>

      <div class="mt-8 flex flex-wrap justify-center gap-3">
        <a [routerLink]="facade.continueTarget()" class="btn-primary">{{ tr('notFound.continue') }}</a>
        <button type="button" (click)="palette.open.set(true)" class="btn-secondary">{{ tr('notFound.search') }}</button>
        <a routerLink="/" class="btn-ghost">{{ tr('notFound.home') }}</a>
      </div>

      <h2 class="mt-12 text-sm font-semibold text-stone-300">{{ tr('notFound.suggested') }}</h2>
      <ul class="mt-4 grid gap-3 text-start sm:grid-cols-3">
        @for (topic of suggestions; track topic.id) {
          <li>
            <a [routerLink]="topic.path" class="flex h-full items-start gap-2.5 rounded-xl border border-stone-800 bg-stone-900 p-4 transition hover:border-gold-400/40 hover:bg-stone-800">
              <span class="text-xl leading-none" aria-hidden="true">{{ topic.icon }}</span>
              <span class="font-semibold text-stone-100">{{ topic.title | topicText: topic.id }}</span>
            </a>
          </li>
        }
      </ul>
    </section>
  `,
})
export class NotFoundComponent {
  protected readonly tr = translator('home', homeEn);
  protected readonly facade = inject(LearningFacade);
  protected readonly palette = inject(SearchPaletteService);
  private readonly router = inject(Router);
  // Built while the router is still activating this page, so the address being opened is the navigation's, not router.url.
  protected readonly suggestions = suggestTopics(this.router.currentNavigation()?.finalUrl?.toString() ?? this.router.url);
}
