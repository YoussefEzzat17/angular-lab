import type { ArabicQuizBank } from './arabic-quizzes';

export const ERROR_HANDLING_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "ما مشكلة طلب يفشل ولا يعالجه أحد؟",
      choices: [
        { id: "a", text: "لا شيء، Angular يصلحه" },
        { id: "b", text: "قد يبقى المستخدم بصفحة عالقة بلا تفسير" },
        { id: "c", text: "يعيد المتصفح التشغيل" },
        { id: "d", text: "يُحذف الخادم" },
      ],
      explanation: "بلا معالجة قد لا تنتهي حالة التحميل، ولا يعرف المستخدم ماذا يفعل.",
    },
    {
      prompt: "أي مما يلي ينتمي لشبكات الأمان الثلاث؟",
      choices: [
        { id: "a", text: "التقاط قريب من السبب" },
        { id: "b", text: "إظهار حالة واضحة للمستخدم" },
        { id: "c", text: "معالج عام" },
        { id: "d", text: "إخفاء كل خطأ" },
      ],
      explanation: "قريب ومتوسط وبعيد: استعد قرب المصدر، أخبر المستخدم، وسجّل ما نفذ.",
    },
    {
      prompt: "أي أداة تلتقط خطأ داخل Observable؟",
      choices: [
        { id: "a", text: "try/catch فقط" },
        { id: "b", text: "catchError في الـ pipe" },
        { id: "c", text: "console.log" },
        { id: "d", text: "ngOnInit" },
      ],
      explanation: "try/catch لا يلتقط خطأ يحدث لاحقًا داخل التيار. catchError أداة RxJS.",
    },
    {
      prompt: "ماذا يفعل retry({ count: 2 })؟",
      choices: [
        { id: "a", text: "يعيد المحاولة حتى مرتين إضافيتين عند فشل التيار" },
        { id: "b", text: "يشغّل طلبين معًا" },
        { id: "c", text: "ينتظر ثانيتين" },
        { id: "d", text: "يلغي الطلب" },
      ],
      explanation: "يعيد الاشتراك بعد خطأ حتى العدد الذي تعطيه.",
    },
    {
      prompt: "كتلة catch فارغة طريقة جيدة لتجنب أخطاء مزعجة.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "تخفي الفشل عن المستخدمين وعنك. استعدِ، أو أظهر رسالة، أو بلّغ.",
    },
    {
      prompt: "ماذا يعطي catchError مع of(savedData) للمستخدم؟",
      choices: [
        { id: "a", text: "صفحة خطأ" },
        { id: "b", text: "شيئًا مفيدًا بدل الفشل" },
        { id: "c", text: "طلبًا جديدًا" },
        { id: "d", text: "لا شيء" },
      ],
      explanation: "يستمر التيار بقيمة بديلة.",
    },
    {
      prompt: "ما هو ErrorHandler؟",
      choices: [
        { id: "a", text: "service يستلم كل خطأ لم يلتقطه شيء آخر" },
        { id: "b", text: "component" },
        { id: "c", text: "pipe" },
        { id: "d", text: "مسار" },
      ],
      explanation: "افتراضيًا يسجّل في وحدة التحكم. يمكنك استبداله للتسجيل عن بُعد وإخبار المستخدم.",
    },
    {
      prompt: "كيف تستبدل ErrorHandler الافتراضي؟",
      choices: [
        { id: "a", text: "لا يمكن استبداله" },
        { id: "b", text: "قدّم صنفك بـ { provide: ErrorHandler, useClass: ... }" },
        { id: "c", text: "عدّل angular.json" },
        { id: "d", text: "احذف وحدة التحكم" },
      ],
      explanation: "سجّل صنفك في مزوّدات إعداد التطبيق.",
    },
    {
      prompt: "ماذا يفعل provideBrowserGlobalErrorListeners()؟",
      choices: [
        { id: "a", text: "يرسل أخطاء خارج Angular لنفس معالجة الأخطاء" },
        { id: "b", text: "يخفي كل الأخطاء" },
        { id: "c", text: "يشغّل الـ router" },
        { id: "d", text: "يمسح الذاكرة المؤقتة" },
      ],
      explanation: "يستمع لأخطاء مستوى المتصفح ويمرّرها إلى ErrorHandler.",
    },
    {
      prompt: "ما الذي يجعل رسالة خطأ جيدة للمستخدمين؟",
      choices: [
        { id: "a", text: "نص الخطأ التقني الخام" },
        { id: "b", text: "ما حدث، وأن شيئًا لم يُفقد، وماذا يفعل لاحقًا" },
        { id: "c", text: "صفحة فارغة" },
        { id: "d", text: "لون أحمر فقط" },
      ],
      explanation: "كن واضحًا ولطيفًا، وقدّم طريقًا للأمام مثل زر إعادة المحاولة.",
    },
    {
      prompt: "أي سمة تساعد قارئات الشاشة على إعلان خطأ جديد؟",
      choices: [
        { id: "a", text: "role=\"alert\"" },
        { id: "b", text: "tabindex=\"5\"" },
        { id: "c", text: "alt=\"\"" },
        { id: "d", text: "download" },
      ],
      explanation: "role=\"alert\" تجعل البرمجيات المساعدة تعلن الرسالة عند ظهورها.",
    },
    {
      prompt: "كل طلب يجب أن يملك حالات تحميل وخطأ وبيانات.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "إظهار الثلاث يعني أن الصفحة لا تبدو عالقة أو فارغة.",
    }
  ],
};
