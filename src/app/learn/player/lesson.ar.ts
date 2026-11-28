import type { Translations } from '../../core/i18n/types';
import type { lessonEn } from './lesson.en';

export const lessonAr: Translations<typeof lessonEn> = {
  overview: {
    breadcrumb: 'مسار التنقل',
    meta: {
      zero: 'حوالي {{minutes}} دقيقة · بلا أقسام',
      one: 'حوالي {{minutes}} دقيقة · قسم واحد',
      two: 'حوالي {{minutes}} دقيقة · قسمان',
      few: 'حوالي {{minutes}} دقيقة · {{count}} أقسام',
      many: 'حوالي {{minutes}} دقيقة · {{count}} قسمًا',
      other: 'حوالي {{minutes}} دقيقة · {{count}} قسم',
    },
    beforeYouStart: 'قبل أن تبدأ',
    prerequisitesDone: 'أنهيت الدروس التي يعتمد عليها هذا الدرس.',
    prerequisitesTodo: 'هذا الدرس يعتمد على هذه الدروس. إنهاؤها أولًا يجعله أسهل (ويمكنك البدء الآن).',
    finished: ' (مكتمل)',
    notFinished: ' (لم يكتمل بعد)',
    sectionsDone: {
      zero: 'أنهيت {{done}} من {{count}} قسم',
      one: 'أنهيت {{done}} من قسم واحد',
      two: 'أنهيت {{done}} من قسمين',
      few: 'أنهيت {{done}} من {{count}} أقسام',
      many: 'أنهيت {{done}} من {{count}} قسمًا',
      other: 'أنهيت {{done}} من {{count}} قسم',
    },
    firstHint: 'كل قسم يأخذ بضع دقائق.',
    nextHint: 'تابع من القسم التالي.',
    start: 'ابدأ',
    continue: 'تابع',
    startSr: ' درس {{title}}',
    whatYoullLearn: 'ماذا ستتعلم',
    sections: 'الأقسام',
    finalQuiz: 'الاختبار النهائي',
    passed: 'نجحت · أفضل نتيجة {{score}}',
    ready: 'أنهيت كل الأقسام: أنت جاهز',
    locked: 'أنهِ كل الأقسام لتفتحه',
    retake: 'أعد الاختبار',
    take: 'ابدأ الاختبار',
    lockedBadge: 'مقفل',
  },
};
