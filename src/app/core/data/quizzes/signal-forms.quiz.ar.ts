import type { ArabicQuizBank } from './arabic-quizzes';

export const SIGNAL_FORMS_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "أي حزمة تعطيك Signal Forms؟",
      choices: [
        { id: "a", text: "@angular/signals-forms" },
        { id: "b", text: "@angular/forms/signals" },
        { id: "c", text: "rxjs/forms" },
        { id: "d", text: "@angular/forms/old" },
      ],
      explanation: "form() وrequired() وemail() وFormField تأتي من @angular/forms/signals.",
    },
    {
      prompt: "ما مصدر الحقيقة لنموذج Signal Form؟",
      choices: [
        { id: "a", text: "عنصر DOM مخفي" },
        { id: "b", text: "signal يحمل نموذج بياناتك" },
        { id: "c", text: "عنوان URL" },
        { id: "d", text: "localStorage" },
      ],
      explanation: "تمرّر لـ form() signal قابلًا للكتابة. الكتابة تحدّث ذلك الـ signal، وتغييره يحدّث الحقول.",
    },
    {
      prompt: "النماذج التفاعلية تتوقف عن العمل في Angular 22.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "النماذج التفاعلية والموجَّهة بالقالب ما زالت تعمل. Signal Forms خيار آخر.",
    },
    {
      prompt: "كيف تنشئ نموذجًا من نموذج بيانات؟",
      choices: [
        { id: "a", text: "const f = new FormGroup(model);" },
        { id: "b", text: "const f = form(model);" },
        { id: "c", text: "const f = signalForm(model);" },
        { id: "d", text: "const f = createForm(model);" },
      ],
      explanation: "form(model) يلفّ الـ signal في شجرة حقول.",
    },
    {
      prompt: "كيف تربط حقلًا بإدخال؟",
      choices: [
        { id: "a", text: "<input [(form)]=\"f.name\" />" },
        { id: "b", text: "<input form=\"f.name\" />" },
        { id: "c", text: "<input [formField]=\"f.name\" />" },
        { id: "d", text: "<input ngModel=\"f.name\" />" },
      ],
      explanation: "directive الـ FormField يستخدم سمة [formField] ويأخذ الحقل.",
    },
    {
      prompt: "كيف تقرأ القيمة الحالية لحقل؟",
      choices: [
        { id: "a", text: "f.name.value" },
        { id: "b", text: "f.name().value()" },
        { id: "c", text: "f.name.get()" },
        { id: "d", text: "f().name" },
      ],
      explanation: "f.name هو الحقل. استدعِه للحصول على حالته ثم استدعِ value().",
    },
    {
      prompt: "أين تصرّح قواعد التحقق؟",
      choices: [
        { id: "a", text: "داخل الـ template بسمات فقط" },
        { id: "b", text: "في دالة مخطط تُمرَّر لـ form()" },
        { id: "c", text: "في angular.json" },
        { id: "d", text: "في المسار" },
      ],
      explanation: "الوسيط الثاني لـ form() دالة تستدعي required() وemail() وأمثالها على المسارات.",
    },
    {
      prompt: "أي من هذه قواعد يمكنك إضافتها؟",
      choices: [
        { id: "a", text: "required" },
        { id: "b", text: "email" },
        { id: "c", text: "minLength" },
        { id: "d", text: "paintRed" },
      ],
      explanation: "required وemail وminLength وmaxLength وmin وmax وpattern كلها موجودة.",
    },
    {
      prompt: "كيف تعطي قاعدة رسالة مخصصة؟",
      choices: [
        { id: "a", text: "عدّل ملف الخطأ" },
        { id: "b", text: "مرّر { message: \"...\" } كخيار" },
        { id: "c", text: "لا تستطيع" },
        { id: "d", text: "استخدم pipe" },
      ],
      explanation: "القواعد تأخذ كائن خيارات، مثل required(path, { message: \"أدخل بريدًا\" }).",
    },
    {
      prompt: "أي حالة تخبرك أن الحقل غير صالح الآن؟",
      choices: [
        { id: "a", text: "f.email().ok" },
        { id: "b", text: "f.email.bad" },
        { id: "c", text: "f.email().invalid()" },
        { id: "d", text: "f().error" },
      ],
      explanation: "لحالة الحقل signals مثل valid() وinvalid() وtouched() وdirty() وerrors().",
    },
    {
      prompt: "لماذا تظهر الأخطاء فقط بعد touched()؟",
      choices: [
        { id: "a", text: "Angular يفرض ذلك" },
        { id: "b", text: "حتى لا يُعاتَب المستخدمون قبل الكتابة" },
        { id: "c", text: "أسرع" },
        { id: "d", text: "الأخطاء توجد فقط بعد اللمس" },
      ],
      explanation: "الحقل يبدأ غير ممسوس. إظهار الأخطاء بعد مغادرة المستخدم ألطف.",
    },
    {
      prompt: "ماذا يفعل submit(form, action)؟",
      choices: [
        { id: "a", text: "يشغّل الإجراء دائمًا" },
        { id: "b", text: "يرسل النموذج للخادم وحده" },
        { id: "c", text: "يشغّل الإجراء فقط عندما يكون النموذج صالحًا ويتتبع أنه يُرسل" },
        { id: "d", text: "يعيد تعيين النموذج" },
      ],
      explanation: "يعلّم الحقول ممسوسة، يفحص الصلاحية، يشغّل إجراءك إن كان صالحًا ويعرض submitting().",
    }
  ],
};
