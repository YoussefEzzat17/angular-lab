import type { ArabicQuizBank } from './arabic-quizzes';

export const DI_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "أي سطر يجلب HttpClient بشكل صحيح إلى حقل صنف؟",
      choices: [
        { id: "a", text: "private readonly http = inject(HttpClient);" },
        { id: "b", text: "private http = new HttpClient();" },
        { id: "c", text: "private http = HttpClient.get();" },
        { id: "d", text: "private http = this.injector.resolve(HttpClient);" },
      ],
      explanation: "inject() يطلب الخدمة من الحاقن الحالي. استدعاء new HttpClient() يتجاوز DI وتبعياته فلا يعمل.",
    },
    {
      prompt: "أي إعداد يجعل الخدمة نسخة مشتركة واحدة لكل التطبيق؟",
      choices: [
        { id: "a", text: "providedIn: 'root'" },
        { id: "b", text: "providers: [] على component" },
        { id: "c", text: "@Injectable() بلا خيارات" },
        { id: "d", text: "إنشاؤها بكلمة new" },
      ],
      explanation: "providedIn: 'root' يسجّل الخدمة في حاقن الجذر المشترك للجميع. @Injectable() العادي غير مسجّل وحده.",
    },
    {
      prompt: "ماذا يحدث عندما يسرد component خدمة في مصفوفة providers الخاصة به؟",
      choices: [
        { id: "a", text: "كل نسخة من ذلك الـ component تحصل على نسخة خدمة خاصة" },
        { id: "b", text: "تصبح الخدمة مشتركة عبر التطبيق كله" },
        { id: "c", text: "لا تُنشأ الخدمة أبدًا" },
        { id: "d", text: "Angular يرمي خطأ" },
      ],
      explanation: "مزوّد على component ينشئ الخدمة في حاقن ذلك الـ component. كل نسخة تحصل على نسختها ويشاركها أبناؤها.",
    },
    {
      prompt: "الخدمات المصرَّح عنها بـ providedIn: 'root' يمكن إزالتها من الحزمة إن لم يحقنها أحد.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "لأن التسجيل يعيش على صنف الخدمة، يستطيع المجمّع إسقاط خدمات الجذر غير المستخدمة. المزوّدات في NgModule أو مصفوفة component أصعب للشجرة.",
    },
    {
      prompt: "أي مما يمكن استخدامه كرمز DI؟ (اختر كل ما ينطبق)",
      choices: [
        { id: "a", text: "صنف" },
        { id: "b", text: "نسخة InjectionToken" },
        { id: "c", text: "اسم واجهة TypeScript" },
        { id: "d", text: "صنف مجرّد" },
      ],
      explanation: "الأصناف والأصناف المجرّدة وكائنات InjectionToken موجودة وقت التشغيل فيستخدمها Angular كمفاتيح. واجهة TypeScript تُمحى عند الترجمة.",
    },
    {
      prompt: "ماذا يفعل { provide: CartService, useClass: MockCartService }؟",
      choices: [
        { id: "a", text: "كل مكان يحقن CartService يستلم MockCartService بدلًا منه" },
        { id: "b", text: "يضيف خدمة ثانية بجانب CartService" },
        { id: "c", text: "يعطّل CartService للتطبيق" },
        { id: "d", text: "يعرض MockCartService كـ component" },
      ],
      explanation: "useClass يستبدل التنفيذ خلف الرمز. هذه الطريقة القياسية لتقديم مزيف في الاختبارات أو خلفية مختلفة في بيئة أخرى.",
    },
    {
      prompt: "أي مزوّد يقدّم كائن إعداد ثابت؟",
      choices: [
        { id: "a", text: "{ provide: APP_CONFIG, useValue: { apiUrl: \"/api\" } }" },
        { id: "b", text: "{ provide: APP_CONFIG, useClass: { apiUrl: \"/api\" } }" },
        { id: "c", text: "{ provide: APP_CONFIG, useFactory: \"/api\" }" },
        { id: "d", text: "{ provide: APP_CONFIG, useExisting: \"/api\" }" },
      ],
      explanation: "useValue يقدّم قيمة جاهزة. useClass يتوقع صنفًا، وuseFactory دالة، وuseExisting يشير لرمز آخر.",
    },
    {
      prompt: "أي مزوّد يتيح لك تقرير أي نسخة تُنشأ وقت التشغيل؟",
      choices: [
        { id: "a", text: "useFactory" },
        { id: "b", text: "useValue" },
        { id: "c", text: "useClass" },
        { id: "d", text: "useExisting" },
      ],
      explanation: "useFactory يشغّل دالة قد تقرأ خدمات أو إعدادات أخرى وتعيد النسخة المطلوبة.",
    },
    {
      prompt: "عند بحث Angular عن خدمة، بأي ترتيب يبحث؟",
      choices: [
        { id: "a", text: "عنصر الصفحة وحاقنات الآباء أولًا ثم حاقن الجذر" },
        { id: "b", text: "الـ component الحالي فقط" },
        { id: "c", text: "حاقن الجذر فقط" },
        { id: "d", text: "كائن نافذة المتصفح" },
      ],
      explanation: "البحث يبدأ من أقرب حاقن ويصعد الشجرة نحو الجذر. أول مزوّد يُوجد يفوز.",
    },
    {
      prompt: "أي إعداد اختبار يستبدل MovieService الحقيقي المعتمد على HTTP بمزيّف؟",
      choices: [
        { id: "a", text: "TestBed.configureTestingModule({ providers: [{ provide: MovieService, useClass: FakeMovieService }] })" },
        { id: "b", text: "const service = new MovieService(); في كل اختبار" },
        { id: "c", text: "تغيير providedIn إلى none في الخدمة الحقيقية" },
        { id: "d", text: "حذف استيراد MovieService" },
      ],
      explanation: "مزوّدات TestBed تتجاوز التنفيذ الحقيقي لوحدة الاختبار. إنشاء الخدمة بـ new يتجاوز الحاقن الذي يعتمد عليه الـ component.",
    },
    {
      prompt: "متى تحتاج InjectionToken بدل صنف كرمز؟",
      choices: [
        { id: "a", text: "عندما ما تريد حقنه ليس صنفًا، مثل نص URL أو كائن إعداد" },
        { id: "b", text: "في كل مرة تستخدم providedIn: root" },
        { id: "c", text: "داخل الاختبارات فقط" },
        { id: "d", text: "عندما لا تحتوي الخدمة methods" },
      ],
      explanation: "النصوص والكائنات العادية بلا صنف كمفتاح بحث، فـ InjectionToken يعطيك اسمًا فريدًا لتقديمها وحقنها.",
    },
    {
      prompt: "أي وصفة مزوّد تتيح حساب القيمة بدالة تستطيع استدعاء inject() لرموز أخرى؟",
      choices: [
        { id: "a", text: "useValue" },
        { id: "b", text: "useFactory" },
        { id: "c", text: "useExisting" },
        { id: "d", text: "providedIn" },
      ],
      explanation: "useFactory يشغّل دالة في سياق حقن، فتقرأ رموزًا أخرى لتقرر ماذا تبني. useValue كائن ثابت لا يُحسب.",
    },
    {
      prompt: "مكوّنان يحقنان خدمة بـ providedIn: 'root'. أحدهما يضيف عنصرًا. ماذا يرى الآخر؟",
      choices: [
        { id: "a", text: "العنصر، لأن كليهما استلم نفس النسخة" },
        { id: "b", text: "لا شيء، كل component يحصل على نسخة" },
        { id: "c", text: "خطأ لأن خدمات الجذر لا تُشارك" },
        { id: "d", text: "العنصر فقط بعد إعادة تحميل الصفحة" },
      ],
      explanation: "providedIn root ينشئ نسخة واحدة لكل التطبيق، فيحمل المكوّنان نفس الكائن ويرى كل منهما تغييرات الآخر.",
    },
    {
      prompt: "ماذا يفعل injectAsync()؟",
      choices: [
        { id: "a", text: "يحمّل خدمة أول مرة تحتاجها من ملف منفصل" },
        { id: "b", text: "يحذف خدمة" },
        { id: "c", text: "ينشئ component" },
        { id: "d", text: "يسرّع اكتشاف التغيير" },
      ],
      explanation: "injectAsync() يعيد دالة. استدعاؤها ينزّل الخدمة كسولًا ويعطيك النسخة المشتركة.",
    },
    {
      prompt: "ماذا يحدث إن كان لصنف بلا مزيّن وحقنته؟",
      choices: [
        { id: "a", text: "يعمل على أي حال" },
        { id: "b", text: "Angular يبلّغ أنه لا مزوّد له" },
        { id: "c", text: "يصبح component" },
        { id: "d", text: "يُنشأ مرتين" },
      ],
      explanation: "بدون @Injectable لا يعرف Angular كيف يوفّر الصنف.",
    }
  ],
};
