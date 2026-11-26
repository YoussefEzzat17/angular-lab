import { Injectable, computed, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { readStored, writeStored } from './safe-storage';
import type { Bookmark, TopicId } from '../models/learning.models';
import { renameBookmarkTopicIds } from './topic-id-renames';

const BOOKMARK_KEY = 'angular-lab:bookmarks';

@Injectable({ providedIn: 'root' })
export class BookmarkService {
  private readonly items = signal<Bookmark[]>(
    (() => {
      const stored = readStored<unknown>(BOOKMARK_KEY, []);
      if (!Array.isArray(stored)) return [];
      const current = renameBookmarkTopicIds(stored as Bookmark[]);
      if (current !== stored) writeStored(BOOKMARK_KEY, current);
      return current;
    })(),
  );

  readonly all = computed(() => this.items());
  /** Removals are sent to the server directly, because a merge can only add. */
  readonly removed = new Subject<{ topicId: TopicId; sectionId: string }>();
  readonly count = computed(() => this.items().length);

  isBookmarked(topicId: TopicId, sectionId: string): boolean {
    return this.items().some((b) => b.topicId === topicId && b.sectionId === sectionId);
  }

  toggle(topicId: TopicId, sectionId: string): void {
    const idx = this.items().findIndex((b) => b.topicId === topicId && b.sectionId === sectionId);
    const next = idx >= 0
      ? this.items().filter((_, i) => i !== idx)
      : [...this.items(), { topicId, sectionId, at: new Date().toISOString() }];
    this.items.set(next);
    writeStored(BOOKMARK_KEY, next);
    if (idx >= 0) this.removed.next({ topicId, sectionId });
  }

  /** Replaces the list with what the account holds. */
  adoptRemote(list: Bookmark[]): void {
    this.items.set(list);
    writeStored(BOOKMARK_KEY, list);
  }

  /** Empties this browser's copy without telling the server (signing out). */
  clearLocal(): void {
    this.items.set([]);
    writeStored(BOOKMARK_KEY, []);
  }

  remove(topicId: TopicId, sectionId: string): void {
    const next = this.items().filter((b) => !(b.topicId === topicId && b.sectionId === sectionId));
    this.items.set(next);
    writeStored(BOOKMARK_KEY, next);
    this.removed.next({ topicId, sectionId });
  }
}
