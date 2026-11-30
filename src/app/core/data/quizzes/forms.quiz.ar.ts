import type { ArabicQuizBank } from './arabic-quizzes';

export const FORMS_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "أي directive يربط حقل إدخال واحد بحقل في نموذج موجَّه بالقالب؟",
      choices: [
        { id: "a", text: "ngModel" },
        { id: "b", text: "formControl" },
        { id: "c", text: "formGroup" },
        { id: "d", text: "formControlName" },
      ],
      explanation: "ngModel يصل الإدخال بخاصية في الـ component. formControl وformControlName للنماذج التفاعلية.",
    },
    {
      prompt: "أي وحدة توفّر النماذج الموجَّهة بالقالب؟",
      choices: [
        { id: "a", text: "FormsModule" },
        { id: "b", text: "ReactiveFormsModule" },
        { id: "c", text: "HttpClientModule" },
        { id: "d", text: "RouterModule" },
      ],
      explanation: "FormsModule يوفّر ngModel وتوجيهات النموذج الموجَّه بالقالب. ReactiveFormsModule للنماذج التفاعلية.",
    },
    {
      prompt: "لماذا يحتاج إدخال ngModel داخل <form> سمة name؟",
      choices: [
        { id: "a", text: "النموذج يستخدم الاسم لتسجيل التحكّم مع NgForm" },
        { id: "b", text: "المتصفحات ترفض إرسال حقول بلا id" },
        { id: "c", text: "الاسم للتنسيق CSS فقط" },
        { id: "d", text: "اختياري بلا أثر" },
      ],
      explanation: "داخل نموذج، NgForm يسجّل كل ngModel باسمه. بلا اسم يرمي Angular خطأ.",
    },
    {
      prompt: "أي صنف يحمل تحكّمات النموذج التفاعلي؟",
      choices: [
        { id: "a", text: "FormGroup" },
        { id: "b", text: "NgModel" },
        { id: "c", text: "NgForm" },
        { id: "d", text: "ControlValueAccessor" },
      ],
      explanation: "FormGroup يجمع نسخ FormControl ويُنشأ في صنف الـ component. NgModel وNgForm للنماذج الموجَّهة بالقالب.",
    },
    {
      prompt: "أي directive يربط FormGroup مُنشأ في الصنف بعنصر <form>؟",
      choices: [
        { id: "a", text: "[formGroup]" },
        { id: "b", text: "[ngModel]" },
        { id: "c", text: "[form]" },
        { id: "d", text: "ngForm" },
      ],
      explanation: "ربط [formGroup] يرفق نسخة FormGroup بالعنصر. ثم يستخدم كل إدخال formControlName.",
    },
    {
      prompt: "تحتاج لجعل تحكّم تفاعلي موجود اسمه email مطلوبًا وقت التشغيل. أي كود يفعل ذلك؟",
      choices: [
        { id: "a", text: "this.form.controls.email.addValidators(Validators.required)" },
        { id: "b", text: "this.form.email.required = true" },
        { id: "c", text: "إضافة سمة required لعنصر الإدخال فقط" },
        { id: "d", text: "this.form.controls.email.setRequired()" },
      ],
      explanation: "addValidators يضيف مدقّقًا للتحكّم. استدعِ updateValueAndValidity() بعدها لتقييم القاعدة الجديدة.",
    },
    {
      prompt: "لأن النماذج التفاعلية تُنشأ في صنف الـ component، يمكن اختبار منطقها وحدويًا دون رسم الـ template.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "FormGroup ومدقّقاته كائنات عادية في الصنف، فتختبرها الاختبارات مباشرة.",
    },
    {
      prompt: "أي من هذه مدقّقات مدمجة؟ (اختر كل ما ينطبق)",
      choices: [
        { id: "a", text: "Validators.required" },
        { id: "b", text: "Validators.email" },
        { id: "c", text: "Validators.pattern" },
        { id: "d", text: "Validators.match" },
      ],
      explanation: "required وemail وpattern مدقّقات مدمجة. Validators.match غير موجود، فتكتب تلك القاعدة كمدقّق مخصص.",
    },
    {
      prompt: "أي استدعاء يتحقق مما إذا كان للتحكّم حاليًا خطأ required؟",
      choices: [
        { id: "a", text: "control.hasError('required')" },
        { id: "b", text: "control.isError('required')" },
        { id: "c", text: "control.errors.required()" },
        { id: "d", text: "control.invalid('required')" },
      ],
      explanation: "hasError(key) يعيد true عندما يكون مفتاح المدقّق ذلك موجودًا في control.errors. التهجئات الأخرى ليست من الـ API.",
    },
    {
      prompt: "أي عبارة تقارن النهجين أفضل؟",
      choices: [
        { id: "a", text: "النماذج الموجَّهة بالقالب أفضل للنماذج المعقّدة الديناميكية" },
        { id: "b", text: "النماذج التفاعلية تناسب المعقّدة الديناميكية وأسهل للاختبار الوحدوي" },
        { id: "c", text: "لا يمكن استخدام النهجين في نفس التطبيق" },
        { id: "d", text: "النماذج الموجَّهة بالقالب وحدها تدعم التحقق" },
      ],
      explanation: "النماذج التفاعلية تبقي النموذج في الكود فتتوسّع وتُختبر جيدًا. الموجَّهة بالقالب أبسط للصغيرة. كلاهما يدعم التحقق ويمكن أن يتعايشا.",
    },
    {
      prompt: "مستخدم ينقر حقلًا ويغادر بلا كتابة. أي أعلام التحكّم صحيحة؟",
      choices: [
        { id: "a", text: "touched فقط" },
        { id: "b", text: "dirty فقط" },
        { id: "c", text: "touched وdirty" },
        { id: "d", text: "لا أحدهما" },
      ],
      explanation: "touched يسجّل فقدان التركيز. dirty يسجّل تغيّر القيمة، ولم يحدث هنا.",
    },
    {
      prompt: "ماذا يجب أن تعيد دالة مدقّق مخصص عندما تكون القيمة صالحة؟",
      choices: [
        { id: "a", text: "true" },
        { id: "b", text: "كائن فارغ" },
        { id: "c", text: "null" },
        { id: "d", text: "undefined" },
      ],
      explanation: "المدقّقات تعيد null بلا خطأ، أو كائنًا مفتاحه يسمّي المشكلة مثل { noSpaces: true }. ذلك المفتاح ما يقرأه القالب بـ hasError.",
    },
    {
      prompt: "لماذا تستدعي markAllAsTouched() قبل فحص form.valid عند الإرسال؟",
      choices: [
        { id: "a", text: "حتى تصبح كل رسائل الخطأ المخفية ظاهرة للمستخدم" },
        { id: "b", text: "يجعل النموذج صالحًا" },
        { id: "c", text: "يرسل البيانات للخادم" },
        { id: "d", text: "يعيد تعيين كل الحقول" },
      ],
      explanation: "رسائل الخطأ تنتظر عادة touched أو dirty. تعليم الكل touched يُظهر للمستخدم أي حقول ما زالت تحتاج انتباهًا بدل حجب صامت.",
    },
    {
      prompt: "متى تستخدم FormArray؟",
      choices: [
        { id: "a", text: "عندما يمكن أن يتغيّر عدد الحقول وقت التشغيل" },
        { id: "b", text: "لتنسيق الحقول" },
        { id: "c", text: "لإرسال طلبات HTTP" },
        { id: "d", text: "لاستبدال المدقّقات" },
      ],
      explanation: "FormArray يحمل قائمة تحكّمات تضيف إليها وتحذف منها بالكود، مثل أرقام هاتف إضافية.",
    },
    {
      prompt: "ما أحدث خيار للنماذج في Angular 22؟",
      choices: [
        { id: "a", text: "Signal Forms" },
        { id: "b", text: "NgModel فقط" },
        { id: "c", text: "FormBuilder فقط" },
        { id: "d", text: "نماذج jQuery" },
      ],
      explanation: "Signal Forms تبقي البيانات في signal. النماذج التفاعلية والموجَّهة بالقالب ما زالت تعمل أيضًا.",
    }
  ],
};
