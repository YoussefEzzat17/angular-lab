import type { Bookmark, ProgressStateV2, QuizAttempt, TopicProgress } from '../models/learning.models';
import { renameBookmarkTopicIds, renameProgressTopicIds } from './topic-id-renames';

const progress = (sectionsDone: string[], attempts: QuizAttempt[] = []): TopicProgress => ({ sectionsDone, attempts });

const attempt = (topicId: string): QuizAttempt =>
  ({ id: 'a1', topicId, bankVersion: 1, submittedAt: '2026-11-01T00:00:00Z', questionIds: [], choiceOrder: {}, answers: {}, correctIds: [], score: 5, total: 6, passed: true }) as QuizAttempt;

describe('topic id renames', () => {
  describe('renameProgressTopicIds', () => {
    it('moves progress, quiz attempts and activity from "movies" to "http"', () => {
      const state = {
        version: 2,
        topics: { movies: progress(['httpclient'], [attempt('movies')]), signals: progress(['a']) },
        activity: [{ at: '2026-11-01T00:00:00Z', kind: 'section-done', topicId: 'movies', sectionId: 'httpclient' }],
      } as unknown as ProgressStateV2;

      const result = renameProgressTopicIds(state);

      expect(Object.keys(result.topics).sort()).toEqual(['http', 'signals']);
      expect(result.topics.http?.sectionsDone).toEqual(['httpclient']);
      expect(result.topics.http?.attempts[0].topicId).toBe('http');
      expect(result.activity[0].topicId).toBe('http');
    });

    it('keeps the progress already saved under the new id when both exist', () => {
      const state = {
        version: 2,
        topics: { movies: progress(['old']), http: progress(['new']) },
        activity: [],
      } as unknown as ProgressStateV2;

      expect(renameProgressTopicIds(state).topics.http?.sectionsDone).toEqual(['new']);
    });

    it('returns the same object when nothing needs renaming', () => {
      const state: ProgressStateV2 = { version: 2, topics: { signals: progress(['a']) }, activity: [] };

      expect(renameProgressTopicIds(state)).toBe(state);
    });
  });

  describe('renameBookmarkTopicIds', () => {
    it('renames saved sections and drops a duplicate', () => {
      const saved = [
        { topicId: 'movies', sectionId: 'httpclient', at: '1' },
        { topicId: 'http', sectionId: 'httpclient', at: '2' },
        { topicId: 'signals', sectionId: 'a', at: '3' },
      ] as unknown as Bookmark[];

      const result = renameBookmarkTopicIds(saved);

      expect(result.map((b) => `${b.topicId}/${b.sectionId}`)).toEqual(['http/httpclient', 'signals/a']);
    });

    it('returns the same array when nothing needs renaming', () => {
      const saved: Bookmark[] = [{ topicId: 'signals', sectionId: 'a', at: '1' }];

      expect(renameBookmarkTopicIds(saved)).toBe(saved);
    });
  });
});
