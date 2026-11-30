import type { ArabicQuizBank } from './arabic-quizzes';

export const MOVIES_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "متى يُرسل طلب HttpClient فعليًا؟",
      choices: [
        { id: "a", text: "عند الاشتراك في الـ Observable المُعاد" },
        { id: "b", text: "فور إنشاء الخدمة" },
        { id: "c", text: "في كل دورة اكتشاف تغيير" },
        { id: "d", text: "عند تدمير الـ component" },
      ],
      explanation: "HttpClient يعيد Observable باردًا. يُرسل الطلب عند الاشتراك، ويمكن لـ async pipe أو toSignal الاشتراك عنك.",
    },
    {
      prompt: "في تطبيق مستقل، أي دالة تسجّل HttpClient في app.config؟",
      choices: [
        { id: "a", text: "provideHttpClient()" },
        { id: "b", text: "provideRouter()" },
        { id: "c", text: "importHttp()" },
        { id: "d", text: "enableFetch()" },
      ],
      explanation: "provideHttpClient() يعدّ HttpClient في مزوّدات التطبيق. provideRouter للتوجيه.",
    },
    {
      prompt: "ماذا يعيد this.http.get<Movie[]>(url)؟",
      choices: [
        { id: "a", text: "Observable من Movie[]" },
        { id: "b", text: "Promise من Movie[]" },
        { id: "c", text: "مصفوفة Movie[] فورًا" },
        { id: "d", text: "void" },
      ],
      explanation: "methods HttpClient تعيد Observables. معامل النوع يصف الجسم المتوقع.",
    },
    {
      prompt: "لماذا تلفّ استدعاءات HttpClient في service بدل استدعائها من الـ component؟",
      choices: [
        { id: "a", text: "عنوان URL ومنطق البيانات يبقيان في مكان واحد، والخدمة سهلة الإعادة والاختبار" },
        { id: "b", text: "Angular يفرض ذلك" },
        { id: "c", text: "يجعل الطلبات أسرع" },
        { id: "d", text: "يمنع أخطاء CORS" },
      ],
      explanation: "الخدمة تبقي المكوّنات مركّزة على العرض. يمكن إعادة استخدام نفس الاستدعاء، والاختبارات تستبدل الخدمة بمزيّف.",
    },
    {
      prompt: "ماذا يجب أن يعرض الـ template بينما الطلب معلّق؟",
      choices: [
        { id: "a", text: "مؤشر تحميل" },
        { id: "b", text: "لا شيء بلا تفسير" },
        { id: "c", text: "قائمة فارغة تبدو كنتيجة فارغة" },
        { id: "d", text: "رسالة خطأ من آخر طلب" },
      ],
      explanation: "حالة التحميل تخبر المستخدم أن الطلب جارٍ. قائمة فارغة توحي بعدم وجود بيانات وهذا مضلّل.",
    },
    {
      prompt: "أي عامل RxJS يعالج خطأ من طلب HTTP داخل pipe؟",
      choices: [
        { id: "a", text: "catchError" },
        { id: "b", text: "finalize" },
        { id: "c", text: "tap" },
        { id: "d", text: "shareReplay" },
      ],
      explanation: "catchError يتيح تحويل الخطأ لقيمة بديلة أو إعادة رميه. finalize عند الاكتمال، وtap للمراقبة فقط، وshareReplay للتخزين المؤقت.",
    },
    {
      prompt: "أي ممارسات جيدة لحالات التحميل والخطأ؟ (اختر كل ما ينطبق)",
      choices: [
        { id: "a", text: "أظهر رسالة تحميل أثناء تشغيل الطلب" },
        { id: "b", text: "أظهر خطأ مع زر إعادة عند الفشل" },
        { id: "c", text: "أخفِ الأخطاء بصمت حتى لا يلاحظ المستخدمون" },
        { id: "d", text: "اعرض قائمة فارغة بلا تفسير" },
      ],
      explanation: "المستخدمون يحتاجون تغذية راجعة للحالتين. إخفاء الأخطاء أو عدم الإظهار يتركهم بلا يقين.",
    },
    {
      prompt: "أين يجب حساب التصفية على أفلام محمّلة مسبقًا؟",
      choices: [
        { id: "a", text: "في signal محسوب مشتق من القائمة المحمّلة ومصطلح البحث" },
        { id: "b", text: "داخل استدعاء HTTP نفسه" },
        { id: "c", text: "بتعديل المصفوفة في الـ constructor" },
        { id: "d", text: "بإزالة عناصر من DOM يدويًا" },
      ],
      explanation: "signal محسوب يعيد حساب القائمة المصفّاة عند تغيّر البحث أو البيانات، ويبقي القالب متزامنًا بلا عمل DOM يدوي.",
    },
    {
      prompt: "افتراضيًا، HttpClient يحلّل جسم استجابة JSON عنك.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "responseType الافتراضي هو json، فيصل الجسم ككائن محلّل يطابق النوع الذي قدّمته.",
    },
    {
      prompt: "ماذا يحدث عندما تردّ الـ API بحالة 404؟",
      choices: [
        { id: "a", text: "الـ Observable يخطئ، فيعمل catchError أو رد الخطأ" },
        { id: "b", text: "يكتمل بصمت بلا بيانات" },
        { id: "c", text: "يطلق null" },
        { id: "d", text: "يعيد المحاولة تلقائيًا إلى الأبد" },
      ],
      explanation: "الاستجابات خارج 2xx أخطاء في HttpClient. عليك معالجتها بـ catchError أو رد خطأ المشترك.",
    },
    {
      prompt: "الخادم يجيب 404 Not Found. ماذا يستلم كودك من HttpClient؟",
      choices: [
        { id: "a", text: "next() بنص الخطأ كجسم" },
        { id: "b", text: "error() مع HttpErrorResponse" },
        { id: "c", text: "لا شيء: الـ Observable لا يطلق أبدًا" },
        { id: "d", text: "next() بجسم فارغ" },
      ],
      explanation: "HttpClient يعامل أي حالة خارج 2xx كخطأ. رد الخطأ يستلم HttpErrorResponse يحمل الحالة والرسالة.",
    },
    {
      prompt: "مكوّنان يشتركان في نفس Observable من http.get() بلا مشاركة. كم طلبًا يخرج؟",
      choices: [
        { id: "a", text: "واحد لأن عنوان URL نفسه" },
        { id: "b", text: "اثنان لأن كل اشتراك يبدأ طلبه" },
        { id: "c", text: "لا شيء حتى يشترك ثالث" },
        { id: "d", text: "واحد والثاني يحصل على نتيجة مخزّنة" },
      ],
      explanation: "Observable HttpClient بارد: الطلب وصفة تعمل مرة لكل مشترك. shareReplay(1) أو حفظ النتيجة في signal يجعلهما يتشاركان طلبًا واحدًا.",
    },
    {
      prompt: "ماذا يفعل provideHttpClient() وأين يوضع؟",
      choices: [
        { id: "a", text: "يجعل HttpClient متاحًا للحقن؛ مرة واحدة في إعداد التطبيق" },
        { id: "b", text: "يرسل طلب اختبار عند البدء؛ في main.ts" },
        { id: "c", text: "يخزّن كل استجابة؛ في كل service" },
        { id: "d", text: "يستبدل الحاجة للخدمات؛ في كل component" },
      ],
      explanation: "provideHttpClient() يسجّل HttpClient (ومكان إعداد المقاطعات) للتطبيق كله. بعدها أي خدمة تحقنه.",
    }
  ],
};
