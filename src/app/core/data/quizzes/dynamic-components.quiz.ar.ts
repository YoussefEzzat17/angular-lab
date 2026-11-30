import type { ArabicQuizBank } from './arabic-quizzes';

export const DYNAMIC_COMPONENTS_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "ما هو الـ component الديناميكي؟",
      choices: [
        { id: "a", text: "واحد يُختار أثناء تشغيل التطبيق، غير ثابت في الـ template" },
        { id: "b", text: "component بحركات" },
        { id: "c", text: "component يستخدم signals" },
        { id: "d", text: "component بلا template" },
      ],
      explanation: "تمسك صنف الـ component في متغير وتعرضه حيث تريد.",
    },
    {
      prompt: "متى يفيد الـ component الديناميكي؟",
      choices: [
        { id: "a", text: "رأس لا يتغيّر أبدًا" },
        { id: "b", text: "لوحة أدوات تأتي عناصرها من إعدادات المستخدم" },
        { id: "c", text: "تذييل ثابت" },
        { id: "d", text: "صفحة ثابتة واحدة" },
      ],
      explanation: "استخدمه عندما تأتي مجموعة المكوّنات من بيانات أو من المستخدم.",
    },
    {
      prompt: "تحتاج دائمًا component ديناميكيًا لعرض أحد تخطيطين.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "لخيارات قليلة معروفة @if أو @switch أبسط.",
    },
    {
      prompt: "أي directive يعرض صنف component محفوظ في متغير؟",
      choices: [
        { id: "a", text: "ngModel" },
        { id: "b", text: "ngClass" },
        { id: "c", text: "ngComponentOutlet" },
        { id: "d", text: "ngSwitch" },
      ],
      explanation: "[ngComponentOutlet] يأخذ الصنف للعرض.",
    },
    {
      prompt: "كيف تمرّر مدخلات إلى component معروض بالـ outlet؟",
      choices: [
        { id: "a", text: "وسيط مسار" },
        { id: "b", text: "ngComponentOutletInputs" },
        { id: "c", text: "service فقط" },
        { id: "d", text: "لا تستطيع" },
      ],
      explanation: "يأخذ كائنًا مفاتيحه أسماء المدخلات.",
    },
    {
      prompt: "ماذا تعطي ngComponentOutlet؟",
      choices: [
        { id: "a", text: "اسم الـ component كنص" },
        { id: "b", text: "الـ selector" },
        { id: "c", text: "صنف الـ component" },
        { id: "d", text: "مسار الملف" },
      ],
      explanation: "يحتاج الصنف نفسه. استخدم خريطة من أسمائك إلى الأصناف إن بدأت من نص.",
    },
    {
      prompt: "أي صنف يتيح إضافة component من كودك؟",
      choices: [
        { id: "a", text: "Router" },
        { id: "b", text: "HttpClient" },
        { id: "c", text: "ViewContainerRef" },
        { id: "d", text: "FormBuilder" },
      ],
      explanation: "createComponent على ViewContainerRef يبني واحدًا ويعيد ComponentRef.",
    },
    {
      prompt: "أي method على ComponentRef يضبط مدخلًا؟",
      choices: [
        { id: "a", text: "assign()" },
        { id: "b", text: "setInput()" },
        { id: "c", text: "bind()" },
        { id: "d", text: "push()" },
      ],
      explanation: "ref.setInput(name, value) يحدّث مدخل signal.",
    },
    {
      prompt: "ماذا يجب أن تفعل بـ component أنشأته بالكود عندما تنتهي منه؟",
      choices: [
        { id: "a", text: "لا شيء" },
        { id: "b", text: "أعد تسميته" },
        { id: "c", text: "دمّره" },
        { id: "d", text: "أعد تحميل الصفحة" },
      ],
      explanation: "لا يُزال مع الـ template، فاستدعِ destroy().",
    },
    {
      prompt: "أي أداة تختار صفحة حسب عنوان URL؟",
      choices: [
        { id: "a", text: "ngComponentOutlet" },
        { id: "b", text: "الـ router" },
        { id: "c", text: "ViewContainerRef" },
        { id: "d", text: "@switch" },
      ],
      explanation: "الـ router مصمّم للصفحات؛ الـ outlet للمكوّنات التي يختارها كودك.",
    },
    {
      prompt: "أي مما يلي أبسط من component ديناميكي لمجموعة صغيرة ثابتة؟",
      choices: [
        { id: "a", text: "@if" },
        { id: "b", text: "@switch" },
        { id: "c", text: "ng-content للأغلفة" },
        { id: "d", text: "createComponent" },
      ],
      explanation: "استخدم أبسط أداة تؤدي المهمة؛ المترجم يفحصها وقت البناء.",
    },
    {
      prompt: "يُنشأ الـ component الديناميكي في الـ template وقت البناء.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "الفكرة أن الاختيار يحدث أثناء تشغيل التطبيق.",
    }
  ],
};
