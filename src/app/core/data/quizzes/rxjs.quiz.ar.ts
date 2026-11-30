import type { ArabicQuizBank } from './arabic-quizzes';

export const RXJS_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "متى يبدأ Observable بارد عمله؟",
      choices: [
        { id: "a", text: "عندما يشترك فيه شيء" },
        { id: "b", text: "فور إنشائه" },
        { id: "c", text: "في إطار الحركة التالي" },
        { id: "d", text: "عند انتظاره بـ await" },
      ],
      explanation: "الـ Observables كسولة. لا يعمل شيء حتى يصل مشترك، وكل مشترك يحصل على تنفيذه.",
    },
    {
      prompt: "أي عامل يحوّل كل قيمة مُطلقة؟",
      choices: [
        { id: "a", text: "map" },
        { id: "b", text: "filter" },
        { id: "c", text: "tap" },
        { id: "d", text: "take" },
      ],
      explanation: "map يطبّق دالة على كل قيمة. filter يسقط قيمًا، وtap يشغّل آثارًا جانبية بلا تغيير، وtake يحدّ العدد.",
    },
    {
      prompt: "أي عامل ينتظر توقف الإطلاقات قبل تمرير أحدث قيمة؟",
      choices: [
        { id: "a", text: "debounceTime" },
        { id: "b", text: "delay" },
        { id: "c", text: "timeout" },
        { id: "d", text: "concatMap" },
      ],
      explanation: "debounceTime يطلق أحدث قيمة بعد هدوء المصدر للمدة المعطاة. الاختيار المعتاد لصناديق البحث.",
    },
    {
      prompt: "أي عامل يلغي الـ Observable الداخلي السابق عند وصول قيمة جديدة؟",
      choices: [
        { id: "a", text: "switchMap" },
        { id: "b", text: "mergeMap" },
        { id: "c", text: "concatMap" },
        { id: "d", text: "exhaustMap" },
      ],
      explanation: "switchMap يلغي الاشتراك من الداخلي السابق ويتبع الجديد، لذا يناسب طلبات البحث.",
    },
    {
      prompt: "أي عوامل تُجمع عادة لصندوق بحث؟ (اختر كل ما ينطبق)",
      choices: [
        { id: "a", text: "debounceTime" },
        { id: "b", text: "distinctUntilChanged" },
        { id: "c", text: "switchMap" },
        { id: "d", text: "toArray" },
      ],
      explanation: "debounceTime ينتظر توقف الكتابة، وdistinctUntilChanged يتخطى النص المكرر، وswitchMap يلغي الطلبات البالية. toArray ينتظر انتهاء التيار وبحث لا ينتهي.",
    },
    {
      prompt: "ماذا يفعل items$ | async في قالب؟",
      choices: [
        { id: "a", text: "يشترك في items$ ويعرض أحدث قيمة ويلغي الاشتراك عند تدمير الـ component" },
        { id: "b", text: "يحوّل items$ إلى Promise" },
        { id: "c", text: "يجلب عنوان URL المخزّن في items$" },
        { id: "d", text: "يرتّب العناصر" },
      ],
      explanation: "async pipe يدير الاشتراك عنك. كما يعلّم العرض للفحص عند وصول قيمة جديدة.",
    },
    {
      prompt: "async pipe يلغي الاشتراك تلقائيًا عند تدمير الـ component.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "ذلك التنظيف سبب رئيسي لتفضيل async pipe على الاشتراكات اليدوية في القوالب.",
    },
    {
      prompt: "أي Subject يعطي أحدث قيمة لكل مشترك جديد فورًا؟",
      choices: [
        { id: "a", text: "BehaviorSubject" },
        { id: "b", text: "Subject" },
        { id: "c", text: "Observable مُنشأ بـ new Observable()" },
        { id: "d", text: "Promise" },
      ],
      explanation: "BehaviorSubject يحتفظ بالقيمة الحالية ويعيدها للمشتركين الجدد. Subject العادي يرسل فقط ما يُطلق بعد الاشتراك.",
    },
    {
      prompt: "أي عامل يلغي الاشتراك تلقائيًا عند تدمير الـ component؟",
      choices: [
        { id: "a", text: "takeUntilDestroyed()" },
        { id: "b", text: "take(1)" },
        { id: "c", text: "finalize()" },
        { id: "d", text: "ngOnInit()" },
      ],
      explanation: "takeUntilDestroyed() يكمل التيار عند تدمير الـ component. take(1) يتوقف بعد قيمة واحدة، وfinalize يشغّل ردًا فقط.",
    },
    {
      prompt: "أي خط أنابيب الأنسب لصندوق بحث يستدعي API؟",
      choices: [
        { id: "a", text: "search$.pipe(debounceTime(300), distinctUntilChanged(), switchMap(q => api(q)))" },
        { id: "b", text: "search$.pipe(mergeMap(q => api(q)))" },
        { id: "c", text: "search$.pipe(toArray(), map(q => api(q)))" },
        { id: "d", text: "search$.pipe(delay(300), take(1))" },
      ],
      explanation: "التباطؤ يحدّ عدد الطلبات، وdistinctUntilChanged يتخطى التكرار، وswitchMap يلغي الطلبات القديمة. الباقي يفوت واحدًا على الأقل.",
    },
    {
      prompt: "خدمة تبقي حالتها في BehaviorSubject. كيف تشارك تلك الحالة مع المكوّنات؟",
      choices: [
        { id: "a", text: "اعرض count$ = this.count.asObservable() وأبقِ الـ Subject خاصًا" },
        { id: "b", text: "اجعل BehaviorSubject عامًا حتى تستدعي المكوّنات next() بنفسها" },
        { id: "c", text: "أنشئ BehaviorSubject جديدًا داخل كل component" },
        { id: "d", text: "أعد Subject عاديًا فتبدأ المكوّنات المتأخرة فارغة" },
      ],
      explanation: "asObservable() يعطي المكوّنات عرضًا للقراءة فقط، فالخدمة وحدها تغيّر القيمة المشتركة. Subject عام يتيح لأي component الكتابة فوقها.",
    },
    {
      prompt: "ماذا يسجّل هذا الكود؟",
      choices: [
        { id: "a", text: "3" },
        { id: "b", text: "1, 2, 3" },
        { id: "c", text: "2, 3" },
        { id: "d", text: "لا شيء — Subject لا يطلق أبدًا" },
      ],
      explanation: "Subject عادي لا يتذكر شيئًا. المشترك انضم بعد next(1) وnext(2)، فيستلم 3 فقط.",
    },
    {
      prompt: "أي عامل تستخدمه حتى تُرسل التعديلات المحفوظة للخادم واحدًا تلو الآخر بترتيب المستخدم؟",
      choices: [
        { id: "a", text: "concatMap" },
        { id: "b", text: "switchMap" },
        { id: "c", text: "mergeMap" },
        { id: "d", text: "filter" },
      ],
      explanation: "concatMap يصفّ الطلبات الداخلية ويشغّلها بالتتابع. switchMap يلغي الحفظات الأسبق، وmergeMap يشغّلها كلها بلا ترتيب مضمون.",
    },
    {
      prompt: "على مخطط رخامي، المصدر a-b-c----d-e والـ pipe هو debounceTime(3). أي قيم تخرج؟",
      choices: [
        { id: "a", text: "a, b, c, d, e" },
        { id: "b", text: "c وe، آخر قيمة قبل كل توقف" },
        { id: "c", text: "a وd، أول قيمة في كل دفعة" },
        { id: "d", text: "لا شيء، debounceTime يؤخّر فقط" },
      ],
      explanation: "debounceTime ينتظر هدوء التيار للمدة المعطاة ثم يطلق أحدث قيمة فقط. الدفعة a,b,c تنتهي بـ c وd,e تنتهي بـ e.",
    },
    {
      prompt: "أي سطر يوقف اشتراك interval عند تدمير الـ component؟",
      choices: [
        { id: "a", text: "interval(1000).pipe(takeUntilDestroyed()).subscribe(...)" },
        { id: "b", text: "interval(1000).subscribe(...) ولا شيء آخر، Angular ينظّفه" },
        { id: "c", text: "interval(1000).pipe(take(0)).subscribe(...)" },
        { id: "d", text: "interval(1000).pipe(delay(0)).subscribe(...)" },
      ],
      explanation: "مصدر حي مثل interval يستمر ما لم يُنهَ. takeUntilDestroyed يكمل التيار عند تدمير الـ component المالك.",
    }
  ],
};
