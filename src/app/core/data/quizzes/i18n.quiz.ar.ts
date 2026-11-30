import type { ArabicQuizBank } from './arabic-quizzes';

export const I18N_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "علامَ يرمز i18n؟",
      choices: [
        { id: "a", text: "Internet 18" },
        { id: "b", text: "Internationalization، مع 18 حرفًا بين i وn" },
        { id: "c", text: "Input 18 numbers" },
        { id: "d", text: "Icon 18" },
      ],
      explanation: "اختصار لـ internationalization.",
    },
    {
      prompt: "ما هو الـ locale؟",
      choices: [
        { id: "a", text: "نوع ملف" },
        { id: "b", text: "رمز للغة ومكان، مثل en-US أو de" },
        { id: "c", text: "قاعدة CSS" },
        { id: "d", text: "مسار" },
      ],
      explanation: "يقرر أسلوب الأرقام والتواريخ وقواعد الجمع والاتجاه.",
    },
    {
      prompt: "استخدام locale آخر يغيّر الرقم المخزّن في الـ component.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "ما يتغيّر فقط هو كيفية عرض القيمة.",
    },
    {
      prompt: "أي دالة تجعل locale آخر متاحًا لـ Angular؟",
      choices: [
        { id: "a", text: "provideLocale" },
        { id: "b", text: "importLocale" },
        { id: "c", text: "registerLocaleData" },
        { id: "d", text: "setLocale" },
      ],
      explanation: "Angular يشحن الإنجليزية الأمريكية فقط؛ سجّل الأخرى التي تستخدمها.",
    },
    {
      prompt: "كيف تنسّق سعرًا للألمانية مع pipe العملة؟",
      choices: [
        { id: "a", text: "غيّر الرقم" },
        { id: "b", text: "مرّر الـ locale كآخر وسيط" },
        { id: "c", text: "استخدم اسم pipe مختلف" },
        { id: "d", text: "عدّل angular.json فقط" },
      ],
      explanation: "مثال: price | currency: 'EUR' : 'symbol' : '1.2-2' : 'de'.",
    },
    {
      prompt: "ماذا يضبط الـ locale الافتراضي للتطبيق كله؟",
      choices: [
        { id: "a", text: "عنوان المتصفح" },
        { id: "b", text: "متغير CSS" },
        { id: "c", text: "مزوّد LOCALE_ID" },
        { id: "d", text: "المسار" },
      ],
      explanation: "قدّم LOCALE_ID برمز الـ locale.",
    },
    {
      prompt: "ماذا يفعل ngPlural؟",
      choices: [
        { id: "a", text: "يجمع أي كلمة تلقائيًا" },
        { id: "b", text: "يعرض النص المطابق لرقم" },
        { id: "c", text: "يترجم نصًا" },
        { id: "d", text: "يعدّ العناصر" },
      ],
      explanation: "تعطي حالات مثل =0 و=1 وother.",
    },
    {
      prompt: "هل لكل اللغات شكلان فقط للجمع؟",
      choices: [
        { id: "a", text: "نعم" },
        { id: "b", text: "لا، مثلًا العربية لها ست فئات" },
        { id: "c", text: "الإنجليزية وحدها لها واحد" },
        { id: "d", text: "اليابانية وحدها لها اثنان" },
      ],
      explanation: "لهذا لا تلصق الجمل معًا.",
    },
    {
      prompt: "متى تعمل ترجمة Angular المدمجة؟",
      choices: [
        { id: "a", text: "وقت التشغيل في المتصفح فقط" },
        { id: "b", text: "وقت البناء، فتنتج تطبيقًا لكل لغة" },
        { id: "c", text: "على الخادم فقط" },
        { id: "d", text: "أبدًا" },
      ],
      explanation: "تستخرج الرسائل، تترجمها، وتبني بـ --localize.",
    },
    {
      prompt: "أي أمر يجمع النص المعلَّم في ملف ترجمة؟",
      choices: [
        { id: "a", text: "ng translate" },
        { id: "b", text: "ng build --text" },
        { id: "c", text: "ng extract-i18n" },
        { id: "d", text: "ng generate i18n" },
      ],
      explanation: "يكتب الرسائل للمترجمين.",
    },
    {
      prompt: "ما الغرض من $localize؟",
      choices: [
        { id: "a", text: "تنسيق التواريخ" },
        { id: "b", text: "تغيير الاتجاه" },
        { id: "c", text: "تحميل locale" },
        { id: "d", text: "تعليم النص في TypeScript للترجمة" },
      ],
      explanation: "سمة i18n للقوالب، و$localize للكود.",
    },
    {
      prompt: "أي مما يساعد تخطيطًا من اليمين لليسار؟",
      choices: [
        { id: "a", text: "dir=\"rtl\" وlang" },
        { id: "b", text: "margin-inline-start" },
        { id: "c", text: "text-align: start" },
        { id: "d", text: "margin-left في كل مكان" },
      ],
      explanation: "الخصائص المنطقية تنقلب تلقائيًا، بينما left وright لا.",
    }
  ],
};
