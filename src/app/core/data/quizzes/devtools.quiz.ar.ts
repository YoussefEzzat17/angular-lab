import type { ArabicQuizBank } from './arabic-quizzes';

export const DEVTOOLS_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "ما هو Angular DevTools؟",
      choices: [
        { id: "a", text: "أمر CLI" },
        { id: "b", text: "إضافة متصفح تعرض المكوّنات وبياناتها" },
        { id: "c", text: "مكتبة مكوّنات" },
        { id: "d", text: "مشغّل اختبارات" },
      ],
      explanation: "يضيف تبويب Angular إلى أدوات المطوّر في المتصفح.",
    },
    {
      prompt: "لماذا يوجد دليل الأسلوب؟",
      choices: [
        { id: "a", text: "لإبطاء البناء" },
        { id: "b", text: "ليكتب الفريق Angular بطريقة مشتركة واحدة" },
        { id: "c", text: "لإزالة الميزات" },
        { id: "d", text: "لإخفاء الكود" },
      ],
      explanation: "الأسماء والأشكال المشتركة تجعل الكود سهل القراءة.",
    },
    {
      prompt: "DevTools يعرض كل المعلومات على بناء إنتاج مُصغَّر.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "يحتاج معلومات التطوير التي تزيلها بنى الإنتاج.",
    },
    {
      prompt: "أي لوحة تعرض كل تشغيل لاكتشاف التغيير ووقته؟",
      choices: [
        { id: "a", text: "Components" },
        { id: "b", text: "Network" },
        { id: "c", text: "Profiler" },
        { id: "d", text: "Console" },
      ],
      explanation: "سجّل أثناء النقر وابحث عن مكوّنات تُفحص كثيرًا.",
    },
    {
      prompt: "ماذا تعرض لوحة Components؟",
      choices: [
        { id: "a", text: "طلبات الشبكة" },
        { id: "b", text: "شجرة المكوّنات مع مدخلاتها وحالتها" },
        { id: "c", text: "قواعد CSS" },
        { id: "d", text: "سجل git" },
      ],
      explanation: "يمكنك نقر component وتعديل قيمه.",
    },
    {
      prompt: "ماذا يعيد ng.getComponent($0) في وحدة التحكم؟",
      choices: [
        { id: "a", text: "عنوان الصفحة" },
        { id: "b", text: "نسخة الـ component للعنصر المحدد" },
        { id: "c", text: "المسار" },
        { id: "d", text: "CSS" },
      ],
      explanation: "يعمل في بنى التطوير فقط.",
    },
    {
      prompt: "كيف تشغّل التطبيق لتفحصه بـ DevTools؟",
      choices: [
        { id: "a", text: "ng build وافتح dist" },
        { id: "b", text: "ng test" },
        { id: "c", text: "ng serve" },
        { id: "d", text: "ng deploy" },
      ],
      explanation: "بناء التطوير يبقي التفاصيل التي يحتاجها DevTools.",
    },
    {
      prompt: "أي selector يتبع دليل الأسلوب؟",
      choices: [
        { id: "a", text: "UserCard" },
        { id: "b", text: "app-user-card" },
        { id: "c", text: "User_Card" },
        { id: "d", text: "usercard" },
      ],
      explanation: "استخدم kebab-case مع بادئة.",
    },
    {
      prompt: "ما الطريقة الحديثة لحقن service؟",
      choices: [
        { id: "a", text: "new Service()" },
        { id: "b", text: "متغير عام" },
        { id: "c", text: "inject()" },
        { id: "d", text: "مزيّن على الحقل فقط" },
      ],
      explanation: "inject() أقصر ويعمل في الدوال ومع الوراثة.",
    },
    {
      prompt: "أي نوع يجب تجنّبه؟",
      choices: [
        { id: "a", text: "string" },
        { id: "b", text: "any" },
        { id: "c", text: "number" },
        { id: "d", text: "unknown" },
      ],
      explanation: "any يطفئ فحوص الأنواع التي تكشف الأخطاء.",
    },
    {
      prompt: "أي اسم لمعالج يتبع الدليل؟",
      choices: [
        { id: "a", text: "onClick()" },
        { id: "b", text: "handleClick()" },
        { id: "c", text: "saveDraft()" },
        { id: "d", text: "doIt()" },
      ],
      explanation: "سمِّه بما يفعل لا بالحدث.",
    },
    {
      prompt: "استخدام templateUrl لقالب أكبر يخالف دليل الأسلوب.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "ملف HTML منفصل مقبول وشائع.",
    }
  ],
};
