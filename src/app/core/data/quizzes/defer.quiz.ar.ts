import type { ArabicQuizBank } from './arabic-quizzes';

export const DEFER_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "لماذا يوجد @defer؟",
      choices: [
        { id: "a", text: "لتحميل جزء من الـ template وكوده لاحقًا بدل التحميل الأول" },
        { id: "b", text: "لتشغيل دالة بعد تحميل الصفحة" },
        { id: "c", text: "لتأخير كل طلب HTTP ثوانٍ" },
        { id: "d", text: "لاستبدال المسارات الكسولة" },
      ],
      explanation: "كتلة @defer تُبقي محتواها خارج التحميل الأول وتجلبه عند إطلاق المحفّز. تعمل على جزء من الصفحة فتكمل المسارات الكسولة لا تستبدلها.",
    },
    {
      prompt: "أي كتلة تُعرض أثناء تنزيل الكود المؤجّل؟",
      choices: [
        { id: "a", text: "@placeholder" },
        { id: "b", text: "@loading" },
        { id: "c", text: "@error" },
        { id: "d", text: "كتلة @defer نفسها" },
      ],
      explanation: "@loading تغطي الوقت بين إطلاق المحفّز ووصول الكود. @placeholder قبل المحفّز، و@error إن فشل التنزيل.",
    },
    {
      prompt: "أي كتلة تُعرض قبل إطلاق المحفّز؟",
      choices: [
        { id: "a", text: "@loading" },
        { id: "b", text: "@error" },
        { id: "c", text: "@placeholder" },
        { id: "d", text: "لا شيء: المنطقة تبقى فارغة" },
      ],
      explanation: "@placeholder جزء من التحميل الأول ويملأ الفراغ حتى يأخذ المحتوى المؤجّل مكانه.",
    },
    {
      prompt: "بعد أن تحمّل كتلة @defer محتواها، يبقى محمّلًا ولا يعود للـ placeholder.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "الكتلة المؤجّلة تُطلق مرة واحدة. بعدها يبقى محتواها طالما العرض موجود.",
    },
    {
      prompt: "أي محفّز تستخدمه كتلة @defer إن لم تعطِ واحدًا؟",
      choices: [
        { id: "a", text: "on immediate" },
        { id: "b", text: "on idle" },
        { id: "c", text: "on viewport" },
        { id: "d", text: "on interaction" },
      ],
      explanation: "الافتراضي on idle: يبدأ Angular التحميل عندما لا يكون للمتصفح عمل آخر.",
    },
    {
      prompt: "محرّر ثقيل يجب أن يُحمَّل فقط عند نقر زر. أي محفّز يناسب؟",
      choices: [
        { id: "a", text: "on interaction" },
        { id: "b", text: "on timer(5s)" },
        { id: "c", text: "on immediate" },
        { id: "d", text: "on idle" },
      ],
      explanation: "on interaction ينتظر نقرة أو ضغط مفتاح على الـ placeholder، فيُنزَّل المحرّر لمن يريده فقط.",
    },
    {
      prompt: "أي من هذه محفّزات @defer حقيقية؟ اختر كل ما ينطبق.",
      choices: [
        { id: "a", text: "on viewport" },
        { id: "b", text: "on hover" },
        { id: "c", text: "on timer(5s)" },
        { id: "d", text: "on scroll" },
      ],
      explanation: "on viewport وon hover وon timer محفّزات حقيقية. لا يوجد on scroll؛ on viewport يغطي \"عند الدخول إلى منطقة العرض\".",
    },
    {
      prompt: "ماذا يضيف prefetch on hover إلى @defer (on interaction; prefetch on hover)؟",
      choices: [
        { id: "a", text: "يظهر المحتوى فور مرور المؤشر فوق الـ placeholder" },
        { id: "b", text: "يُنزَّل الكود عند المرور، فيظهر فورًا عند النقر" },
        { id: "c", text: "يُحمَّل المحتوى مرتين" },
        { id: "d", text: "يُخفى الـ placeholder" },
      ],
      explanation: "prefetch ينزّل الكود بمحفّزه دون إظهار شيء. المحتوى يظهر عند المحفّز الرئيسي والكود يكون جاهزًا.",
    },
    {
      prompt: "أي استخدام سيئ لـ @defer؟",
      choices: [
        { id: "a", text: "تأجيل قسم تعليقات أسفل الصفحة" },
        { id: "b", text: "تأجيل مخطط خلف زر \"أظهر المخطط\"" },
        { id: "c", text: "تأجيل المحتوى الرئيسي في الأعلى الذي يراه كل زائر أولًا" },
        { id: "d", text: "تأجيل لوحة إدارة نادرة الاستخدام" },
      ],
      explanation: "ما يراه الناس فورًا ينتمي للتحميل الأول. تأجيله يؤخر المحتوى الرئيسي.",
    },
    {
      prompt: "ما الذي يجب أن يكون صحيحًا ليقسّم @defer مكوّنًا إلى حزمة خاصة؟",
      choices: [
        { id: "a", text: "مستقل وغير مستخدم خارج كتل @defer في نفس الملف" },
        { id: "b", text: "مُصرَّح عنه في NgModule" },
        { id: "c", text: "يُقرأ بـ viewChild" },
        { id: "d", text: "له اكتشاف تغيير OnPush" },
      ],
      explanation: "فقط المكوّنات والـ directives والـ pipes المستقلة يمكن تأجيلها، واستخدام واحد خارج @defer أو قراءته بـ viewChild يعيده إلى الحزمة الرئيسية.",
    }
  ],
};
