import type { ArabicQuizBank } from './arabic-quizzes';

export const GUARDS_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "أي قيم يمكن أن يعيدها حارس canActivate؟ (اختر كل ما ينطبق)",
      choices: [
        { id: "a", text: "boolean" },
        { id: "b", text: "UrlTree" },
        { id: "c", text: "Observable<boolean | UrlTree>" },
        { id: "d", text: "number" },
      ],
      explanation: "الحارس يمكن أن يعيد boolean أو UrlTree لإعادة توجيه أو Observable أو Promise يحلّ لأحدهما. الرقم ليس نتيجة صالحة.",
    },
    {
      prompt: "أي نوع يوضّح حارس مسار وظيفي يقرر إن كان المسار يمكن تفعيله؟",
      choices: [
        { id: "a", text: "CanActivateFn" },
        { id: "b", text: "CanActivate" },
        { id: "c", text: "RouteResolver" },
        { id: "d", text: "HttpInterceptorFn" },
      ],
      explanation: "CanActivateFn نوع الحارس الوظيفي. HttpInterceptorFn لمقاطعات HTTP لا للمسارات.",
    },
    {
      prompt: "ماذا يحدث عندما يعيد حارس canActivate القيمة false؟",
      choices: [
        { id: "a", text: "تُلغى الملاحة ويبقى المستخدم حيث كان" },
        { id: "b", text: "تُعاد تحميل الصفحة" },
        { id: "c", text: "يُرمى خطأ لوحدة التحكم ويتوقف التطبيق" },
        { id: "d", text: "يُرسل المستخدم دائمًا إلى /" },
      ],
      explanation: "إعادة false تمنع الملاحة. لإرسال المستخدم لمكان آخر أعد UrlTree.",
    },
    {
      prompt: "أي إعادة من الحارس ترسل مستخدمًا غير مصادَق إلى /login؟",
      choices: [
        { id: "a", text: "return inject(Router).createUrlTree(['/login'])" },
        { id: "b", text: "return '/login'" },
        { id: "c", text: "return window.location.assign(\"/login\")" },
        { id: "d", text: "return void" },
      ],
      explanation: "createUrlTree يبني UrlTree يتبعه الـ router كإعادة توجيه. إعادة نص مجرد ليست نتيجة حارس صالحة.",
    },
    {
      prompt: "حارس canActivate يعمل قبل إنشاء الـ component الموجَّه.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "الحرّاس يعملون أثناء الملاحة قبل التفعيل. إن منع حارس، لا يُنشأ الـ component.",
    },
    {
      prompt: "أي حارس يسأل إن كان المستخدم قد يغادر صفحة، مثل التحذير من تغييرات غير محفوظة؟",
      choices: [
        { id: "a", text: "canDeactivate" },
        { id: "b", text: "canActivate" },
        { id: "c", text: "canMatch" },
        { id: "d", text: "resolve" },
      ],
      explanation: "canDeactivate يعمل عند مغادرة مسار، فهو المكان المناسب لفحص التغييرات غير المحفوظة.",
    },
    {
      prompt: "أي حارس يقرر إن كان المسار موجودًا أصلًا لهذا المستخدم، مثل علم ميزة أو دور؟",
      choices: [
        { id: "a", text: "canMatch" },
        { id: "b", text: "canActivate" },
        { id: "c", text: "canDeactivate" },
        { id: "d", text: "canUnlock" },
      ],
      explanation: "canMatch يقرر إن استُخدم إعداد مسار أصلًا. إن أعاد false يجرّب الـ router المسار المطابق التالي.",
    },
    {
      prompt: "أي حارس يحمّل بيانات قبل عرض صفحة بدل الإجابة بنعم أو لا؟",
      choices: [
        { id: "a", text: "resolve" },
        { id: "b", text: "canActivate" },
        { id: "c", text: "canMatch" },
        { id: "d", text: "canDeactivate" },
      ],
      explanation: "الـ resolver يجلب بيانات قبل التفعيل. ثم يستلمها الـ component دون جلبها بنفسه.",
    },
    {
      prompt: "أي حارس يطبّق نفس الفحص على كل مسار ابن تحت أب؟",
      choices: [
        { id: "a", text: "canActivateChild" },
        { id: "b", text: "canActivate" },
        { id: "c", text: "canMatch" },
        { id: "d", text: "resolve" },
      ],
      explanation: "canActivateChild يعمل لكل مسار ابن تحت الأب. canActivate يعمل فقط للمسار المرفق به.",
    },
    {
      prompt: "يجب إضافة حارس لمسار حتى لا يفتحه زوار بلا دور. أي وصف أفضل للتغيير؟",
      choices: [
        { id: "a", text: "أرفق حارس canActivate بذلك المسار في إعداد المسارات" },
        { id: "b", text: "أخفِ الرابط بـ CSS فقط" },
        { id: "c", text: "أضف حارس resolve يحذف المسار" },
        { id: "d", text: "لفّ التطبيق كله بـ directive" },
      ],
      explanation: "الحرّاس تُصرَّح في إعداد المسارات. إخفاء رابط وحده لا يمنع زائرًا من كتابة عنوان URL.",
    },
    {
      prompt: "حارس وظيفي يحتاج الـ router وخدمة المصادقة. كيف يحصل عليهما؟",
      choices: [
        { id: "a", text: "يستدعي inject() داخل دالة الحارس" },
        { id: "b", text: "عبر معاملات constructor مثل صنف" },
        { id: "c", text: "عبر @Input على المسار" },
        { id: "d", text: "من متغير عام" },
      ],
      explanation: "دالة الحارس تعمل في سياق حقن، فـ inject() يعمل داخلها. لذلك لم تعد الحرّاس تحتاج أن تكون أصنافًا.",
    },
    {
      prompt: "عضو مسجّل يفتح صفحة يعيد حارسها false لكل من ليس مسؤولًا. ماذا يحدث؟",
      choices: [
        { id: "a", text: "يُرسل لصفحة الدخول" },
        { id: "b", text: "تُلغى الملاحة ويبقى حيث كان" },
        { id: "c", text: "تُفتح الصفحة بلا بياناتها" },
        { id: "d", text: "Angular يرمي خطأ" },
      ],
      explanation: "false يلغي الملاحة فقط. لإرسال العضو لمكان مفيد يجب أن يعيد الحارس UrlTree.",
    },
    {
      prompt: "لأن الحارس يعمل في المتصفح، يكفي وحده لحماية بيانات خاصة.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "أي شخص يمكنه تغيير الكود في متصفحه أو استدعاء API مباشرة. الحارس يحسّن التجربة؛ ويجب أن يتحقق الخادم من الصلاحيات.",
    }
  ],
};
