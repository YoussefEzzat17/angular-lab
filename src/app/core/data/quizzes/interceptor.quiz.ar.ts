import type { ArabicQuizBank } from './arabic-quizzes';

export const INTERCEPTOR_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "أي نوع يوضّح مقاطعة HTTP وظيفية؟",
      choices: [
        { id: "a", text: "HttpInterceptorFn" },
        { id: "b", text: "CanActivateFn" },
        { id: "c", text: "صنف HttpHandler" },
        { id: "d", text: "ResolveFn" },
      ],
      explanation: "HttpInterceptorFn نوع المقاطعة الوظيفية التي تستلم الطلب ومعالج next.",
    },
    {
      prompt: "أي مزوّد يسجّل مقاطعة اسمها authInterceptor؟",
      choices: [
        { id: "a", text: "provideHttpClient(withInterceptors([authInterceptor]))" },
        { id: "b", text: "provideRouter(withInterceptors([authInterceptor]))" },
        { id: "c", text: "provideHttpClient(authInterceptor)" },
        { id: "d", text: "HTTP_INTERCEPTORS: authInterceptor فقط" },
      ],
      explanation: "withInterceptors داخل provideHttpClient يسجّل المقاطعات الوظيفية. HTTP_INTERCEPTORS هو الـ API الأقدم المعتمد على الأصناف.",
    },
    {
      prompt: "كيف تضيف رأس Authorization لطلب صادر؟",
      choices: [
        { id: "a", text: "req.clone({ setHeaders: { Authorization: 'Bearer x' } })" },
        { id: "b", text: "req.headers.set('Authorization', 'Bearer x')" },
        { id: "c", text: "req.authorization = 'Bearer x'" },
        { id: "d", text: "req.setHeader('Authorization', 'Bearer x')" },
      ],
      explanation: "كائنات HttpRequest غير قابلة للتغيير. clone() يعيد نسخة بالرأس الجديد، وهو ما تمرّره إلى next().",
    },
    {
      prompt: "لأن الطلبات يمكن تغييرها في مكانها، يمكنك كتابة req.headers.Authorization = token مباشرة.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "الطلبات ورؤوسها غير قابلة للتغيير. التغيير المباشر لا يعمل، فاستخدم clone().",
    },
    {
      prompt: "أي عامل في pipe المقاطعة يلتقط أخطاء HTTP؟",
      choices: [
        { id: "a", text: "catchError" },
        { id: "b", text: "map" },
        { id: "c", text: "tap" },
        { id: "d", text: "switchMap" },
      ],
      explanation: "catchError يعالج أخطاء next(req). يمكنك تسجيلها أو إعادة رميها أو إرجاع بديل.",
    },
    {
      prompt: "أين أفضل مكان لمعالج عام يتفاعل مع كل استجابة 401؟",
      choices: [
        { id: "a", text: "مقاطعة HTTP" },
        { id: "b", text: "داخل كل component" },
        { id: "c", text: "في main.ts فقط بعد الإقلاع" },
        { id: "d", text: "في ملف CSS" },
      ],
      explanation: "المقاطعة ترى كل طلب واستجابة، فهي المكان الواحد لمعالجة أخطاء شائعة مثل 401.",
    },
    {
      prompt: "عند سرد عدة مقاطعات في withInterceptors، بأي ترتيب يمر الطلب الصادر؟",
      choices: [
        { id: "a", text: "بترتيب السرد" },
        { id: "b", text: "بالترتيب العكسي" },
        { id: "c", text: "بترتيب عشوائي" },
        { id: "d", text: "الأخيرة فقط تعمل" },
      ],
      explanation: "الطلبات تمر بالمقاطعات بترتيب السرد. الاستجابة تعود عبرها بالعكس.",
    },
    {
      prompt: "أي مهام تناسب مقاطعة؟ (اختر كل ما ينطبق)",
      choices: [
        { id: "a", text: "إضافة رؤوس لكل طلب" },
        { id: "b", text: "تسجيل توقيت الطلب" },
        { id: "c", text: "إعادة محاولة الطلبات الفاشلة" },
        { id: "d", text: "تغيير قالب الـ component" },
      ],
      explanation: "المقاطعات تعمل على حركة HTTP: رؤوس وتسجيل وإعادة ومحاولة أخطاء. القوالب للمكوّنات.",
    },
    {
      prompt: "يمكن لمقاطعة تخطّي الطلب الحقيقي وإرجاع استجابة مزيفة بدلًا منه.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "يمكن للمقاطعة إرجاع Observable من HttpResponse جديدة دون استدعاء next(). طريقة شائعة لتزييف API في التطوير.",
    },
    {
      prompt: "داخل مقاطعة وظيفية، كيف تحصل على خدمة مثل AuthService؟",
      choices: [
        { id: "a", text: "const auth = inject(AuthService);" },
        { id: "b", text: "const auth = new AuthService();" },
        { id: "c", text: "const auth = this.auth.get();" },
        { id: "d", text: "استخدم حقن constructor في الدالة" },
      ],
      explanation: "المقاطعة الوظيفية تعمل في سياق حقن، فـ inject() يعمل داخلها. الدالة العادية بلا constructor.",
    },
    {
      prompt: "مقاطعة تنتهي بـ return next(req) بعد بناء طلب مستنسخ برمز. ماذا يستلم الخادم؟",
      choices: [
        { id: "a", text: "الطلب بالرمز لأن clone يعدّل req" },
        { id: "b", text: "الطلب الأصلي بلا الرمز" },
        { id: "c", text: "لا شيء، الطلب ملغى" },
        { id: "d", text: "خطأ من Angular" },
      ],
      explanation: "clone() ينشئ كائنًا جديدًا. فقط ما تمرّره لـ next() يستمر في السلسلة، فيجب تمرير النسخة لا req.",
    },
    {
      prompt: "مقاطعتان مسجّلتان كـ [auth, logging]. بأي ترتيب تريان الاستجابة؟",
      choices: [
        { id: "a", text: "auth أولًا ثم logging" },
        { id: "b", text: "logging أولًا ثم auth" },
        { id: "c", text: "في الوقت نفسه" },
        { id: "d", text: "الأولى فقط تراها" },
      ],
      explanation: "الطلب ينزل السلسلة بترتيب التسجيل، والاستجابة تصعد بالعكس. الأقرب للخادم يرى الاستجابة أولًا.",
    },
    {
      prompt: "مقاطعة التسجيل مسجّلة قبل مقاطعة auth. ماذا سيرى المسجّل عن رأس Authorization؟",
      choices: [
        { id: "a", text: "موجود أصلًا" },
        { id: "b", text: "غير موجود بعد لأن auth لم تعمل" },
        { id: "c", text: "موجود لطلبات POST فقط" },
        { id: "d", text: "Angular يعيد ترتيبهما تلقائيًا" },
      ],
      explanation: "كل مقاطعة تستلم الطلب كما تركته السابقة. التسجيل أولًا يعني رؤيته قبل أن يضيف auth الرأس.",
    }
  ],
};
