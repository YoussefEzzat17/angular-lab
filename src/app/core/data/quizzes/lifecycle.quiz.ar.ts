import type { ArabicQuizBank } from './arabic-quizzes';

export const LIFECYCLE_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "أي خطاف يعمل مرة واحدة بعد ضبط المدخلات الأولى؟",
      choices: [
        { id: "a", text: "ngOnDestroy" },
        { id: "b", text: "ngOnInit" },
        { id: "c", text: "ngOnChanges" },
        { id: "d", text: "afterNextRender" },
      ],
      explanation: "ngOnInit يعمل مرة بعد أن يضبط Angular مدخلات الـ component لأول مرة.",
    },
    {
      prompt: "ما الترتيب الصحيح لهذه اللحظات؟",
      choices: [
        { id: "a", text: "تدمير، إنشاء، عرض" },
        { id: "b", text: "إنشاء، عرض، تدمير" },
        { id: "c", text: "عرض، إنشاء، تدمير" },
        { id: "d", text: "إنشاء، تدمير، عرض" },
      ],
      explanation: "يُنشأ الـ component ثم يُعرض ويُحدَّث أثناء حياته وأخيرًا يُدمَّر.",
    },
    {
      prompt: "عمل تبدأه في ngOnInit مثل مؤقّت يجب إيقافه عند تدمير الـ component.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "مؤقّت أو اشتراك يعيش بعد الـ component يستمر ويسرّب الذاكرة.",
    },
    {
      prompt: "أين تضع كود التنظيف؟",
      choices: [
        { id: "a", text: "في الـ constructor فقط" },
        { id: "b", text: "في ngOnDestroy أو رد DestroyRef" },
        { id: "c", text: "في الـ template" },
        { id: "d", text: "في angular.json" },
      ],
      explanation: "ngOnDestroy وDestroyRef.onDestroy يعملان قبل إزالة الـ component مباشرة.",
    },
    {
      prompt: "لماذا يُستخدم الـ constructor غالبًا لـ inject() وإعداد بسيط فقط؟",
      choices: [
        { id: "a", text: "أبطأ" },
        { id: "b", text: "المدخلات غير مضبوطة بعد، فمبكر جدًا للعمل الحقيقي" },
        { id: "c", text: "لا يصل إلى this" },
        { id: "d", text: "Angular يمنعه" },
      ],
      explanation: "المدخلات غير جاهزة في الـ constructor. ضع عمل البدء في ngOnInit.",
    },
    {
      prompt: "لماذا يوجد afterNextRender؟",
      choices: [
        { id: "a", text: "لتغيير المدخلات" },
        { id: "b", text: "لكود يحتاج DOM الحقيقي، مثل قياس عنصر" },
        { id: "c", text: "للتنظيف" },
        { id: "d", text: "للتوجيه" },
      ],
      explanation: "يعمل مرة بعد أن يرسم Angular الصفحة، وعندها يوجد DOM ويمكن قياسه.",
    },
    {
      prompt: "لماذا قد يفشل كود يلمس window أو عنصرًا في الـ constructor؟",
      choices: [
        { id: "a", text: "غير مسموح أبدًا" },
        { id: "b", text: "Angular يحجب window" },
        { id: "c", text: "قد لا يكون DOM جاهزًا، وعلى الخادم لا متصفح" },
        { id: "d", text: "TypeScript يمنعه" },
      ],
      explanation: "استخدم afterNextRender لعمل المتصفح فقط. لا يعمل على الخادم.",
    },
    {
      prompt: "أي طرق جيدة للتفاعل عند تغيّر مدخل؟",
      choices: [
        { id: "a", text: "computed() يقرأ المدخل" },
        { id: "b", text: "effect() يقرأ المدخل" },
        { id: "c", text: "ngOnChanges" },
        { id: "d", text: "إعادة تحميل الصفحة" },
      ],
      explanation: "computed() أو effect() يتفاعلان مع مدخلات signal. ngOnChanges أيضًا ما زال يعمل، للمدخلات الكلاسيكية ومدخلات signal.",
    },
    {
      prompt: "لقيمة تُحسب من مدخل، ما الأنسب؟",
      choices: [
        { id: "a", text: "effect() يضبط حقلًا" },
        { id: "b", text: "مؤقّت" },
        { id: "c", text: "computed()" },
        { id: "d", text: "ngOnDestroy" },
      ],
      explanation: "القيم المشتقة مكانها computed(). effect() للتأثيرات الجانبية مثل التسجيل أو الحفظ.",
    },
    {
      prompt: "ngOnChanges ما زال يعمل لمدخلات signal المُنشأة بـ input().",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "يعمل مع @Input المزيّن ومع مدخلات signal. الكود الجديد يفضّل computed() أو effect() لأنهما يقرآن المدخل مباشرة.",
    },
    {
      prompt: "تعرض ابنًا بـ @if. ماذا يحدث للابن عندما يصبح الشرط خاطئًا؟",
      choices: [
        { id: "a", text: "يُخفى لكنه ما زال حيًا" },
        { id: "b", text: "يُدمَّر ويعمل ngOnDestroy" },
        { id: "c", text: "يُوقَف مؤقتًا" },
        { id: "d", text: "لا شيء" },
      ],
      explanation: "@if يزيل الابن من الصفحة، فيدمّره Angular ويشغّل تنظيفه.",
    },
    {
      prompt: "عندما يصبح الشرط صحيحًا مجددًا، ماذا يحدث؟",
      choices: [
        { id: "a", text: "تعود النسخة القديمة بحالتها القديمة" },
        { id: "b", text: "تُنشأ نسخة جديدة تمامًا ويعمل ngOnInit مجددًا" },
        { id: "c", text: "لا شيء" },
        { id: "d", text: "يُرمى خطأ" },
      ],
      explanation: "نسخة جديدة، فتبدأ الحالة من الصفر.",
    }
  ],
};
