import type { Translations } from '../core/i18n/types';
import type { errorsEn } from './errors.en';

export const errorsAr: Translations<typeof errorsEn> = {
  crumb: 'الأخطاء',
  indexHeading: 'شرح أخطاء Angular',
  indexLead: 'معنى كل خطأ، وسبب ظهوره، وطريقة إصلاحه.',
  runtimeGroup: 'أخطاء في الـ console',
  buildGroup: 'أخطاء عند البناء',
  messageLabel: 'الرسالة',
  meansTitle: 'معناها',
  causesTitle: 'الأسباب الشائعة',
  fixTitle: 'الإصلاح',
  before: 'قبل',
  after: 'بعد',
  inEditorTitle: 'في محرر هذا الموقع',
  practiseTitle: 'تدرّب عليه',
  drillButton: 'أصلح هذا العطل بنفسك',
  lessonLink: 'الدرس الذي يشرحه',
  readingErrors: 'كيف تقرأ أي خطأ',
  relatedTitle: 'أخطاء ذات صلة',
};
