import type { TopicId } from '../core/models/learning.models';

/** The light list of drills (no code), so the Dashboard and the lesson chunk stay small. In lesson order. */
export interface DrillIndexEntry {
  id: string;
  topicId: TopicId;
  minutes: number;
  title: { en: string; ar: string };
}

export const DRILL_INDEX: readonly DrillIndexEntry[] = [
  { id: 'drill-unknown-element', topicId: 'components', minutes: 5, title: { en: 'The card that never shows', ar: 'البطاقة التي لا تظهر' } },
  { id: 'drill-typo-property', topicId: 'binding', minutes: 5, title: { en: 'The empty cards', ar: 'البطاقات الفارغة' } },
  { id: 'drill-bad-track', topicId: 'directives', minutes: 8, title: { en: 'The wrong row is editing', ar: 'الصف الخطأ يدخل وضع التعديل' } },
  { id: 'drill-required-input', topicId: 'communication', minutes: 5, title: { en: 'The card without a title', ar: 'بطاقة بلا عنوان' } },
  { id: 'drill-ngmodel-import', topicId: 'forms', minutes: 6, title: { en: 'The input that ignores typing', ar: 'حقل الإدخال الذي لا يستجيب للكتابة' } },
  { id: 'drill-wrong-route', topicId: 'routing', minutes: 6, title: { en: 'The link that goes nowhere', ar: 'الرابط الذي لا يؤدي إلى شيء' } },
  { id: 'drill-mutated-signal', topicId: 'signals', minutes: 5, title: { en: 'The Add button that does nothing', ar: 'زر Add الذي لا يفعل شيئًا' } },
  { id: 'drill-leak', topicId: 'rxjs', minutes: 8, title: { en: 'The counter that runs too fast', ar: 'العدّاد الذي يجري أسرع من اللازم' } },
  { id: 'drill-no-provider', topicId: 'di', minutes: 6, title: { en: 'The board that will not start', ar: 'اللوحة التي لا تبدأ' } },
  { id: 'drill-two-stores', topicId: 'di', minutes: 7, title: { en: 'The count that never moves', ar: 'العدّاد الذي لا يتحرك' } },
  { id: 'drill-inject-outside', topicId: 'di', minutes: 6, title: { en: 'The button that throws', ar: 'الزر الذي يرمي خطأً' } },
  { id: 'drill-http-error', topicId: 'http', minutes: 7, title: { en: 'Loading forever', ar: 'تحميل لا ينتهي' } },
];

export function drillsForTopic(topicId: TopicId): DrillIndexEntry[] {
  return DRILL_INDEX.filter((entry) => entry.topicId === topicId);
}
