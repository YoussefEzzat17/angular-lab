import type { ArabicQuizBank } from './arabic-quizzes';

export const ANIMATIONS_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "ما سبب جيد لاستخدام الحركة؟",
      choices: [
        { id: "a", text: "لتوضيح تغيير، مثل إضافة عنصر أو إزالته" },
        { id: "b", text: "لتحريك كل عنصر" },
        { id: "c", text: "لملء فراغ" },
        { id: "d", text: "لإبطاء الصفحة" },
      ],
      explanation: "حركة قصيرة تُظهر ما حدث للتو. الزخرفة فقط تُشتّت.",
    },
    {
      prompt: "كم يجب أن تستغرق حركة واجهة نموذجية؟",
      choices: [
        { id: "a", text: "نحو 150 إلى 400 مللي ثانية" },
        { id: "b", text: "10 ثوانٍ" },
        { id: "c", text: "ثانية واحدة بالضبط" },
        { id: "d", text: "أطول ما يمكن" },
      ],
      explanation: "الحركات القصيرة تبدو سريعة وهادئة.",
    },
    {
      prompt: "ماذا يفعل animate.enter؟",
      choices: [
        { id: "a", text: "يضيف صنف CSS عند إضافة العنصر ليبدأ دخولًا" },
        { id: "b", text: "يحذف العنصر" },
        { id: "c", text: "يغيّر المسار" },
        { id: "d", text: "يشغّل اختبارًا" },
      ],
      explanation: "هو ربط صنف يطبّقه Angular عندما يدخل العنصر الصفحة.",
    },
    {
      prompt: "ماذا يفعل Angular عند إزالة عنصر عليه animate.leave؟",
      choices: [
        { id: "a", text: "يزيله فورًا" },
        { id: "b", text: "يضيف صنف المغادرة وينتظر انتهاء الحركة ثم يزيله" },
        { id: "c", text: "يخفيه إلى الأبد" },
        { id: "d", text: "يرمي خطأ" },
      ],
      explanation: "هكذا يرى المستخدم الخروج قبل اختفاء العنصر.",
    },
    {
      prompt: "لماذا يكون display: none في صنف المغادرة فكرة سيئة؟",
      choices: [
        { id: "a", text: "يخفي العنصر فورًا فلا تُرى حركة" },
        { id: "b", text: "CSS غير صالح" },
        { id: "c", text: "يبطئ الصفحة" },
        { id: "d", text: "يكسر التوجيه" },
      ],
      explanation: "حرّك opacity أو الموضع ودع Angular يزيل العنصر في النهاية.",
    },
    {
      prompt: "تحتاج لتثبيت مكتبة حركات إضافية لاستخدام animate.enter وanimate.leave.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "تعمل مع أصناف CSS العادية. Angular يتولّى التوقيت.",
    },
    {
      prompt: "ما الأفضل للانتقال بسلاسة من حالة إلى أخرى عند تغيّر صنف؟",
      choices: [
        { id: "a", text: "transition" },
        { id: "b", text: "@Component" },
        { id: "c", text: "ngIf" },
        { id: "d", text: "ng-content" },
      ],
      explanation: "انتقال CSS يملأ الخطوات بين الحالتين.",
    },
    {
      prompt: "أي خصائص رخيصة للتحريك؟",
      choices: [
        { id: "a", text: "opacity وtransform" },
        { id: "b", text: "height وwidth" },
        { id: "c", text: "top وleft" },
        { id: "d", text: "margin وpadding" },
      ],
      explanation: "المتصفح يستطيع تحريك opacity وtransform دون إعادة تخطيط الصفحة.",
    },
    {
      prompt: "لماذا تستخدم @keyframes للدخول؟",
      choices: [
        { id: "a", text: "العنصر بلا حالة \"قبل\" للانتقال منها" },
        { id: "b", text: "أقصر" },
        { id: "c", text: "يعمل في Chrome فقط" },
        { id: "d", text: "يحتاج JavaScript" },
      ],
      explanation: "عنصر جديد ليس لديه ما ينتقل منه، فـ keyframes تصف البداية.",
    },
    {
      prompt: "ماذا يخبر prefers-reduced-motion الـ CSS؟",
      choices: [
        { id: "a", text: "أن المستخدم طلب من نظامه تقليل الحركة" },
        { id: "b", text: "حجم الشاشة" },
        { id: "c", text: "اللغة" },
        { id: "d", text: "مستوى البطارية" },
      ],
      explanation: "احترمه بتقصير الحركة أو إزالتها.",
    },
    {
      prompt: "ما طريقة جيدة لاحترام ذلك الإعداد؟",
      choices: [
        { id: "a", text: "اجعل الحركات شبه فورية مع إبقاء التغيير مرئيًا" },
        { id: "b", text: "أزل المحتوى" },
        { id: "c", text: "اطِل الحركات" },
        { id: "d", text: "تجاهله" },
      ],
      explanation: "يجب أن يبقى التغيير واضحًا، لكن بلا حركة مزعجة.",
    },
    {
      prompt: "حركة تدور إلى الأبد مناسبة لمحتوى مهم.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "الحركة اللانهائية تسرق الانتباه وقد تصعّب القراءة أو تسبب إزعاجًا.",
    }
  ],
};
