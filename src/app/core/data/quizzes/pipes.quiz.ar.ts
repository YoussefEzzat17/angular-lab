import type { ArabicQuizBank } from './arabic-quizzes';

export const PIPES_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "أي pipe مدمج ينسّق الرقم 49.9 كعملة مثل $49.90 في en-US؟",
      choices: [
        { id: "a", text: "currency" },
        { id: "b", text: "number" },
        { id: "c", text: "percent" },
        { id: "d", text: "money" },
      ],
      explanation: "pipe الـ currency ينسّق رقمًا كمال باستخدام اللغة ورمز العملة. number ينسّق الأرقام فقط، وpercent يضرب في 100، وmoney ليس pipe مدمجًا.",
    },
    {
      prompt: "أي template يعرض قيمة Date بتنسيق تاريخ قصير؟",
      choices: [
        { id: "a", text: "{{ today | date:'shortDate' }}" },
        { id: "b", text: "{{ today.format(\"short\") }}" },
        { id: "c", text: "{{ date(today) }}" },
        { id: "d", text: "{{ today | format:'short' }}" },
      ],
      explanation: "pipe الـ date يأخذ اسم تنسيق كوسيط. shortDate من التنسيقات المعرّفة مسبقًا. كائنات Date بلا method format للقوالب، ولا يوجد pipe اسمه format.",
    },
    {
      prompt: "أي template يسلسل pipeين بشكل صحيح؟",
      choices: [
        { id: "a", text: "{{ name | uppercase | slice:0:3 }}" },
        { id: "b", text: "{{ name | uppercase(slice:0:3) }}" },
        { id: "c", text: "{{ name.uppercase | slice }}" },
        { id: "d", text: "{{ name | uppercase & slice:0:3 }}" },
      ],
      explanation: "الـ pipes تُطبَّق من اليسار لليمين ويصبح كل مخرج مدخل التالي. الوسائط تتبع نقطتين، فالسلسلة تُكتب بـ | بين الـ pipes.",
    },
    {
      prompt: "أي من هذه pipes Angular مدمجة؟ (اختر كل ما ينطبق)",
      choices: [
        { id: "a", text: "async" },
        { id: "b", text: "json" },
        { id: "c", text: "truncate" },
        { id: "d", text: "keyvalue" },
      ],
      explanation: "async وjson وkeyvalue تأتي مع Angular. truncate غير مدمج. في هذا التطبيق هو pipe مخصص معرّف في الصفحة.",
    },
    {
      prompt: "أي مزيّن وواجهة يُستخدمان لإنشاء pipe مخصص؟",
      choices: [
        { id: "a", text: "@Pipe وPipeTransform" },
        { id: "b", text: "@Directive وPipeTransform" },
        { id: "c", text: "@Pipe وOnInit" },
        { id: "d", text: "@Injectable وPipe" },
      ],
      explanation: "pipe مخصص صنف مزيَّن بـ @Pipe({ name }) ينفّذ PipeTransform. @Directive لسلوك DOM لا لتحويل القيم.",
    },
    {
      prompt: "أي method يجب أن ينفّذها كل pipe مخصص؟",
      choices: [
        { id: "a", text: "transform()" },
        { id: "b", text: "render()" },
        { id: "c", text: "apply()" },
        { id: "d", text: "format()" },
      ],
      explanation: "PipeTransform يتطلّب transform(value, ...args). Angular يستدعيه بالقيمة الممرَّرة وأي وسائط.",
    },
    {
      prompt: "component مستقل يمكنه استخدام pipe مخصص فقط إن كان الـ pipe مسرودًا في مصفوفة imports.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "المكوّنات المستقلة تصرّح بتبعياتها بما فيها الـ pipes مباشرة في imports. بدونه لا يجد القالب الـ pipe.",
    },
    {
      prompt: "ما الذي يجعل pipe نقيًا يعمل مجددًا؟",
      choices: [
        { id: "a", text: "كل دورة اكتشاف تغيير" },
        { id: "b", text: "تغيّر مدخله أو وسائطه (بالقيمة للبدائيات، بالمرجع للكائنات)" },
        { id: "c", text: "كل نقرة في أي مكان بالصفحة" },
        { id: "d", text: "فقط عند تنفيذ ngOnChanges" },
      ],
      explanation: "الـ pipes النقية مذكورة. تعيد العمل فقط عند تغيّر المدخل أو وسيط. البدائيات تُقارن بالقيمة والكائنات بالمرجع.",
    },
    {
      prompt: "أي تغيّر لا يعيد تشغيل pipe نقي مدخله مصفوفة؟",
      choices: [
        { id: "a", text: "تعيين مصفوفة جديدة تمامًا للخاصية" },
        { id: "b", text: "دفع عنصر إلى نفس نسخة المصفوفة" },
        { id: "c", text: "تغيير وسيط للـ pipe" },
        { id: "d", text: "تغيير اسم الـ pipe" },
      ],
      explanation: "الدفع لنفس المصفوفة يبقي نفس المرجع، فلا يرى الـ pipe النقي تغيّرًا. عيّن مصفوفة جديدة لإعادة التشغيل.",
    },
    {
      prompt: "أي template يمرّر حدًا رقميًا لـ pipe المخصص truncate؟",
      choices: [
        { id: "a", text: "{{ text | truncate: 15 }}" },
        { id: "b", text: "{{ text | truncate(15) }}" },
        { id: "c", text: "{{ text | truncate=15 }}" },
        { id: "d", text: "{{ text | truncate[15] }}" },
      ],
      explanation: "وسائط الـ pipe تتبع نقطتين كما في truncate: 15. الأقواس والمربعات ليست صيغة وسائط pipe.",
    },
    {
      prompt: "title هو 'Castle'. ماذا يعرض {{ title | uppercase | lowercase }}؟",
      choices: [
        { id: "a", text: "CASTLE" },
        { id: "b", text: "castle" },
        { id: "c", text: "Castle" },
        { id: "d", text: "خطأ: لا يمكن تسلسل الـ pipes" },
      ],
      explanation: "الـ pipes المتسلسلة تعمل من اليسار لليمين وكل واحدة تأخذ نتيجة السابقة. uppercase يعطي CASTLE وlowercase يحوّلها إلى castle.",
    },
    {
      prompt: "لماذا يكون pipe نقي عادة أرخص من استدعاء method تنسيق في الـ template؟",
      choices: [
        { id: "a", text: "الـ pipe النقي يُستدعى مجددًا فقط عند تغيّر مدخله؛ الـ method يعمل في كل فحص" },
        { id: "b", text: "الـ pipes تعمل على الخادم" },
        { id: "c", text: "الـ methods لا تستطيع إرجاع نصوص في الـ template" },
        { id: "d", text: "الـ pipe يغيّر القيمة الأصلية فلا يحتاج للعمل مجددًا" },
      ],
      explanation: "Angular يقيّم كل ربط عند فحص الـ component. الـ pipe النقي يتذكّر آخر مدخل ويتخطى العمل إن لم يتغيّر شيء.",
    },
    {
      prompt: "كيف تعطي pipe خيارًا مثل رمز العملة؟",
      choices: [
        { id: "a", text: "{{ price | currency:'EUR' }}" },
        { id: "b", text: "{{ price | currency('EUR') }}" },
        { id: "c", text: "{{ price | currency = 'EUR' }}" },
        { id: "d", text: "{{ currency(price, 'EUR') }}" },
      ],
      explanation: "الوسائط تأتي بعد اسم الـ pipe، كل واحدة بنقطتين. الوسائط الإضافية تُسلسل بنفس الطريقة كما في date:'short':'UTC'.",
    }
  ],
};
