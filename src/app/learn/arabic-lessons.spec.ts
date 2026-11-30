import { TOPICS } from '../core/data/topics';
import { ARABIC_CONTENT_COMPLETE } from '../core/i18n/arabic-content';
import { ARABIC_LESSON_LOADERS, hasArabicLesson } from './arabic-lessons';
import { TOPIC_LOADERS } from './topic-loaders';

describe('Arabic lesson registry', () => {
  it('only lists known topic ids, each with an English loader too', () => {
    for (const id of Object.keys(ARABIC_LESSON_LOADERS)) {
      expect(TOPIC_LOADERS[id as keyof typeof TOPIC_LOADERS]).withContext(id).toBeTruthy();
      expect(hasArabicLesson(id as keyof typeof ARABIC_LESSON_LOADERS)).toBeTrue();
    }
  });

  it('tracks coverage until ARABIC_CONTENT_COMPLETE flips', () => {
    const missing = TOPICS.map((t) => t.id).filter((id) => !hasArabicLesson(id));
    if (!ARABIC_CONTENT_COMPLETE) {
      expect(missing.length).toBe(TOPICS.length - Object.keys(ARABIC_LESSON_LOADERS).length);
      return;
    }
    expect(missing).toEqual([]);
  });
});
