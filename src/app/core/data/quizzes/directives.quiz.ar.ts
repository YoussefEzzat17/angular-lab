import type { ArabicQuizBank } from './arabic-quizzes';

export const DIRECTIVES_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "عندما يكون شرط @if خاطئًا، ماذا يحدث للمحتوى داخل الكتلة؟",
      choices: [
        { id: "a", text: "يخفي العنصر بـ display: none" },
        { id: "b", text: "يزيل العنصر من DOM" },
        { id: "c", text: "يعطّل العنصر" },
        { id: "d", text: "ينقل العنصر إلى نهاية أبيه" },
      ],
      explanation: "@if يضيف محتواه إلى DOM أو يزيله. display: none يبقي العنصر في DOM، وهي تقنية مختلفة.",
    },
    {
      prompt: "أي كتلة تحكّم مدمجة تكرّر template لكل عنصر في قائمة؟",
      choices: [
        { id: "a", text: "@for" },
        { id: "b", text: "*ngIf" },
        { id: "c", text: "v-for" },
        { id: "d", text: "ng-repeat" },
      ],
      explanation: "@for هي صيغة الكتل للحلقات في قوالب Angular الحديثة. v-for وng-repeat لأطر أخرى.",
    },
    {
      prompt: "أي جملة يجب أن تتضمّنها كل كتلة @for؟",
      choices: [
        { id: "a", text: "track" },
        { id: "b", text: "key" },
        { id: "c", text: "trackBy" },
        { id: "d", text: "id" },
      ],
      explanation: "تعبير track يعرّف كل عنصر حتى يعيد Angular استخدام عقد DOM. وهو مطلوب في @for، وkey ليست جملة صالحة.",
    },
    {
      prompt: "ماذا تغيّر الـ attribute directives؟",
      choices: [
        { id: "a", text: "بنية DOM بإضافة أو إزالة عناصر" },
        { id: "b", text: "مظهر أو سلوك عنصر موجود" },
        { id: "c", text: "مسارات التطبيق" },
        { id: "d", text: "ملف template للـ component" },
      ],
      explanation: "Attribute directives تترك العنصر في مكانه وتغيّر شكله أو سلوكه. الـ structural directives هي التي تضيف أو تزيل عناصر.",
    },
    {
      prompt: "أي مزيّن يجعل directive يتفاعل مع حدث على عنصر المضيف؟",
      choices: [
        { id: "a", text: "@HostListener" },
        { id: "b", text: "@HostBinding" },
        { id: "c", text: "@Input" },
        { id: "d", text: "@ViewChild" },
      ],
      explanation: "@HostListener يشترك في حدث على عنصر المضيف ويشغّل method عند وقوعه، مثل mouseenter.",
    },
    {
      prompt: "أي مزيّن يربط خاصية عنصر المضيف بقيمة في صنف الـ directive؟",
      choices: [
        { id: "a", text: "@HostBinding" },
        { id: "b", text: "@HostListener" },
        { id: "c", text: "@Output" },
        { id: "d", text: "@ContentChild" },
      ],
      explanation: "@HostBinding ربط خاصية على المضيف، مثل style أو class يتحكّم به الـ directive.",
    },
    {
      prompt: "أي من هذه selectors صالحة لـ directive؟ (اختر كل ما ينطبق)",
      choices: [
        { id: "a", text: "[appHighlight]" },
        { id: "b", text: "appHighlight" },
        { id: "c", text: ".highlight" },
        { id: "d", text: "button[appNumbersOnly]" },
      ],
      explanation: "الـ directives تستخدم selectors للسمات أو الأصناف أو مركّبة. اسم عنصر مجرد مثل appHighlight هو selector لـ component لا لـ directive.",
    },
    {
      prompt: "أي directive مدمج يضيف أو يزيل أصناف CSS حسب كائن؟",
      choices: [
        { id: "a", text: "ngClass" },
        { id: "b", text: "ngStyle" },
        { id: "c", text: "ngSwitch" },
        { id: "d", text: "ngModel" },
      ],
      explanation: "ngClass يأخذ كائن أسماء أصناف وشروط، أو نصًا. ngStyle يضبط أنماطًا مضمّنة، وngSwitch يختار template واحدًا من عدة.",
    },
    {
      prompt: "@switch يقارن قيمته بكل @case بمساواة صارمة (===).",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "@switch يعرض أول @case قيمته === تعبير الـ switch، أو @default إن لم يطابق شيء. لا يوجد تحويل للأنواع، فالرقم 1 لا يطابق النص \"1\".",
    },
    {
      prompt: "في عرض NumbersOnly، ما الذي يمنع ظهور حرف في حقل الإدخال؟",
      choices: [
        { id: "a", text: "قاعدة CSS تخفي الحروف" },
        { id: "b", text: "الـ directive يستدعي preventDefault() على keydown للمفاتيح غير الرقمية" },
        { id: "c", text: "الحقل من النوع type=\"number\"" },
        { id: "d", text: "مدقّق نموذج يحذف الحروف لاحقًا" },
      ],
      explanation: "الـ directive يستمع لـ keydown ويستدعي preventDefault() على المفاتيح غير الرقمية، فلا يصل الحرف إلى الحقل.",
    },
    {
      prompt: "قائمة تُتتبَّع بـ $index وتحذف العنصر الأول. ماذا يحدث لصف فيه حقل كتب فيه المستخدم؟",
      choices: [
        { id: "a", text: "لا شيء، Angular ينقل الصف دائمًا مع عنصره" },
        { id: "b", text: "النص المكتوب يبقى في موضعه، فيجلس بجانب عنصر مختلف" },
        { id: "c", text: "Angular يرمي خطأ" },
        { id: "d", text: "كل صف في القائمة يُعاد بناؤه من الصفر" },
      ],
      explanation: "مع track $index يعرّف Angular الصف بموضعه، فيعيد استخدام الصف في ذلك الموضع ويحدّث القيم المرتبطة فقط. الحالة داخل الصف، مثل النص، تبقى حيث كانت.",
    },
    {
      prompt: "أي تعبير track هو أفضل افتراض للعناصر القادمة من خادم ولها id؟",
      choices: [
        { id: "a", text: "track $index" },
        { id: "b", text: "track item.id" },
        { id: "c", text: "track item.name حتى لو استطاع المستخدم تعديله" },
        { id: "d", text: "لا حاجة لكتابة track" },
      ],
      explanation: "معرّف فريد مستقر يتيح لـ Angular مطابقة كل صف مع عنصره عبر إعادة الترتيب والحذف وإعادة الجلب. و@for يتطلّب تعبير track فلا يمكن تخطيه.",
    },
    {
      prompt: "ما فائدة @else مقارنة بكتابة @if ثانٍ بالشرط المعاكس؟",
      choices: [
        { id: "a", text: "يجعل الصفحة تحمّل أسرع" },
        { id: "b", text: "هناك شرط واحد للصيانة، فلا يختلف الفرعان أبدًا" },
        { id: "c", text: "يبقي الكتلتين في DOM" },
        { id: "d", text: "هي الطريقة الوحيدة لإخفاء عنصر" },
      ],
      explanation: "شرطان متعاكسان منفصلان قد يتباعدان عند تعديل أحدهما. @if واحد مع @else يعبّر عن قرار واحد.",
    }
  ],
};
