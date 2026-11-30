import type { ArabicQuizBank } from './arabic-quizzes';

export const BINDING_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "أي صيغة تُستخدم للاستيفاء (interpolation) في قوالب Angular؟",
      choices: [
        { id: "a", text: "{{ value }}" },
        { id: "b", text: "[value]" },
        { id: "c", text: "(value)" },
        { id: "d", text: "*value" },
      ],
      explanation: "الأقواس المزدوجة {{ }} هي صيغة الاستيفاء في Angular. تقيّم تعبيرًا وتعرض قيمته كنص.",
    },
    {
      prompt: "أي template يربط خاصية disabled في الزر بالحقل المنطقي isLoading؟",
      choices: [
        { id: "a", text: "disabled=\"isLoading\"" },
        { id: "b", text: "[disabled]=\"isLoading\"" },
        { id: "c", text: "{{disabled}}=\"isLoading\"" },
        { id: "d", text: "(disabled)=\"isLoading\"" },
      ],
      explanation: "الأقواس المربعة تربط خاصية DOM بتعبير. بدونها، disabled=\"isLoading\" يضع النص الحرفي \"isLoading\" بدل قراءة الحقل.",
    },
    {
      prompt: "أي صيغة تشغّل save() عند نقر المستخدم على زر؟",
      choices: [
        { id: "a", text: "[click]=\"save()\"" },
        { id: "b", text: "(click)=\"save()\"" },
        { id: "c", text: "*click=\"save()\"" },
        { id: "d", text: "{click}=\"save()\"" },
      ],
      explanation: "الأقواس تربط حدثًا. (click) يستمع لنقرة DOM ويستدعي save() عند وقوعها.",
    },
    {
      prompt: "إلى ماذا يتوسّع [(ngModel)]=\"name\"؟",
      choices: [
        { id: "a", text: "[ngModel]=\"name\" و (ngModelChange)=\"name = $event\"" },
        { id: "b", text: "[ngModel]=\"name\" و (click)=\"name = $event\"" },
        { id: "c", text: "ngModel=\"name\" و (input)=\"name\"" },
        { id: "d", text: "[value]=\"name\" و (change)=\"name\"" },
      ],
      explanation: "اختصار banana-in-a-box [( )] هو ربط خاصية مع ربط حدث. القيمة تدخل إلى الحقل، والتغييرات تعود منه.",
    },
    {
      prompt: "الاستيفاء يعيد رسم النص تلقائيًا عندما تتغيّر خاصية الـ component.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "اكتشاف التغيير يعيد تقييم التعبير المرتبط بعد الأحداث ويحدّث نص DOM عند اختلاف القيمة.",
    },
    {
      prompt: "أي روابط صالحة في template لـ Angular؟ (اختر كل ما ينطبق)",
      choices: [
        { id: "a", text: "[src]=\"imageUrl\"" },
        { id: "b", text: "[class.active]=\"isActive\"" },
        { id: "c", text: "[attr.aria-label]=\"label\"" },
        { id: "d", text: "{{ src }}=\"imageUrl\"" },
      ],
      explanation: "[attr.x] يربط سمات HTML بلا خاصية DOM مطابقة، مثل aria-label. لا يمكن استخدام {{ }} كاسم سمة.",
    },
    {
      prompt: "أي template يستدعي submit() فقط عند رفع مفتاح Enter داخل حقل إدخال؟",
      choices: [
        { id: "a", text: "(keyup.enter)=\"submit()\"" },
        { id: "b", text: "(keyenter)=\"submit()\"" },
        { id: "c", text: "[keyup.enter]=\"submit()\"" },
        { id: "d", text: "*keyup=\"submit()\"" },
      ],
      explanation: "Angular يدعم معدّلات المفاتيح في ربط الأحداث. keyup.enter يصفّي حدث keyup لمفتاح Enter.",
    },
    {
      prompt: "أي تعبير غير مسموح داخل {{ }}؟",
      choices: [
        { id: "a", text: "{{ name.toUpperCase() }}" },
        { id: "b", text: "{{ count + 1 }}" },
        { id: "c", text: "{{ user?.name }}" },
        { id: "d", text: "{{ let x = 5 }}" },
      ],
      explanation: "تعبيرات الـ template يجب أن تكون تعبيرًا واحدًا. التصريحات مثل let x = 5 جمل، فيرفضها Angular.",
    },
    {
      prompt: "ماذا يفعل title=\"Hello\" (بدون أقواس) على عنصر HTML عادي؟",
      choices: [
        { id: "a", text: "يربط خاصية title بالتعبير Hello" },
        { id: "b", text: "يضع سمة title ثابتة بالنص Hello" },
        { id: "c", text: "ينشئ ربطًا ثنائي الاتجاه" },
        { id: "d", text: "يسبب خطأ ترجمة" },
      ],
      explanation: "بدون أقواس القيمة نص عادي وليست تعبيرًا. الأقواس هي ما يحوّل الطرف الأيمن إلى ربط حي.",
    },
    {
      prompt: "ماذا يجب أن يستورد component مستقل ليعمل [(ngModel)]؟",
      choices: [
        { id: "a", text: "FormsModule" },
        { id: "b", text: "HttpClientModule" },
        { id: "c", text: "RouterModule" },
        { id: "d", text: "CommonModule فقط" },
      ],
      explanation: "ngModel يوفّره FormsModule. الـ component المستقل يجب أن يذكره في مصفوفة imports.",
    },
    {
      prompt: "حقل نص يبدأ بـ value=\"Castle in the Sky\" في HTML. المستخدم يكتب \"Spirited Away\". ماذا يعيد getAttribute(\"value\") و input.value؟",
      choices: [
        { id: "a", text: "كلاهما يعيد \"Spirited Away\"" },
        { id: "b", text: "getAttribute يعيد \"Castle in the Sky\"، وinput.value يعيد \"Spirited Away\"" },
        { id: "c", text: "كلاهما يعيد \"Castle in the Sky\"" },
        { id: "d", text: "getAttribute يعيد \"Spirited Away\"، وinput.value يعيد \"Castle in the Sky\"" },
      ],
      explanation: "السمة هي القيمة الابتدائية في الوسم ولا تتغيّر. الخاصية هي القيمة الحيّة. لذلك Angular يربط الخصائص.",
    },
    {
      prompt: "في أي اتجاه تتدفّق البيانات في ربط حدث مثل (click)=\"save()\"؟",
      choices: [
        { id: "a", text: "من الصنف إلى الـ template" },
        { id: "b", text: "من الـ template إلى الصنف" },
        { id: "c", text: "في الاتجاهين معًا" },
        { id: "d", text: "لا تتدفّق: تشغّل كودًا فقط" },
      ],
      explanation: "المستخدم يفعل شيئًا في الصفحة، والحدث يصل إلى صنفك. الاستيفاء وربط الخصائص يسيران في الاتجاه الآخر.",
    },
    {
      prompt: "ما هو $event داخل (input)=\"onType($event)\"؟",
      choices: [
        { id: "a", text: "كائن الحدث الذي أرسله المتصفح" },
        { id: "b", text: "النص الذي كتبه المستخدم" },
        { id: "c", text: "نسخة الـ component" },
        { id: "d", text: "وعد (promise) بالحدث التالي" },
      ],
      explanation: "$event هو حدث المتصفح. عند الكتابة يحمل عنصر الإدخال في event.target، فتقرأ النص من (event.target as HTMLInputElement).value.",
    }
  ],
};
