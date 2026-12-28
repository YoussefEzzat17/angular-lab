import type { TopicId } from '../models/learning.models';

/** The Angular Lab YouTube channel: short explainer videos in Egyptian Arabic. */
export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@AngularLabArabic';

/** A short explainer for one topic on the channel. */
export interface TopicVideo {
  /** The YouTube video id: the `v` in `watch?v=`. */
  id: string;
  minutes: number;
}

/** One video per topic, added as each is published. A topic without one links to the channel instead. */
export const TOPIC_VIDEOS: Partial<Record<TopicId, TopicVideo>> = {
  'getting-started': { id: 'eTu7RyDikwk', minutes: 2 },
  signals: { id: 'WJ-51Lg0-Go', minutes: 2 },
  di: { id: 'pJCmE1F_n4s', minutes: 2 },
};

export function videoUrl(video: TopicVideo): string {
  return `https://www.youtube.com/watch?v=${video.id}`;
}

/** YouTube's own 480x360 still, served for every public video. */
export function videoThumbnail(video: TopicVideo): string {
  return `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;
}
