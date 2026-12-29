import { LEVEL_LABEL, TOPIC_GROUPS, TOPICS } from '../data/topics';
import { BADGES, LEVELS } from '../services/gamification-rules';
import { TOPIC_STATUS_LABELS } from '../../learn/sidebar/topic-status-icon.component';
import { SECTION_KIND_LABELS } from '../../shared/learning-icons';
import { accountAr } from '../../account/account.ar';
import { accountEn } from '../../account/account.en';
import { adminAr } from '../../pages/admin/admin.ar';
import { adminEn } from '../../pages/admin/admin.en';
import { learnAr } from '../../learn/learn.ar';
import { quizAr } from '../../learn/quiz/quiz.ar';
import { quizEn } from '../../learn/quiz/quiz.en';
import { homeAr } from '../../pages/home/home.ar';
import { homeEn } from '../../pages/home/home.en';
import { feedbackAr } from '../../pages/feedback/feedback.ar';
import { feedbackEn } from '../../pages/feedback/feedback.en';
import { progressAr } from '../../pages/progress.ar';
import { progressEn } from '../../pages/progress.en';
import { learnEn } from '../../learn/learn.en';
import { lessonAr } from '../../learn/player/lesson.ar';
import { lessonEn } from '../../learn/player/lesson.en';
import { onboardingAr } from '../onboarding/onboarding.ar';
import { onboardingEn } from '../onboarding/onboarding.en';
import { examAr } from '../../exam/exam.ar';
import { examEn } from '../../exam/exam.en';
import { errorsAr } from '../../errors/errors.ar';
import { errorsEn } from '../../errors/errors.en';
import { workspaceAr } from '../../workspace/workspace.ar';
import { workspaceEn } from '../../workspace/workspace.en';
import { ar, arData } from './ar';
import { arabicBundle } from './arabic';
import { en } from './en';
import type { Dict, Plural } from './types';

const PAIRS: [string, Dict, Dict][] = [
  ['core', en, ar],
  ['lesson', lessonEn, lessonAr],
  ['learn', learnEn, learnAr],
  ['home', homeEn, homeAr],
  ['progress', progressEn, progressAr],
  ['account', accountEn, accountAr],
  ['feedback', feedbackEn, feedbackAr],
  ['onboarding', onboardingEn, onboardingAr],
  ['quiz', quizEn, quizAr],
  ['workspace', workspaceEn, workspaceAr],
  ['admin', adminEn, adminAr],
  ['exam', examEn, examAr],
  ['errors', errorsEn, errorsAr],
];

const isPlural = (v: unknown): v is Plural => typeof v === 'object' && v !== null && typeof (v as Plural).other === 'string';

/** Every leaf as [dotted key, all of its texts]. A plural is one leaf with one text per form. */
function leaves(dict: Dict, prefix = ''): [string, string[]][] {
  return Object.entries(dict).flatMap(([key, value]) => {
    const path = prefix + key;
    if (typeof value === 'string') return [[path, [value]] as [string, string[]]];
    if (isPlural(value)) return [[path, Object.values(value) as string[]] as [string, string[]]];
    return leaves(value, `${path}.`);
  });
}

const placeholders = (texts: string[]) => [...new Set(texts.flatMap((t) => [...t.matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((m) => m[1])))].sort();

function lookup(dict: Dict, key: string): unknown {
  return key.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], dict);
}

describe('translation files', () => {
  for (const [name, english, arabic] of PAIRS) {
    describe(name, () => {
      const enLeaves = new Map(leaves(english));
      const arLeaves = new Map(leaves(arabic));

      it('has exactly the same keys in English and Arabic', () => {
        expect([...arLeaves.keys()].sort()).toEqual([...enLeaves.keys()].sort());
      });

      it('has no empty or placeholder Arabic text', () => {
        const bad = [...arLeaves].filter(([, texts]) => texts.some((t) => !t.trim() || /todo|translate|xxx/i.test(t)));
        expect(bad).toEqual([]);
      });

      it('uses the same {{placeholders}} in both languages', () => {
        const mismatched = [...enLeaves].filter(([key, texts]) => placeholders(texts).join() !== placeholders(arLeaves.get(key) ?? []).join());
        expect(mismatched).toEqual([]);
      });

      it('makes a key a plural in Arabic exactly when it is one in English', () => {
        const differ = [...enLeaves.keys()].filter((key) => isPlural(lookup(english, key)) !== isPlural(lookup(arabic, key)));
        expect(differ).toEqual([]);
      });
    });
  }

  it('puts the Arabic of every lazy area in the Arabic bundle', () => {
    expect(Object.keys(arabicBundle.areas)).toEqual(PAIRS.slice(1).map(([name]) => name));
    expect(arabicBundle.areas.lesson).toBe(lessonAr);
    expect(arabicBundle.areas.learn).toBe(learnAr);
  });

  it('has Arabic, keyed by id, for every group, blurb, level, rank, status and section kind in the data', () => {
    const missing = (english: Record<string, string>, arabic: Record<string, string>) =>
      Object.keys(english).filter((id) => !arabic[id]?.trim()).concat(Object.keys(arabic).filter((id) => !(id in english)));
    expect(missing(Object.fromEntries(TOPIC_GROUPS.map((g) => [g.id, g.title])), arData.groups)).toEqual([]);
    expect(missing(LEVEL_LABEL, arData.levels)).toEqual([]);
    expect(missing(TOPIC_STATUS_LABELS, arData.status)).toEqual([]);
    expect(missing(SECTION_KIND_LABELS, arData.sectionKinds)).toEqual([]);
    expect(missing(Object.fromEntries(TOPIC_GROUPS.map((g) => [g.id, g.blurb])), arData.groupBlurbs)).toEqual([]);
    expect(missing(Object.fromEntries(LEVELS.map((l) => [String(l.number), l.title])), arData.ranks)).toEqual([]);
    expect(missing(Object.fromEntries(BADGES.map((b) => [b.id, b.title])), arData.badgeTitles)).toEqual([]);
    expect(missing(Object.fromEntries(BADGES.map((b) => [b.id, b.description])), arData.badgeDescriptions)).toEqual([]);
  });

  it('has Arabic title, description and every section title for every topic', () => {
    const gaps: string[] = [];
    for (const topic of TOPICS) {
      const ar = arData.topics[topic.id];
      if (!ar?.title?.trim()) gaps.push(`${topic.id}.title`);
      if (!ar?.description?.trim()) gaps.push(`${topic.id}.description`);
      for (const section of topic.sections) {
        if (!ar?.sections[section.id]?.trim()) gaps.push(`${topic.id}.sections.${section.id}`);
      }
    }
    expect(gaps).toEqual([]);
    expect(Object.keys(arData.topics).sort()).toEqual(TOPICS.map((t) => t.id).sort());
  });
});
