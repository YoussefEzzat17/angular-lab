import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { TOPIC_VIDEOS, videoThumbnail, videoUrl, YOUTUBE_CHANNEL_URL } from '../../core/data/videos';
import { translator } from '../../core/i18n/translator';
import type { TopicId } from '../../core/models/learning.models';
import { IconComponent } from '../../shared/icon.component';
import { lessonEn } from './lesson.en';

/**
 * The topic's short explainer on YouTube. It opens on YouTube rather than playing here, so the page loads no player
 * and every view counts for the channel. Until a topic has its video, a quiet line points to the channel.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-topic-video',
  imports: [IconComponent],
  template: `
    @if (video(); as v) {
      <a [href]="url()" target="_blank" rel="noopener noreferrer" data-testid="topic-video"
         class="card interactive-card group mt-6 flex items-center gap-4 p-3 pe-5">
        <span class="relative block aspect-video w-32 shrink-0 overflow-hidden rounded-xl bg-stone-900 sm:w-44">
          <img [src]="thumbnail()" alt="" width="480" height="360" loading="lazy" decoding="async" class="h-full w-full object-cover" />
          <span class="absolute inset-0 grid place-items-center bg-stone-950/30" aria-hidden="true">
            <span class="grid h-10 w-10 place-items-center rounded-full bg-gold-solid text-white shadow-float transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
              <app-icon name="play" class="h-4 w-4" />
            </span>
          </span>
        </span>
        <span class="min-w-0 flex-1">
          <span class="block font-semibold text-stone-100">{{ tr('video.title') }}</span>
          <span class="mt-0.5 block text-sm text-stone-400">{{ tr('video.meta', { count: v.minutes }) }}</span>
        </span>
        <span class="sr-only">{{ tr('video.newTab') }}</span>
      </a>
    } @else {
      <a [href]="channel" target="_blank" rel="noopener noreferrer" data-testid="topic-video-channel"
         class="mt-6 flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-dashed border-stone-700 px-4 py-3 text-sm text-stone-400 transition-colors hover:border-gold-400/50 hover:text-stone-200">
        <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold-500/15 text-gold-300" aria-hidden="true">
          <app-icon name="play" class="h-3.5 w-3.5" />
        </span>
        <span class="min-w-0 flex-1">{{ tr('video.soon') }}</span>
        <span class="font-semibold text-gold-300">{{ tr('video.channel') }}</span>
        <span class="sr-only">{{ tr('video.newTab') }}</span>
      </a>
    }
  `,
})
export class TopicVideoComponent {
  readonly topicId = input.required<TopicId>();

  protected readonly tr = translator('lesson', lessonEn);
  protected readonly channel = YOUTUBE_CHANNEL_URL;
  protected readonly video = computed(() => TOPIC_VIDEOS[this.topicId()] ?? null);
  protected readonly url = computed(() => { const v = this.video(); return v ? videoUrl(v) : this.channel; });
  protected readonly thumbnail = computed(() => { const v = this.video(); return v ? videoThumbnail(v) : ''; });
}
