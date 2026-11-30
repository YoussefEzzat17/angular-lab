import type { ArabicQuizBank } from './arabic-quizzes';

export const SECURITY_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "ما هو البرمجة عبر المواقع (XSS)؟",
      choices: [
        { id: "a", text: "مهاجم يجعل JavaScript الخاص به يعمل داخل صفحتك" },
        { id: "b", text: "شبكة بطيئة" },
        { id: "c", text: "خطأ CSS" },
        { id: "d", text: "نوع component" },
      ],
      explanation: "يتيح للمهاجم قراءة ما يراه المستخدم والتصرّف باسمه.",
    },
    {
      prompt: "من أين يأتي النص الخطير عادة؟",
      choices: [
        { id: "a", text: "ثوابتك أنت" },
        { id: "b", text: "من الخارج: مستخدمون وعناوين وخوادم أخرى" },
        { id: "c", text: "المترجم" },
        { id: "d", text: "ملف CSS" },
      ],
      explanation: "كل ما لم تكتبه بنفسك يجب معاملته كغير موثوق.",
    },
    {
      prompt: "Angular يهرب النص المعروض بـ {{ }} افتراضيًا.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "الاستيفاء يحوّل النص لأحرف فلا يعمل وسم داخله.",
    },
    {
      prompt: "اسم مستخدم هو <b>Ada</b>. مع <p>{{ name }}</p> ماذا يظهر؟",
      choices: [
        { id: "a", text: "Ada بخط عريض" },
        { id: "b", text: "الأحرف <b>Ada</b> كنص عادي" },
        { id: "c", text: "لا شيء" },
        { id: "d", text: "خطأ" },
      ],
      explanation: "الاستيفاء يهرب أقواس الزاوية.",
    },
    {
      prompt: "ماذا يفعل Angular بـ <script> داخل [innerHTML]؟",
      choices: [
        { id: "a", text: "يشغّله" },
        { id: "b", text: "يزيله عند تعقيم HTML" },
        { id: "c", text: "يعرض تنبيهًا" },
        { id: "d", text: "يحفظه" },
      ],
      explanation: "التعقيم يبقي الوسوم الآمنة ويزيل السكربتات وسمات معالجات الأحداث.",
    },
    {
      prompt: "ماذا يحدث لعنوان javascript: مربوط بـ [href]؟",
      choices: [
        { id: "a", text: "يعمل" },
        { id: "b", text: "Angular يضيف unsafe: أمامه فلا يعمل" },
        { id: "c", text: "يُحذف من الصفحة" },
        { id: "d", text: "يفتح تبويبًا جديدًا" },
      ],
      explanation: "Angular يعطّل عناوين قد تشغّل كودًا.",
    },
    {
      prompt: "ماذا يفعل bypassSecurityTrustHtml؟",
      choices: [
        { id: "a", text: "يجعل الصفحة أسرع" },
        { id: "b", text: "يخبر Angular بتخطّي فحوصه لتلك القيمة" },
        { id: "c", text: "يشفّر النص" },
        { id: "d", text: "يزيل كل HTML" },
      ],
      explanation: "وعد بأن القيمة آمنة. إن لم تكن، يعمل أي سكربت فيها.",
    },
    {
      prompt: "متى قد يكون التجاوز مقبولًا؟",
      choices: [
        { id: "a", text: "نص كتبته في كودك" },
        { id: "b", text: "HTML نظّفه خادمك بقائمة سماح صارمة" },
        { id: "c", text: "تعليق كتبه مستخدم" },
        { id: "d", text: "وسيط عنوان URL" },
      ],
      explanation: "فقط لمحتوى تتحكّم به أو نظّفته بعناية. لا لنص يمكن لمستخدم التأثير عليه.",
    },
    {
      prompt: "إن أزال Angular شيئًا أردته، ما أفضل خطوة أولى؟",
      choices: [
        { id: "a", text: "تجاوز الفحص فورًا" },
        { id: "b", text: "اسأل لماذا وغيّر النهج، مثل عرض نص عادي" },
        { id: "c", text: "عطّل المعقّم للتطبيق كله" },
        { id: "d", text: "تجاهله" },
      ],
      explanation: "إيقاف الحماية الملاذ الأخير وغالبًا غير ضروري.",
    },
    {
      prompt: "حارس مسار يحمي API من استدعاءات غير مصرّح بها.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "الحارس يخفي صفحات في المتصفح فقط. يجب أن يتحقق الخادم من الصلاحيات في كل طلب.",
    },
    {
      prompt: "أين يجب التحقق من الإدخال وفحص الصلاحيات؟",
      choices: [
        { id: "a", text: "في المتصفح فقط" },
        { id: "b", text: "على الخادم في كل مرة" },
        { id: "c", text: "في لا مكان" },
        { id: "d", text: "في حارس فقط" },
      ],
      explanation: "أي شخص يمكنه استدعاء API مباشرة، فلا يجب أن يثق الخادم بالمتصفح.",
    },
    {
      prompt: "أي عادات أمنية جيدة؟",
      choices: [
        { id: "a", text: "أبقِ Angular والحزم محدَّثة" },
        { id: "b", text: "أرسل الرموز لـ API الخاص بك فقط" },
        { id: "c", text: "ضع أسرارًا في كود الواجهة" },
        { id: "d", text: "استخدم {{ }} لنص المستخدم" },
      ],
      explanation: "الأسرار في كود الواجهة ظاهرة للجميع. أبقِها على الخادم.",
    }
  ],
};
