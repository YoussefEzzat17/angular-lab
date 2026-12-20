/**
 * Reads an error from the preview and says, in plain words, what it means and where to look. It knows the errors a
 * learner meets most in this editor; anything else returns null, and the raw message is left to speak for itself.
 */
export interface ErrorHelp {
  /** The error's code, or a short name when it has none, for example 'NG0304' or 'TypeError'. */
  code: string;
  means: string;
  look: string;
}

type Lang = 'en' | 'ar';
type Copy = Record<Lang, (m: RegExpMatchArray) => { means: string; look: string }>;

interface Rule {
  code: string;
  pattern: RegExp;
  copy: Copy;
}

/** Order matters: the first rule that matches wins, so specific ones come before general ones. */
const RULES: Rule[] = [
  {
    code: 'NG0303',
    pattern: /Can't bind to 'ngModel' since it isn't a known property/,
    copy: {
      en: () => ({ means: '[(ngModel)] comes from FormsModule, and this component has not imported it.', look: 'Add FormsModule to the imports of the component whose template uses ngModel.' }),
      ar: () => ({ means: 'يأتي [(ngModel)] من FormsModule، وهذا المكوّن لم يستورده.', look: 'أضف FormsModule إلى imports المكوّن الذي يستخدم قالبه ngModel.' }),
    },
  },
  {
    code: 'NG0303',
    pattern: /Can't bind to 'formGroup' since it isn't a known property/,
    copy: {
      en: () => ({ means: '[formGroup] comes from ReactiveFormsModule, and this component has not imported it.', look: 'Add ReactiveFormsModule to the imports of the component that uses the form.' }),
      ar: () => ({ means: 'يأتي [formGroup] من ReactiveFormsModule، وهذا المكوّن لم يستورده.', look: 'أضف ReactiveFormsModule إلى imports المكوّن الذي يستخدم النموذج.' }),
    },
  },
  {
    code: 'NG0304',
    pattern: /'([\w-]+)' is not a known element(?: \(used in the '(\w+)' component template\))?/,
    copy: {
      en: (m) => ({ means: `The template uses <${m[1]}>, and Angular does not know a component with that selector here.`, look: `Add the component to the imports of ${m[2] ?? 'the component that uses it'}, and check the import line and the selector's spelling.` }),
      ar: (m) => ({ means: `يستخدم القالب <${m[1]}>، ولا يعرف Angular هنا مكوّنًا بهذا الـ selector.`, look: `أضف المكوّن إلى imports في ${m[2] ?? 'المكوّن الذي يستخدمه'}، وتحقق من سطر الاستيراد ومن كتابة الـ selector.` }),
    },
  },
  {
    code: 'NG0303',
    pattern: /Can't bind to '(\w+)' since it isn't a known property of '([\w-]+)'/,
    copy: {
      en: (m) => ({ means: `[${m[1]}] is bound on <${m[2]}>, and that element has no input or property called ${m[1]}.`, look: `Check the spelling of ${m[1]} against the input in the child, and that the child component or directive is imported.` }),
      ar: (m) => ({ means: `رُبط [${m[1]}] على <${m[2]}>، وليس لهذا العنصر input أو خاصية باسم ${m[1]}.`, look: `قارن كتابة ${m[1]} بالـ input في المكوّن الابن، وتحقق أن المكوّن أو الـ directive مستورد.` }),
    },
  },
  {
    code: 'NG0302',
    pattern: /NG0302[^']*'(\w+)'/,
    copy: {
      en: (m) => ({ means: `The template uses the pipe ${m[1]}, and this component has not imported it.`, look: 'Import the pipe (for example CurrencyPipe or DatePipe from @angular/common) and add it to the imports array.' }),
      ar: (m) => ({ means: `يستخدم القالب الـ pipe المسمى ${m[1]}، وهذا المكوّن لم يستورده.`, look: 'استورد الـ pipe (مثل CurrencyPipe أو DatePipe من @angular/common) وأضفه إلى مصفوفة imports.' }),
    },
  },
  {
    code: 'NG0201',
    // Angular 22 words it "No provider found for `X`"; earlier versions wrote "No provider for X!" under NullInjectorError.
    pattern: /No provider (?:found )?for [`_]*(\w+)/,
    copy: {
      en: (m) => ({ means: `Something asked for ${m[1]} with inject() or a constructor, and nothing provides it.`, look: `If it is your own service, add @Injectable({ providedIn: 'root' }) or list it in providers. The message says which injector looked.` }),
      ar: (m) => ({ means: `طلب شيءٌ ${m[1]} بـ inject() أو عبر constructor، ولا شيء يوفّره.`, look: `إن كانت خدمتك الخاصة فأضف @Injectable({ providedIn: 'root' }) أو اذكرها في providers. وتقول الرسالة أي injector بحث.` }),
    },
  },
  {
    code: 'TypeError',
    pattern: /(?:ctx\.)?(\w+) is not a function/,
    copy: {
      en: (m) => ({ means: `The code calls ${m[1]}() and there is no function by that name.`, look: `Compare ${m[1]} with the names in the class: often a typo, or a value read as a function.` }),
      ar: (m) => ({ means: `يستدعي الكود ${m[1]}() ولا توجد دالة بهذا الاسم.`, look: `قارن ${m[1]} بالأسماء في الصنف: غالبًا خطأ إملائي، أو قيمة تُقرأ كأنها دالة.` }),
    },
  },
  {
    code: 'TypeError',
    pattern: /Cannot read properties of (undefined|null) \(reading '(\w+)'\)/,
    copy: {
      en: (m) => ({ means: `The code read .${m[2]} from something that is ${m[1]}, often data that has not arrived yet.`, look: `Find where .${m[2]} is read, and guard it with @if, or ?., or give the value a starting value.` }),
      ar: (m) => ({ means: `قرأ الكود .${m[2]} من شيء قيمته ${m[1]}، وغالبًا بيانات لم تصل بعد.`, look: `جد مكان قراءة .${m[2]}، واحمه بـ @if أو بـ ?.، أو أعطِ القيمة قيمة ابتدائية.` }),
    },
  },
  {
    code: 'ReferenceError',
    pattern: /(\w+) is not defined/,
    copy: {
      en: (m) => ({ means: `${m[1]} is used, and nothing with that name exists in this file.`, look: `Add the import for ${m[1]} at the top of the file, or fix the spelling.` }),
      ar: (m) => ({ means: `يُستخدم ${m[1]}، ولا يوجد في هذا الملف شيء بهذا الاسم.`, look: `أضف import لـ ${m[1]} في أعلى الملف، أو صحّح الكتابة.` }),
    },
  },
  {
    code: 'NG04002',
    pattern: /Cannot match any routes\. URL Segment: '([^']*)'/,
    copy: {
      en: (m) => ({ means: `The app went to '${m[1]}', and no route matches that address.`, look: 'Compare the link with the paths in your routes, and add a ** route for addresses that do not exist.' }),
      ar: (m) => ({ means: `ذهب التطبيق إلى '${m[1]}'، ولا يطابق هذا العنوان أي route.`, look: 'قارن الرابط بالمسارات في الـ routes، وأضف route بالمسار ** للعناوين غير الموجودة.' }),
    },
  },
  {
    code: 'NG0100',
    pattern: /NG0100|ExpressionChangedAfterItHasBeenChecked/,
    copy: {
      en: () => ({ means: 'A value shown in the template changed while Angular was still checking it.', look: 'Look for code that sets that value late, for example in ngAfterViewInit. Work it out with computed() instead.' }),
      ar: () => ({ means: 'تغيّرت قيمة معروضة في القالب بينما كان Angular ما زال يفحصها.', look: 'ابحث عن كود يضبط تلك القيمة متأخرًا، مثل ngAfterViewInit. واحسبها بـ computed() بدلًا من ذلك.' }),
    },
  },
  {
    code: 'NG0200',
    pattern: /NG0200|Circular dependency/,
    copy: {
      en: () => ({ means: 'Two services inject each other, so neither can be created first.', look: 'Move the shared part into a third service that both use.' }),
      ar: () => ({ means: 'خدمتان تحقن كل منهما الأخرى، فلا يمكن إنشاء أي منهما أولًا.', look: 'انقل الجزء المشترك إلى خدمة ثالثة تستخدمها الاثنتان.' }),
    },
  },
  {
    code: 'NG0950',
    pattern: /NG0950|Input is required but no value is available yet/,
    copy: {
      en: () => ({ means: 'A required input was read before its parent gave it a value, for example in the constructor.', look: 'Read the input in the template, in computed(), or later in the lifecycle, and check the parent passes it.' }),
      ar: () => ({ means: 'قُرئ input مطلوب قبل أن يعطيه الأب قيمة، مثلًا في الـ constructor.', look: 'اقرأ الـ input في القالب أو داخل computed() أو لاحقًا في دورة الحياة، وتحقق أن الأب يمرّره.' }),
    },
  },
  {
    code: 'SyntaxError',
    pattern: /\.ts:(\d+): .*(expected|Unterminated|Unexpected|Declaration or statement expected)/,
    copy: {
      en: (m) => ({ means: 'The code cannot be read as TypeScript: a bracket, quote or comma is missing or extra.', look: `Look at line ${m[1]} of that file and the line just above it. Count the opening and closing brackets.` }),
      ar: (m) => ({ means: 'لا يمكن قراءة الكود كـ TypeScript: قوس أو علامة تنصيص أو فاصلة ناقصة أو زائدة.', look: `انظر إلى السطر ${m[1]} في ذلك الملف والسطر فوقه. وعدّ الأقواس المفتوحة والمغلقة.` }),
    },
  },
];

export function explainError(text: string, lang: Lang): ErrorHelp | null {
  for (const rule of RULES) {
    const match = text.match(rule.pattern);
    if (match) return { code: rule.code, ...rule.copy[lang](match) };
  }
  return null;
}

/** The first error the learner should read: the one that stopped the preview, otherwise the first one logged. */
export function firstError(stopped: string | null, lines: readonly { level: string; text: string }[]): string | null {
  return stopped ?? lines.find((line) => line.level === 'error')?.text ?? null;
}
