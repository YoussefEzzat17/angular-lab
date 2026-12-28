import type { SignalOrObservableCopy, StateSituation } from './signal-or-observable.component';

/** The text of the "Signal or Observable?" map, once per language, shared by the RxJS and Signals lessons. */
export interface SignalOrObservableText {
  copy: SignalOrObservableCopy;
  situations: StateSituation[];
}

export const SIGNAL_OR_OBSERVABLE_EN: SignalOrObservableText = {
  copy: {
    title: 'Signal or Observable?',
    boxes: {
      signal: [
        { text: 'State the screen shows now (a value, a total, an open/closed flag): use a ' },
        { text: 'signal', code: true },
        { text: ' or a ' },
        { text: 'computed', code: true },
        { text: '.' },
      ],
      observable: [
        { text: 'Things that happen over time (typing with a pause, live updates, a stream of clicks you combine): use an ' },
        { text: 'Observable', code: true },
        { text: ' with operators.' },
      ],
      bridge: [
        { text: 'One feeds the other: ' },
        { text: 'toSignal(obs$)', code: true },
        { text: ' shows an Observable in a template; ' },
        { text: 'toObservable(sig)', code: true },
        { text: ' lets you use operators on a signal.' },
      ],
    },
    caption:
      'Three boxes, top to bottom. State the screen shows now is a signal or computed. Things that happen over time are an Observable with operators. One feeds the other with toSignal or toObservable.',
    classifyTitle: 'Classify it: six situations from a food-ordering app',
    choices: { signal: 'signal', observable: 'Observable', 'to-signal': 'Observable → toSignal' },
    right: 'Right.',
    wrong: 'Not this one. Try another.',
    counter: '{{right}} of {{total}} right the first time',
  },
  situations: [
    {
      id: 'cart-total',
      text: [{ text: 'The cart total shown in the header' }],
      answer: 'signal',
      why: [{ text: 'It is a value now, worked out from other values: ' }, { text: 'computed', code: true }, { text: '.' }],
    },
    {
      id: 'search-box',
      text: [{ text: 'The search box waits until you stop typing, then searches' }],
      answer: 'observable',
      why: [{ text: 'Events over time, with ' }, { text: 'debounceTime', code: true }, { text: ' and ' }, { text: 'switchMap', code: true }, { text: '.' }],
    },
    {
      id: 'live-orders',
      text: [{ text: 'Live order updates from the kitchen, retried if the connection drops' }],
      answer: 'observable',
      why: [{ text: 'A stream over time that needs operators like ' }, { text: 'retry', code: true }, { text: '.' }],
    },
    {
      id: 'drawer-open',
      text: [{ text: 'Whether the menu drawer is open' }],
      answer: 'signal',
      why: [{ text: 'A simple on/off state the screen shows.' }],
    },
    {
      id: 'menu-http',
      text: [{ text: 'The menu from ' }, { text: 'HttpClient', code: true }, { text: ', shown in the template' }],
      answer: 'to-signal',
      why: [{ text: 'HttpClient', code: true }, { text: ' returns an Observable; the template reads a signal.' }],
    },
    {
      id: 'filtered-dishes',
      text: [{ text: 'The dishes filtered by the chosen category' }],
      answer: 'signal',
      why: [{ text: 'Derived from two signals: ' }, { text: 'computed', code: true }, { text: '.' }],
    },
  ],
};

export const SIGNAL_OR_OBSERVABLE_AR: SignalOrObservableText = {
  copy: {
    title: 'إشارة أم Observable؟',
    boxes: {
      signal: [
        { text: 'حالة تعرضها الشاشة الآن (قيمة، أو إجمالي، أو علامة مفتوح/مغلق): استخدم ' },
        { text: 'signal', code: true },
        { text: ' أو ' },
        { text: 'computed', code: true },
        { text: '.' },
      ],
      observable: [
        { text: 'أشياء تحدث مع الوقت (كتابة تتبعها مهلة، أو تحديثات حية، أو سيل من النقرات تجمعه): استخدم ' },
        { text: 'Observable', code: true },
        { text: ' مع المشغّلات.' },
      ],
      bridge: [
        { text: 'أحدهما يغذّي الآخر: ' },
        { text: 'toSignal(obs$)', code: true },
        { text: ' لعرض Observable في القالب، و' },
        { text: 'toObservable(sig)', code: true },
        { text: ' لاستخدام المشغّلات على signal.' },
      ],
    },
    caption:
      'ثلاثة صناديق من الأعلى إلى الأسفل. الحالة التي تعرضها الشاشة الآن تناسبها الإشارة أو computed. والأشياء التي تحدث مع الوقت يناسبها Observable مع المشغّلات. ويغذّي أحدهما الآخر toSignal أو toObservable.',
    classifyTitle: 'صنّفها: ست حالات من تطبيق «سُفرة» لطلب الطعام',
    choices: { signal: 'signal', observable: 'Observable', 'to-signal': 'Observable → toSignal' },
    right: 'صحيح.',
    wrong: 'ليست هذه. جرّب خيارًا آخر.',
    counter: '{{right}} من {{total}} صحيحة من المحاولة الأولى',
  },
  situations: [
    {
      id: 'cart-total',
      text: [{ text: 'إجمالي السلة المعروض في أعلى الصفحة' }],
      answer: 'signal',
      why: [{ text: 'هو قيمة قائمة الآن، تُحسب من قيم أخرى: ' }, { text: 'computed', code: true }, { text: '.' }],
    },
    {
      id: 'search-box',
      text: [{ text: 'مربع البحث ينتظر حتى تتوقف عن الكتابة ثم يبحث' }],
      answer: 'observable',
      why: [{ text: 'أحداث تتابع مع الوقت، تعالجها ' }, { text: 'debounceTime', code: true }, { text: ' و' }, { text: 'switchMap', code: true }, { text: '.' }],
    },
    {
      id: 'live-orders',
      text: [{ text: 'تحديثات الطلب الحية من المطبخ، وتُعاد المحاولة إذا انقطع الاتصال' }],
      answer: 'observable',
      why: [{ text: 'تيار يمتد مع الوقت ويحتاج إلى مشغّلات مثل ' }, { text: 'retry', code: true }, { text: '.' }],
    },
    {
      id: 'drawer-open',
      text: [{ text: 'هل درج القائمة مفتوح؟' }],
      answer: 'signal',
      why: [{ text: 'حالة بسيطة (مفتوح أو مغلق) تعرضها الشاشة.' }],
    },
    {
      id: 'menu-http',
      text: [{ text: 'القائمة القادمة من ' }, { text: 'HttpClient', code: true }, { text: ' والمعروضة في القالب' }],
      answer: 'to-signal',
      why: [{ text: 'يعيد ' }, { text: 'HttpClient', code: true }, { text: ' كائن Observable، بينما يقرأ القالب signal.' }],
    },
    {
      id: 'filtered-dishes',
      text: [{ text: 'الأطباق المصفّاة حسب الفئة المختارة' }],
      answer: 'signal',
      why: [{ text: 'مشتقة من إشارتين: ' }, { text: 'computed', code: true }, { text: '.' }],
    },
  ],
};
