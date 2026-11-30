import type { ArabicQuizBank } from './arabic-quizzes';

export const SIGNALS_QUIZ_AR: ArabicQuizBank = {
  questions: [
    {
      prompt: "كيف تقرأ القيمة الحالية لـ signal اسمه count في قالب؟",
      choices: [
        { id: "a", text: "count()" },
        { id: "b", text: "count" },
        { id: "c", text: "count.value" },
        { id: "d", text: "count.get()" },
      ],
      explanation: "الـ signal دالة جالبة. استدعاؤها يعيد القيمة ويسجّل القراءة للتفاعل. count وحده كائن الـ signal لا قيمته.",
    },
    {
      prompt: "أي استدعاء يزيد signal رقميًا بناءً على قيمته الحالية؟",
      choices: [
        { id: "a", text: "count.update(v => v + 1)" },
        { id: "b", text: "count.set()" },
        { id: "c", text: "count = count + 1" },
        { id: "d", text: "count.value++" },
      ],
      explanation: "update() يستلم القيمة الحالية ويعيد التالية. set() يستبدل القيمة، والتعيين للمتغير يكسر الـ signal.",
    },
    {
      prompt: "أي عبارة عن computed() صحيحة؟",
      choices: [
        { id: "a", text: "يُقيَّم كسولًا ويُخزَّن حتى يتغيّر أحد تبعياته" },
        { id: "b", text: "يعيد التشغيل في كل دورة اكتشاف تغيير" },
        { id: "c", text: "يمكن الكتابة إليه بـ set()" },
        { id: "d", text: "يجب إنشاؤه داخل ngOnInit" },
      ],
      explanation: "computed() يشتق قيمة من signals أخرى. يعمل فقط عند القراءة بعد تغيّر تبعية، ونتيجته مذكورة.",
    },
    {
      prompt: "يمكن تحديث signal من computed() مباشرة بـ .set().",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "قيم computed() للقراءة فقط. لتغيير واحدة غيّر الـ signals التي تعتمد عليها.",
    },
    {
      prompt: "متى يعمل effect()؟",
      choices: [
        { id: "a", text: "ابتداءً ثم مجددًا كلما تغيّر signal يقرأه" },
        { id: "b", text: "مرة واحدة فقط عند بدء التطبيق" },
        { id: "c", text: "عند كل نقرة في أي مكان بالتطبيق" },
        { id: "d", text: "داخل ngOnDestroy فقط" },
      ],
      explanation: "effect() يتتبع الـ signals التي يقرأها أثناء تشغيله ويجدول نفسه مجددًا عند تغيّر أي منها.",
    },
    {
      prompt: "أي استخدام جيد لـ effect()؟",
      choices: [
        { id: "a", text: "حفظ قيمة signal في localStorage أو تسجيلها" },
        { id: "b", text: "حساب مجموع مشتق" },
        { id: "c", text: "التصريح عن قالب" },
        { id: "d", text: "تسجيل service" },
      ],
      explanation: "effect() للتأثيرات الجانبية خارج رسم الـ signal مثل الحفظ والتسجيل وعمل DOM. القيم المشتقة لـ computed().",
    },
    {
      prompt: "effect مُنشأ في component يُدمَّر تلقائيًا عند تدمير ذلك الـ component.",
      choices: [
        { id: "true", text: "صحيح" },
        { id: "false", text: "خطأ" },
      ],
      explanation: "effect مُنشأ في سياق حقن مرتبط بعمر الـ component، فلا تحتاج تنظيفًا يدويًا.",
    },
    {
      prompt: "كيف تقرأ مدخلًا مُصرَّحًا بـ readonly name = input<string>(\"\")؟",
      choices: [
        { id: "a", text: "this.name()" },
        { id: "b", text: "this.name" },
        { id: "c", text: "this.name.value" },
        { id: "d", text: "this.name.get()" },
      ],
      explanation: "input() يعيد signal فتُقرأ القيمة باستدعائه مثل أي signal آخر.",
    },
    {
      prompt: "أي دالة تحوّل Observable إلى signal؟",
      choices: [
        { id: "a", text: "toSignal()" },
        { id: "b", text: "toObservable()" },
        { id: "c", text: "fromEvent()" },
        { id: "d", text: "BehaviorSubject" },
      ],
      explanation: "toSignal() يشترك في Observable ويعرض أحدث قيمة كـ signal. toObservable() بالاتجاه المعاكس.",
    },
    {
      prompt: "يجب أن يتحدّث الإجمالي كلما تغيّر price أو qty. أي تصريح صحيح؟",
      choices: [
        { id: "a", text: "readonly total = computed(() => this.price() * this.qty());" },
        { id: "b", text: "total = this.price * this.qty;" },
        { id: "c", text: "total = signal(this.price * this.qty);" },
        { id: "d", text: "total = () => this.price * this.qty;" },
      ],
      explanation: "computed() يتتبع price وqty ويعيد الحساب عند تغيّر أي منهما. لقطة مثل signal(price * qty) لا تتحدّث أبدًا.",
    },
    {
      prompt: "computed() يقرأ price وquantity لكن لا أحد يقرأ الـ computed بعد. ثم يتغيّر السعر ثلاث مرات. كم عملًا يفعل الـ computed لتلك التغييرات؟",
      choices: [
        { id: "a", text: "يعيد الحساب ثلاث مرات" },
        { id: "b", text: "لا شيء، كسول ويعمل فقط عند قراءته" },
        { id: "c", text: "يعيد الحساب مرة كل ثانية" },
        { id: "d", text: "يرمي خطأ" },
      ],
      explanation: "computed لا يعمل حتى يقرأه أحد. التغييرات تعلّمه فقط بالي، والقراءة التالية تعيد الحساب مرة بأحدث القيم.",
    },
    {
      prompt: "تضبط signal ثلاث مرات متتالية في معالج نقرة واحد. كم قيمة يطلق toObservable(signal)؟",
      choices: [
        { id: "a", text: "ثلاثًا، واحدة لكل set" },
        { id: "b", text: "واحدة، القيمة النهائية بعد الاستقرار" },
        { id: "c", text: "لا شيء حتى يُدمَّر الـ component" },
        { id: "d", text: "اثنتين، الأولى والأخيرة" },
      ],
      explanation: "toObservable يعمل عبر effect ينتظر استقرار التغييرات. دفعة من set تُعلن مرة بالقيمة الأخيرة.",
    },
    {
      prompt: "ماذا يعطيك toSignal(this.stream, { initialValue: 0 }) قبل أن يطلق التيار؟",
      choices: [
        { id: "a", text: "undefined" },
        { id: "b", text: "خطأ" },
        { id: "c", text: "0" },
        { id: "d", text: "آخر قيمة لتيار آخر" },
      ],
      explanation: "الـ signal دائمًا له قيمة. initialValue يوفّرها حتى يطلق الـ Observable، وبدونها سيشمل النوع undefined.",
    },
    {
      prompt: "ما الذي يميّز linkedSignal() عن computed()؟",
      choices: [
        { id: "a", text: "لا يمكن قراءته" },
        { id: "b", text: "يمكنك ضبطه يدويًا أيضًا" },
        { id: "c", text: "لا يتغيّر أبدًا" },
        { id: "d", text: "يحتاج خادمًا" },
      ],
      explanation: "linkedSignal يتبع مصدره مثل computed، لكن يمكنك set() له حتى يتغيّر المصدر مجددًا.",
    },
    {
      prompt: "تغيّر خاصية داخل كائن يحمله signal. ماذا يحدث؟",
      choices: [
        { id: "a", text: "يتحدّث كل شيء فورًا" },
        { id: "b", text: "لا يُخبَر أحد لأن استبدال القيمة فقط يُخطر القرّاء" },
        { id: "c", text: "يُرمى خطأ" },
        { id: "d", text: "يُحذف الـ signal" },
      ],
      explanation: "الـ signal يلاحظ set() وupdate(). استبدل الكائن بنسخة ليُخبَر القرّاء.",
    }
  ],
};
