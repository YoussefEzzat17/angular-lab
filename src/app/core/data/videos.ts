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
  components: { id: 'QjXG4nCWeHw', minutes: 2 },
  binding: { id: 'P7xLdHWli_I', minutes: 2 },
  pipes: { id: 'oLXNMD_DlGc', minutes: 2 },
  directives: { id: 'uy8NoJ9Nuxc', minutes: 2 },
  'template-tools': { id: 'TfCXPqxASF8', minutes: 2 },
  communication: { id: 'ptMHpS6P5Rg', minutes: 2 },
  'content-projection': { id: 'yIa8zVNcjWg', minutes: 2 },
  lifecycle: { id: 'HIosFZlRAuY', minutes: 2 },
  forms: { id: 'Zc2i_sZ_Hl0', minutes: 2 },
  routing: { id: 'FD7bJSPjfUA', minutes: 2 },
  guards: { id: 'e134OhIVHp8', minutes: 2 },
  signals: { id: 'p9HlAKzqsh8', minutes: 2 },
  'signal-forms': { id: '9NUKLpOyHzU', minutes: 2 },
  rxjs: { id: 'Uz_bbDiWpf8', minutes: 2 },
  di: { id: 'miFYzXJZzWc', minutes: 2 },
  http: { id: 'v5_q0DKoUjk', minutes: 2 },
  resource: { id: '95Z9IEwAvh8', minutes: 2 },
  interceptor: { id: 'oJMw9rpqZUA', minutes: 2 },
  facade: { id: 'iM6Pc_wfjyA', minutes: 2 },
  'state-management': { id: 'dwE9u-QE7No', minutes: 2 },
  'change-detection': { id: 'omMxLZHtcug', minutes: 2 },
};

export function videoUrl(video: TopicVideo): string {
  return `https://www.youtube.com/watch?v=${video.id}`;
}

/** YouTube's own 480x360 still, served for every public video. */
export function videoThumbnail(video: TopicVideo): string {
  return `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;
}
