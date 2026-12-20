import type { ArabicQuizBank } from './arabic-quizzes';

export const READING_ERRORS_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "تعرض الطرفية اثني عشر خطأ. أيها تقرأ أولًا؟",
      choices: [
        { id: "a", text: "الأخير، لأنه الأحدث" },
        { id: "b", text: "الأول، لأنه كثيرًا ما يسبب الباقي" },
        { id: "c", text: "الأقصر" },
        { id: "d", text: "أيها، فالترتيب لا يهم" },
      ],
      explanation: "خطأ واحد، مثل import ناقص، يجعل كل سطر يعتمد عليه يفشل أيضًا. وإصلاح الخطأ الأول يمسح كثيرًا من الباقي غالبًا.",
    },
    {
      prompt: "في  src/app/order-card.ts:14:22  ماذا يعني 14 و22؟",
      choices: [
        { id: "a", text: "كود الخطأ وعدد الأخطاء" },
        { id: "b", text: "السطر والعمود في ذلك الملف" },
        { id: "c", text: "إصدارا Angular وTypeScript" },
        { id: "d", text: "وقت حدوث الخطأ" },
      ],
      explanation: "صيغة file:line:column هي الطريقة المعتادة التي تشير بها الأدوات إلى موضع في كودك. وتفتحه أغلب المحررات حين تضغط عليه.",
    },
    {
      prompt: "كثير من الأخطاء فيه تلميح، مثل Did you mean 'title'?، يذكر الإصلاح غالبًا.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "يقترح TypeScript وAngular كثيرًا أقرب اسم أو الـ import الناقص. اقرأ الرسالة كلها قبل أن تبحث.",
    },
    {
      prompt: "TS2551: Property 'nmae' does not exist on type 'User'. Did you mean 'name'? ما أفضل إصلاح؟",
      choices: [
        { id: "a", text: "أضف nmae إلى الواجهة User" },
        { id: "b", text: "صحّح الخطأ الإملائي إلى name" },
        { id: "c", text: "ضع // @ts-ignore فوق السطر" },
        { id: "d", text: "غيّر نوع المتغير إلى any" },
      ],
      explanation: "النوع صحيح والخطأ إملائي في الكود. أما الخيارات الأخرى فتُبقي الـ bug وتحذف التحذير.",
    },
    {
      prompt: "NG8001: 'app-order-card' is not a known element. ما الإصلاح المعتاد؟",
      choices: [
        { id: "a", text: "أضف OrderCard إلى imports المكوّن الذي يستخدمه قالبه" },
        { id: "b", text: "أضف CUSTOM_ELEMENTS_SCHEMA" },
        { id: "c", text: "غيّر الوسم إلى div" },
        { id: "d", text: "أعد تشغيل خادم التطوير" },
      ],
      explanation: "مكوّن standalone لا يعرف إلا ما في imports الخاصة به. أما الـ schema فيُسكت الخطأ ويعرض وسمًا فارغًا.",
    },
    {
      prompt: "أي خطأ يعني أن pipe مستخدم في قالب لم يستورده؟",
      choices: [
        { id: "a", text: "NG8004: No pipe found with name" },
        { id: "b", text: "TS2322: Type is not assignable" },
        { id: "c", text: "NG0100: ExpressionChangedAfterItHasBeenChecked" },
        { id: "d", text: "NG04002: Cannot match any routes" },
      ],
      explanation: "يأتي NG8004 من الـ template compiler. وحين تُترجم القوالب في المتصفح تظهر المشكلة نفسها كـ NG0302.",
    },
    {
      prompt: "حين تُترجم القوالب في المتصفح، يُبلَّغ عن العنصر غير المعروف بـ NG0304 بدل NG8001.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "يبلّغ البناء بأكواد NG8، ويبلّغ وقت التشغيل بأكواد NG03 عن مشكلات القوالب نفسها. والرسالة والإصلاح واحد.",
    },
    {
      prompt: "NG0201: No provider found for `BookApi`. ما الناقص؟",
      choices: [
        { id: "a", text: "استيراد BookApi في أعلى الملف" },
        { id: "b", text: "providedIn: 'root' في @Injectable الخاص بـ BookApi" },
        { id: "c", text: "خادم يجيب الطلب" },
        { id: "d", text: "الـ decorator المسمى @Injectable على المكوّن" },
      ],
      explanation: "طلب شيءٌ BookApi من الـ injector ولا شيء يوفّره. و @Injectable بلا providedIn لا يسجّل شيئًا: أما providedIn: 'root' (أو إدخال في providers) فيسجّل.",
    },
    {
      prompt: "TypeError: Cannot read properties of undefined (reading 'name'). ماذا يخبرك؟",
      choices: [
        { id: "a", text: "اسم الخاصية مكتوب خطأ في الواجهة" },
        { id: "b", text: "قرأ الكود .name من شيء قيمته undefined، وغالبًا بيانات لم تصل بعد" },
        { id: "c", text: "أعاد الخادم 404" },
        { id: "d", text: "Angular غير مثبّت" },
      ],
      explanation: "القيمة قبل .name كانت undefined. احمها بـ @if أو بـ ?.، أو تأكد أن لها قيمة قبل قراءتها.",
    },
    {
      prompt: "في الـ stack trace، أي سطر تنظر إليه أولًا؟",
      choices: [
        { id: "a", text: "السطر الأخير" },
        { id: "b", text: "أول سطر يذكر ملفًا من ملفاتك" },
        { id: "c", text: "أي سطر من core.mjs" },
        { id: "d", text: "السطر الأطول" },
      ],
      explanation: "يعرض الـ stack الاستدعاءات التي أدت إلى الخطأ، الأحدث أولًا. ونادرًا ما يكون الخطأ في أسطر المكتبات، بل في أول ملف من ملفاتك.",
    },
    {
      prompt: "لا يظهر NG0100 ExpressionChangedAfterItHasBeenCheckedError في بناء الإنتاج، إذن المشكلة اختفت هناك.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "الفحص يعمل في وضع التطوير فقط. وما زالت القيمة تتغير متأخرة في الإنتاج، فأصلح السبب.",
    },
    {
      prompt: "فشل طلب بـ status يساوي 401. ماذا يعني على الأرجح؟",
      choices: [
        { id: "a", text: "العنوان غير موجود" },
        { id: "b", text: "تعطّل الخادم" },
        { id: "c", text: "لا يعرف الخادم من أنت: لم تسجّل الدخول، أو انتهت الجلسة" },
        { id: "d", text: "المتصفح غير متصل" },
      ],
      explanation: "401 عن هويتك. و403 عمّا يُسمح لك به، و404 عن العنوان، و500 عن الخادم.",
    },
    {
      prompt: "فشل طلب بـ status يساوي 0 وUnknown Error. أين تنظر أولًا؟",
      choices: [
        { id: "a", text: "خدمة الاختبارات" },
        { id: "b", text: "هل الخادم يعمل، والعنوان، والـ console بحثًا عن رسالة CORS" },
        { id: "c", text: "ملف CSS الخاص بالصفحة" },
        { id: "d", text: "إصدار Angular" },
      ],
      explanation: "الـ status صفر يعني أنه لم يصل أي رد HTTP إلى التطبيق أصلًا: الخادم متوقف، أو الـ URL خاطئ، أو أنت غير متصل، أو حجبه CORS.",
    },
    {
      prompt: "ما الذي يجعل طلب المساعدة أنفع ما يكون؟",
      choices: [
        { id: "a", text: "صورة للشاشة" },
        { id: "b", text: "عبارة \"لا يعمل\" والمشروع كله" },
        { id: "c", text: "الخطأ كاملًا كنص، وما توقعته، وما حدث، وأصغر كود يُظهره" },
        { id: "d", text: "كود الخطأ فقط" },
      ],
      explanation: "النص يُقرأ ويُنسخ ويُبحث فيه. وقولك ماذا توقعت ومشاركة مثال صغير يسمحان لأحد بمساعدتك دون تخمين.",
    },
  ],
};
