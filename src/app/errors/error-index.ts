import type { TopicId } from '../core/models/learning.models';

/** The light list of error pages (no message, no copy beyond the short names), so the editor and the drills stay small. */
export type ErrorKind = 'runtime' | 'build';
export type ErrorPractice = { drill: string } | { topicId: TopicId; sectionId: string };

export interface ErrorIndexEntry {
  code: string;
  /** Always `code.toLowerCase()`. */
  slug: string;
  kind: ErrorKind;
  name: { en: string; ar: string };
  practise: ErrorPractice;
}

function entry(code: string, kind: ErrorKind, en: string, ar: string, practise: ErrorPractice): ErrorIndexEntry {
  return { code, slug: code.toLowerCase(), kind, name: { en, ar }, practise };
}

/** Runtime errors first, then build errors, each group in the order of the design table. */
export const ERROR_INDEX: readonly ErrorIndexEntry[] = [
  entry('NG0100', 'runtime', 'Expression changed after it was checked', 'تغيّر التعبير بعد فحصه', { topicId: 'change-detection', sectionId: 'default' }),
  entry('NG0200', 'runtime', 'Circular dependency in DI', 'اعتماد دائري في الـ DI', { topicId: 'di', sectionId: 'basics' }),
  entry('NG0201', 'runtime', 'No provider found', 'لا يوجد provider', { drill: 'drill-no-provider' }),
  entry('NG0203', 'runtime', 'inject() outside an injection context', 'inject() خارج سياق الحقن', { drill: 'drill-inject-outside' }),
  entry('NG0302', 'runtime', 'Pipe not found', 'الـ pipe غير موجود', { topicId: 'pipes', sectionId: 'builtin' }),
  entry('NG0303', 'runtime', "Can't bind to a property it does not know", 'ربط بخاصية لا يعرفها العنصر', { drill: 'drill-ngmodel-import' }),
  entry('NG0304', 'runtime', 'Not a known element', 'عنصر غير معروف', { drill: 'drill-unknown-element' }),
  entry('NG0600', 'runtime', 'Writing to a signal where it is not allowed', 'كتابة في signal في موضع غير مسموح', { topicId: 'signals', sectionId: 'effects' }),
  entry('NG0950', 'runtime', 'Required input has no value', 'input إلزامي بلا قيمة', { drill: 'drill-required-input' }),
  entry('NG0951', 'runtime', 'Required query found nothing', 'استعلام إلزامي لم يجد شيئًا', { topicId: 'content-projection', sectionId: 'queries' }),
  entry('NG0955', 'runtime', 'Duplicate keys in @for track', 'مفاتيح مكررة في track الخاص بـ @for', { topicId: 'directives', sectionId: 'track' }),
  entry('NG0956', 'runtime', '@for re-created the whole list', 'أعاد @for إنشاء القائمة كاملة', { topicId: 'directives', sectionId: 'track' }),
  entry('NG01203', 'runtime', 'No value accessor for a form control', 'لا يوجد value accessor لحقل النموذج', { topicId: 'forms', sectionId: 'template-driven' }),
  entry('NG04002', 'runtime', 'Cannot match any routes', 'لا يوجد مسار مطابق', { drill: 'drill-wrong-route' }),
  entry('NG8001', 'build', 'Not a known element', 'عنصر غير معروف', { drill: 'drill-unknown-element' }),
  entry('NG8002', 'build', "Can't bind to a property it does not know", 'ربط بخاصية لا يعرفها العنصر', { drill: 'drill-ngmodel-import' }),
  entry('NG8004', 'build', 'No pipe found with that name', 'لا يوجد pipe بهذا الاسم', { topicId: 'pipes', sectionId: 'builtin' }),
  entry('TS2304', 'build', 'Cannot find name', 'لا يمكن العثور على الاسم', { topicId: 'reading-errors', sectionId: 'compile' }),
  entry('TS2322', 'build', 'Type is not assignable', 'النوع غير قابل للإسناد', { topicId: 'reading-errors', sectionId: 'compile' }),
  entry('TS2339', 'build', 'Property does not exist on type', 'الخاصية غير موجودة في النوع', { drill: 'drill-typo-property' }),
  entry('TS2345', 'build', 'Argument type is not assignable', 'نوع الوسيط غير قابل للإسناد', { topicId: 'reading-errors', sectionId: 'compile' }),
  entry('TS2551', 'build', 'Property does not exist. Did you mean…?', 'الخاصية غير موجودة. هل تقصد…؟', { drill: 'drill-typo-property' }),
];

/** Finds the page of an error by its code, in any letter case. */
export function errorPageFor(code: string): ErrorIndexEntry | undefined {
  const slug = code.toLowerCase();
  return ERROR_INDEX.find((e) => e.slug === slug);
}

/** `/errors/ng0201` or `/ar/errors/ng0201`; an empty code gives the index page. */
export function errorPath(code: string, lang: 'en' | 'ar'): string {
  const base = lang === 'ar' ? '/ar/errors' : '/errors';
  return code ? `${base}/${code.toLowerCase()}` : base;
}
