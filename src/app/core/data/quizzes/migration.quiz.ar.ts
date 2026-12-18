import type { ArabicQuizBank } from './arabic-quizzes';

export const MIGRATION_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "أي من هذه كُتب بالطريقة الأقدم؟",
      choices: [
        { id: "a", text: "readonly name = input('')" },
        { id: "b", text: "@if (user) { <p>Hi</p> }" },
        { id: "c", text: "<p *ngIf=\"user\">Hi</p>" },
        { id: "d", text: "private readonly http = inject(HttpClient)" },
      ],
      explanation: "الـ *ngIf هو structural directive من قبل الـ control flow المدمج. ومنذ Angular 17 صار @if مدمجًا في القالب.",
    },
    {
      prompt: "يستطيع مكوّن standalone وNgModule أن يعملا معًا في التطبيق نفسه.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "يستطيع مكوّن standalone أن يستورد NgModule، ويستطيع NgModule أن يستورد مكوّن standalone. وهذا ما يسمح للترقية أن تمضي قطعة بعد قطعة.",
    },
    {
      prompt: "في أي إصدار صار standalone هو الافتراضي، فلم تعد تحتاج standalone: true؟",
      choices: [
        { id: "a", text: "14" },
        { id: "b", text: "17" },
        { id: "c", text: "19" },
        { id: "d", text: "21" },
      ],
      explanation: "وصل standalone كمعاينة في 14 واستقر في 15. ومنذ 19 هو الافتراضي، ويضيف التحديث standalone: false إلى المكوّنات التي ما زالت معلنة في NgModule.",
    },
    {
      prompt: "تطبيقك على Angular 15 وتريد 18. كيف تحدّث؟",
      choices: [
        { id: "a", text: "تشغّل ng update @angular/core@18 @angular/cli@18 مرة واحدة" },
        { id: "b", text: "ثلاث مرات: إلى 16 ثم 17 ثم 18، مع اختبار وcommit بعد كل واحدة" },
        { id: "c", text: "تحذف node_modules وتثبّت الإصدار 18" },
        { id: "d", text: "تغيّر الأرقام في package.json إلى 18 وتشغّل npm install" },
      ],
      explanation: "ينقل ng update إصدارًا رئيسيًا واحدًا في كل مرة، وmigrations كل إصدار تتوقع الكود الذي تركه الإصدار قبله. أما تعديل package.json بيدك فيتخطى الـ migrations.",
    },
    {
      prompt: "إلى جانب تغيير الإصدارات في package.json، ماذا يفعل ng update؟",
      choices: [
        { id: "a", text: "ينشر التطبيق" },
        { id: "b", text: "يشغّل migrations تعيد كتابة كودك لتغييرات ذلك الإصدار" },
        { id: "c", text: "يحذف الكود الذي يستخدم واجهات قديمة" },
        { id: "d", text: "لا شيء آخر" },
      ],
      explanation: "يأتي كل إصدار من Angular بـ migrations: برامج صغيرة تحدّث كودك، مثلًا حين يتغير اسم دالة أو قيمة افتراضية.",
    },
    {
      prompt: "يريد ng update شجرة git نظيفة، لتُراجَع التغييرات التي يصنعها ويُتراجع عنها وحدها.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "مع تغييرات لم تُحفظ يتوقف ويطلب أن تحفظها في commit أو stash. فتصل الـ migrations كتغيير مستقل.",
    },
    {
      prompt: "أي موقع يعرض، لإصدارك والإصدار الذي تريده، الخطوات التي لا يصنعها أي migration عنك؟",
      choices: [
        { id: "a", text: "npmjs.com" },
        { id: "b", text: "update.angular.dev" },
        { id: "c", text: "caniuse.com" },
        { id: "d", text: "سجل تغييرات TypeScript" },
      ],
      explanation: "يسألك دليل التحديث الرسمي عن إصدارك والإصدار الذي تريده، ثم يعرض ما تفعله قبل كل خطوة وأثناءها وبعدها.",
    },
    {
      prompt: "أي أمر ينقل *ngIf و *ngFor إلى @if و @for؟",
      choices: [
        { id: "a", text: "ng generate @angular/core:control-flow" },
        { id: "b", text: "ng update --control-flow" },
        { id: "c", text: "ng generate @angular/core:standalone" },
        { id: "d", text: "ng lint --fix" },
      ],
      explanation: "لكل تغيير في الأسلوب schematic خاص في @angular/core. وcontrol-flow يعيد كتابة الـ structural directives إلى الكتل المدمجة.",
    },
    {
      prompt: "يُشغَّل schematic الـ standalone ثلاث مرات. ما ترتيب أوضاعه؟",
      choices: [
        { id: "a", text: "الانتقال إلى bootstrapApplication، ثم تحويل المكوّنات، ثم حذف الـ NgModules" },
        { id: "b", text: "تحويل المكوّنات، ثم حذف الـ NgModules غير اللازمة، ثم الانتقال إلى bootstrapApplication" },
        { id: "c", text: "حذف الـ NgModules، ثم تحويل المكوّنات، ثم الانتقال إلى bootstrapApplication" },
        { id: "d", text: "الترتيب لا يهم" },
      ],
      explanation: "أولًا يصبح كل مكوّن standalone، ثم تُحذف الـ NgModules التي لم يعد يحتاجها أحد، وأخيرًا يبدأ التطبيق بـ bootstrapApplication.",
    },
    {
      prompt: "بعد أن يصبح @Input() name = '' هو name = input('')، كيف يقرأ الصنف القيمة؟",
      choices: [
        { id: "a", text: "this.name" },
        { id: "b", text: "this.name()" },
        { id: "c", text: "this.name.value" },
        { id: "d", text: "this.name.get()" },
      ],
      explanation: "الـ signal input دالة: استدعِها لتقرأها. أما this.name وحده فيعطيك الـ signal نفسه لا النص.",
    },
    {
      prompt: "في تطبيق بلا zone.js، أي تغيير لا يجعل Angular يحدّث الشاشة؟",
      choices: [
        { id: "a", text: "ضبط signal يقرؤه القالب" },
        { id: "b", text: "نقرة يعالجها القالب" },
        { id: "c", text: "ضبط حقل عادي داخل setTimeout" },
        { id: "d", text: "قيمة جديدة من الـ async pipe" },
      ],
      explanation: "بلا zone.js لا شيء يلاحظ المؤقّت. أما الـ signals وأحداث القالب والـ inputs الجديدة والـ async pipe فكلها تخبر Angular بأن شيئًا تغيّر.",
    },
    {
      prompt: "كيف تفعّل كشف التغييرات بلا zone.js في تطبيق أقدم؟",
      choices: [
        { id: "a", text: "تضيف provideZonelessChangeDetection() إلى الـ providers وتحذف zone.js من الـ polyfills" },
        { id: "b", text: "تضبط changeDetection: OnPush على المكوّن الجذر فقط" },
        { id: "c", text: "تشغّل ng update --zoneless" },
        { id: "d", text: "تحذف ملف الـ polyfills ولا شيء غيره" },
      ],
      explanation: "يخبر الـ provider الإطارَ كيف يجدول كشف التغييرات، وحذف zone.js من الـ polyfills (للبناء وللاختبارات) يمنع تحميله.",
    },
    {
      prompt: "المكوّن الذي يعمل أصلًا مع OnPush علامة جيدة على أنه سيعمل بلا zone.js.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "لا يعيد OnPush الرسم إلا حين يُخبَر: الـ signals والـ inputs والأحداث والـ async pipe. وهي الإشارات نفسها التي يعتمد عليها zoneless.",
    },
    {
      prompt: "أي خطة هي الأكثر أمانًا؟",
      choices: [
        { id: "a", text: "احذف zone.js أولًا، ثم أصلح ما يتعطل" },
        { id: "b", text: "شغّل كل الـ schematics مرة واحدة، ثم اختبر" },
        { id: "c", text: "إصدار واحد وschematic واحد وcommit واحد كل مرة، مع الاختبارات بعد كل خطوة، وzoneless في النهاية" },
        { id: "d", text: "أعد كتابة التطبيق من الصفر بأحدث إصدار" },
      ],
      explanation: "الخطوات الصغيرة التي تنجح فيها الاختبارات تخبرك بالضبط أي تغيير عطّل شيئًا. وzoneless في النهاية، بعد أن تعمل المكوّنات مع OnPush والـ signals.",
    },
  ],
};
