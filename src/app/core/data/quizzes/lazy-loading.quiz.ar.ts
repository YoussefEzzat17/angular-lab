import type { ArabicQuizBank } from './arabic-quizzes';

export const LAZY_LOADING_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "أي خاصية مسار تحمّل component مستقلًا كسولًا؟",
      choices: [
        { id: "a", text: "loadComponent" },
        { id: "b", text: "lazy" },
        { id: "c", text: "import" },
        { id: "d", text: "component" },
      ],
      explanation: "loadComponent تأخذ دالة تستورد الـ component ديناميكيًا. component حريص لأن الصنف يُحزم مع إعداد المسار.",
    },
    {
      prompt: "ماذا يفعل loadComponent: () => import(\"./x\").then(m => m.X)؟",
      choices: [
        { id: "a", text: "يضع X في حزمة خاصة تُنزَّل عند أول مطابقة للمسار" },
        { id: "b", text: "يستورد X وقت البناء ويشغّله لاحقًا" },
        { id: "c", text: "يرسم X على الخادم فقط" },
        { id: "d", text: "يشغّل X قبل بدء التطبيق" },
      ],
      explanation: "الاستيراد الديناميكي يخبر المجمّع بتقسيم X لحزمة منفصلة. المتصفح يجلبها أول مرة يُحتاج المسار.",
    },
    {
      prompt: "أي خاصية مسار تحمّل مجموعة كاملة من مسارات الأبناء كسولًا؟",
      choices: [
        { id: "a", text: "loadChildren" },
        { id: "b", text: "loadComponent" },
        { id: "c", text: "canLoad" },
        { id: "d", text: "resolve" },
      ],
      explanation: "loadChildren يحمّل مصفوفة مسارات عند الطلب. loadComponent لمكوّن واحد، وcanLoad وresolve لأدوار مختلفة.",
    },
    {
      prompt: "ما الأثر الرئيسي للتحميل الكسول على الحزمة الابتدائية؟",
      choices: [
        { id: "a", text: "تصبح أصغر فيصبح التحميل الأول أسرع" },
        { id: "b", text: "تصبح أكبر" },
        { id: "c", text: "لا أثر" },
        { id: "d", text: "يكسر التوجيه" },
      ],
      explanation: "كود المسارات التي لم يزرها المستخدم بعد يُبقى خارج التنزيل الأول فيسرّع الرسم الأول.",
    },
    {
      prompt: "الكود المحمّل كسولًا ما زال داخل نفس ملف JavaScript للحزمة الرئيسية.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "الاستيراد الديناميكي ينشئ ملف حزمة منفصلًا، فالكود ليس في الحزمة الرئيسية.",
    },
    {
      prompt: "أي أمر يبني التطبيق ويسرد كل حزمة مع حجمها؟",
      choices: [
        { id: "a", text: "ng build" },
        { id: "b", text: "ng serve فقط" },
        { id: "c", text: "npm test" },
        { id: "d", text: "git log" },
      ],
      explanation: "ng build يكتب المخرجات ويطبع حجم كل حزمة وحزمة كسولة، وهي أسرع مقارنة للبناءات.",
    },
    {
      prompt: "أي استراتيجية تحميل مسبق مدمجة تنزّل كل مسار كسول في الخلفية بعد بدء التطبيق؟",
      choices: [
        { id: "a", text: "PreloadAllModules" },
        { id: "b", text: "PreloadAll" },
        { id: "c", text: "LazyPreload" },
        { id: "d", text: "NoLoading" },
      ],
      explanation: "PreloadAllModules الاستراتيجية المدمجة التي تحمّل مسبقًا كل المسارات الكسولة. الأسماء الأخرى غير موجودة في Angular.",
    },
    {
      prompt: "أي دالة تفعّل استراتيجية تحميل مسبق داخل provideRouter؟",
      choices: [
        { id: "a", text: "withPreloading" },
        { id: "b", text: "withLazy" },
        { id: "c", text: "preload" },
        { id: "d", text: "enablePreload" },
      ],
      explanation: "provideRouter(routes, withPreloading(PreloadAllModules)) يفعّل التحميل المسبق. بدونه ينطبق NoPreloading الافتراضي.",
    },
    {
      prompt: "في Chrome DevTools، أين تتحقق أي ملفات JavaScript نُزّلت؟",
      choices: [
        { id: "a", text: "تبويب Network مصفّى على JS" },
        { id: "b", text: "تبويب Elements" },
        { id: "c", text: "تبويب Application" },
        { id: "d", text: "تبويب Console" },
      ],
      explanation: "Network يسرد كل طلب. التصفية على JS تُظهر كل حزمة، والحزمة الكسولة تظهر فقط بعد زيارة مسارها.",
    },
    {
      prompt: "أي خطوات تُظهر إن كان المسار كسولًا؟ (اختر كل ما ينطبق)",
      choices: [
        { id: "a", text: "مراقبة Network: ملف الحزمة يظهر فقط بعد الملاحة للمسار" },
        { id: "b", text: "قراءة مخرجات ng build التي تسرد حزمة المسار منفصلة" },
        { id: "c", text: "البحث في index.html عن كود component المسار" },
        { id: "d", text: "مقارنة حجم نقل JS الابتدائي قبل وبعد التحويل لـ loadComponent" },
      ],
      explanation: "توقيت الشبكة ومخرجات البناء وحجم النقل الابتدائي تُظهر الحزم الكسولة. index.html يحمّل سكربت الدخول فقط فلا يحتوي كود المسارات.",
    },
    {
      prompt: "ما التكلفة الرئيسية لـ PreloadAllModules؟",
      choices: [
        { id: "a", text: "الصفحات تفتح أبطأ" },
        { id: "b", text: "تنزّل في الخلفية حزمًا قد لا يزورها المستخدم أبدًا" },
        { id: "c", text: "تحوّل المسارات الكسولة إلى حريصة" },
        { id: "d", text: "تكسر حرّاس المسارات" },
      ],
      explanation: "التحميل المسبق يبادل عرض النطاق بالسرعة. كل حزمة كسولة تُجلب في الخلفية فيساعد النقر لكنه يصرف بيانات على صفحات قد لا تُفتح.",
    },
    {
      prompt: "تريد تحميلًا مسبقًا فقط للصفحات التي يفتحها معظم المستخدمين تاليًا. ماذا تستخدم؟",
      choices: [
        { id: "a", text: "PreloadingStrategy مخصص يقرأ علمًا على بيانات المسار" },
        { id: "b", text: "اجعل تلك المسارات حريصة" },
        { id: "c", text: "أزل loadComponent عنها" },
        { id: "d", text: "لا شيء، Angular يقرر وحده" },
      ],
      explanation: "withPreloading يقبل استراتيجيتك. يمكنها النظر إلى route.data وتحميل المسارات المعلَّمة فقط مسبقًا وإبقاء الباقي عند الطلب.",
    },
    {
      prompt: "بلا تحميل مسبق، زائر يفتح مسارًا كسولًا للمرة الثانية في نفس الجلسة. ماذا يحدث؟",
      choices: [
        { id: "a", text: "تُنزَّل الحزمة مجددًا كل مرة" },
        { id: "b", text: "الحزمة محمّلة أصلًا فيفتح المسار بلا تنزيل آخر" },
        { id: "c", text: "يصبح المسار حريصًا للجميع" },
        { id: "d", text: "Angular يرمي خطأ" },
      ],
      explanation: "الحزمة الكسولة تُجلب مرة وتُحفظ في ذاكرة وحدات المتصفح، فالدفع للتنزيل في الزيارة الأولى فقط.",
    }
  ],
};
