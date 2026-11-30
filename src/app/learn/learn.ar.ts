import type { Translations } from '../core/i18n/types';
import type { learnEn } from './learn.en';

// \u2066 … \u2069 (left-to-right isolate) keeps "160 XP" and "3/12" in their English order inside Arabic text.
export const learnAr: Translations<typeof learnEn> = {
  layout: {
    skipToContent: 'تخطَّ إلى المحتوى',
    railAria: 'الشريط الجانبي مطويّ',
    expand: 'افتح الشريط الجانبي',
    groupAria: {
      zero: '{{group}}: أنهيت {{done}} من {{count}} درس. يفتح الشريط الجانبي.',
      one: '{{group}}: أنهيت {{done}} من درس واحد. يفتح الشريط الجانبي.',
      two: '{{group}}: أنهيت {{done}} من درسين. يفتح الشريط الجانبي.',
      few: '{{group}}: أنهيت {{done}} من {{count}} دروس. يفتح الشريط الجانبي.',
      many: '{{group}}: أنهيت {{done}} من {{count}} درسًا. يفتح الشريط الجانبي.',
      other: '{{group}}: أنهيت {{done}} من {{count}} درس. يفتح الشريط الجانبي.',
    },
    groupTip: {
      zero: 'أنهيت {{done}} من {{count}} درس · \u2066{{sectionsDone}}/{{sections}}\u2069 قسم',
      one: 'أنهيت {{done}} من درس واحد · \u2066{{sectionsDone}}/{{sections}}\u2069 قسم',
      two: 'أنهيت {{done}} من درسين · \u2066{{sectionsDone}}/{{sections}}\u2069 قسم',
      few: 'أنهيت {{done}} من {{count}} دروس · \u2066{{sectionsDone}}/{{sections}}\u2069 قسم',
      many: 'أنهيت {{done}} من {{count}} درسًا · \u2066{{sectionsDone}}/{{sections}}\u2069 قسم',
      other: 'أنهيت {{done}} من {{count}} درس · \u2066{{sectionsDone}}/{{sections}}\u2069 قسم',
    },
  },
  sidebar: {
    topics: 'الدروس',
    collapse: 'اطوِ الشريط الجانبي',
    sheetAria: 'التنقل في الكورس',
    sheetTitle: 'دروس الكورس',
    closeSheet: 'أغلق قائمة الدروس',
  },
  user: {
    learner: 'متعلّم',
    levelTitle: 'المستوى {{number}} · {{title}}',
    streak: {
      zero: '{{count}} يوم متتالٍ',
      one: 'يوم واحد متتالٍ',
      two: 'يومان متتاليان',
      few: '{{count}} أيام متتالية',
      many: '{{count}} يومًا متتاليًا',
      other: '{{count}} يوم متتالٍ',
    },
    xpLine: '\u2066{{xp}} XP\u2069 · بقي {{left}} للمستوى التالي',
    xpTop: '\u2066{{xp}} XP\u2069 · أعلى مستوى',
    ariaLevel: 'المستوى {{number}}، {{title}}',
    ariaXp: '\u2066{{xp}} XP\u2069',
    ariaToNext: 'بقي \u2066{{left}} XP\u2069 للمستوى {{number}}',
    ariaTop: 'وصلت إلى أعلى مستوى',
    separator: '، ',
    ariaOpen: '{{parts}}. افتح رحلتك',
  },
};
