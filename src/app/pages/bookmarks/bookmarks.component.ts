import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BookmarkService } from '../../core/services/bookmark.service';
import { LanguageService } from '../../core/i18n/language.service';
import { translator } from '../../core/i18n/translator';
import { EmptyStateComponent } from '../../shared/empty-state.component';
import { IconComponent } from '../../shared/icon.component';
import { GROUP_ICONS } from '../../shared/learning-icons';
import { TOPICS } from '../../core/data/topics';
import type { TopicId } from '../../core/models/learning.models';
import { progressEn } from '../progress.en';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [RouterLink, EmptyStateComponent, IconComponent],
  template: `
    <section class="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p class="text-sm font-semibold text-gold-400">{{ tr('bookmarks.eyebrow') }}</p>
      <h1 class="mt-1 text-3xl font-bold">{{ tr('bookmarks.title') }}</h1>
      <p class="mt-2 text-stone-400">{{ tr('bookmarks.count', { count: bookmarks.count() }) }}</p>

      @if (groupedBookmarks().length) {
        <div class="mt-8 space-y-8">
          @for (group of groupedBookmarks(); track group.topicId) {
            <div>
              <div class="flex items-center gap-2">
                <app-icon [name]="group.groupIcon" class="h-5 w-5 text-gold-400" />
                <h2 class="font-bold text-stone-100">{{ group.topicTitle }}</h2>
              </div>
              <div class="mt-3 space-y-2">
                @for (item of group.sections; track item.sectionId) {
                  <div class="card flex items-center gap-2 py-1 ps-4 pe-1">
                    <a [routerLink]="['/learn', group.topicId, item.sectionId]"
                       class="flex min-h-11 flex-1 items-center gap-2.5 text-sm font-semibold text-stone-200 transition hover:text-gold-300">
                      <app-icon name="bookmark" class="h-4 w-4 shrink-0 text-gold-400" />
                      {{ item.sectionTitle }}
                    </a>
                    <button
                      type="button"
                      (click)="remove(group.topicId, item.sectionId)"
                      [attr.aria-label]="tr('bookmarks.removeAria', { title: item.sectionTitle })"
                      class="btn-icon text-stone-500 hover:text-rose-400"
                    ><app-icon name="close" class="h-4 w-4" /></button>
                  </div>
                }
              </div>
            </div>
          }
        </div>
      } @else {
        <app-empty-state
          class="mt-10"
          icon="bookmark"
          [heading]="tr('bookmarks.emptyHeading')"
          [message]="tr('bookmarks.emptyMessage')"
          [ctaLabel]="tr('bookmarks.start')"
          ctaLink="/learn"
        />
      }
    </section>
  `,
})
export class BookmarksComponent {
  readonly bookmarks = inject(BookmarkService);
  protected readonly language = inject(LanguageService);
  protected readonly tr = translator('progress', progressEn);

  readonly groupedBookmarks = computed(() => {
    this.language.lang();
    const items = this.bookmarks.all();
    const byTopic = new Map<TopicId, typeof items>();
    for (const item of items) {
      const list = byTopic.get(item.topicId) ?? [];
      list.push(item);
      byTopic.set(item.topicId, list);
    }
    return [...byTopic.entries()].map(([topicId, bms]) => {
      const topic = TOPICS.find((t) => t.id === topicId);
      const englishTitle = topic?.title ?? topicId;
      return {
        topicId,
        topicTitle: this.language.topicTitle(topicId, englishTitle),
        groupIcon: GROUP_ICONS[topic?.group ?? 'fundamentals'],
        sections: bms.map((b) => {
          const englishSection = topic?.sections.find((s) => s.id === b.sectionId)?.title ?? b.sectionId;
          return {
            sectionId: b.sectionId,
            sectionTitle: this.language.sectionTitle(topicId, b.sectionId, englishSection),
          };
        }),
      };
    });
  });

  remove(topicId: TopicId, sectionId: string): void {
    this.bookmarks.remove(topicId, sectionId);
  }
}
