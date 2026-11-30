import type { ArabicQuizBank } from './arabic-quizzes';

export const SSR_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "ماذا يفعل التصيير من جانب الخادم؟",
      choices: [
        { id: "a", text: "يحذف JavaScript" },
        { id: "b", text: "يرسم HTML الأول على خادم فيظهر المحتوى أسرع" },
        { id: "c", text: "يضغط الصور" },
        { id: "d", text: "يستبدل الـ router" },
      ],
      explanation: "الزائر يرى محتوى حقيقيًا قبل تشغيل JavaScript.",
    },
    {
      prompt: "ماذا يرى زاحف بلا JavaScript على صفحة مصيَّرة من العميل؟",
      choices: [
        { id: "a", text: "المحتوى الكامل" },
        { id: "b", text: "غالبًا غلافًا فارغًا" },
        { id: "c", text: "خطأ" },
        { id: "d", text: "فيديو" },
      ],
      explanation: "المحتوى يظهر فقط بعد تشغيل JavaScript.",
    },
    {
      prompt: "هذا الموقع، Angular Lab، يستخدم التصيير من جانب الخادم.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "بلا خادم، ملفات ثابتة فقط، فهو مصيَّر من العميل.",
    },
    {
      prompt: "ما هو الترطيب (hydration)؟",
      choices: [
        { id: "a", text: "إضافة ماء لـ CSS" },
        { id: "b", text: "ربط Angular بـ HTML أرسله الخادم أصلًا" },
        { id: "c", text: "ضغط HTML" },
        { id: "d", text: "تنزيل صور" },
      ],
      explanation: "يُعاد استخدام HTML الموجود لا يُرسم مجددًا.",
    },
    {
      prompt: "أي وضع يبني HTML مرة واحدة وقت البناء؟",
      choices: [
        { id: "a", text: "Client" },
        { id: "b", text: "Server" },
        { id: "c", text: "Prerender" },
        { id: "d", text: "Hybrid event" },
      ],
      explanation: "التصيير المسبق ينتج ملفات عادية يمكن لـ CDN تقديمها بسرعة.",
    },
    {
      prompt: "ماذا يفعل withEventReplay؟",
      choices: [
        { id: "a", text: "يسجّل فيديوهات" },
        { id: "b", text: "يعيد تشغيل نقرات حصلت قبل انتهاء الترطيب" },
        { id: "c", text: "يعيد تشغيل الحركات" },
        { id: "d", text: "يعيد محاولة الطلبات الفاشلة" },
      ],
      explanation: "نقرة مبكرة لا تُفقد.",
    },
    {
      prompt: "أي وضع يحتاج خادمًا يعمل لكل طلب؟",
      choices: [
        { id: "a", text: "Prerender" },
        { id: "b", text: "Client" },
        { id: "c", text: "Server" },
        { id: "d", text: "كلها" },
      ],
      explanation: "تصيير الخادم يبني HTML في كل طلب.",
    },
    {
      prompt: "لماذا قد يكسر window تصيير الخادم؟",
      choices: [
        { id: "a", text: "window بطيء" },
        { id: "b", text: "الرسم الأول يعمل في Node.js حيث لا يوجد window" },
        { id: "c", text: "window خاص" },
        { id: "d", text: "Angular يحجبه" },
      ],
      explanation: "استخدم afterNextRender أو فحص المنصة.",
    },
    {
      prompt: "أي دالة تخبرك إن كان الكود يعمل في متصفح؟",
      choices: [
        { id: "a", text: "isBrowserReady" },
        { id: "b", text: "checkWindow" },
        { id: "c", text: "isPlatformBrowser" },
        { id: "d", text: "getPlatform" },
      ],
      explanation: "استخدمها مع inject(PLATFORM_ID).",
    },
    {
      prompt: "ما أأمن طريقة للحصول على document؟",
      choices: [
        { id: "a", text: "document مباشرة" },
        { id: "b", text: "inject(DOCUMENT)" },
        { id: "c", text: "window.document" },
        { id: "d", text: "global" },
      ],
      explanation: "حقنه يعمل على الخادم والمتصفح.",
    },
    {
      prompt: "أي وضع يناسب صفحة واحدة للجميع ونادرًا ما تتغيّر؟",
      choices: [
        { id: "a", text: "Client" },
        { id: "b", text: "Server في كل طلب" },
        { id: "c", text: "Prerender" },
        { id: "d", text: "لا شيء" },
      ],
      explanation: "ابنِها مرة وقدّم ملفًا.",
    },
    {
      prompt: "كيف تضيف SSR لمشروع؟",
      choices: [
        { id: "a", text: "npm remove zone.js" },
        { id: "b", text: "ng add @angular/ssr" },
        { id: "c", text: "ng update فقط" },
        { id: "d", text: "عدّل index.html" },
      ],
      explanation: "يضيف الخادم والإعداد والترطيب.",
    }
  ],
};
