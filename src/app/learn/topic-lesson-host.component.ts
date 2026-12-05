import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, effect, inject, input, PendingTasks, signal, Type, untracked } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { LanguageService } from '../core/i18n/language.service';
import type { TopicId } from '../core/models/learning.models';
import { arabicLessonLoader } from './arabic-lessons';
import { TOPIC_LOADERS } from './topic-loaders';

/**
 * Route shell for `/learn/:topic/:section`. Picks the Arabic lesson body when the UI is Arabic and a
 * translation exists; otherwise loads the English page. Switching language keeps the same section input.
 * The route resolves the English body first; a later load (Arabic) is a pending task, so the build waits for it too.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-topic-lesson-host',
  standalone: true,
  imports: [NgComponentOutlet],
  template: `
    @if (lesson(); as cmp) {
      <ng-container [ngComponentOutlet]="cmp" [ngComponentOutletInputs]="{ section: section() }" />
    }
  `,
})
export class TopicLessonHostComponent {
  /** Section id from the URL (`withComponentInputBinding`). */
  readonly section = input<string>();

  private readonly route = inject(ActivatedRoute);
  private readonly language = inject(LanguageService);
  private readonly pendingTasks = inject(PendingTasks);
  private loadSeq = 0;

  /** The route resolves the English lesson before it activates, so the first render (and hydration) already has it. */
  private readonly resolved = (this.route.snapshot.data['lesson'] as Type<unknown> | undefined) ?? null;
  protected readonly lesson = signal<Type<unknown> | null>(this.resolved);

  constructor() {
    effect(() => {
      const lang = this.language.lang();
      const topicId = this.topicId();
      if (lang === 'en' && this.resolved && this.lesson() === this.resolved) return;
      // The lesson on screen stays until the next one has loaded, so switching language never shows a blank page.
      untracked(() => void this.pendingTasks.run(() => this.load(lang, topicId)));
    });
  }

  private topicId(): TopicId {
    const fromParent = this.route.snapshot.parent?.data['topicId'] as TopicId | undefined;
    const fromSelf = this.route.snapshot.data['topicId'] as TopicId | undefined;
    const id = fromParent ?? fromSelf;
    if (!id) {
      throw new Error('Topic lesson host: missing topicId on the route');
    }
    return id;
  }

  private async load(lang: 'en' | 'ar', topicId: TopicId): Promise<void> {
    const seq = ++this.loadSeq;
    const arabic = lang === 'ar' ? arabicLessonLoader(topicId) : undefined;
    const type = await (arabic ?? TOPIC_LOADERS[topicId])();
    if (seq === this.loadSeq) {
      this.lesson.set(type);
    }
  }
}
