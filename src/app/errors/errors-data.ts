import { errorPageFor } from './error-index';

/** The full text of the error pages. Lazy only: the editor and the drills import `error-index.ts`, never this file. */
export interface ErrorCopy {
  title: string;
  description: string;
  heading: string;
  means: string;
  causes: string[];
  fixNote: string;
  /** Build errors only: what this site's editor shows instead (it runs code with no type check). */
  inEditor?: string;
}

export interface ErrorEntry {
  code: string;
  /** The first line Angular 22 prints in a development build, shown in a `<pre lang="en">`. */
  message: string;
  before: string;
  after: string;
  related: string[];
  en: ErrorCopy;
  ar: ErrorCopy;
}

type Body = Omit<ErrorCopy, 'title' | 'heading'>;

interface Source {
  code: string;
  message: string;
  before: string;
  after: string;
  related: string[];
  en: Body;
  ar: Body;
}

/** Fills in the title and heading, which follow one pattern, from the short English name in the index. */
function entry(s: Source): ErrorEntry {
  const name = errorPageFor(s.code)?.name.en ?? s.code;
  return {
    code: s.code,
    message: s.message,
    before: s.before,
    after: s.after,
    related: s.related,
    en: { ...s.en, title: `${s.code}: ${name} — what it means and how to fix it`, heading: `${s.code}: ${name}` },
    ar: { ...s.ar, title: `شرح خطأ ${s.code} في Angular وطريقة حله`, heading: `شرح خطأ ${s.code} في Angular: ${name}` },
  };
}

const RUNTIME: ErrorEntry[] = [
  entry({
    code: 'NG0100',
    message: "NG0100: ExpressionChangedAfterItHasBeenCheckedError: Expression has changed after it was checked. Previous value: 'loading'. Current value: 'ready'. Expression location: App component.",
    before: `@Component({
  selector: 'app-root',
  template: \`<p>{{ status }}</p>\`,
})
export class App {
  status = 'loading';

  ngAfterViewInit() {
    // runs after Angular already checked the template
    this.status = 'ready';
  }
}

// main.ts: Angular 22 only reports this error when the exhaustive check is on
bootstrapApplication(App, {
  providers: [provideCheckNoChangesConfig({ exhaustive: true })],
});`,
    after: `@Component({
  selector: 'app-root',
  template: \`<p>{{ status() }}</p>\`,
})
export class App {
  status = signal('loading');

  ngAfterViewInit() {
    this.status.set('ready'); // the signal tells Angular to check again
  }
}

// main.ts: Angular 22 only reports this error when the exhaustive check is on
bootstrapApplication(App, {
  providers: [provideCheckNoChangesConfig({ exhaustive: true })],
});`,
    related: ['NG0600'],
    en: {
      description: 'NG0100 means a value in a template changed while Angular was checking it. See the usual causes and a before and after fix you can copy.',
      means: 'In development, Angular checks every binding twice: once to update the page, and once to confirm nothing moved while it was working. NG0100 appears when the second check finds a different value from the first. The page already showed the old value, so Angular refuses to guess which one is right. In Angular 22 you see it only in a zoneless app that turns on the exhaustive check with provideCheckNoChangesConfig({ exhaustive: true }), as in the example.',
      causes: [
        'A lifecycle hook such as ngAfterViewInit or ngAfterContentInit changes a field that the template already displayed.',
        'A getter or method used in the template returns a new value on every call (for example a new Date() or Math.random()).',
        'A child component changes a value that its parent template has already been checked with.',
      ],
      fixNote: 'A signal tells Angular the value changed, so it schedules another check instead of failing the one in progress. Moving the change to an earlier hook, or computing the value once, also works.',
    },
    ar: {
      description: 'يعني الخطأ NG0100 أن قيمة في القالب تغيّرت أثناء فحص Angular لها. تعرّف على الأسباب الشائعة وعلى إصلاح بالكود قبل التعديل وبعده.',
      means: 'في وضع التطوير يفحص Angular كل ربط مرتين: مرة لتحديث الصفحة، ومرة للتأكد من أن شيئًا لم يتغيّر أثناء العمل. يظهر NG0100 حين تجد المرة الثانية قيمة تختلف عن الأولى. الصفحة عرضت القيمة القديمة بالفعل، فيرفض Angular التخمين أي القيمتين هي الصحيحة. وفي Angular 22 لا تراه إلا في تطبيق zoneless فعّلتَ فيه الفحص الشامل عبر provideCheckNoChangesConfig({ exhaustive: true }) كما في المثال.',
      causes: [
        'دالة دورة حياة مثل ngAfterViewInit أو ngAfterContentInit تغيّر خاصية سبق أن عرضها القالب.',
        'getter أو دالة في القالب تُرجع قيمة جديدة في كل استدعاء (مثل new Date() أو Math.random()).',
        'مكوّن ابن يغيّر قيمة سبق أن فُحص بها قالب الأب.',
      ],
      fixNote: 'يخبر الـ signal الـ Angular بأن القيمة تغيّرت، فيجدول فحصًا جديدًا بدل أن يفشل الفحص الجاري. ويصلح الأمر أيضًا نقل التغيير إلى دالة أبكر، أو حساب القيمة مرة واحدة.',
    },
  }),
  entry({
    code: 'NG0200',
    message: 'NG0200: Circular dependency detected for `AuthService`. Source: Environment Injector. Path: AuthService -> UserService -> AuthService.',
    before: `@Injectable({ providedIn: 'root' })
export class AuthService {
  private users = inject(UserService); // needs UserService
  isAdmin(id: number) { return this.users.roleOf(id) === 'admin'; }
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private auth = inject(AuthService); // needs AuthService: a loop
  roleOf(id: number) { return 'admin'; }
}`,
    after: `@Injectable({ providedIn: 'root' })
export class AuthService {
  private users = inject(UserService);
  isAdmin(id: number) { return this.users.roleOf(id) === 'admin'; }
}

@Injectable({ providedIn: 'root' })
export class UserService {
  // no AuthService here: the dependency goes one way only
  roleOf(id: number) { return 'admin'; }
}`,
    related: ['NG0201', 'NG0203'],
    en: {
      description: 'NG0200 means two services need each other, so Angular cannot build either. Read the path in the message, then break the loop with a fix.',
      means: 'Angular creates a service by first creating everything it asks for. If A asks for B and B asks for A, neither can be created first. The message prints the path of the loop, so the first name and the last name are the same class.',
      causes: [
        'Two services inject each other directly, often after a feature grew and each one started using the other.',
        'A longer loop through three or more services, where the path in the message shows every step.',
      ],
      fixNote: 'Make the dependency one-directional. Move the shared logic into a third service that both can use, or pass the needed value as an argument instead of injecting the whole service.',
    },
    ar: {
      description: 'يعني الخطأ NG0200 أن خدمتين تحتاج كل منهما الأخرى فلا يستطيع Angular إنشاء أي منهما. اقرأ المسار في الرسالة ثم اكسر الحلقة بإصلاح بسيط.',
      means: 'ينشئ Angular الخدمة بعد أن ينشئ كل ما تطلبه. فإذا طلبت A الخدمة B وطلبت B الخدمة A، فلا يمكن إنشاء أي منهما أولًا. تطبع الرسالة مسار الحلقة، لذلك يكون الاسم الأول والأخير هما الكلاس نفسه.',
      causes: [
        'خدمتان تحقن كل منهما الأخرى مباشرة، وغالبًا بعد أن كبرت الميزة وبدأت كل واحدة تستخدم الثانية.',
        'حلقة أطول تمر عبر ثلاث خدمات أو أكثر، ويُظهر المسار في الرسالة كل خطوة منها.',
      ],
      fixNote: 'اجعل الاعتماد في اتجاه واحد. انقل المنطق المشترك إلى خدمة ثالثة تستخدمها الاثنتان، أو مرّر القيمة المطلوبة كمعامل بدل حقن الخدمة كاملة.',
    },
  }),
  entry({
    code: 'NG0201',
    message: 'NG0201: No provider found for `UserService`. Source: Environment Injector.',
    before: `export class UserService {
  name = 'Sara';
}

@Component({
  selector: 'app-root',
  template: \`<p>{{ user.name }}</p>\`,
})
export class App {
  user = inject(UserService); // nobody provides it
}`,
    after: `@Injectable({ providedIn: 'root' }) // now Angular can create it
export class UserService {
  name = 'Sara';
}

@Component({
  selector: 'app-root',
  template: \`<p>{{ user.name }}</p>\`,
})
export class App {
  user = inject(UserService);
}`,
    related: ['NG0200', 'NG0203'],
    en: {
      description: 'NG0201 means inject() asked for a class that nothing provides. Find out why Angular cannot create it and add the missing provider in one line.',
      means: 'inject(UserService) is a request: "give me the one UserService". Angular looks for a provider, a rule that says how to create it, in the component, then in its parents, then at the root. NG0201 means the search ended with nothing. The message names the class and the injector that looked.',
      causes: [
        'A service class has no @Injectable({ providedIn: \'root\' }) and is not listed in any providers array.',
        'The service is provided in a different place from the one that asks for it, for example in a sibling component or a lazy route.',
        'The name is spelled the same but imported from the wrong file, so it is a different class.',
      ],
      fixNote: 'providedIn: \'root\' tells Angular to create a single shared instance whenever any code asks for it. If the service should live only for one component, list it in that component\'s providers instead.',
    },
    ar: {
      description: 'يعني الخطأ NG0201 أن inject() طلب كلاسًا لا يوفّره شيء. اعرف لماذا لا يستطيع Angular إنشاءه وأضف الـ provider الناقص بسطر واحد.',
      means: 'inject(UserService) هو طلب معناه: أعطني الـ UserService الوحيدة. يبحث Angular عن provider، أي قاعدة تقول كيف تُنشأ، في المكوّن ثم في آبائه ثم في الجذر. يعني NG0201 أن البحث انتهى بلا نتيجة. وتذكر الرسالة اسم الكلاس والـ injector الذي بحث.',
      causes: [
        'كلاس الخدمة ليس عليه @Injectable({ providedIn: \'root\' }) ولا يظهر في أي مصفوفة providers.',
        'الخدمة موفَّرة في مكان غير المكان الذي يطلبها، مثل مكوّن شقيق أو مسار lazy.',
        'الاسم مكتوب بالإملاء نفسه لكنه مستورد من ملف خاطئ، فهو كلاس مختلف.',
      ],
      fixNote: 'يخبر providedIn: \'root\' الـ Angular بأن ينشئ نسخة واحدة مشتركة كلما طلبها أي كود. وإن كان يجب أن تعيش الخدمة مع مكوّن واحد فقط، فاذكرها في providers الخاصة بهذا المكوّن.',
    },
  }),
  entry({
    code: 'NG0203',
    message: 'NG0203: The `HttpClient` token injection failed. `inject()` function must be called from an injection context such as a constructor, a factory function, a field initializer, or a function used with `runInInjectionContext`.',
    before: `export class App {
  count = signal(0);

  onClick() {
    // too late: the click handler is not an injection context
    const http = inject(HttpClient);
    http.get('/api/items').subscribe();
  }
}`,
    after: `export class App {
  count = signal(0);
  private http = inject(HttpClient); // a field initializer is fine

  onClick() {
    this.http.get('/api/items').subscribe();
  }
}`,
    related: ['NG0201'],
    en: {
      description: 'NG0203 means inject() ran at a moment when Angular was not creating anything. See where inject() is allowed and move the call there.',
      means: 'inject() only works while Angular is building something: a component, a service, a directive. At that moment it knows which injector to ask. Inside a click handler, a timer or a promise, that moment has passed, so Angular cannot tell where to look.',
      causes: [
        'inject() is called inside a method, a click handler, a setTimeout or a subscribe callback.',
        'A helper function that calls inject() is used from one of those places instead of from a constructor or a field.',
      ],
      fixNote: 'Call inject() once, in a field initializer or the constructor, keep the result in a field, and use the field later. If you truly need it later, runInInjectionContext lets you re-enter the context.',
    },
    ar: {
      description: 'يعني الخطأ NG0203 أن inject() نُفّذ في لحظة لا ينشئ فيها Angular شيئًا. تعرّف على المواضع المسموحة لـ inject() وانقل الاستدعاء إليها.',
      means: 'لا يعمل inject() إلا أثناء بناء Angular لشيء ما: مكوّن أو خدمة أو directive. في تلك اللحظة يعرف أي injector يسأل. أما داخل معالج click أو مؤقّت أو promise فقد انتهت تلك اللحظة، فلا يعرف Angular أين يبحث.',
      causes: [
        'استدعاء inject() داخل دالة عادية أو معالج click أو setTimeout أو callback الخاص بـ subscribe.',
        'دالة مساعدة تستدعي inject() يُستدعى منها من أحد هذه المواضع بدل constructor أو حقل الكلاس.',
      ],
      fixNote: 'استدعِ inject() مرة واحدة في حقل الكلاس أو في constructor، واحفظ النتيجة في حقل، ثم استخدم الحقل لاحقًا. وإن احتجته فعلًا لاحقًا فإن runInInjectionContext يعيدك إلى السياق.',
    },
  }),
  entry({
    code: 'NG0302',
    message: "NG0302: The pipe 'currency' could not be found in the 'App' component. Verify that it is included in the '@Component.imports' of this component.",
    before: `@Component({
  selector: 'app-root',
  template: \`<p>{{ price | currency }}</p>\`,
  // CurrencyPipe is not imported
})
export class App {
  price = 12.5;
}`,
    after: `@Component({
  selector: 'app-root',
  imports: [CurrencyPipe], // from @angular/common
  template: \`<p>{{ price | currency }}</p>\`,
})
export class App {
  price = 12.5;
}`,
    related: ['NG8004'],
    en: {
      description: 'NG0302 means the template uses a pipe the component never imported. Learn which pipes need an import and where to add it to fix the error.',
      means: 'A standalone component only knows the pipes, directives and components listed in its own imports. Using | currency does not find CurrencyPipe by itself; it has to be imported. At runtime Angular reports the missing pipe by the name used in the template. You see NG0302 only when the code is compiled JIT (this site\'s editor, ng test, aot: false); a normal ng serve or ng build (AOT) stops the build with NG8004 instead.',
      causes: [
        'A built-in pipe such as currency, date or async is used without importing its class from @angular/common.',
        'A custom pipe exists but was never added to the imports array of the component that uses it.',
        'The pipe name in the template is spelled differently from the name in @Pipe({ name }).',
      ],
      fixNote: 'Import the pipe class and list it in imports. The name in the template (currency) is the pipe\'s name; the class you import is CurrencyPipe.',
    },
    ar: {
      description: 'يعني الخطأ NG0302 أن القالب يستخدم pipe لم يستورده المكوّن. اعرف أي pipes تحتاج استيرادًا وأين تضيفه لإصلاح الخطأ بسهولة.',
      means: 'لا يعرف المكوّن المستقل (standalone) إلا الـ pipes والـ directives والمكوّنات المذكورة في imports الخاصة به. كتابة | currency لا تجد CurrencyPipe وحدها، بل يجب استيراده. وعند التشغيل يذكر Angular الـ pipe المفقود بالاسم المستخدم في القالب. ولا يظهر NG0302 إلا عند ترجمة الكود بنمط JIT (محرر هذا الموقع، أو ng test، أو aot: false)؛ أما ng serve أو ng build العاديان (AOT) فيوقفان البناء بالخطأ NG8004.',
      causes: [
        'استخدام pipe مدمج مثل currency أو date أو async دون استيراد كلاسه من @angular/common.',
        'وجود pipe مخصص لم يُضف إلى مصفوفة imports في المكوّن الذي يستخدمه.',
        'اسم الـ pipe في القالب يختلف في الإملاء عن الاسم في @Pipe({ name }).',
      ],
      fixNote: 'استورد كلاس الـ pipe وأدرجه في imports. الاسم في القالب (currency) هو اسم الـ pipe، والكلاس الذي تستورده هو CurrencyPipe.',
    },
  }),
  entry({
    code: 'NG0303',
    message: "NG0303: Can't bind to 'ngModel' since it isn't a known property of 'input' (used in the 'App' component template).",
    before: `@Component({
  selector: 'app-root',
  // FormsModule is not imported
  template: \`<input [(ngModel)]="name" />\`,
})
export class App {
  name = '';
}`,
    after: `@Component({
  selector: 'app-root',
  imports: [FormsModule], // gives ngModel to the template
  template: \`<input [(ngModel)]="name" />\`,
})
export class App {
  name = '';
}`,
    related: ['NG0304', 'NG8002'],
    en: {
      description: 'NG0303 means the template binds to a property the element does not have. Check imports and spelling, with a fix for the common ngModel case.',
      means: 'A binding like [value]="x" sets a property on an element or on a component or directive input. If Angular finds no such property or input, it stops. The usual reason is that the directive that provides the input is not imported, so Angular only sees a plain HTML element. You see NG0303 only when the code is compiled JIT (this site\'s editor, ng test, aot: false); a normal ng serve or ng build (AOT) stops the build with NG8002 instead.',
      causes: [
        'ngModel is used without FormsModule, or formGroup without ReactiveFormsModule, in the component\'s imports.',
        'The property name is misspelled, or it is an attribute that needs [attr.name] instead of [name].',
        'The child component has no input with that name, or the name changed and the parent was not updated.',
      ],
      fixNote: 'FormsModule is what makes ngModel exist. Once it is in imports, Angular recognises the directive on the input and the binding has somewhere to go.',
    },
    ar: {
      description: 'يعني الخطأ NG0303 أن القالب يربط بخاصية لا يملكها العنصر. افحص الاستيراد والإملاء مع إصلاح لحالة ngModel الشائعة وخطوات واضحة.',
      means: 'الربط مثل [value]="x" يضبط خاصية في عنصر أو input في مكوّن أو directive. وإن لم يجد Angular هذه الخاصية أو هذا الـ input توقف. والسبب المعتاد أن الـ directive الذي يوفّر الـ input غير مستورد، فيرى Angular عنصر HTML عاديًا فقط. ولا يظهر NG0303 إلا عند ترجمة الكود بنمط JIT (محرر هذا الموقع، أو ng test، أو aot: false)؛ أما ng serve أو ng build العاديان (AOT) فيوقفان البناء بالخطأ NG8002.',
      causes: [
        'استخدام ngModel دون FormsModule، أو formGroup دون ReactiveFormsModule، في imports المكوّن.',
        'خطأ في إملاء اسم الخاصية، أو هي attribute تحتاج [attr.name] بدل [name].',
        'المكوّن الابن ليس فيه input بهذا الاسم، أو تغيّر الاسم دون تحديث الأب.',
      ],
      fixNote: 'FormsModule هو ما يجعل ngModel موجودًا. وحين يدخل في imports يتعرّف Angular على الـ directive في حقل الإدخال فيجد الربط مكانه.',
    },
  }),
  entry({
    code: 'NG0304',
    message: "NG0304: 'app-task-card' is not a known element (used in the 'App' component template):",
    before: `import { TaskCard } from './task-card';

@Component({
  selector: 'app-root',
  // TaskCard is imported above but not listed here
  template: \`<app-task-card />\`,
})
export class App {}`,
    after: `import { TaskCard } from './task-card';

@Component({
  selector: 'app-root',
  imports: [TaskCard], // now the template may use it
  template: \`<app-task-card />\`,
})
export class App {}`,
    related: ['NG0303', 'NG8001'],
    en: {
      description: 'NG0304 means a tag in the template matches no component Angular knows. See why an import line is not enough and how to list the component.',
      means: 'Angular matches every tag in a template against the selectors of the components it was told about. A tag with a dash that matches nothing is left as an empty element, and the console reports it. Importing the class at the top of the file does not tell the template about it. You see NG0304 only when the code is compiled JIT (this site\'s editor, ng test, aot: false); a normal ng serve or ng build (AOT) stops the build with NG8001 instead.',
      causes: [
        'The component is imported at the top of the file but not listed in the imports array of the component that uses it.',
        'The tag does not match the component\'s selector, for example app-task-card against selector: \'app-taskcard\'.',
      ],
      fixNote: 'A standalone component must list, in imports, every component its template uses. Two steps are needed: the import statement and the imports array.',
    },
    ar: {
      description: 'يعني الخطأ NG0304 أن وسمًا في القالب لا يطابق أي مكوّن يعرفه Angular. اعرف لماذا لا يكفي سطر import وكيف تدرج المكوّن في imports.',
      means: 'يطابق Angular كل وسم في القالب مع الـ selectors الخاصة بالمكوّنات التي أُخبر بها. والوسم ذو الشرطة الذي لا يطابق شيئًا يبقى عنصرًا فارغًا، ويبلغ عنه الـ console. استيراد الكلاس في أعلى الملف لا يخبر القالب به. ولا يظهر NG0304 إلا عند ترجمة الكود بنمط JIT (محرر هذا الموقع، أو ng test، أو aot: false)؛ أما ng serve أو ng build العاديان (AOT) فيوقفان البناء بالخطأ NG8001.',
      causes: [
        'المكوّن مستورد في أعلى الملف لكنه غير مذكور في مصفوفة imports الخاصة بالمكوّن الذي يستخدمه.',
        'الوسم لا يطابق الـ selector الخاص بالمكوّن، مثل app-task-card مقابل selector: \'app-taskcard\'.',
      ],
      fixNote: 'يجب أن يذكر المكوّن المستقل في imports كل مكوّن يستخدمه قالبه. والخطوتان مطلوبتان معًا: جملة import ومصفوفة imports.',
    },
  }),
  entry({
    code: 'NG0600',
    message: "NG0600: Writing to signals is not allowed in a `computed`. Signal: 'count'.",
    before: `export class App {
  items = signal<string[]>([]);
  count = signal(0);

  total = computed(() => {
    this.count.set(this.items().length); // writes inside computed
    return this.count();
  });
}`,
    after: `export class App {
  items = signal<string[]>([]);

  // computed only reads and returns
  total = computed(() => this.items().length);
}`,
    related: ['NG0100'],
    en: {
      description: 'NG0600 means a signal was written to inside computed(), where only reading is allowed. Learn why and how to restructure the code to fix it.',
      means: 'A computed signal is a formula: it reads other signals and returns a result, and Angular may run it at any time or skip it. If the formula also changed signals, the result would depend on when it ran. So Angular forbids writes inside computed and throws NG0600.',
      causes: [
        'A computed() callback calls set() or update() on a signal.',
        'The callback calls a method that writes a signal somewhere inside it.',
      ],
      fixNote: 'If the second value can be worked out from the first, make it another computed. If it must react to a change by writing, do the write in an event handler or in an effect.',
    },
    ar: {
      description: 'يعني الخطأ NG0600 أن signal كُتبت قيمته داخل computed()، وهو موضع للقراءة فقط. تعرّف على السبب وعلى طريقة إعادة تنظيم الكود لإصلاحه.',
      means: 'الـ computed هو معادلة: تقرأ signals أخرى وتُرجع نتيجة، وقد يشغّلها Angular في أي وقت أو يتجاوزها. فلو غيّرت المعادلة signals أيضًا لصارت النتيجة تعتمد على وقت التشغيل. لذلك يمنع Angular الكتابة داخل computed ويرمي NG0600.',
      causes: [
        'استدعاء set() أو update() على signal داخل دالة computed().',
        'استدعاء دالة داخل الـ computed تكتب في signal في موضع ما منها.',
      ],
      fixNote: 'إن كان بالإمكان حساب القيمة الثانية من الأولى فاجعلها computed آخر. وإن كان لا بد من الكتابة عند حدوث تغيير فاكتبها في معالج حدث أو في effect.',
    },
  }),
  entry({
    code: 'NG0950',
    message: 'NG0950: Input "title" is required but no value is available yet.',
    before: `@Component({
  selector: 'app-card',
  template: \`<h2>{{ title() }}</h2>\`,
})
export class Card {
  title = input.required<string>();
}

@Component({
  selector: 'app-root',
  template: \`<button (click)="open()">Open</button>\`,
})
export class App {
  private vcr = inject(ViewContainerRef);

  open() {
    this.vcr.createComponent(Card); // nobody gives title a value
  }
}`,
    after: `@Component({
  selector: 'app-card',
  template: \`<h2>{{ title() }}</h2>\`,
})
export class Card {
  title = input.required<string>();
}

@Component({
  selector: 'app-root',
  template: \`<button (click)="open()">Open</button>\`,
})
export class App {
  private vcr = inject(ViewContainerRef);

  open() {
    const card = this.vcr.createComponent(Card);
    card.setInput('title', 'Buy milk'); // the value arrives before the first check
  }
}`,
    related: ['NG0951', 'NG0303'],
    en: {
      description: 'NG0950 means a component was created without a value for its required input. See how createComponent without setInput causes it and how to fix it.',
      means: 'input.required() is a promise that a value always arrives. Angular 22 throws NG0950 when a component is created without one: for example ViewContainerRef.createComponent without setInput, as in the example. In JIT code, such as this site\'s editor, it also appears when a parent template leaves the input out. Under AOT, a template that omits a required input fails the build with NG8008.',
      causes: [
        'A component with a required input is created in code (createComponent) and nobody sets the input.',
        'In JIT code (this site\'s editor), a parent template uses the component without binding the required input; under AOT this is the build error NG8008.',
        'The input is read in the constructor or a field initializer, before Angular has set it (under AOT the build stops with NG8118). Read it in a computed, an effect or the template instead.',
      ],
      fixNote: 'Give the value when you create the component: componentRef.setInput(\'title\', value) before the first check, or bind the input in the parent template. If the value is optional, use input() with a default rather than input.required().',
    },
    ar: {
      description: 'يعني الخطأ NG0950 أن مكوّنًا أُنشئ دون قيمة لـ input الإلزامي الخاص به. اعرف كيف يسببه createComponent دون setInput وكيف تصلحه بسهولة.',
      means: 'يمثل input.required() وعدًا بأن القيمة ستصل دائمًا. ويرمي Angular 22 الخطأ NG0950 حين يُنشأ مكوّن دونها: مثل ViewContainerRef.createComponent دون setInput كما في المثال. وفي كود JIT، مثل محرر هذا الموقع، يظهر أيضًا حين يترك قالب الأب الـ input دون ربط. أما في AOT فالقالب الذي يغفل input إلزاميًا يفشل بناؤه بالخطأ NG8008.',
      causes: [
        'مكوّن له input إلزامي يُنشأ في الكود (createComponent) ولا أحد يضبط الـ input.',
        'في كود JIT (محرر هذا الموقع) يستخدم قالب الأب المكوّن دون ربط الـ input الإلزامي؛ وفي AOT هذا هو خطأ البناء NG8008.',
        'قراءة الـ input في constructor أو في حقل الكلاس قبل أن يضبطه Angular (وفي AOT يتوقف البناء بالخطأ NG8118). اقرأه في computed أو effect أو القالب بدلًا من ذلك.',
      ],
      fixNote: 'مرّر القيمة عند إنشاء المكوّن: componentRef.setInput(\'title\', value) قبل أول فحص، أو اربط الـ input في قالب الأب. وإن كانت القيمة اختيارية فاستخدم input() مع قيمة افتراضية بدل input.required().',
    },
  }),
  entry({
    code: 'NG0951',
    message: 'NG0951: Child query result is required but no value is available.',
    before: `@Component({
  selector: 'app-panel',
  template: \`<div>content</div>\`,
})
export class Panel {
  // there is no #box in the template
  box = viewChild.required<ElementRef>('box');

  ngAfterViewInit() {
    this.box().nativeElement.focus();
  }
}`,
    after: `@Component({
  selector: 'app-panel',
  template: \`<div #box>content</div>\`,
})
export class Panel {
  box = viewChild.required<ElementRef>('box');

  ngAfterViewInit() {
    this.box().nativeElement.focus();
  }
}`,
    related: ['NG0950'],
    en: {
      description: 'NG0951 means a required viewChild or contentChild found no match. Check the template reference and when you read the query to fix this.',
      means: 'viewChild.required() and contentChild.required() promise that the matching element exists. If the query finds nothing, or it is read before the view exists, Angular throws instead of returning undefined.',
      causes: [
        'The template has no element with that reference name (#box), or the name is spelled differently.',
        'The element sits inside an @if or @for that is false at the moment the query is read.',
        'The query is read in the constructor, before the view has been created.',
      ],
      fixNote: 'Add the reference in the template and read the query from a computed, an effect or a lifecycle hook that runs after the view exists. Use viewChild() without required if the element may be missing.',
    },
    ar: {
      description: 'يعني الخطأ NG0951 أن viewChild أو contentChild إلزاميًا لم يجد عنصرًا مطابقًا. افحص مرجع القالب ووقت قراءة الاستعلام لإصلاح المشكلة.',
      means: 'يعد viewChild.required() وcontentChild.required() بأن العنصر المطابق موجود. فإن لم يجد الاستعلام شيئًا، أو قُرئ قبل وجود الـ view، رمى Angular خطأً بدل إرجاع undefined.',
      causes: [
        'ليس في القالب عنصر بهذا الاسم المرجعي (#box)، أو أن الاسم مكتوب بإملاء مختلف.',
        'العنصر داخل @if أو @for شرطه غير متحقق وقت قراءة الاستعلام.',
        'قراءة الاستعلام في constructor قبل إنشاء الـ view.',
      ],
      fixNote: 'أضف المرجع في القالب واقرأ الاستعلام من computed أو effect أو دالة دورة حياة تعمل بعد وجود الـ view. واستخدم viewChild() بلا required إن كان العنصر قد يغيب.',
    },
  }),
  entry({
    code: 'NG0955',
    message: 'NG0955: The provided track expression resulted in duplicated keys for a given collection. Adjust the tracking expression such that it uniquely identifies all the items in the collection. Duplicated keys were: \nkey "1" at index "0" and "1".',
    before: `@Component({
  selector: 'app-root',
  template: \`
    <button (click)="rename()">Rename</button>
    @for (t of tasks(); track t.groupId) {
      <p>{{ t.title }}</p>
    }\`,
})
export class App {
  tasks = signal([
    { groupId: 1, title: 'Buy milk' },
    { groupId: 1, title: 'Call Sara' }, // same groupId as the first task
  ]);

  rename() {
    this.tasks.update(list => list.map((t, i) => (i === 0 ? { ...t, title: 'Buy bread' } : t)));
  }
}`,
    after: `@Component({
  selector: 'app-root',
  template: \`
    <button (click)="rename()">Rename</button>
    @for (t of tasks(); track t.id) {
      <p>{{ t.title }}</p>
    }\`,
})
export class App {
  tasks = signal([
    { id: 1, groupId: 1, title: 'Buy milk' },
    { id: 2, groupId: 1, title: 'Call Sara' },
  ]);

  rename() {
    this.tasks.update(list => list.map((t, i) => (i === 0 ? { ...t, title: 'Buy bread' } : t)));
  }
}`,
    related: ['NG0956'],
    en: {
      description: 'NG0955 is a console warning: two items in an @for loop share one track key. Find the duplicate in your data and track a field that is unique.',
      means: 'track tells Angular which item is which, so it can keep the right DOM row when the list changes. Two items with the same key look like one item to Angular. NG0955 is a warning in the console, not an error, and it shows the key and the two positions. It fires when the list updates (here, after the button is clicked), not on the first render.',
      causes: [
        'track uses a field that more than one item shares, such as a group, a category or a name.',
        'The list really holds the same record twice, for example after a bad merge of two API results.',
      ],
      fixNote: 'Track a value that is different for every item, normally the id (track t.id). If the data has no id, track $index only when the list never reorders. The page keeps working; the warning tells you the keys are not unique.',
    },
    ar: {
      description: 'NG0955 تحذير في الـ console: عنصران في حلقة @for لهما مفتاح track نفسه. اعثر على التكرار في بياناتك وتتبّع حقلًا فريدًا لكل عنصر.',
      means: 'يخبر track الـ Angular أي عنصر هو أي، ليحتفظ بصف DOM الصحيح عند تغيّر القائمة. وعنصران بالمفتاح نفسه يبدوان له عنصرًا واحدًا. وNG0955 تحذير في الـ console وليس خطأً، ويعرض المفتاح وموضعي العنصرين. ويظهر عند تحديث القائمة (هنا بعد الضغط على الزر) لا عند أول عرض.',
      causes: [
        'يستخدم track حقلًا يشترك فيه أكثر من عنصر، مثل المجموعة أو التصنيف أو الاسم.',
        'القائمة تحتوي فعلًا السجل نفسه مرتين، مثلًا بعد دمج خاطئ لنتيجتين من API.',
      ],
      fixNote: 'تتبّع قيمة مختلفة لكل عنصر، وهي عادة الـ id. وإن لم يكن للبيانات id فاستخدم track $index فقط حين لا يُعاد ترتيب القائمة. تستمر الصفحة في العمل، والتحذير ينبّهك إلى أن المفاتيح ليست فريدة.',
    },
  }),
  entry({
    code: 'NG0956',
    message: 'NG0956: The configured tracking expression (track by identity) caused re-creation of the entire collection of size 3. This is an expensive operation requiring destruction and subsequent creation of DOM nodes, directives, components etc. Please review the "track expression" and make sure that it uniquely identifies items in a collection.',
    before: `@Component({
  selector: 'app-root',
  template: \`
    <button (click)="refresh()">Refresh</button>
    @for (u of users(); track u) {
      <p>{{ u.name }}</p>
    }\`,
})
export class App {
  users = signal(loadUsers());

  refresh() {
    // every call returns new objects, so "track u" sees all of them as new
    this.users.set(loadUsers());
  }
}

function loadUsers() {
  return [{ id: 1, name: 'Sara' }, { id: 2, name: 'Omar' }, { id: 3, name: 'Laila' }];
}`,
    after: `@Component({
  selector: 'app-root',
  template: \`
    <button (click)="refresh()">Refresh</button>
    @for (u of users(); track u.id) {
      <p>{{ u.name }}</p>
    }\`,
})
export class App {
  users = signal(loadUsers());

  refresh() {
    this.users.set(loadUsers());
  }
}

function loadUsers() {
  return [{ id: 1, name: 'Sara' }, { id: 2, name: 'Omar' }, { id: 3, name: 'Laila' }];
}`,
    related: ['NG0955'],
    en: {
      description: 'NG0956 is a console warning: @for rebuilt every row because tracking by object sees new objects. See why it is costly and track the id instead.',
      means: 'When track is the item itself, Angular compares objects by identity. A reload that returns new objects with the same data looks like a completely new list, so every row is destroyed and created again. That costs time and loses things such as focus and scroll position. NG0956 is a warning in the console, not an error, and it fires when the list updates (here, after Refresh is clicked), not on the first render.',
      causes: [
        'track item (track by identity) while the data comes back as new objects, as when loadUsers() returns new objects on every refresh.',
        'A list is rebuilt with map() on each update, so no object keeps the same identity.',
      ],
      fixNote: 'Track the stable id. Angular then sees that row 7 is still row 7 and only updates what changed. The warning goes away because the rows keep their identity.',
    },
    ar: {
      description: 'NG0956 تحذير في الـ console: @for أعاد بناء كل الصفوف لأن التتبع بالكائن يرى كائنات جديدة. اعرف لماذا هذا مكلف وتتبّع الـ id بدلًا منه.',
      means: 'حين يكون track هو العنصر نفسه يقارن Angular الكائنات بالهوية. وإعادة تحميل تُرجع كائنات جديدة بالبيانات نفسها تبدو كقائمة جديدة تمامًا، فيُهدم كل صف ويُنشأ من جديد. وهذا يكلّف وقتًا ويُضيّع أشياء مثل التركيز وموضع التمرير. وNG0956 تحذير في الـ console وليس خطأً، ويظهر عند تحديث القائمة (هنا بعد الضغط على Refresh) لا عند أول عرض.',
      causes: [
        'استخدام track item (التتبع بالهوية) بينما تعود البيانات ككائنات جديدة، كأن تُرجع loadUsers() كائنات جديدة عند كل تحديث.',
        'إعادة بناء القائمة بـ map() عند كل تحديث، فلا يحتفظ أي كائن بهويته.',
      ],
      fixNote: 'تتبّع الـ id الثابت. عندها يرى Angular أن الصف 7 ما زال الصف 7 فيحدّث ما تغيّر فقط. ويختفي التحذير لأن الصفوف تحتفظ بهويتها.',
    },
  }),
  entry({
    code: 'NG01203',
    message: "NG01203: No value accessor for form control name: 'email'.",
    before: `@Component({
  selector: 'app-fancy-input',
  template: \`<input />\`,
})
export class FancyInput {} // no ControlValueAccessor

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule, FancyInput],
  template: \`
    <form [formGroup]="form">
      <app-fancy-input formControlName="email" />
    </form>\`,
})
export class App {
  form = new FormGroup({ email: new FormControl('') });
}`,
    after: `@Component({
  selector: 'app-fancy-input',
  template: \`<input (input)="onChange($any($event.target).value)" />\`,
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => FancyInput),
    multi: true,
  }],
})
export class FancyInput implements ControlValueAccessor {
  onChange: (v: string) => void = () => {};
  writeValue(v: string) {}
  registerOnChange(fn: (v: string) => void) { this.onChange = fn; }
  registerOnTouched(fn: () => void) {}
}

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule, FancyInput],
  template: \`
    <form [formGroup]="form">
      <app-fancy-input formControlName="email" />
    </form>\`,
})
export class App {
  form = new FormGroup({ email: new FormControl('') });
}`,
    related: ['NG0303'],
    en: {
      description: 'NG01203 means a form control is attached to an element that cannot hold a value. Learn what a value accessor is and how to give the element one.',
      means: 'A form control talks to the page through a value accessor: a small piece that writes the control value to the element and reports what the user typed. Built-in inputs, selects and checkboxes have one. A custom element or a plain tag does not, so the control has nobody to talk to.',
      causes: [
        'formControlName or ngModel is placed on a custom component that does not implement ControlValueAccessor.',
        'It is placed on an element that is not a form field, for example a div.',
        'FormsModule or ReactiveFormsModule is missing from imports, so the built-in accessors are not active.',
      ],
      fixNote: 'Either put the control on a real input, or make your component implement ControlValueAccessor and provide it with NG_VALUE_ACCESSOR so the form can read and write its value.',
    },
    ar: {
      description: 'يعني الخطأ NG01203 أن حقل نموذج رُبط بعنصر لا يستطيع حمل قيمة. اعرف ما هو الـ value accessor وكيف تمنح العنصر واحدًا ليعمل النموذج.',
      means: 'يتحدث حقل النموذج مع الصفحة عبر value accessor، وهو جزء صغير يكتب قيمة الحقل في العنصر ويبلّغ بما كتبه المستخدم. وللـ input والـ select والـ checkbox المدمجة واحد جاهز. أما العنصر المخصص أو الوسم العادي فليس له، فلا يجد الحقل من يحادثه.',
      causes: [
        'وضع formControlName أو ngModel على مكوّن مخصص لا ينفّذ ControlValueAccessor.',
        'وضعه على عنصر ليس حقل إدخال، مثل div.',
        'غياب FormsModule أو ReactiveFormsModule من imports، فلا تعمل الـ accessors المدمجة.',
      ],
      fixNote: 'إما أن تضع الحقل على input حقيقي، أو تجعل مكوّنك ينفّذ ControlValueAccessor وتوفّره عبر NG_VALUE_ACCESSOR ليتمكن النموذج من قراءة قيمته وكتابتها.',
    },
  }),
  entry({
    code: 'NG04002',
    message: "NG04002: Cannot match any routes. URL Segment: 'settings'",
    before: `// app.routes.ts
export const routes: Routes = [
  { path: 'home', component: Home },
  { path: 'about', component: About },
];

// template
// <a routerLink="/settings">Settings</a>   <- no such route`,
    after: `// app.routes.ts
export const routes: Routes = [
  { path: 'home', component: Home },
  { path: 'about', component: About },
  { path: 'settings', component: Settings },
  { path: '**', component: NotFound }, // catches the rest
];

// template
// <a routerLink="/settings">Settings</a>`,
    related: [],
    en: {
      description: 'NG04002 means the router found no route for the address. Compare the link with your routes array and add the route or a catch-all page.',
      means: 'The router splits the address into segments and looks for a route in your routes array that matches each one. NG04002 names the segment it could not match. The link or the typed address is a path that the routes array does not contain.',
      causes: [
        'The routerLink or navigate() path is misspelled, or has an extra or missing slash.',
        'The route exists in a different array, for example a child or lazy route, and the parent path is missing.',
        'A route was renamed or removed but a link to it was left behind.',
      ],
      fixNote: 'Make the link and the route use the same path, or add the route. A path: \'**\' route at the end shows a friendly page for any address that matches nothing.',
    },
    ar: {
      description: 'يعني الخطأ NG04002 أن الـ router لم يجد مسارًا للعنوان المطلوب. قارن الرابط بمصفوفة routes وأضف المسار أو صفحة تستقبل كل عنوان مجهول.',
      means: 'يقسّم الـ router العنوان إلى أجزاء ويبحث في مصفوفة routes عن مسار يطابق كل جزء. ويذكر NG04002 الجزء الذي تعذّرت مطابقته. فالرابط أو العنوان المكتوب هو مسار لا تحتويه مصفوفة routes.',
      causes: [
        'خطأ في إملاء مسار routerLink أو navigate()، أو شرطة مائلة زائدة أو ناقصة.',
        'المسار موجود في مصفوفة أخرى، مثل مسار ابن أو lazy، ومسار الأب غير مذكور.',
        'أُعيدت تسمية مسار أو حُذف وبقي رابط يشير إليه.',
      ],
      fixNote: 'اجعل الرابط والمسار يستخدمان المسار نفسه، أو أضف المسار. ويعرض مسار path: \'**\' في النهاية صفحة مناسبة لأي عنوان لا يطابق شيئًا.',
    },
  }),
];

const BUILD: ErrorEntry[] = [
  entry({
    code: 'NG8001',
    message: "NG8001: 'app-task-card' is not a known element:",
    before: `import { TaskCard } from './task-card';

@Component({
  selector: 'app-root',
  // TaskCard is imported above but not listed here
  template: \`<app-task-card />\`,
})
export class App {}`,
    after: `import { TaskCard } from './task-card';

@Component({
  selector: 'app-root',
  imports: [TaskCard], // now the template may use it
  template: \`<app-task-card />\`,
})
export class App {}`,
    related: ['NG0304', 'NG8002'],
    en: {
      description: 'NG8001 is the build error for a tag Angular does not know. See why the import line is not enough and how to list the component in imports.',
      means: 'While compiling, Angular checks every tag in a template against the components it was told about. A tag with a dash that matches no component is an error, and the build stops. The message names the tag and the component whose template used it.',
      causes: [
        'The component class is imported at the top of the file but missing from the imports array of the component that uses it.',
        'The tag does not match the selector of the component, for example a typo or a different prefix.',
        'The tag belongs to a library whose component or module was never imported.',
      ],
      fixNote: 'List the component in imports. A standalone component needs two steps together: the import statement and the imports array.',
      inEditor: 'This site\'s editor runs code without type checking, so the build never stops. The same fault shows in the preview as NG0304 in the console, and the tag stays an empty element.',
    },
    ar: {
      description: 'NG8001 هو خطأ البناء الخاص بوسم لا يعرفه Angular. اعرف لماذا لا يكفي سطر import وكيف تدرج المكوّن في imports ليكتمل البناء بنجاح.',
      means: 'أثناء البناء يطابق Angular كل وسم في القالب مع المكوّنات التي أُخبر بها. والوسم ذو الشرطة الذي لا يطابق أي مكوّن خطأ يوقف البناء. وتذكر الرسالة الوسم واسم المكوّن الذي استخدمه قالبه.',
      causes: [
        'كلاس المكوّن مستورد في أعلى الملف لكنه غير موجود في مصفوفة imports الخاصة بالمكوّن الذي يستخدمه.',
        'الوسم لا يطابق الـ selector الخاص بالمكوّن، بسبب خطأ إملائي أو بادئة مختلفة.',
        'الوسم يعود إلى مكتبة لم يُستورد مكوّنها أو الـ module الخاص بها.',
      ],
      fixNote: 'أدرج المكوّن في imports. يحتاج المكوّن المستقل إلى خطوتين معًا: جملة import ومصفوفة imports.',
      inEditor: 'يشغّل محرر هذا الموقع الكود دون فحص الأنواع، فلا يتوقف البناء أبدًا. ويظهر العطل نفسه في المعاينة كخطأ NG0304 في الـ console، ويبقى الوسم عنصرًا فارغًا.',
    },
  }),
  entry({
    code: 'NG8002',
    message: "NG8002: Can't bind to 'ngModel' since it isn't a known property of 'input'.",
    before: `@Component({
  selector: 'app-root',
  // FormsModule is not imported
  template: \`<input [(ngModel)]="name" />\`,
})
export class App {
  name = '';
}`,
    after: `@Component({
  selector: 'app-root',
  imports: [FormsModule], // gives ngModel to the template
  template: \`<input [(ngModel)]="name" />\`,
})
export class App {
  name = '';
}`,
    related: ['NG0303', 'NG8001'],
    en: {
      description: 'NG8002 is the build error for binding to a property the element lacks. Check imports and spelling, with a fix for the common ngModel case.',
      means: 'A binding such as [value]="x" must land on a property of the element or on an input of a component or directive. If the compiler finds none, it stops the build. Most often the directive that owns the input was not imported, so only the plain HTML element is left.',
      causes: [
        'ngModel is used without FormsModule, or formGroup without ReactiveFormsModule, in the imports of the component.',
        'The property or input name is misspelled.',
        'An HTML attribute is bound as a property; use [attr.name] for attributes that have no property.',
      ],
      fixNote: 'Importing FormsModule adds the ngModel directive to this template, so the binding has an input to land on.',
      inEditor: 'This site\'s editor does not run the template compiler checks, so the build does not stop. At runtime the preview shows the same fault as NG0303 in the console.',
    },
    ar: {
      description: 'NG8002 هو خطأ البناء عند الربط بخاصية لا يملكها العنصر. افحص الاستيراد والإملاء مع إصلاح لحالة ngModel الشائعة حتى ينجح البناء.',
      means: 'يجب أن يصل الربط مثل [value]="x" إلى خاصية في العنصر أو إلى input في مكوّن أو directive. وإن لم يجد المترجم شيئًا أوقف البناء. وغالبًا لا يكون الـ directive صاحب الـ input مستوردًا، فلا يبقى إلا عنصر HTML العادي.',
      causes: [
        'استخدام ngModel دون FormsModule، أو formGroup دون ReactiveFormsModule، في imports المكوّن.',
        'خطأ في إملاء اسم الخاصية أو الـ input.',
        'ربط attribute من HTML كأنه خاصية، والصواب [attr.name] للـ attributes التي لا خاصية لها.',
      ],
      fixNote: 'استيراد FormsModule يضيف الـ directive الخاص بـ ngModel إلى هذا القالب، فيجد الربط input يصل إليه.',
      inEditor: 'لا ينفّذ محرر هذا الموقع فحوص مترجم القوالب، فلا يتوقف البناء. وعند التشغيل تعرض المعاينة العطل نفسه كخطأ NG0303 في الـ console.',
    },
  }),
  entry({
    code: 'NG8004',
    message: "NG8004: No pipe found with name 'currency'.",
    before: `@Component({
  selector: 'app-root',
  template: \`<p>{{ price | currency }}</p>\`,
  // CurrencyPipe is not imported
})
export class App {
  price = 12.5;
}`,
    after: `@Component({
  selector: 'app-root',
  imports: [CurrencyPipe], // from @angular/common
  template: \`<p>{{ price | currency }}</p>\`,
})
export class App {
  price = 12.5;
}`,
    related: ['NG0302'],
    en: {
      description: 'NG8004 is the build error for a pipe name the component does not know. Learn which pipes need an import and where to add it to pass the build.',
      means: 'A standalone component knows only the pipes listed in its own imports. When the compiler reaches | currency and finds no pipe with that name in scope, it stops the build and prints the name it could not find.',
      causes: [
        'A built-in pipe such as currency, date or async is used without importing its class from @angular/common.',
        'A custom pipe is not in the imports array of the component that uses it.',
        'The name in the template differs from the name given in @Pipe({ name }).',
      ],
      fixNote: 'Import the class (CurrencyPipe) and list it in imports. The template uses the pipe\'s name; the imports array takes the class.',
      inEditor: 'This site\'s editor does not stop the build for a missing pipe. The preview shows the same fault at runtime as NG0302 in the console.',
    },
    ar: {
      description: 'NG8004 هو خطأ البناء لاسم pipe لا يعرفه المكوّن. اعرف أي pipes تحتاج استيرادًا وأين تضيفه ليمر البناء ويعمل القالب بشكل سليم.',
      means: 'لا يعرف المكوّن المستقل إلا الـ pipes المذكورة في imports الخاصة به. وحين يصل المترجم إلى | currency ولا يجد pipe بهذا الاسم في نطاقه، يوقف البناء ويطبع الاسم الذي لم يجده.',
      causes: [
        'استخدام pipe مدمج مثل currency أو date أو async دون استيراد كلاسه من @angular/common.',
        'pipe مخصص غير موجود في مصفوفة imports في المكوّن الذي يستخدمه.',
        'الاسم في القالب يختلف عن الاسم المحدد في @Pipe({ name }).',
      ],
      fixNote: 'استورد الكلاس (CurrencyPipe) وأدرجه في imports. يستخدم القالب اسم الـ pipe، وتأخذ مصفوفة imports الكلاس.',
      inEditor: 'لا يوقف محرر هذا الموقع البناء بسبب pipe مفقود. وتعرض المعاينة العطل نفسه عند التشغيل كخطأ NG0302 في الـ console.',
    },
  }),
  entry({
    code: 'TS2304',
    message: "TS2304: Cannot find name 'total'.",
    before: `@Component({
  selector: 'app-root',
  template: \`<p>{{ label }}</p>\`,
})
export class App {
  items = [3, 4, 5];
  label = 'Sum: ' + total; // total was never declared
}`,
    after: `@Component({
  selector: 'app-root',
  template: \`<p>{{ label }}</p>\`,
})
export class App {
  items = [3, 4, 5];
  total = this.items.reduce((a, b) => a + b, 0);
  label = 'Sum: ' + this.total;
}`,
    related: ['TS2339', 'TS2551'],
    en: {
      description: 'TS2304 means TypeScript cannot find a name you used. See the usual causes, such as a typo, a missing import or a missing this, and fix them.',
      means: 'TypeScript reads each name and looks for a declaration in scope: a variable, a function, an import or a class member. If there is none, it reports TS2304. The name is real in your head, but not in the file.',
      causes: [
        'The name is misspelled, or its capital letters differ from the declaration.',
        'A class member is used without this, so TypeScript looks for a plain variable.',
        'A class or function is used without an import line for it.',
      ],
      fixNote: 'Declare the name, import it, or write this. in front of a class member. Read the name in the message exactly as it is spelled.',
      inEditor: 'This site\'s editor does not type check, so TS2304 does not appear. The program runs, and a missing name stops it at runtime with a ReferenceError ("is not defined").',
    },
    ar: {
      description: 'يعني الخطأ TS2304 أن TypeScript لا يجد اسمًا استخدمته. اعرف الأسباب المعتادة مثل خطأ إملائي أو import ناقص أو غياب this، وكيف تصلحها.',
      means: 'يقرأ TypeScript كل اسم ويبحث عن تعريف له في النطاق: متغير أو دالة أو import أو عضو في كلاس. وإن لم يجد أبلغ بـ TS2304. فالاسم موجود في ذهنك لكنه غير موجود في الملف.',
      causes: [
        'الاسم مكتوب بإملاء خاطئ، أو تختلف حالة أحرفه عن التعريف.',
        'استخدام عضو في الكلاس دون this، فيبحث TypeScript عن متغير عادي.',
        'استخدام كلاس أو دالة دون سطر import لها.',
      ],
      fixNote: 'عرّف الاسم، أو استورده، أو اكتب this. قبل عضو الكلاس. واقرأ الاسم في الرسالة بالإملاء نفسه.',
      inEditor: 'لا يفحص محرر هذا الموقع الأنواع، فلا يظهر TS2304. يعمل البرنامج، ويوقفه الاسم المفقود عند التشغيل بخطأ ReferenceError (is not defined).',
    },
  }),
  entry({
    code: 'TS2322',
    message: "TS2322: Type 'string' is not assignable to type 'number'.",
    before: `export class Cart {
  quantity: number = 1;

  setFromInput(text: string) {
    this.quantity = text; // text is a string
  }
}`,
    after: `export class Cart {
  quantity: number = 1;

  setFromInput(text: string) {
    this.quantity = Number(text); // convert first
  }
}`,
    related: ['TS2345'],
    en: {
      description: 'TS2322 means a value of one type was put where another type is expected. Read the two types in the message and convert the value to match.',
      means: 'A variable, field or input has a declared type, and TypeScript checks every value you put in it. The message reads "Type A is not assignable to type B": A is what you gave, B is what the place accepts. They do not match, so the build stops.',
      causes: [
        'A value from an input field or from a URL is still a string and is stored where a number is expected.',
        'A field can be null or undefined, but the target type does not allow it.',
        'The declared type is too narrow, and the code correctly needs to accept more values.',
      ],
      fixNote: 'Convert the value (Number(text)), narrow it with a check, or widen the declared type if the code really allows both. Fix the value first before touching the type.',
      inEditor: 'This site\'s editor does not type check, so TS2322 does not appear. The wrong type is stored without a complaint, and the problem shows later, such as "1" + 1 giving "11".',
    },
    ar: {
      description: 'يعني الخطأ TS2322 أن قيمة من نوع وُضعت مكان نوع آخر. اقرأ النوعين في الرسالة وحوّل القيمة لتطابق النوع المطلوب وينجح البناء.',
      means: 'للمتغير أو الحقل أو الـ input نوع معلن، ويفحص TypeScript كل قيمة تضعها فيه. تقول الرسالة: النوع A غير قابل للإسناد إلى النوع B، أي أن A هو ما أعطيته وB هو ما يقبله المكان. لا يتطابقان فيتوقف البناء.',
      causes: [
        'قيمة قادمة من حقل إدخال أو من عنوان URL ما زالت string وتُخزَّن حيث يُنتظر number.',
        'الحقل قد يكون null أو undefined لكن النوع المستهدف لا يسمح بذلك.',
        'النوع المعلن ضيّق جدًا، والكود يحتاج فعلًا إلى قبول قيم أكثر.',
      ],
      fixNote: 'حوّل القيمة (Number(text))، أو ضيّقها بفحص، أو وسّع النوع المعلن إن كان الكود يسمح بالنوعين فعلًا. أصلح القيمة أولًا قبل أن تلمس النوع.',
      inEditor: 'لا يفحص محرر هذا الموقع الأنواع، فلا يظهر TS2322. تُخزَّن القيمة بنوعها الخاطئ دون شكوى، وتظهر المشكلة لاحقًا مثل أن يعطي "1" + 1 الناتج "11".',
    },
  }),
  entry({
    code: 'TS2339',
    message: "TS2339: Property 'owner' does not exist on type 'Task'.",
    before: `interface Task {
  title: string;
  done: boolean;
}

@Component({
  selector: 'app-card',
  template: \`<h3>{{ task.owner }}</h3>\`, // Task has no owner
})
export class Card {
  task: Task = { title: 'Buy milk', done: false };
}`,
    after: `interface Task {
  title: string;
  done: boolean;
  owner: string;
}

@Component({
  selector: 'app-card',
  template: \`<h3>{{ task.owner }}</h3>\`,
})
export class Card {
  task: Task = { title: 'Buy milk', done: false, owner: 'Sara' };
}`,
    related: ['TS2551', 'TS2304'],
    en: {
      description: 'TS2339 means you read a property the type does not have. Compare the name with the type, fix the typo or add the property, and the build passes.',
      means: 'TypeScript knows the shape of every typed value, so it can tell when you read a property that is not part of it. The message names the property and the type. Reading it in a template is checked the same way when strict templates are on.',
      causes: [
        'A typo in the property name, when no other name is close enough for TypeScript to suggest (otherwise you get TS2551).',
        'The property is missing from the interface or class, because it was never added or was renamed.',
        'The value is typed as a broader type, such as an object or a union, and only some members have the property.',
      ],
      fixNote: 'Spell the property as the type does, or add it to the type. If the value can be one of several shapes, narrow it with a check first.',
      inEditor: 'This site\'s editor does not type check, so TS2339 does not appear. The misspelled property reads as undefined and the template shows an empty value, with no message at all.',
    },
    ar: {
      description: 'يعني الخطأ TS2339 أنك قرأت خاصية لا يملكها النوع. قارن الاسم بالنوع وأصلح الخطأ الإملائي أو أضف الخاصية فينجح البناء مباشرة.',
      means: 'يعرف TypeScript شكل كل قيمة لها نوع، فيستطيع أن يلاحظ قراءة خاصية ليست جزءًا منه. وتذكر الرسالة اسم الخاصية والنوع. وتُفحص القراءة في القالب بالطريقة نفسها عند تفعيل strict templates.',
      causes: [
        'خطأ إملائي في اسم الخاصية حين لا يوجد اسم قريب بما يكفي ليقترحه TypeScript (وإلا ظهر TS2551).',
        'الخاصية غير موجودة في الـ interface أو الكلاس، لأنها لم تُضف أو أُعيدت تسميتها.',
        'القيمة معرّفة بنوع أعم، مثل object أو union، ولا تملك الخاصية إلا بعض أعضائه.',
      ],
      fixNote: 'اكتب الخاصية بالإملاء الموجود في النوع، أو أضفها إليه. وإن كانت القيمة قد تأخذ أكثر من شكل فضيّقها بفحص أولًا.',
      inEditor: 'لا يفحص محرر هذا الموقع الأنواع، فلا يظهر TS2339. تُقرأ الخاصية الخاطئة كـ undefined فيعرض القالب قيمة فارغة، ولا تظهر أي رسالة على الإطلاق.',
    },
  }),
  entry({
    code: 'TS2345',
    message: "TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.",
    before: `export class Cart {
  total = 0;

  add(price: number) {
    this.total += price;
  }

  onAdd(text: string) {
    this.add(text); // text is a string
  }
}`,
    after: `export class Cart {
  total = 0;

  add(price: number) {
    this.total += price;
  }

  onAdd(text: string) {
    this.add(Number(text)); // pass a number
  }
}`,
    related: ['TS2322'],
    en: {
      description: 'TS2345 means a function was called with an argument of the wrong type. Read both types in the message and convert the argument to match the parameter.',
      means: 'A function declares the type of each parameter, and TypeScript checks every call. The message says which argument you passed and what the parameter wanted. It is the same idea as TS2322, but for a call instead of an assignment.',
      causes: [
        'A string from an input or the URL is passed to a parameter that expects a number.',
        'A value that may be undefined or null is passed to a parameter that does not accept it.',
        'The arguments are in the wrong order, so each one lands on a parameter of a different type.',
      ],
      fixNote: 'Convert the argument before the call, check for undefined first, or fix the order. Change the parameter\'s type only if the function really can accept more.',
      inEditor: 'This site\'s editor does not type check, so TS2345 does not appear. The function runs with the wrong value, and the effect, such as a total that joins text instead of adding, shows up on the page.',
    },
    ar: {
      description: 'يعني الخطأ TS2345 أن دالة استُدعيت بوسيط من نوع خاطئ. اقرأ النوعين في الرسالة وحوّل الوسيط ليطابق المعامل المطلوب لتنجح عملية البناء.',
      means: 'تعلن الدالة نوع كل معامل، ويفحص TypeScript كل استدعاء. وتقول الرسالة أي وسيط مررته وما الذي كان يريده المعامل. الفكرة هي نفسها في TS2322، لكن في استدعاء بدل إسناد.',
      causes: [
        'تمرير string قادمة من حقل إدخال أو من عنوان URL إلى معامل يتوقع number.',
        'تمرير قيمة قد تكون undefined أو null إلى معامل لا يقبلها.',
        'ترتيب الوسائط خاطئ، فيقع كل وسيط على معامل من نوع مختلف.',
      ],
      fixNote: 'حوّل الوسيط قبل الاستدعاء، أو افحص undefined أولًا، أو صحّح الترتيب. ولا تغيّر نوع المعامل إلا إن كانت الدالة تقبل فعلًا أكثر من ذلك.',
      inEditor: 'لا يفحص محرر هذا الموقع الأنواع، فلا يظهر TS2345. تعمل الدالة بالقيمة الخاطئة، ويظهر أثر ذلك في الصفحة، مثل مجموع يضم النصوص بدل أن يجمع الأرقام.',
    },
  }),
  entry({
    code: 'TS2551',
    message: "TS2551: Property 'titel' does not exist on type 'Task'. Did you mean 'title'?",
    before: `interface Task {
  title: string;
  done: boolean;
}

export class Card {
  task: Task = { title: 'Buy milk', done: false };

  label() {
    return this.task.titel; // typo
  }
}`,
    after: `interface Task {
  title: string;
  done: boolean;
}

export class Card {
  task: Task = { title: 'Buy milk', done: false };

  label() {
    return this.task.title;
  }
}`,
    related: ['TS2339', 'TS2304'],
    en: {
      description: 'TS2551 is TS2339 with a hint: TypeScript found a property with a similar name. Use the suggestion in the message to fix the typo in seconds.',
      means: 'TS2551 is the same fault as TS2339, a property that the type does not have, but TypeScript also found a name that is very close and offers it. In almost every case the suggestion is the name you meant, and the fix is one word.',
      causes: [
        'A typo or a transposed pair of letters, as in titel for title.',
        'A different letter case, such as Title for title.',
      ],
      fixNote: 'Replace the property with the name in "Did you mean". If the suggestion is not what you meant, treat the error as TS2339 and check the type.',
      inEditor: 'This site\'s editor does not type check, so TS2551 does not appear. The misspelled property reads as undefined, so label() returns undefined, with no message at all.',
    },
    ar: {
      description: 'TS2551 هو TS2339 مع اقتراح: وجد TypeScript خاصية باسم قريب. استخدم الاقتراح الوارد في الرسالة لتصلح الخطأ الإملائي في ثوانٍ معدودة.',
      means: 'TS2551 هو العطل نفسه في TS2339، أي خاصية لا يملكها النوع، لكن TypeScript وجد اسمًا قريبًا جدًا فاقترحه. وفي أغلب الحالات يكون الاقتراح هو ما قصدته، ويكون الإصلاح كلمة واحدة.',
      causes: [
        'خطأ إملائي أو تبديل بين حرفين، كما في titel بدل title.',
        'اختلاف حالة الأحرف، مثل Title بدل title.',
      ],
      fixNote: 'استبدل الخاصية بالاسم الوارد في عبارة Did you mean. وإن لم يكن الاقتراح ما قصدته فتعامل مع الخطأ كأنه TS2339 وافحص النوع.',
      inEditor: 'لا يفحص محرر هذا الموقع الأنواع، فلا يظهر TS2551. تُقرأ الخاصية الخاطئة كـ undefined فتُرجع label() القيمة undefined، ولا تظهر أي رسالة على الإطلاق.',
    },
  }),
];

export const ERRORS: readonly ErrorEntry[] = [...RUNTIME, ...BUILD];

export function errorBySlug(slug: string): ErrorEntry | undefined {
  const s = slug.toLowerCase();
  return ERRORS.find((e) => e.code.toLowerCase() === s);
}
