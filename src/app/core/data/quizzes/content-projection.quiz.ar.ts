import type { ArabicQuizBank } from './arabic-quizzes';

export const CONTENT_PROJECTION_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "ماذا يفعل <ng-content />؟",
      choices: [
        { id: "a", text: "يعرض الوسم الذي كتبه الأب بين وسوم الـ component" },
        { id: "b", text: "يحمّل كود component لاحقًا" },
        { id: "c", text: "يمرّر قيمة لابن مثل input()" },
        { id: "d", text: "يقرأ component ابن من الـ template" },
      ],
      explanation: "<ng-content /> يحدّد الموضع في قالب الـ component حيث يُعرض ما كتبه الأب داخل الوسوم.",
    },
    {
      prompt: "إسقاط المحتوى يتيح للأب وضع وسمه داخل component قابل لإعادة الاستخدام، مثل بطاقة أو حوار.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "هذا بالضبط الغرض: الغلاف يقرر الإطار والأب يقرر ما بداخله.",
    },
    {
      prompt: "غلاف يضع <ng-content /> داخل @if حاليًا خاطئ. ماذا يحدث للـ component المُسقط؟",
      choices: [
        { id: "a", text: "لا يُنشأ أبدًا" },
        { id: "b", text: "يُنشأ رغم ذلك لكنه لا يُعرض" },
        { id: "c", text: "يُنشأ فقط عندما يصبح @if صحيحًا" },
        { id: "d", text: "Angular يبلّغ بخطأ" },
      ],
      explanation: "الأب ينشئ محتواه المُسقط مسبقًا. موضع العرض في الغلاف لا يغيّر ذلك. للإنشاء عند العرض فقط مرّر قالبًا.",
    },
    {
      prompt: "أي سطر يرسل عناصر عليها السمة card-title إلى موضعها الخاص؟",
      choices: [
        { id: "a", text: "<ng-content select=\"[card-title]\" />" },
        { id: "b", text: "<ng-content slot=\"card-title\" />" },
        { id: "c", text: "<ng-content name=\"card-title\" />" },
        { id: "d", text: "<ng-slot card-title />" },
      ],
      explanation: "select يأخذ محدد CSS. [card-title] يطابق أي عنصر يحمل تلك السمة.",
    },
    {
      prompt: "أين يذهب المحتوى الذي لا يطابق أي فتحة select؟",
      choices: [
        { id: "a", text: "إلى <ng-content /> العادي بلا select" },
        { id: "b", text: "إلى أول فتحة في الـ template" },
        { id: "c", text: "Angular يرمي خطأ" },
        { id: "d", text: "إلى آخر فتحة في الـ template" },
      ],
      explanation: "<ng-content /> العادي هو الفتحة الافتراضية. يستلم كل ما لم تدّعه الفتحات المسماة.",
    },
    {
      prompt: "component بلا <ng-content> أصلًا، وأبوه يضع فقرة بين وسومه. ماذا يظهر؟",
      choices: [
        { id: "a", text: "الفقرة بعد الـ component" },
        { id: "b", text: "الفقرة داخل الـ component" },
        { id: "c", text: "لا شيء، بلا خطأ" },
        { id: "d", text: "خطأ بناء" },
      ],
      explanation: "المحتوى المُسقط يظهر فقط حيث يوجد ng-content. بدونه يتجاهله Angular بهدوء.",
    },
    {
      prompt: "أي استعلام يجد عنصرًا في قالب الـ component نفسه؟",
      choices: [
        { id: "a", text: "viewChild" },
        { id: "b", text: "contentChild" },
        { id: "c", text: "contentChildren" },
        { id: "d", text: "inject" },
      ],
      explanation: "viewChild وviewChildren ينظران في قالب الـ component. استعلامات المحتوى تنظر لما أسقطه الأب.",
    },
    {
      prompt: "component تبويبات يريد رسم زر لكل لوحة تبويب أسقطها الأب داخله. أي استعلام يستخدم؟",
      choices: [
        { id: "a", text: "viewChildren" },
        { id: "b", text: "contentChildren" },
        { id: "c", text: "viewChild.required" },
        { id: "d", text: "output" },
      ],
      explanation: "اللوحات محتوى مُسقط كتبه الأب بين الوسوم، فاستعلام المحتوى مناسب. ويتحدّث عند الإضافة أو الإزالة.",
    },
    {
      prompt: "viewChild() يعيد signal يحمل undefined حتى يوجد العنصر.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "العنصر قد لا يكون موجودًا بعد أو يأتي ويذهب. استخدم viewChild.required عندما يجب أن يوجد دائمًا.",
    },
    {
      prompt: "أي مما يلي أسباب جيدة لاستخدام إسقاط المحتوى؟ اختر كل ما ينطبق.",
      choices: [
        { id: "a", text: "بطاقة أو حوار يعرض ما يكتبه الأب داخله" },
        { id: "b", text: "لوحة بفتحة رأس وفتحة تذييل" },
        { id: "c", text: "تمرير رقم إلى ابن" },
        { id: "d", text: "إخبار الأب أن زرًا نُقر" },
      ],
      explanation: "الإسقاط للوسم. تمرير رقم هو input()، وإخبار الأب بحدث هو output().",
    }
  ],
};
