import type { en } from './en';
import type { ArabicData, Translations } from './types';

export const ar: Translations<typeof en> = {
  nav: {
    homeAria: 'الصفحة الرئيسية لـ Angular Lab',
    progressTitle: 'تقدمك: {{percent}}% — أنهيت {{done}} من {{total}} درسًا',
    topicsUnit: { zero: 'درس', one: 'درس', two: 'درس', few: 'دروس', many: 'درسًا', other: 'درس' },
    start: 'ابدأ ←',
    continue: 'تابع ←',
    searchAria: 'ابحث في الدروس (⌘K)',
    search: 'بحث',
    searchTopics: 'ابحث في الدروس…',
    journey: 'رحلتك',
    dashboard: 'لوحة التقدم',
    workspace: 'مساحة العمل',
    savedTopics: 'الدروس المحفوظة',
    feedback: 'رأيك',
    primaryAria: 'أقسام الموقع',
    toLight: 'غيّر إلى الوضع الفاتح',
    toDark: 'غيّر إلى الوضع الداكن',
  },
  account: {
    signIn: 'الدخول',
    menu: 'قائمة الحساب',
    signOut: 'سجّل الخروج',
  },
  lang: {
    switchTo: 'English',
    switchHint: 'غيّر لغة الواجهة إلى الإنجليزية',
  },
  sidebar: {
    curriculum: 'محتوى الكورس',
    topicsCompleted: 'دروس مكتملة',
    buildIt: 'ابنِها بنفسك',
    buildItTitle: 'اكتب الكود بنفسك وشاهده يعمل. اختياري.',
    new: 'جديد',
    optional: 'اختياري',
    quiz: 'الاختبار',
    quizLockedTitle: 'أنهِ الأقسام لتفتح الاختبار',
    quizLockedSr: '، مقفل: أنهِ الأقسام لتفتحه',
  },
  feedback: {
    prompt: 'وجدت شيئًا غير واضح أو خاطئ في هذا الدرس؟',
    link: 'أرسل رأيك',
  },
  common: {
    doneSuffix: '، تم',
    minutes: {
      zero: '{{count}} دقيقة',
      one: 'دقيقة واحدة',
      two: 'دقيقتان',
      few: '{{count}} دقائق',
      many: '{{count}} دقيقة',
      other: '{{count}} دقيقة',
    },
  },
};

/** Arabic for texts whose English stays in the data, keyed by id (see `ArabicData`). */
export const arData: ArabicData = {
  status: {
    completed: 'مكتمل',
    'in-progress': 'قيد التعلم',
    'not-started': 'لم يبدأ',
  },
  levels: {
    beginner: 'مبتدئ',
    intermediate: 'متوسط',
    advanced: 'متقدم',
  },
  sectionKinds: {
    concept: 'شرح',
    'try-it': 'جرّب بنفسك',
    reference: 'مرجع',
  },
  groups: {
    'fundamentals': 'الأساسيات',
    'forms-navigation': 'النماذج والتنقل',
    'reactivity': 'التفاعلية',
    'services-data': 'الخدمات والبيانات',
    'performance': 'الأداء',
    'quality': 'الجودة والأمان',
    'advanced': 'خطوات أبعد',
  },
};
