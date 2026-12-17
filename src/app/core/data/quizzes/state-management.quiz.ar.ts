import type { ArabicQuizBank } from './arabic-quizzes';

export const STATE_MANAGEMENT_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "يحتاج مكوّنان معًا إلى عدد العناصر في السلة. ما أفضل طريقة؟",
      choices: [
        { id: "a", text: "يحتفظ كل منهما بنسخته ويحدّثها عندما يتغير الآخر" },
        { id: "b", text: "يقرأ كلاهما العدد من مالك واحد، مثل store مشترك" },
        { id: "c", text: "نمرّر العدد عبر عنوان الصفحة" },
        { id: "d", text: "يسأل كل منهما الخادم من جديد كل ثانية" },
      ],
      explanation: "المالك الواحد يعني أن المكوّنين لا يختلفان أبدًا. أما النسخ فعليك مزامنتها يدويًا، وعاجلًا أو آجلًا تخطئ إحداها.",
    },
    {
      prompt: "الحالة التي يستخدمها مكوّن واحد فقط يجب نقلها إلى store مشترك فورًا لتكون آمنة.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "أبقِ الحالة أقرب ما يمكن إلى مكان استخدامها، وارفعها فقط عندما يحتاجها مكان ثانٍ. أما store مشتركًا لمجرد زر قائمة فيضيف ثقلًا بلا فائدة.",
    },
    {
      prompt: "رقم صفحة قائمة النتائج يجب أن يبقى بعد التحديث ويعمل في رابط مُشارَك. أين مكانه؟",
      choices: [
        { id: "a", text: "في signal داخل المكوّن" },
        { id: "b", text: "في store مشترك" },
        { id: "c", text: "في عنوان الصفحة، كـ query parameter" },
        { id: "d", text: "في خدمة تستخدم setTimeout" },
      ],
      explanation: "كل ما يُخزَّن في العنوان يعود مع التحديث ويسافر داخل الرابط. أما الـ signal والـ store فيضيعان عند إعادة تحميل الصفحة.",
    },
    {
      prompt: "في store مبني يدويًا، لماذا يكون الـ signal الذي يحمل الحالة خاصًا (private)؟",
      choices: [
        { id: "a", text: "لأن الحقول الخاصة أسرع" },
        { id: "b", text: "ليستطيع المكوّنات تغييره عبر طرق الـ store فقط" },
        { id: "c", text: "لأن الـ signals لا يمكن أن تكون عامة" },
        { id: "d", text: "كي لا يدخل في البناء" },
      ],
      explanation: "لو استطاعت المكوّنات استدعاء set() عليه لغيّره كل منها بطريقته. الـ signal الخاص يعني أن كل تغيير يمر عبر طريقة يتحكم بها الـ store.",
    },
    {
      prompt: "ماذا يفعل هذا السطر؟",
      choices: [
        { id: "a", text: "يغيّر المصفوفة الموجودة في مكانها" },
        { id: "b", text: "ينشئ كائن حالة جديدًا بمصفوفة جديدة، فيُخطر الـ signal قرّاءه" },
        { id: "c", text: "لا يفعل شيئًا، فـ update() تحتاج تعديلًا في المكان" },
        { id: "d", text: "يرمي خطأ بسبب عامل spread" },
      ],
      explanation: "عامل spread ينسخ الحالة القديمة والمصفوفة القديمة إلى جديدتين مع إضافة العنصر. فيحصل الـ signal على كائن مختلف ويُخطر قرّاءه.",
    },
    {
      prompt: "يحتفظ store للسلة بمجموع بجانب العناصر داخل الحالة. ما المشكلة وما الحل؟",
      choices: [
        { id: "a", text: "لا مشكلة، هذا أسرع" },
        { id: "b", text: "قد ينحرف المجموع عن العناصر. احسبه بـ computed()" },
        { id: "c", text: "يجب تخزين المجاميع على الخادم" },
        { id: "d", text: "يجب أن يكون المجموع طريقة تُستدعى يدويًا" },
      ],
      explanation: "المجموع المخزَّن نسخة ثانية من شيء تستطيع حسابه. أما computed() فيشتقه من العناصر كلما تغيّرت، فلا يختلفان أبدًا.",
    },
    {
      prompt: "ماذا يعطي withState({ items: [] }) للـ store؟",
      choices: [
        { id: "a", text: "طريقة اسمها items()" },
        { id: "b", text: "signal اسمه items، يُقرأ بـ store.items()" },
        { id: "c", text: "قيمة computed اسمها items" },
        { id: "d", text: "hook يعمل عند البدء" },
      ],
      explanation: "كل خاصية في المستوى الأعلى من الحالة تصبح signal على الـ store، فتقرأها بـ store.items().",
    },
    {
      prompt: "أي استدعاء يغيّر حالة SignalStore من داخل طرقه؟",
      choices: [
        { id: "a", text: "store.items.set(...)" },
        { id: "b", text: "patchState(store, ...)" },
        { id: "c", text: "withState(...)" },
        { id: "d", text: "store.update(...)" },
      ],
      explanation: "patchState هي طريقة تغيير حالة الـ store. والحالة محمية، فلا يستطيع الكود خارج الـ store استخدامها.",
    },
    {
      prompt: "أيٌّ مما يلي ميزات يمكن وضعها داخل signalStore(...)؟ اختر كل ما ينطبق.",
      choices: [
        { id: "a", text: "withState" },
        { id: "b", text: "withComputed" },
        { id: "c", text: "withMethods" },
        { id: "d", text: "withTemplate" },
      ],
      explanation: "withState وwithComputed وwithMethods هي اللبنات الثلاث الأساسية، وwithHooks يشغّل كودًا عند إنشاء الـ store أو تدميره. ولا يوجد withTemplate.",
    },
    {
      prompt: "في signalStore(withComputed(...), withState(...)) تستطيع withComputed قراءة الحالة التي تعلنها withState.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "كل ميزة ترى ما سبقها فقط. ضع withState أولًا، وإلا لن تجد withComputed ما تقرؤه.",
    },
    {
      prompt: "لماذا يكون حقل status واحد (idle وloading وloaded وerror) أأمن من علمين منفصلين isLoading وhasError؟",
      choices: [
        { id: "a", text: "لأنه يستهلك ذاكرة أقل" },
        { id: "b", text: "لأن العلمين قد يكونان true معًا أما الـ status فلا يناقض نفسه" },
        { id: "c", text: "لأن الأعلام غير مسموحة في الـ signals" },
        { id: "d", text: "لأنه يجعل الطلب أسرع" },
      ],
      explanation: "قيمتان منطقيتان تسمحان بأربع تركيبات، وثلاث فقط منها منطقية. أما الـ status فيحمل معنى واحدًا فقط في كل مرة.",
    },
    {
      prompt: "في store لمربع بحث يستخدم rxMethod، لماذا نستخدم switchMap؟",
      choices: [
        { id: "a", text: "لأنه يرتّب النتائج" },
        { id: "b", text: "لأنه يلغي الطلب السابق عند بدء طلب جديد، فلا تستبدل الإجابات القديمة الجديدة" },
        { id: "c", text: "لأنه يحفظ النتائج على القرص" },
        { id: "d", text: "لأنه يجعل الطريقة خاصة" },
      ],
      explanation: "يترك switchMap الطلب الذي ما زال يعمل عندما تصل قيمة جديدة. وبدونه قد تصل إجابة قديمة بطيئة أخيرًا وتحلّ محل إجابة أحدث.",
    },
    {
      prompt: "تطبيق صغير فيه قيمة مشتركة واحدة هي السمة الحالية. ما أبسط اختيار جيد؟",
      choices: [
        { id: "a", text: "NgRx Store مع actions وreducers" },
        { id: "b", text: "خدمة تحمل signal" },
        { id: "c", text: "SignalStore مع entities" },
        { id: "d", text: "مكتبة جديدة لكل قيمة" },
      ],
      explanation: "استخدم أصغر أداة تُبقي مالكًا واحدًا. خدمة تحمل signal واحدًا تؤدي المهمة بكود شبه معدوم.",
    },
    {
      prompt: "في اختبار، لماذا يُلفّ الـ store بـ unprotected(...) هنا؟",
      choices: [
        { id: "a", text: "ليعمل الاختبار أسرع" },
        { id: "b", text: "لأن SignalStore يحمي حالته، وunprotected يتيح للاختبار ضبط حالة ابتدائية" },
        { id: "c", text: "لإخفاء الـ store عن القالب" },
        { id: "d", text: "لأن الاختبارات لا تستطيع قراءة الـ signals" },
      ],
      explanation: "الحالة محمية فلا يستطيع الكود الخارجي تعديلها. أما unprotected من @ngrx/signals/testing فيتيح للاختبار أن يبدأ من حالة يختارها.",
    },
  ],
};
