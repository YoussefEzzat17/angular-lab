import { TOPICS } from '../core/data/topics';
import { ARABIC_LESSON_LOADERS, hasArabicLesson } from './arabic-lessons';
import { TOPIC_LOADERS } from './topic-loaders';

describe('Arabic lesson registry', () => {
  it('only lists known topic ids, each with an English loader too', () => {
    for (const id of Object.keys(ARABIC_LESSON_LOADERS)) {
      expect(TOPIC_LOADERS[id as keyof typeof TOPIC_LOADERS]).withContext(id).toBeTruthy();
      expect(hasArabicLesson(id as keyof typeof ARABIC_LESSON_LOADERS)).toBeTrue();
    }
  });

  it('getting-started is registered for the Stage A pilot', () => {
    expect(hasArabicLesson('getting-started')).toBeTrue();
  });

  /**
   * Flip to failing when Stage B finishes every topic. Until then, missing Arabic is an intentional fallback.
   */
  it('tracks how many topics still fall back to English', () => {
    const missing = TOPICS.map((t) => t.id).filter((id) => !hasArabicLesson(id));
    expect(missing.length).toBe(TOPICS.length - Object.keys(ARABIC_LESSON_LOADERS).length);
    expect(missing).toContain('components');
  });
});
