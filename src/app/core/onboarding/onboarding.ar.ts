import type { Translations } from '../i18n/types';
import type { onboardingEn } from './onboarding.en';

export const onboardingAr: Translations<typeof onboardingEn> = {
  placeTitle: 'لست متأكدًا من أين تبدأ؟',
  placeBody: 'أجب عن 7 أسئلة سريعة (نحو دقيقتين) وسنقترح عليك الدرس الذي تبدأ به.',
  placeYes: 'اعرف من أين تبدأ',
  placeNo: 'لا، شكرًا',
  offerTitle: 'تريد نظرة سريعة على المكان؟',
  offerBody: 'جولة في 30 ثانية تشرح كيف تعمل الدروس والاختبارات والبحث.',
  offerYes: 'خذ الجولة',
  offerNo: 'لا، شكرًا',
  tourProgress: 'جولة سريعة · {{step}} من {{total}}',
  skipTour: 'تخطَّ الجولة',
  back: 'رجوع',
  next: 'التالي',
  gotIt: 'حسنًا',
  step1Title: 'اختر درسًا',
  step1Body: 'الشريط الجانبي يعرض كل الدروس بالترتيب الذي نوصي به. على الهاتف اضغط «الدروس» في الشريط السفلي.',
  step2Title: 'تحرّك قسمًا قسمًا',
  step2Body: 'كل درس مقسوم إلى أقسام قصيرة. استخدم زر «التالي» والنقاط في الأسفل للتنقّل بينها.',
  step3Title: 'العب مع الأمثلة',
  step3Body: 'اضغط واكتب وغيّر الأشياء. الصفحة تتفاعل فورًا، وهكذا تثبت الفكرة.',
  step4Title: 'اجتز الاختبار',
  step4Body: 'عندما تنتهي كل الأقسام، خُض اختبارًا من 6 أسئلة. 75% تكمل الدرس وتربح XP.',
  step5Title: 'اعرف طريقك',
  step5Body: 'اضغط Ctrl/⌘ + K للبحث في كل درس وقسم. مستواك في الشريط الجانبي، وصفحة الرحلة تعرض الخريطة كلها.',
};
