import type { ArabicQuizBank } from './arabic-quizzes';

export const IMAGES_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "ما هو تزحزح التخطيط (layout shift)؟",
      choices: [
        { id: "a", text: "قفز المحتوى لأن شيئًا تحمّل واحتاج مساحة" },
        { id: "b", text: "شبكة CSS" },
        { id: "c", text: "تغيير مسار" },
        { id: "d", text: "نوع صورة" },
      ],
      explanation: "صورة بلا حجم معروف تدفع النص للأسفل عند وصولها.",
    },
    {
      prompt: "لماذا الصور مهمة للسرعة؟",
      choices: [
        { id: "a", text: "غالبًا أثقل جزء في الصفحة" },
        { id: "b", text: "دائمًا صغيرة" },
        { id: "c", text: "يحمّلها الـ router" },
        { id: "d", text: "لا تؤثر على السرعة أبدًا" },
      ],
      explanation: "صور كبيرة قرب الأعلى تؤخر لحظة جاهزية الصفحة.",
    },
    {
      prompt: "حجز مساحة بـ width وheight يمنع تزحزح التخطيط.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "المتصفح يحفظ الغرفة قبل وصول الصورة فلا يقفز شيء.",
    },
    {
      prompt: "أي سمة تستبدل src لـ NgOptimizedImage؟",
      choices: [
        { id: "a", text: "ngSrc" },
        { id: "b", text: "imgSrc" },
        { id: "c", text: "srcAngular" },
        { id: "d", text: "data-src" },
      ],
      explanation: "ngSrc يتيح للـ directive التحكّم ببدء التنزيل.",
    },
    {
      prompt: "ما دور width وheight مع ngSrc؟",
      choices: [
        { id: "a", text: "الحجم الحقيقي بالبكسل للحفاظ على الشكل وحجز المساحة" },
        { id: "b", text: "الحجم على الشاشة" },
        { id: "c", text: "حجم الملف بالكيلوبايت" },
        { id: "d", text: "نص alt" },
      ],
      explanation: "حدّد العرض بـ CSS. width وheight يصفان الصورة نفسها.",
    },
    {
      prompt: "كيف تحمّل صورة عادية افتراضيًا مع NgOptimizedImage؟",
      choices: [
        { id: "a", text: "كسولًا عندما تقترب من الشاشة" },
        { id: "b", text: "كلها دفعة واحدة في البداية" },
        { id: "c", text: "أبدًا" },
        { id: "d", text: "عند النقر فقط" },
      ],
      explanation: "صور خارج الشاشة لا تبطئ البداية.",
    },
    {
      prompt: "ماذا يحدث إن نسيت width وheight؟",
      choices: [
        { id: "a", text: "Angular يبلّغ بخطأ في التطوير" },
        { id: "b", text: "لا شيء" },
        { id: "c", text: "تتضاعف الصورة" },
        { id: "d", text: "يتوقف التطبيق في الإنتاج" },
      ],
      explanation: "لا يستطيع حجز المساحة فيحذّرك لإضافتهما.",
    },
    {
      prompt: "ماذا يفعل priority؟",
      choices: [
        { id: "a", text: "يحمّل الصورة فورًا ويعلّمها مهمة" },
        { id: "b", text: "يخفي الصورة" },
        { id: "c", text: "يجعلها كسولة" },
        { id: "d", text: "يحذفها" },
      ],
      explanation: "يضبط loading إلى eager وfetchpriority إلى high.",
    },
    {
      prompt: "أي صورة يجب أن تحصل على priority؟",
      choices: [
        { id: "a", text: "الرئيسية التي يراها الناس أولًا" },
        { id: "b", text: "كل صورة" },
        { id: "c", text: "الأخيرة فقط" },
        { id: "d", text: "لا واحدة" },
      ],
      explanation: "اختر الصورة الأهم للنظر الأول، غالبًا صورة البطل.",
    },
    {
      prompt: "متى تستخدم fill؟",
      choices: [
        { id: "a", text: "عندما يأتي الحجم من CSS لصندوق الأب" },
        { id: "b", text: "دائمًا" },
        { id: "c", text: "للأيقونات فقط" },
        { id: "d", text: "أبدًا" },
      ],
      explanation: "يحتاج الأب position: relative وحجمًا.",
    },
    {
      prompt: "أي خيارات تساعد مع شاشات مختلفة وشبكات بطيئة؟",
      choices: [
        { id: "a", text: "ngSrcset وsizes" },
        { id: "b", text: "placeholder" },
        { id: "c", text: "priority على كل صورة" },
        { id: "d", text: "width بقيمة 0" },
      ],
      explanation: "أحجام ملفات مختلفة وplaceholder يحسّنان التحميل. تعليم الكل priority يفسد الغرض.",
    },
    {
      prompt: "لماذا تقارن صورة عادية بصورة priority في DOM؟",
      choices: [
        { id: "a", text: "لترى تغيّر loading وfetchpriority" },
        { id: "b", text: "لتغيير الشعار" },
        { id: "c", text: "لاختبار الـ router" },
        { id: "d", text: "لقياس الذاكرة" },
      ],
      explanation: "priority يضبط loading إلى eager وfetchpriority إلى high على الوسم.",
    }
  ],
};
