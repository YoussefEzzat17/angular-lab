import type { ArabicQuizBank } from './arabic-quizzes';

export const RESOURCE_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "ماذا تعطي resource() ليعرف متى يعيد التحميل؟",
      choices: [
        { id: "a", text: "دالة params تقرأ signals" },
        { id: "b", text: "مؤقّتًا بالمللي ثانية" },
        { id: "c", text: "Observable من المعرّفات" },
        { id: "d", text: "قائمة مدخلات الـ component" },
      ],
      explanation: "params دالة. أي signal تقرأه يُراقب، وعند تغيّره يعمل المحمّل مجددًا.",
    },
    {
      prompt: "ماذا يعيد محمّل resource()؟",
      choices: [
        { id: "a", text: "Promise بالقيمة" },
        { id: "b", text: "Observable بالقيمة" },
        { id: "c", text: "signal" },
        { id: "d", text: "القيمة نفسها فورًا" },
      ],
      explanation: "resource() يستخدم محمّلًا قائمًا على Promise. rxResource() هو الذي يستخدم Observable.",
    },
    {
      prompt: "أي مما يلي تقدّمه resource كـ signals؟ اختر كل ما ينطبق.",
      choices: [
        { id: "a", text: "value()" },
        { id: "b", text: "status()" },
        { id: "c", text: "isLoading()" },
        { id: "d", text: "error()" },
        { id: "e", text: "subscribe()" },
      ],
      explanation: "value وstatus وisLoading وerror كلها signals. subscribe() للـ Observables لا للموارد.",
    },
    {
      prompt: "إن تغيّرت params وطلب ما زال يعمل، تلغي الـ resource الطلب القديم.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "المحمّل يستلم abortSignal. عند وصول params أحدث تلغي الـ resource الطلب الجاري حتى لا تستبدل إجابة قديمة بطيئة الجديدة.",
    },
    {
      prompt: "دالة params تعيد undefined. ما حالة الـ resource؟",
      choices: [
        { id: "a", text: "'idle'" },
        { id: "b", text: "'loading'" },
        { id: "c", text: "'error'" },
        { id: "d", text: "'resolved'" },
      ],
      explanation: "مع params بقيمة undefined لا شيء للتحميل، فتبقى الـ resource في 'idle'. طريقة مفيدة لقول «انتظر حتى يُختار معرّف».",
    },
    {
      prompt: "resource حُلّت أصلًا. تستدعي reload(). ما status() أثناء الجلب؟",
      choices: [
        { id: "a", text: "'resolved'" },
        { id: "b", text: "'loading'" },
        { id: "c", text: "'reloading'" },
        { id: "d", text: "'idle'" },
      ],
      explanation: "'reloading' تعني جلب قيمة جديدة لنفس params بينما القيمة القديمة ما زالت متاحة. 'loading' للتحميل الأول أو params جديدة.",
    },
    {
      prompt: "تستدعي resource.set() بقيمة من عندك. ما الحالة؟",
      choices: [
        { id: "a", text: "'resolved'" },
        { id: "b", text: "'local'" },
        { id: "c", text: "'idle'" },
        { id: "d", text: "'reloading'" },
      ],
      explanation: "'local' تعلّم قيمة وُضعت يدويًا لا حمّلها المحمّل.",
    },
    {
      prompt: "من الآمن دائمًا قراءة value() بينما الـ resource في حالة الخطأ.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "في حالة الخطأ رمي قراءة value(). افحص hasValue() أو error() أولًا.",
    },
    {
      prompt: "أي دالة تأخذ دالة تعيد URL وتستخدم HttpClient تحتها؟",
      choices: [
        { id: "a", text: "resource()" },
        { id: "b", text: "rxResource()" },
        { id: "c", text: "httpResource()" },
        { id: "d", text: "toSignal()" },
      ],
      explanation: "httpResource تأخذ دالة URL، فهي أقصر طريق للتحميل بـ GET. ولأنها تستخدم HttpClient تعمل المقاطعات.",
    },
    {
      prompt: "أي خيار يأخذه rxResource() بدل loader؟",
      choices: [
        { id: "a", text: "stream" },
        { id: "b", text: "request" },
        { id: "c", text: "observe" },
        { id: "d", text: "source" },
      ],
      explanation: "rxResource تأخذ دالة stream تعيد Observable. resource() تأخذ loader يعيد Promise.",
    }
  ],
};
