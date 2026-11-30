import type { ArabicQuizBank } from './arabic-quizzes';

export const ROUTING_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "أين يُرسم الـ component المطابق للمسار الحالي؟",
      choices: [
        { id: "a", text: "<router-outlet>" },
        { id: "b", text: "<app-root> فقط" },
        { id: "c", text: "<ng-content>" },
        { id: "d", text: "<ng-template>" },
      ],
      explanation: "router-outlet عنصر نائب يدرج فيه الـ router الـ component للمسار النشط.",
    },
    {
      prompt: "أي مسار يربط المسار الفارغ بـ HomeComponent؟",
      choices: [
        { id: "a", text: "{ path: '', component: HomeComponent }" },
        { id: "b", text: "{ path: '/', component: HomeComponent }" },
        { id: "c", text: "{ path: 'home', component: HomeComponent }" },
        { id: "d", text: "{ route: '', component: HomeComponent }" },
      ],
      explanation: "المسار الفارغ يطابق عنوان الجذر. مسارات المسار لا تبدأ بشرطة مائلة، والمفتاح path لا route.",
    },
    {
      prompt: "أي مسار بدل يطابق أي URL لم تطابقه مسارات أسبق؟",
      choices: [
        { id: "a", text: "**" },
        { id: "b", text: "*" },
        { id: "c", text: "..." },
        { id: "d", text: "all" },
      ],
      explanation: "المسار بنجمتين ** هو البدل. ضعه أخيرًا لأن المطابقة بالترتيب.",
    },
    {
      prompt: "أي directive ينشئ رابط ملاحة تصريحيًا داخل قالب Angular؟",
      choices: [
        { id: "a", text: "routerLink" },
        { id: "b", text: "href" },
        { id: "c", text: "router.go" },
        { id: "d", text: "[link]" },
      ],
      explanation: "routerLink يتيح للـ router معالجة النقر بلا إعادة تحميل كاملة. href العادي يعيد تحميل الصفحة.",
    },
    {
      prompt: "أي استدعاء ينتقل إلى /products من كود الـ component؟",
      choices: [
        { id: "a", text: "this.router.navigate(['/products'])" },
        { id: "b", text: "this.http.navigate('/products')" },
        { id: "c", text: "window.navigate('/products')" },
        { id: "d", text: "this.route.go('/products')" },
      ],
      explanation: "Router.navigate يأخذ مصفوفة أوامر ويعيد Promise. الباقي ليس من واجهات Angular.",
    },
    {
      prompt: "ماذا يحدث عند نقر رابط href عادي لمسار آخر في التطبيق؟",
      choices: [
        { id: "a", text: "المتصفح يعيد تحميل الصفحة ويتجاوز الـ router" },
        { id: "b", text: "أسرع من routerLink" },
        { id: "c", text: "يتطلّب استيراد RouterModule" },
        { id: "d", text: "حرّاس المسار تعمل له تلقائيًا" },
      ],
      explanation: "href العادي رابط متصفح عادي فيُعاد تحميل التطبيق كله. استخدم routerLink للبقاء داخل تطبيق الصفحة الواحدة.",
    },
    {
      prompt: "أي خاصية ActivatedRoute تعطيك قيمة وسيط مسار مثل :id؟",
      choices: [
        { id: "a", text: "paramMap" },
        { id: "b", text: "window.location.id" },
        { id: "c", text: "router.params.id" },
        { id: "d", text: "document.routeId" },
      ],
      explanation: "ActivatedRoute.paramMap (أو نسخة اللقطة) يحمل وسائط المسار، وparamMap.get(\"id\") يقرأ أحدها.",
    },
    {
      prompt: "أي طرق صالحة لقراءة بيانات المسار داخل component؟ (اختر كل ما ينطبق)",
      choices: [
        { id: "a", text: "ActivatedRoute.paramMap" },
        { id: "b", text: "ActivatedRoute.queryParamMap" },
        { id: "c", text: "withComponentInputBinding() مع @Input مطابق" },
        { id: "d", text: "تحليل document.URL يدويًا" },
      ],
      explanation: "paramMap وqueryParamMap واجهات الـ router لقيم المسار والاستعلام، وwithComponentInputBinding يربطها بمدخلات. تحليل URL يدويًا يتجاوز الـ router.",
    },
    {
      prompt: "وسائط الاستعلام مثل ?page=2 تُقرأ عبر paramMap.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "وسائط الاستعلام تستخدم queryParamMap. paramMap يحمل فقط القيم المصرَّح عنها في مسار المسار مثل :id.",
    },
    {
      prompt: "ماذا يجب أن يعيد حارس لإعادة توجيه المستخدم لعنوان آخر بدل المنع؟",
      choices: [
        { id: "a", text: "UrlTree" },
        { id: "b", text: "نصًا عاديًا" },
        { id: "c", text: "void" },
        { id: "d", text: "رقمًا" },
      ],
      explanation: "الحارس يمكن أن يعيد true أو false أو UrlTree. إعادة UrlTree تخبر الـ router أين ينتقل بدلًا من ذلك.",
    },
    {
      prompt: "المسارات [{ path: 'products' }, { path: 'products/:id' }]. أيها يطابق /products/42؟",
      choices: [
        { id: "a", text: "'products' لأنه يأتي أولًا" },
        { id: "b", text: "'products/:id'" },
        { id: "c", text: "كلاهما ويعرض الـ router صفحتين" },
        { id: "d", text: "لا أحدهما: الرقم لا يكون مقطع مسار" },
      ],
      explanation: "مسار بلا أبناء يجب أن يستهلك عنوان URL كله. 'products' يترك '42' فيتابع الـ router إلى 'products/:id' الذي يلتقط id = '42'.",
    },
    {
      prompt: "أين يجب أن يوضع مسار البدل ** في القائمة؟",
      choices: [
        { id: "a", text: "أولًا ليعمل دائمًا" },
        { id: "b", text: "أخيرًا كشبكة أمان" },
        { id: "c", text: "لا يهم" },
        { id: "d", text: "بعد مسار الرئيسية مباشرة" },
      ],
      explanation: "الـ router يتوقف عند أول مطابقة و** يطابق كل شيء. ضعه أولًا فلا يُوصل أي مسار آخر؛ ضعه أخيرًا فيلتقط ما لم يلتقطه غيره.",
    },
    {
      prompt: "مع تفعيل withComponentInputBinding()، كيف يقرأ component وسيط المسار :id بأبسط شكل؟",
      choices: [
        { id: "a", text: "id = input.required<string>()" },
        { id: "b", text: "window.location.pathname.split(\"/\")[2]" },
        { id: "c", text: "new ActivatedRoute().id" },
        { id: "d", text: "لا يستطيع: الوسائط توجد في اللقطة فقط" },
      ],
      explanation: "مدخلات الـ router تربط وسائط المسار والاستعلام بخصائص input() بالاسم وتتحدّث عند تغيّر الوسيط. اللقطة تُقرأ مرة واحدة بالمقابل.",
    },
    {
      prompt: "ماذا يفعل الـ resolver؟",
      choices: [
        { id: "a", text: "يعيد توجيه كل زائر" },
        { id: "b", text: "يحمّل بيانات قبل فتح المسار" },
        { id: "c", text: "ينسّق الصفحة" },
        { id: "d", text: "يستبدل router-outlet" },
      ],
      explanation: "الـ resolver دالة يشغّلها الـ router قبل تفعيل مسار، فتفتح الصفحة وبياناتها جاهزة.",
    },
    {
      prompt: "أين يظهر مسار ابن؟",
      choices: [
        { id: "a", text: "في router-outlet الخاص بالابن داخل الأب" },
        { id: "b", text: "في عنوان المتصفح" },
        { id: "c", text: "خارج التطبيق" },
        { id: "d", text: "في index.html" },
      ],
      explanation: "لـ component الأب router-outlet. الابن المطابق يُرسم هناك بينما يبقى تخطيط الأب.",
    }
  ],
};
