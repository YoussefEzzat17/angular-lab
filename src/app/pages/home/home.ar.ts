import type { Translations } from '../../core/i18n/types';
import type { homeEn } from './home.en';

export const homeAr: Translations<typeof homeEn> = {
  hero: {
    title: 'تعلّم Angular',
    accent: 'بالبناء.',
    by: 'من إعداد',
    intro: 'ساحة عملية لتعلّم أساسيات Angular. كل درس صفحة حقيقية وتفاعلية تقرؤها وتضغط فيها وتجرّب بنفسك — وليست مجرد شرائح عرض.',
    start: 'ابدأ التعلّم ←',
    continue: 'تابع التعلّم ←',
    dashboard: 'افتح لوحة التقدم',
    progress: 'تقدمك',
    progressCount: {
      zero: '\u2066{{done}}/{{count}}\u2069 درس',
      one: '\u2066{{done}}/{{count}}\u2069 درس',
      two: '\u2066{{done}}/{{count}}\u2069 درس',
      few: '\u2066{{done}}/{{count}}\u2069 دروس',
      many: '\u2066{{done}}/{{count}}\u2069 درسًا',
      other: '\u2066{{done}}/{{count}}\u2069 درس',
    },
    networkAria: 'رسم لتدفق RxJS يمر عبر الـ operators حتى يصل إلى subscribe',
  },
  why: {
    tryTitle: 'جرّب مباشرة',
    tryBody: 'في كل درس أمثلة تفاعلية تعدّلها وترى نتيجتها فورًا.',
    quizTitle: 'اختبار لإكمال الدرس',
    quizBody: 'كل درس ينتهي باختبار. احصل على 75% لتُكمله وتفتح الدرس التالي.',
    trackTitle: 'تابع تقدمك',
    trackBody: 'تقدمك محفوظ على جهازك. تابع من حيث توقفت، في أي وقت.',
  },
  curriculum: {
    groupMeta: { zero: 'لا دروس', one: 'درس واحد', two: 'درسان', few: '{{count}} دروس', many: '{{count}} درسًا', other: '{{count}} درس' },
    eyebrow: 'محتوى الكورس',
    heading: {
      zero: 'لا دروس بعد',
      one: 'درس واحد، ومسار تعلّم واحد',
      two: 'درسان، ومسار تعلّم واحد',
      few: '{{count}} دروس، ومسار تعلّم واحد',
      many: '{{count}} درسًا، ومسار تعلّم واحد',
      other: '{{count}} درس، ومسار تعلّم واحد',
    },
    sub: 'من الـ data binding إلى الأداء — كل درس يبني على الذي قبله.',
    completed: '، مكتمل',
  },
  exam: {
    eyebrow: 'الامتحان النهائي',
    heading: 'اختم الكورس بشهادة يمكنك مشاركتها',
    sub: 'أثبت ما تعلمته في الكورس كله. إن نجحت في الامتحان فستحصل على شهادة لها صفحة موثّقة وملف PDF خاصان بها.',
    questions: { zero: 'لا أسئلة', one: 'سؤال واحد', two: 'سؤالان', few: '{{count}} أسئلة', many: '{{count}} سؤالًا', other: '{{count}} سؤال' },
    certificate: 'شهادة موثّقة يمكنك مشاركتها',
    cta: 'اطّلع على الامتحان',
    sampleName: 'Your Name',
  },
  notFound: {
    title: 'هذه الصفحة غير موجودة',
    body: 'ربما الرابط قديم أو كُتب بشكل خاطئ.',
    home: 'الذهاب إلى الرئيسية',
    continue: 'أكمل التعلّم',
    search: 'ابحث في الدروس',
    suggested: 'دروس قد تبحث عنها',
  },
};
