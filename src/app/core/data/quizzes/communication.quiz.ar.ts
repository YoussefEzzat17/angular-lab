import type { ArabicQuizBank } from './arabic-quizzes';

export const COMMUNICATION_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "أي مزيّن يتيح للأب تمرير بيانات إلى ابن؟",
      choices: [
        { id: "a", text: "@Input" },
        { id: "b", text: "@Output" },
        { id: "c", text: "@ViewChild" },
        { id: "d", text: "@HostBinding" },
      ],
      explanation: "المدخلات (@Input أو input()) هي الطريق من الأب إلى الابن المباشر.",
    },
    {
      prompt: "أي قالب أب يربط مدخل title للابن بـ movieTitle؟",
      choices: [
        { id: "a", text: "[title]=\"movieTitle\"" },
        { id: "b", text: "{title}=\"movieTitle\"" },
        { id: "c", text: "(title)=\"movieTitle\"" },
        { id: "d", text: "*title=\"movieTitle\"" },
      ],
      explanation: "الأقواس المربعة تربط خاصية المدخل بتعبير في الأب.",
    },
    {
      prompt: "كتابة title=\"Dune\" (بلا أقواس) على ابن تمرّر النص \"Dune\" إلى مدخله.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "بدون أقواس تكون القيمة نصًا حرفيًا. هذا مناسب للنصوص الثابتة؛ للتعبيرات استخدم [title].",
    },
    {
      prompt: "أي تصريح يتيح لابن إرسال حدث نصي إلى أبيه؟",
      choices: [
        { id: "a", text: "@Output() added = new EventEmitter<string>();" },
        { id: "b", text: "@Input() added: string;" },
        { id: "c", text: "@ViewChild() added;" },
        { id: "d", text: "added = new Subject<string>();" },
      ],
      explanation: "@Output مدعوم بـ EventEmitter يطلق قيمًا يستمع لها الأب. @Input يستقبل بيانات فقط.",
    },
    {
      prompt: "كيف يستمع الأب لمخرج ابن اسمه added ويستلم الحمولة؟",
      choices: [
        { id: "a", text: "(added)=\"onAdded($event)\"" },
        { id: "b", text: "[added]=\"onAdded()\"" },
        { id: "c", text: "@added=\"onAdded\"" },
        { id: "d", text: "*added=\"onAdded\"" },
      ],
      explanation: "الأقواس تربط الحدث. $event يحمل القيمة التي أطلقها الابن.",
    },
    {
      prompt: "من أين يُستورد EventEmitter؟",
      choices: [
        { id: "a", text: "@angular/core" },
        { id: "b", text: "@angular/common" },
        { id: "c", text: "@angular/forms" },
        { id: "d", text: "@angular/router" },
      ],
      explanation: "EventEmitter جزء من @angular/core مع Component وInput وOutput.",
    },
    {
      prompt: "متى تكون خدمة مشتركة أفضل من @Input و@Output؟",
      choices: [
        { id: "a", text: "مكوّنات غير مرتبطة أو بعيدة تحتاج نفس الحالة" },
        { id: "b", text: "أب وابنه المباشر يحتاجان قيمة واحدة" },
        { id: "c", text: "تحتاج مرجعًا لقالب ابن" },
        { id: "d", text: "فقط لتغيير صنف CSS على الابن" },
      ],
      explanation: "الخدمات تتيح مشاركة الحالة بين مكوّنات ليست في علاقة أب-ابن مباشرة. للأب والابن المباشرين المدخلات والمخرجات أوضح.",
    },
    {
      prompt: "أي أسباب جيدة لوضع المنطق في service؟ (اختر كل ما ينطبق)",
      choices: [
        { id: "a", text: "حالة مشتركة بين مكوّنات غير مرتبطة" },
        { id: "b", text: "استدعاءات HTTP تستخدمها عدة مكوّنات" },
        { id: "c", text: "تمرير قيمة واحدة لابن مباشر" },
        { id: "d", text: "الإبقاء على عداد سلة عبر الصفحات" },
      ],
      explanation: "الحالة المشتركة ووصول البيانات القابل لإعادة الاستخدام مكانهما الخدمات. تمرير قيمة لابن مباشر هو دور @Input.",
    },
    {
      prompt: "ماذا يفعل @Injectable({ providedIn: 'root' })؟",
      choices: [
        { id: "a", text: "ينشئ نسخة مشتركة واحدة لكل التطبيق" },
        { id: "b", text: "ينشئ نسخة جديدة لكل component" },
        { id: "c", text: "يعطّل حقن التبعيات للصنف" },
        { id: "d", text: "يجعل الصنف component مرئيًا" },
      ],
      explanation: "providedIn root يسجّل الخدمة في حاقن الجذر، فيستلم كل مستهلك نفس النسخة.",
    },
    {
      prompt: "في العرض، كيف يتفاعل الأب عند نقر \"Add to watchlist\" في الابن؟",
      choices: [
        { id: "a", text: "الابن يطلق حدثًا والأب يعالجه عبر (addToWatchlist)" },
        { id: "b", text: "الأب يستدعي method الابن مباشرة عبر @ViewChild" },
        { id: "c", text: "الصفحة تُعاد تحميلها" },
        { id: "d", text: "الابن يكتب العنوان في localStorage" },
      ],
      explanation: "الابن يرفع @Output والأب يستلم القيمة في receiveTitle($event). الابن لا يحتاج لمعرفة من يستمع.",
    },
    {
      prompt: "ابن يصرّح title = input.required<string>(). كيف يعرض قالبه القيمة؟",
      choices: [
        { id: "a", text: "{{ title }}" },
        { id: "b", text: "{{ title() }}" },
        { id: "c", text: "{{ title.value }}" },
        { id: "d", text: "{{ @title }}" },
      ],
      explanation: "input() يعيد signal، والـ signal يُقرأ باستدعائه. title وحده كائن الـ signal لا النص.",
    },
    {
      prompt: "ابن يفترض تعديل قيمة يملكها الأب، مثل تقييم نجوم. أي API الأنسب؟",
      choices: [
        { id: "a", text: "input() فقط" },
        { id: "b", text: "output() فقط" },
        { id: "c", text: "model()" },
        { id: "d", text: "ng-content" },
      ],
      explanation: "model() مدخل ومخرج معًا، فيكتب الأب [(rating)]=\"r\" ويبقى الطرفان متزامنين.",
    },
    {
      prompt: "ما أفضل اسم لمخرج يُطلق عندما يحفظ المستخدم نموذجًا؟",
      choices: [
        { id: "a", text: "saved" },
        { id: "b", text: "onSaved" },
        { id: "c", text: "click" },
        { id: "d", text: "change" },
      ],
      explanation: "سمِّ المخرج بما حدث. اترك \"on\" لمعالج الأب، وتجنّب أسماء أحداث المتصفح مثل click أو change.",
    }
  ],
};
