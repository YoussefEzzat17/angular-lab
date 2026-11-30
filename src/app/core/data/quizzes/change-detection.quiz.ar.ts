import type { ArabicQuizBank } from './arabic-quizzes';

export const CHANGE_DETECTION_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "في Angular 22، أي استراتيجية يستخدمها component إن لم تضبط واحدة؟",
      choices: [
        { id: "a", text: "ChangeDetectionStrategy.Eager" },
        { id: "b", text: "ChangeDetectionStrategy.OnPush" },
        { id: "c", text: "ChangeDetectionStrategy.Manual" },
        { id: "d", text: "ChangeDetectionStrategy.Signal" },
      ],
      explanation: "OnPush هو الافتراضي الآن. Eager (Default القديم) يفحص كل component في كل مرور، وعليك طلبه صراحة.",
    },
    {
      prompt: "تحت OnPush، متى يُفحص الـ component افتراضيًا؟",
      choices: [
        { id: "a", text: "عند تغيّر مرجع مدخل، أو وقوع حدث داخله، أو إطلاق async pipe" },
        { id: "b", text: "كل 16 مللي ثانية" },
        { id: "c", text: "فقط أثناء ngOnInit" },
        { id: "d", text: "كلما فُحص أي component آخر" },
      ],
      explanation: "OnPush يتخطى الـ component ما لم يعلّمه أحد هذه المحفّزات كمتسخ. لهذا أرخص من Default.",
    },
    {
      prompt: "أي مما يلي يطلق فحصًا لـ component بـ OnPush؟ (اختر كل ما ينطبق)",
      choices: [
        { id: "a", text: "تغيّر مرجع @Input" },
        { id: "b", text: "تشغيل معالج حدث في قالبه" },
        { id: "c", text: "إطلاق Observable عبر async pipe" },
        { id: "d", text: "مؤقّت يعمل في service غير مرتبطة" },
      ],
      explanation: "المدخلات وأحداثه وasync pipe تعلّمه متسخًا. مؤقّت غير مرتبط لا يفعل، ما لم يُعلَّم الـ component.",
    },
    {
      prompt: "تحت OnPush، تعديل خاصية لكائن مدخل في مكانه يعيد رسم الـ component دائمًا.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "OnPush يقارن مراجع المدخلات. نفس الكائن بخاصية متغيّرة ليس مرجعًا جديدًا، فلا يُفحص الـ component.",
    },
    {
      prompt: "component بـ OnPush يعرض مصفوفة يغيّرها الأب بـ push. ما الإصلاح المعتاد؟",
      choices: [
        { id: "a", text: "تعيين مرجع مصفوفة جديد، مثلًا بمعامل الانتشار" },
        { id: "b", text: "استدعاء detectChanges() عند كل نقرة" },
        { id: "c", text: "إزالة OnPush من الـ component" },
        { id: "d", text: "لف الـ push داخل setTimeout" },
      ],
      explanation: "مرجع جديد تغيّر ظاهر، فيفحص OnPush الـ component. استدعاء detectChanges في كل مكان أو إزالة OnPush يضيّع الفائدة.",
    },
    {
      prompt: "ماذا يفعل ChangeDetectorRef.markForCheck()؟",
      choices: [
        { id: "a", text: "يعلّم الـ component وأسلافه ليُفحصوا في المرور التالي" },
        { id: "b", text: "يشغّل اكتشاف التغيير فورًا ويدمّر العرض" },
        { id: "c", text: "يلغي الاشتراك من كل Observable" },
        { id: "d", text: "يعيد تحميل الصفحة" },
      ],
      explanation: "markForCheck يخبر Angular أن شيئًا تغيّر بلا حدث. لا يشغّل الفحص نفسه.",
    },
    {
      prompt: "ماذا يفعل ChangeDetectorRef.detectChanges()؟",
      choices: [
        { id: "a", text: "يشغّل اكتشاف التغيير لهذا العرض فورًا" },
        { id: "b", text: "يجدول فحصًا للدورة التالية فقط" },
        { id: "c", text: "يدمّر الـ component" },
        { id: "d", text: "يقرأ قيمة signal" },
      ],
      explanation: "detectChanges يشغّل الفحص تزامنيًا للعرض وأبنائه. markForCheck يعلّم العرض فقط لفحص لاحق.",
    },
    {
      prompt: "component بـ OnPush يقرأ signal في قالبه. ماذا يحدث عند تغيّر ذلك الـ signal؟",
      choices: [
        { id: "a", text: "Angular يجدول فحصًا لذلك الـ component" },
        { id: "b", text: "لا شيء حتى يعمل ngOnChanges" },
        { id: "c", text: "يعاد تحميل التطبيق كله" },
        { id: "d", text: "الـ signal يرمي خطأ" },
      ],
      explanation: "قراءة signal في القالب تربط العرض بذلك الـ signal. التغيير يعلّم الـ component للفحص، فيعمل OnPush بلا استدعاءات يدوية.",
    },
    {
      prompt: "مع الـ signals، يمكن لـ component بـ OnPush التحديث عند تغيّر signal دون استدعاء markForCheck().",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "قراءات الـ signal متتبَّعة، فالإطار يعلّم المكوّنات المناسبة للفحص تلقائيًا.",
    },
    {
      prompt: "أي تركيبة تقلّل أكثر الفحص غير الضروري في component يحمل حالة واجهة قابلة للتغيير؟",
      choices: [
        { id: "a", text: "OnPush مع signals للحالة" },
        { id: "b", text: "Default مع ngDoCheck لا يفعل شيئًا" },
        { id: "c", text: "Default مع setInterval يحدّث حقلًا كل مللي ثانية" },
        { id: "d", text: "Default مع detectChanges يدوي في كل method" },
      ],
      explanation: "OnPush يحدّ الفحوص للمحفّزات الحقيقية، والـ signals توفّر تلك المحفّزات عند تغيّر الحالة. الباقي يزيد العمل.",
    },
    {
      prompt: "component بـ OnPush يعرض `count` حقلًا عاديًا. رد setTimeout يزيده. ماذا يحدث على الشاشة؟",
      choices: [
        { id: "a", text: "لا يتغيّر شيء ظاهر، لأن شيئًا لم يعلّم الـ component متسخًا" },
        { id: "b", text: "يتحدّث الرقم لأن المؤقّتات تحدّث التطبيق كله دائمًا" },
        { id: "c", text: "Angular يرمي خطأ" },
        { id: "d", text: "يتحدّث الرقم في أول نبضة مؤقّت فقط" },
      ],
      explanation: "المؤقّت ليس تغيّر مدخل ولا حدثًا داخل الـ component ولا قراءة signal. خزّن القيمة في signal() فيتحدّث القالب.",
    },
    {
      prompt: "عندما يقع حدث داخل component بـ OnPush، Angular يعلّم أيضًا مكوّنات الآباء حتى يُفحص المسار إليه.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "الحدث يعلّم الـ component وكل سلف فوقه متسخًا، فيُسار في الشجرة نزولًا إلى الـ component الذي يحتاج التحديث.",
    },
    {
      prompt: "component بـ OnPush يضبط حقلًا عاديًا داخل setTimeout. ماذا يحدث للشاشة؟",
      choices: [
        { id: "a", text: "تتحدّث فورًا" },
        { id: "b", text: "قد تبقى تعرض القيمة القديمة لأن Angular لم يُخبَر" },
        { id: "c", text: "يتوقف التطبيق" },
        { id: "d", text: "يُدمَّر الـ component" },
      ],
      explanation: "الحقل العادي يتغيّر بصمت. استخدم signal ليُخبَر Angular ويعيد فحص الـ component.",
    },
    {
      prompt: "أي مما يلي يوقظ component بـ OnPush؟",
      choices: [
        { id: "a", text: "تغيّر signal مقروء في قالبه" },
        { id: "b", text: "تغيّر متغير عام" },
        { id: "c", text: "تغيّر حجم نافذة المتصفح" },
        { id: "d", text: "تغيّر CSS" },
      ],
      explanation: "أحداث القالب والـ signals المقروءة فيه والمدخلات الجديدة وasync pipe كلها توقظه.",
    }
  ],
};
