import type { Translations } from '../core/i18n/types';
import type { examEn } from './exam.en';

export const examAr: Translations<typeof examEn> = {
  examTitle: 'الامتحان النهائي',
  rules: {
    title: 'كيف يعمل',
    questions: '{{questions}} سؤالًا، مختارة من كل أجزاء الكورس',
    minutes: '{{minutes}} دقيقة. الخادم هو الذي يحسب الوقت، فإغلاق الصفحة لا يوقف الساعة',
    pass: 'احصل على {{pass}}% أو أكثر لتنجح، وعلى {{distinction}}% أو أكثر لتنجح بامتياز',
    saved: 'تُحفظ كل إجابة لحظة اختيارها. يمكنك تغيير الإجابات ووضع علامة على الأسئلة حتى تسلّم',
    retake: 'إن لم تنجح فيمكنك المحاولة مجددًا بعد مدة انتظار: يوم واحد، ثم 3 أيام، ثم 7 أيام',
    certificate: 'إن نجحت فستحصل على شهادة لها صفحة وملف PDF خاصان بها، ويمكن لأي شخص التحقق منها',
  },
  time: {
    days: '{{n}} ي',
    hours: '{{n}} س',
    minutes: '{{n}} د',
    seconds: '{{n}} ث',
  },
};
