import type { ActivityEntry, Bookmark, ProgressStateV2, QuizAttempt, TopicId, TopicProgress } from '../models/learning.models';

/** Topic ids that were renamed: the id saved on a learner's device → the id in use today. */
export const RENAMED_TOPIC_IDS: Readonly<Record<string, TopicId>> = { movies: 'http' };

const renamed = (id: string): TopicId => RENAMED_TOPIC_IDS[id] ?? (id as TopicId);

/**
 * Moves progress saved under an old topic id to the new one, including quiz attempts and the activity log.
 * Returns the same object when nothing needed renaming, so callers can skip a write.
 */
export function renameProgressTopicIds(state: ProgressStateV2): ProgressStateV2 {
  const oldIds = Object.keys(RENAMED_TOPIC_IDS);
  const needsRename =
    oldIds.some((id) => id in state.topics) || state.activity.some((a) => a.topicId in RENAMED_TOPIC_IDS);
  if (!needsRename) return state;

  const topics: Record<string, TopicProgress | undefined> = {};
  for (const [id, progress] of Object.entries(state.topics)) {
    const next = renamed(id);
    // If the learner already has progress under the new id, that one wins.
    if (next !== id && state.topics[next]) continue;
    topics[next] = progress && {
      ...progress,
      attempts: progress.attempts.map((a): QuizAttempt => ({ ...a, topicId: renamed(a.topicId) })),
    };
  }
  const activity = state.activity.map((a): ActivityEntry => ({ ...a, topicId: renamed(a.topicId) }));
  return { ...state, topics: topics as ProgressStateV2['topics'], activity };
}

/** Same for saved sections; drops a duplicate if the learner had saved the section under both ids. */
export function renameBookmarkTopicIds(bookmarks: Bookmark[]): Bookmark[] {
  if (!bookmarks.some((b) => b.topicId in RENAMED_TOPIC_IDS)) return bookmarks;
  const seen = new Set<string>();
  return bookmarks
    .map((b): Bookmark => ({ ...b, topicId: renamed(b.topicId) }))
    .filter((b) => {
      const key = `${b.topicId}/${b.sectionId}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}
