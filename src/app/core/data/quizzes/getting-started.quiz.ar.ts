import type { ArabicQuizBank } from './arabic-quizzes';

export const GETTING_STARTED_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "ما هو الـ component في Angular؟",
      choices: [
        { id: "a", text: "خادم يرسل بيانات" },
        { id: "b", text: "لبنة بناء للشاشة، لها بياناتها وسلوكها الخاص" },
        { id: "c", text: "ملف يخزّن ألوان CSS" },
        { id: "d", text: "أداة تثبّت الحزم" },
      ],
      explanation: "الـ component قطعة قابلة لإعادة الاستخدام من الشاشة. التطبيق مكوّن من components داخل أخرى.",
    },
    {
      prompt: "Angular يتضمّن بالفعل أدوات للـ routing والنماذج وHTTP.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "هذه الأدوات تأتي مع Angular، فلا تحتاج لاختيار مكتبات منفصلة لها.",
    },
    {
      prompt: "بأي لغة تكتب كود Angular؟",
      choices: [
        { id: "a", text: "Python" },
        { id: "b", text: "Java" },
        { id: "c", text: "TypeScript" },
        { id: "d", text: "Ruby" },
      ],
      explanation: "تطبيقات Angular تُكتب بـ TypeScript (JavaScript مع أنواع)، مع قوالب HTML وCSS.",
    },
    {
      prompt: "ما هو Angular CLI؟",
      choices: [
        { id: "a", text: "إضافة للمتصفح" },
        { id: "b", text: "برنامج اسمه ng ينشئ مشروعك ويشغّله ويبنيّه" },
        { id: "c", text: "قاعدة بيانات" },
        { id: "d", text: "نوع من الـ component" },
      ],
      explanation: "الـ CLI هو أمر ng. ينشئ الملفات، يشغّل خادم اختبار، ويبني التطبيق للإصدار.",
    },
    {
      prompt: "أي أمر يشغّل خادم اختبار محلي يعيد البناء عند الحفظ؟",
      choices: [
        { id: "a", text: "ng build" },
        { id: "b", text: "ng test" },
        { id: "c", text: "ng new" },
        { id: "d", text: "ng serve" },
      ],
      explanation: "ng serve يبني التطبيق، يقدّمه على localhost:4200، ويعيد البناء عند كل حفظ.",
    },
    {
      prompt: "أي أمر ينشئ لك component جديدًا؟",
      choices: [
        { id: "a", text: "ng create card" },
        { id: "b", text: "ng generate component card" },
        { id: "c", text: "ng new component card" },
        { id: "d", text: "ng add card" },
      ],
      explanation: "ng generate (اختصارًا: ng g) ينشئ ملفات الـ component والـ service والـ pipe وغيرها.",
    },
    {
      prompt: "أي من هذه أوامر Angular CLI حقيقية؟",
      choices: [
        { id: "a", text: "ng serve" },
        { id: "b", text: "ng build" },
        { id: "c", text: "ng paint" },
        { id: "d", text: "ng test" },
      ],
      explanation: "serve وbuild وtest موجودة كلها. لا يوجد ng paint.",
    },
    {
      prompt: "أي ملف يبدأ التطبيق ويحدد أي component يبدأ به؟",
      choices: [
        { id: "a", text: "index.html" },
        { id: "b", text: "angular.json" },
        { id: "c", text: "src/main.ts" },
        { id: "d", text: "package.json" },
      ],
      explanation: "main.ts يستدعي bootstrapApplication مع أول component وإعدادات التطبيق.",
    },
    {
      prompt: "ماذا يحتوي index.html في المكان الذي يظهر فيه تطبيقك؟",
      choices: [
        { id: "a", text: "كود التطبيق بالكامل" },
        { id: "b", text: "وسمًا فارغًا <app-root> يملأه أول component" },
        { id: "c", text: "نسخة من main.ts" },
        { id: "d", text: "قائمة مسارات" },
      ],
      explanation: "الصفحة تحمل وسم app-root فارغًا واحدًا. Angular يضع مكوّن App هناك.",
    },
    {
      prompt: "أين تسرد أي عنوان URL يعرض أي component؟",
      choices: [
        { id: "a", text: "app.css" },
        { id: "b", text: "app.routes.ts" },
        { id: "c", text: "main.ts" },
        { id: "d", text: "angular.json" },
      ],
      explanation: "app.routes.ts يحمل المسارات. app.config.ts يمرّرها إلى provideRouter.",
    },
    {
      prompt: "بعد حفظ ملف وng serve يعمل، يجب أن تحدّث المتصفح يدويًا.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "ng serve يعيد البناء والمتصفح يتحدّث من تلقاء نفسه.",
    },
    {
      prompt: "أين تغيّر HTML الذي يراه المستخدم في الشاشة الأولى؟",
      choices: [
        { id: "a", text: "package.json" },
        { id: "b", text: "app.html" },
        { id: "c", text: "angular.json" },
        { id: "d", text: "main.ts" },
      ],
      explanation: "app.html هو قالب أول component، لذا يحمل HTML الذي يراه المستخدم.",
    }
  ],
};
