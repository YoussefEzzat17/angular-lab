import type { TopicGroup, TopicLevel } from '../data/topics';
import type { SectionKind, TopicId, TopicStatus } from '../models/learning.models';

/** Arabic for one topic: title, description, and section titles keyed by section id. */
export interface ArabicTopic {
  title: string;
  description: string;
  sections: Record<string, string>;
}

/** A count-dependent message, chosen with `Intl.PluralRules`. Arabic uses all six forms; English needs `one` and `other`. */
export interface Plural {
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  other: string;
}

export interface Dict {
  [key: string]: string | Plural | Dict;
}

/** The same keys as the English file, every leaf a string or a plural: a missing Arabic key is a compile error. */
export type Translations<T> = { [K in keyof T]: T[K] extends string ? string : T[K] extends Plural ? Plural : Translations<T[K]> };

/** Every key of a dictionary as a dotted path, e.g. `'nav.journey'`. */
export type KeyOf<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string | Plural ? `${P}${K}` : KeyOf<T[K], `${P}${K}.`>;
}[keyof T & string];

export type TranslationParams = Record<string, string | number>;

/**
 * Arabic for texts whose English lives in the data (`core/data/topics.ts` and the label maps), keyed by id. Typed by
 * the id unions, so a new group, level, status or section kind without Arabic is a compile error.
 */
export interface ArabicData {
  groups: Record<TopicGroup, string>;
  groupBlurbs: Record<TopicGroup, string>;
  /** Gamification level names (`LEVELS`), keyed by level number. */
  ranks: Record<string, string>;
  /** Journey badge titles (`BADGES`), keyed by badge id. */
  badgeTitles: Record<string, string>;
  /** Journey badge descriptions (`BADGES`), keyed by badge id. */
  badgeDescriptions: Record<string, string>;
  levels: Record<TopicLevel, string>;
  status: Record<TopicStatus, string>;
  sectionKinds: Record<SectionKind, string>;
  /** Topic and section titles/descriptions, keyed by id. English stays in `topics.ts`. */
  topics: Record<TopicId, ArabicTopic>;
}

/** The lazy areas that keep their own pair of translation files. */
export type Area = 'lesson' | 'learn' | 'home' | 'progress' | 'account' | 'feedback' | 'onboarding' | 'quiz' | 'workspace' | 'admin' | 'exam' | 'errors';

export interface ArabicBundle {
  core: Dict;
  data: ArabicData;
  areas: Record<Area, Dict>;
}
