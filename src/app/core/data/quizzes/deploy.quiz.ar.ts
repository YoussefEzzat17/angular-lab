import type { ArabicQuizBank } from './arabic-quizzes';

export const DEPLOY_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "ماذا يفعل ng build؟",
      choices: [
        { id: "a", text: "يشغّل خادمًا مؤقتًا لك أثناء العمل" },
        { id: "b", text: "يحوّل المشروع إلى ملفات عادية يستطيع المستضيف تقديمها" },
        { id: "c", text: "يشغّل اختبارات الوحدة" },
        { id: "d", text: "ينشئ component جديدًا" },
      ],
      explanation: "يكتب ng build ملفات HTML وJavaScript وCSS الجاهزة داخل مجلد dist. هذه الملفات هي ما تضعه على المستضيف.",
    },
    {
      prompt: "ng serve هو الطريقة الصحيحة ليستخدم الزوار تطبيقك في الإنتاج.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "يعيد ng serve البناء عند كل حفظ، ويبقي الملفات في الذاكرة، ولا يستجيب إلا على جهازك. الزوار يحتاجون بناءً على مستضيف يعمل دائمًا.",
    },
    {
      prompt: "لمشروع اسمه my-app، أين توجد الملفات التي ينزّلها الزائر بعد ng build؟",
      choices: [
        { id: "a", text: "src/app/" },
        { id: "b", text: "dist/my-app/browser/" },
        { id: "c", text: "node_modules/.bin/" },
        { id: "d", text: "public/" },
      ],
      explanation: "مجلد browser داخل dist يحوي كل ما ينزّله الزائر. أما مجلد server بجانبه، إن وُجد، فلخادم Node فقط.",
    },
    {
      prompt: "لماذا يحمل الملف المبني اسمًا مثل main-4F2A9C1B.js فيه بصمة؟",
      choices: [
        { id: "a", text: "ليصعب العثور على الملف" },
        { id: "b", text: "الملف المتغيّر يأخذ اسمًا جديدًا، فيمكن تخزين الملفات غير المتغيّرة مدة طويلة" },
        { id: "c", text: "كل مستضيف يطلب ذلك" },
        { id: "d", text: "لحساب عدد مرات التنزيل" },
      ],
      explanation: "لا يتغيّر الاسم إلا حين يتغيّر المحتوى. يستطيع المتصفح الاحتفاظ بملف لم يتغيّر سنة كاملة، ويظل يلتقط أي نشر جديد.",
    },
    {
      prompt: "أي ملف مبني يحتفظ بالاسم نفسه ويجب ألا يُخزَّن مدة طويلة؟",
      choices: [
        { id: "a", text: "main-….js" },
        { id: "b", text: "chunk-….js" },
        { id: "c", text: "index.html" },
        { id: "d", text: "styles-….css" },
      ],
      explanation: "يذكر index.html أسماء كل الملفات الأخرى. لو احتفظ المتصفح بنسخة قديمة منه لما عرف أبدًا بالأسماء الجديدة.",
    },
    {
      prompt: "عليك رفع node_modules إلى المستضيف، وإلا لن يعمل التطبيق.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "يضع البناء الكود الذي يحتاجه تطبيقك في ملفاته الخاصة. أما node_modules وsrc فلازمان للبناء فقط.",
    },
    {
      prompt: "رابط /about يعمل داخل تطبيقك، لكن تحديث الصفحة يعطي 404 من المستضيف. لماذا؟",
      choices: [
        { id: "a", text: "المكوّن About معطّل" },
        { id: "b", text: "المستضيف يبحث عن ملف اسمه about، والـ router لا يعمل إلا بعد تحميل index.html" },
        { id: "c", text: "Angular لا يدعم المسارات في الإنتاج" },
        { id: "d", text: "ذاكرة المتصفح المؤقتة ممتلئة" },
      ],
      explanation: "داخل التطبيق يرسم الـ router الصفحة دون سؤال المستضيف. أما التحديث فيطلب من المستضيف /about، وهو ليس ملفًا.",
    },
    {
      prompt: "ما الذي يصلح الـ 404 عند التحديث؟",
      choices: [
        { id: "a", text: "نقل الملفات إلى src/" },
        { id: "b", text: "قاعدة rewrite ترسل index.html حين لا يطابق أي ملف" },
        { id: "c", text: "إيقاف الـ router" },
        { id: "d", text: "تشغيل ng serve على المستضيف" },
      ],
      explanation: "مع الـ fallback يرسل المستضيف index.html لأي عنوان غير معروف. فيبدأ Angular ويقرأ العنوان ويرسم الصفحة الصحيحة.",
    },
    {
      prompt: "تُفحص قواعد rewrite من الأعلى وأول تطابق ينتصر. أين تُوضع القاعدة الشاملة إلى index.html؟",
      choices: [
        { id: "a", text: "أولًا حتى لا يفوتها شيء" },
        { id: "b", text: "أخيرًا، بعد القواعد المحددة مثل /api" },
        { id: "c", text: "في أي مكان، الترتيب لا يهم" },
        { id: "d", text: "لا حاجة إليها" },
      ],
      explanation: "القاعدة الشاملة إذا وُضعت أولًا تلتقط أيضًا نداءات الـ API، فتأخذ index.html بدل البيانات.",
    },
    {
      prompt: "موقع مشروعك يُقدَّم من https://user.github.io/my-app/. أي خيار بناء يصلح مسارات الملفات؟",
      choices: [
        { id: "a", text: "ng build --base-href /my-app/" },
        { id: "b", text: "ng build --watch" },
        { id: "c", text: "ng build --output-hashing none" },
        { id: "d", text: "ng build --localize" },
      ],
      explanation: "الـ base href يخبر التطبيق أين يعيش. بدونه تشير الملفات والروابط إلى جذر النطاق.",
    },
    {
      prompt: "أين يوضع مفتاح API خاص يستطيع سحب أموال؟",
      choices: [
        { id: "a", text: "في environment.ts" },
        { id: "b", text: "على خادم تتحكم به، ويناديه المتصفح" },
        { id: "c", text: "في تعليق داخل الكود" },
        { id: "d", text: "في index.html" },
      ],
      explanation: "كل ما في الـ bundle ينزّله كل زائر. السر يبقى على خادم، والمتصفح يسأل الخادم فقط.",
    },
    {
      prompt: "معرّف عميل تسجيل الدخول بحساب Google (client ID) داخل environment.ts سرّ مسرَّب.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "معرّف العميل صُنع ليكون عامًا. يسمّي تطبيقك ولا يستطيع فعل شيء وحده، بخلاف المفتاح الخاص.",
    },
    {
      prompt: "أي مما يلي مكانه ملفات environment؟ (اختر كل ما ينطبق)",
      choices: [
        { id: "a", text: "عنوان API يختلف بين التطوير والإنتاج" },
        { id: "b", text: "علامة مثل production: true" },
        { id: "c", text: "كلمة مرور قاعدة البيانات" },
        { id: "d", text: "مفتاح دفع خاص" },
      ],
      explanation: "ملفات environment تحمل القيم التي تتغيّر بين البناءات. وهي تنتهي داخل الـ bundle، فلا تدخلها كلمات المرور ولا المفاتيح الخاصة.",
    },
    {
      prompt: "ماذا يجهّز ng generate environments؟",
      choices: [
        { id: "a", text: "ملفي environment.ts وenvironment.development.ts، مع استبدال ملف التطوير في ng serve" },
        { id: "b", text: "حساب مستضيف جديد" },
        { id: "c", text: "صورة Docker للتطبيق" },
        { id: "d", text: "قاعدة rewrite لـ index.html" },
      ],
      explanation: "بناء الإنتاج يستخدم environment.ts. وإعداد التطوير يستبدله بـ environment.development.ts.",
    },
  ],
};
