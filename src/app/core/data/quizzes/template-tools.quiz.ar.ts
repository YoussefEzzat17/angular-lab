import type { ArabicQuizBank } from './arabic-quizzes';

export const TEMPLATE_TOOLS_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "لماذا يوجد ng-container؟",
      choices: [
        { id: "a", text: "لتنسيق النص" },
        { id: "b", text: "لتجميع عناصر دون إضافة عنصر إضافي للصفحة" },
        { id: "c", text: "لجلب بيانات" },
        { id: "d", text: "للتوجيه (routing)" },
      ],
      explanation: "ng-container غير مرئي في HTML النهائي، فيجمّع أو يستضيف منطقًا بلا وسم إضافي.",
    },
    {
      prompt: "مع كتل @if و@for، هل تحتاج عنصر غلاف لتطبيق الكتلة على مجموعة عناصر؟",
      choices: [
        { id: "a", text: "نعم، div دائمًا" },
        { id: "b", text: "لا، الكتل نفسها لا تضيف عنصرًا" },
        { id: "c", text: "نعم، ng-container دائمًا" },
        { id: "d", text: "فقط داخل الجداول" },
      ],
      explanation: "@if و@for ليستا عنصرين فلا تضيفان غلافًا. ng-container لتعليق directive مثل ngTemplateOutlet على مجموعة.",
    },
    {
      prompt: "ng-container يظهر في HTML النهائي كوسم.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "Angular يعرض أبناءه فقط. الحاوية نفسها لا تترك عنصرًا.",
    },
    {
      prompt: "ماذا يفعل ng-template بمفرده؟",
      choices: [
        { id: "a", text: "يعرض محتواه فورًا" },
        { id: "b", text: "لا يظهر شيء حتى يعرضه شيء ما" },
        { id: "c", text: "يحذف الصفحة" },
        { id: "d", text: "ينشئ component" },
      ],
      explanation: "ng-template وصفة. يُعرض فقط عندما تطلب ذلك، مثلًا بـ ngTemplateOutlet.",
    },
    {
      prompt: "كيف تعطي ng-template اسمًا للإشارة إليه؟",
      choices: [
        { id: "a", text: "صنف CSS" },
        { id: "b", text: "متغير مرجع قالب، مثل #card" },
        { id: "c", text: "سمة id فقط" },
        { id: "d", text: "selector" },
      ],
      explanation: "اكتب #card على ng-template واستخدم card في مكان آخر في الـ template.",
    },
    {
      prompt: "كيف يُستخدم @let؟",
      choices: [
        { id: "a", text: "let total = price * qty" },
        { id: "b", text: "$let total" },
        { id: "c", text: "@let total = price * qty;" },
        { id: "d", text: "@var total = 1" },
      ],
      explanation: "@let يصرّح بمتغير للقراءة فقط في الـ template يمكنك إعادة استخدامه.",
    },
    {
      prompt: "يمكن استخدام متغير @let قبل التصريح به في أي مكان بالـ template.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "يتاح فقط بعد سطر التصريح، في نفس العرض أو عرض متداخل.",
    },
    {
      prompt: "لماذا يفيد @let؟",
      choices: [
        { id: "a", text: "يشغّل كودًا على الخادم" },
        { id: "b", text: "يحفظ قيمة محسوبة فلا تكرر التعبير" },
        { id: "c", text: "يصرّح عن component" },
        { id: "d", text: "ينشئ مسارًا" },
      ],
      explanation: "تحسب مرة وتعيد استخدام القيمة. كما يفك signal أو قيمة async مرة واحدة.",
    },
    {
      prompt: "ماذا يفعل ngTemplateOutlet؟",
      choices: [
        { id: "a", text: "ينزّل ملفًا" },
        { id: "b", text: "يعرض قالبًا في ذلك الموضع" },
        { id: "c", text: "ينشئ مسارًا" },
        { id: "d", text: "ينسّق الصفحة" },
      ],
      explanation: "الـ directive يضع الـ ng-template المعطى في الصفحة عند موضع الـ outlet.",
    },
    {
      prompt: "كيف تمرّر بيانات إلى قالب مستخدم مع ngTemplateOutlet؟",
      choices: [
        { id: "a", text: "بوسيط مسار" },
        { id: "b", text: "بـ output()" },
        { id: "c", text: "بمدخل ngTemplateOutletContext" },
        { id: "d", text: "لا تستطيع" },
      ],
      explanation: "كائن السياق يوفّر متغيرات يقرأها القالب بـ let-name=\"key\".",
    },
    {
      prompt: "أي أسباب جيدة لإعادة استخدام قالب مع outlet؟",
      choices: [
        { id: "a", text: "نفس الوسم مطلوب في عدة مواضع" },
        { id: "b", text: "المستدعي يريد تحديد شكل العناصر" },
        { id: "c", text: "تريد تجنب النسخ واللصق" },
        { id: "d", text: "تريد تجنب HTML" },
      ],
      explanation: "القالب قطعة وسم قابلة لإعادة الاستخدام. يمكن للمستدعين حتى تمرير قالبهم.",
    },
    {
      prompt: "في جدول عربة Try It، لماذا يُرسم قالب الصف داخل ng-container؟",
      choices: [
        { id: "a", text: "لتنسيق الصفوف" },
        { id: "b", text: "حتى لا يجلس عنصر إضافي بين الصف وخلاياه" },
        { id: "c", text: "لاستدعاء service" },
        { id: "d", text: "لإضافة توجيه" },
      ],
      explanation: "صف الجدول قد يحتوي خلايا فقط. ng-container لا يترك عنصرًا، فيبقى الوسم صالحًا.",
    }
  ],
};
