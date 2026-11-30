import type { ArabicQuizBank } from './arabic-quizzes';

export const COMPONENTS_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "ما الأجزاء الثلاثة للـ component؟",
      choices: [
        { id: "a", text: "صنف TypeScript" },
        { id: "b", text: "template" },
        { id: "c", text: "جدول قاعدة بيانات" },
        { id: "d", text: "أنماط Styles" },
      ],
      explanation: "الـ component صنف (بيانات وسلوك)، وtemplate (HTML)، وأنماط (CSS)، يربطها مزيّن @Component.",
    },
    {
      prompt: "ماذا يفعل مزيّن @Component؟",
      choices: [
        { id: "a", text: "يحذف الصنف" },
        { id: "b", text: "يخبر Angular أن هذا الصنف component ويعطيه selector وtemplate وأنماطًا" },
        { id: "c", text: "يشغّل الاختبارات" },
        { id: "d", text: "يرسل طلبات HTTP" },
      ],
      explanation: "المزيّن هو البيانات الوصفية التي تحوّل صنفًا عاديًا إلى component.",
    },
    {
      prompt: "أين تسرد الـ components الأخرى التي يستخدمها الـ template؟",
      choices: [
        { id: "a", text: "داخل الـ template نفسه" },
        { id: "b", text: "في constructor الصنف" },
        { id: "c", text: "في مصفوفة imports داخل @Component" },
        { id: "d", text: "في package.json" },
      ],
      explanation: "الـ component المستقل يسمّي الـ components والـ directives والـ pipes التي يستخدمها في مصفوفة imports.",
    },
    {
      prompt: "يمكن للـ component استخدام template مكتوب في ملف .html منفصل عبر templateUrl.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "يمكنك كتابة الـ template داخلًا بـ template، أو في ملفه الخاص بـ templateUrl.",
    },
    {
      prompt: "ما هو الـ selector؟",
      choices: [
        { id: "a", text: "لون CSS" },
        { id: "b", text: "الاسم الذي تكتبه كوسم لاستخدام الـ component" },
        { id: "c", text: "مسار route" },
        { id: "d", text: "اسم pipe" },
      ],
      explanation: "مع selector: \"app-card\" تكتب <app-card /> في template آخر لإظهار ذلك الـ component.",
    },
    {
      prompt: "أي بادئة هي العرف المعتاد لـ selectors التطبيق؟",
      choices: [
        { id: "a", text: "ng-" },
        { id: "b", text: "بدون بادئة" },
        { id: "c", text: "app-" },
        { id: "d", text: "وسوم المتصفح" },
      ],
      explanation: "Angular يقترح بادئة مثل app- حتى لا تتعارض وسومك مع عناصر HTML الحقيقية.",
    },
    {
      prompt: "ماذا يحدث إن استخدمت وسم component ونسيت استيراده؟",
      choices: [
        { id: "a", text: "يعمل على أي حال" },
        { id: "b", text: "Angular يبلّغ أن العنصر غير معروف" },
        { id: "c", text: "الصفحة تظهر فارغة بلا رسالة" },
        { id: "d", text: "الـ CLI يصلحه" },
      ],
      explanation: "في component مستقل يعمل الوسم فقط إن كان الـ component في imports. بدونه يبلّغ Angular بعنصر غير معروف.",
    },
    {
      prompt: "افتراضيًا، هل تتسرّب أنماط الـ component إلى components أخرى؟",
      choices: [
        { id: "a", text: "نعم، كل نمط عام" },
        { id: "b", text: "لا، Angular يقيّدها بذلك الـ component" },
        { id: "c", text: "فقط لأصناف CSS" },
        { id: "d", text: "فقط في الإنتاج" },
      ],
      explanation: "عزل العرض مفعّل افتراضيًا، فقاعدة في أنماط component تؤثر فقط على template ذلك الـ component.",
    },
    {
      prompt: "أي selector ينمّط عنصر host الخاص بالـ component من داخل أنماطه؟",
      choices: [
        { id: "a", text: ".host" },
        { id: "b", text: "#self" },
        { id: "c", text: ":host" },
        { id: "d", text: "*" },
      ],
      explanation: ":host يستهدف العنصر الذي يحمل وسم الـ component، مثل <app-card>.",
    },
    {
      prompt: "أي مما يلي صحيح عن ViewEncapsulation؟",
      choices: [
        { id: "a", text: "Emulated هو الافتراضي" },
        { id: "b", text: "None يجعل الأنماط عامة" },
        { id: "c", text: "يغيّر البيانات في الصنف" },
        { id: "d", text: "ShadowDom يستخدم shadow DOM للمتصفح" },
      ],
      explanation: "Emulated (الافتراضي) يعزل بسمات، None يجعل الأنماط عامة، وShadowDom يستخدم shadow DOM الحقيقي.",
    },
    {
      prompt: "يمكنك تمرير بيانات مختلفة لكل استخدام لنفس الـ component.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "كل استخدام نسخة مستقلة. مع input() يمكن لكل واحدة استقبال قيم مختلفة.",
    },
    {
      prompt: "أي أمر ينشئ ملفات component جديد؟",
      choices: [
        { id: "a", text: "ng serve card" },
        { id: "b", text: "ng build card" },
        { id: "c", text: "ng generate component card" },
        { id: "d", text: "ng test card" },
      ],
      explanation: "ng generate component ينشئ الصنف والـ template والأنماط وملف اختبار.",
    }
  ],
};
