import { TOPICS } from '../data/topics';
import type { TopicId } from '../models/learning.models';

export type SearchKind = 'topic' | 'section';

export interface SearchItem {
  path: string;
  icon: string;
  title: string;
  description: string;
  kind: SearchKind;
  /** Lowercased English + Arabic text used for matching (both languages always). */
  terms: string;
}

export interface SearchLabels {
  topicTitle: (id: TopicId, english: string) => string;
  topicDescription: (id: TopicId, english: string) => string;
  sectionTitle: (topicId: TopicId, sectionId: string, english: string) => string;
  sectionOf: (topicTitle: string) => string;
}

export const MAX_SEARCH_RESULTS = 12;

const englishLabels: SearchLabels = {
  topicTitle: (_id, english) => english,
  topicDescription: (_id, english) => english,
  sectionTitle: (_topicId, _sectionId, english) => english,
  sectionOf: (topic) => `${topic} · section`,
};

/** Every topic and every section of every topic. Display strings follow `labels`; matching always includes English. */
export function buildSearchIndex(labels: SearchLabels = englishLabels): SearchItem[] {
  return [
    ...TOPICS.map((t): SearchItem => {
      const title = labels.topicTitle(t.id, t.title);
      const description = labels.topicDescription(t.id, t.description);
      return {
        path: t.path,
        icon: t.icon,
        title,
        description,
        kind: 'topic',
        terms: plain(`${t.title} ${t.description} ${title} ${description}`),
      };
    }),
    ...TOPICS.flatMap((t) =>
      t.sections.map((s): SearchItem => {
        const title = labels.sectionTitle(t.id, s.id, s.title);
        const topicTitle = labels.topicTitle(t.id, t.title);
        const description = labels.sectionOf(topicTitle);
        return {
          path: `${t.path}/${s.id}`,
          icon: t.icon,
          title,
          description,
          kind: 'section',
          terms: plain(`${s.title} ${t.title} ${title} ${topicTitle} ${description}`),
        };
      }),
    ),
  ];
}

/** Arabic titles wrap code in direction isolates (U+2066–2069); matching ignores them, so "أساسيات signal" still finds the section. */
const ISOLATES = /[\u2066-\u2069]/g;
const plain = (text: string) => text.replace(ISOLATES, '').toLowerCase();

/** Lower is better: a title that starts with the query, then a title that contains it, then a terms match. */
function score(item: SearchItem, q: string): number {
  const title = plain(item.title);
  if (title.startsWith(q)) return 0;
  if (title.includes(q)) return 1;
  if (item.terms.includes(q)) return 2;
  return Infinity;
}

/**
 * With no query: the topics, in learning order. With a query: the best matches first,
 * topics before sections when they score the same, capped so the list stays short.
 * Matches English and the active language (terms carry both).
 */
export function searchIndex(index: SearchItem[], query: string, limit = MAX_SEARCH_RESULTS): SearchItem[] {
  const q = plain(query.trim());
  if (!q) {
    return index.filter((item) => item.kind !== 'section');
  }
  const kindOrder: Record<SearchKind, number> = { topic: 0, section: 1 };
  return index
    .map((item, position) => ({ item, position, score: score(item, q) }))
    .filter((r) => r.score !== Infinity)
    .sort((a, b) => a.score - b.score || kindOrder[a.item.kind] - kindOrder[b.item.kind] || a.position - b.position)
    .slice(0, limit)
    .map((r) => r.item);
}
