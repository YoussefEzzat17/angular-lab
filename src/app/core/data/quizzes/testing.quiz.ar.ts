import type { ArabicQuizBank } from './arabic-quizzes';

export const TESTING_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "ما هو الاختبار؟",
      choices: [
        { id: "a", text: "برنامج صغير يستخدم كودك ويتحقق من الإجابة" },
        { id: "b", text: "تعليق في الكود" },
        { id: "c", text: "نوع component" },
        { id: "d", text: "بناء إنتاج" },
      ],
      explanation: "الاختبار يشغّل كودك ويتحقق مما يعود، فتلاحظ عندما يكسر تغيير شيئًا.",
    },
    {
      prompt: "يجب اختبار التفاصيل الخاصة لكيفية عمل الكود داخليًا.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "اختبارات السلوك تبقى ناجحة عند ترتيب الكود. اختبارات التفاصيل الخاصة تنكسر عند كل إعادة هيكلة.",
    },
    {
      prompt: "ماذا تختبر لزر يضيف واحدًا لعداد؟",
      choices: [
        { id: "a", text: "اسم الـ method الخاص" },
        { id: "b", text: "أن الصفحة تعرض الرقم الجديد بعد نقرة" },
        { id: "c", text: "أن ملف CSS موجود" },
        { id: "d", text: "أن الملف فيه 50 سطرًا" },
      ],
      explanation: "تحقق مما يراه المستخدم. يبقى صحيحًا حتى عند تغيّر الكود الداخلي.",
    },
    {
      prompt: "ما الأجزاء الثلاثة للاختبار؟",
      choices: [
        { id: "a", text: "تحميل، حفظ، إغلاق" },
        { id: "b", text: "ترتيب، فعل، تأكيد" },
        { id: "c", text: "بدء، إيقاف، إعادة" },
        { id: "d", text: "محاكاة، بديل، تجسّس" },
      ],
      explanation: "الترتيب يجهّز المشهد، والفعل يفعل الشيء الواحد، والتأكيد يتحقق من النتيجة.",
    },
    {
      prompt: "ماذا يفعل describe()؟",
      choices: [
        { id: "a", text: "يشغّل التطبيق" },
        { id: "b", text: "يجمّع اختبارات مرتبطة تحت اسم" },
        { id: "c", text: "يتحقق من قيمة واحدة" },
        { id: "d", text: "ينشئ component" },
      ],
      explanation: "describe يجمّع اختبارات عن شيء واحد. كل it() داخله اختبار واحد.",
    },
    {
      prompt: "ماذا يفعل expect(result).toBe(30)؟",
      choices: [
        { id: "a", text: "يضبط result إلى 30" },
        { id: "b", text: "يفشل الاختبار ما لم يكن result بالضبط 30" },
        { id: "c", text: "يطبع 30" },
        { id: "d", text: "ينتظر 30 ثانية" },
      ],
      explanation: "expect مع مطابقة مثل toBe يتحقق من الإجابة، ويفشل الاختبار برسالة واضحة إن اختلفت.",
    },
    {
      prompt: "أي أمر يشغّل اختبارات مشروع Angular؟",
      choices: [
        { id: "a", text: "ng serve" },
        { id: "b", text: "ng build" },
        { id: "c", text: "ng test" },
        { id: "d", text: "ng generate" },
      ],
      explanation: "ng test يبني الاختبارات ويشغّلها بمشغّل اختبارات المشروع.",
    },
    {
      prompt: "ماذا يعطيك TestBed.createComponent؟",
      choices: [
        { id: "a", text: "fixture: مقبض للـ component وHTML الخاص به" },
        { id: "b", text: "مسارًا جديدًا" },
        { id: "c", text: "خادمًا يعمل" },
        { id: "d", text: "قاعدة بيانات" },
      ],
      explanation: "الـ fixture يتيح الوصول للـ component وHTML وتشغيل اكتشاف التغيير.",
    },
    {
      prompt: "لماذا تستدعي fixture.detectChanges() بعد نقرة في اختبار؟",
      choices: [
        { id: "a", text: "لإغلاق المتصفح" },
        { id: "b", text: "حتى يحدّث Angular الـ HTML قبل أن تفحصه" },
        { id: "c", text: "لحفظ الملف" },
        { id: "d", text: "لحذف الـ component" },
      ],
      explanation: "بلا فحص لم يحدّث Angular الصفحة بعد، فيقرأ الاختبار محتوى قديمًا.",
    },
    {
      prompt: "أي مما يبقي الاختبار سريعًا وآمنًا؟",
      choices: [
        { id: "a", text: "خدمة مزيفة بدل الحقيقية" },
        { id: "b", text: "HttpTestingController يجيب طلبات من كودك" },
        { id: "c", text: "استدعاء الخادم الحقيقي لكل اختبار" },
        { id: "d", text: "اختبار سلوك يراه المستخدم" },
      ],
      explanation: "المزيّفات وأدوات اختبار HTTP تبقي الاختبارات سريعة وخاصة. لا تعتمد على خادم حقيقي.",
    },
    {
      prompt: "اختبار يفشل بـ \"Expected 10 to be 30.\" ما أفضل خطوة أولى؟",
      choices: [
        { id: "a", text: "احذف الاختبار" },
        { id: "b", text: "اقرأ المتوقع والمستلم ثم ابحث عن الكود الذي يصنع 10" },
        { id: "c", text: "شغّله عشر مرات" },
        { id: "d", text: "تجاهله" },
      ],
      explanation: "الرسالة تقول أصلًا ما الخطأ. اتبعها إلى الكود الذي أنتج الإجابة الخاطئة.",
    },
    {
      prompt: "إن فشل اختبار، يجب دائمًا تغيير الاختبار لينجح.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "أصلح الكود أولًا. غيّر الاختبار فقط عندما يكون الاختبار نفسه خاطئًا.",
    }
  ],
};
