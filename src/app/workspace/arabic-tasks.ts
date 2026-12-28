import type { TopicId } from '../core/models/learning.models';

/**
 * Arabic copy for Build it tasks, keyed by topic id. Check labels are by index (same count as English).
 * `passes`, starter/solution code and file names stay in the English task files.
 */
export interface ArabicTaskCopy {
  title: string;
  intro: string;
  /** One string per English check, same order. */
  checks: string[];
  hint: string;
  /** Rung 2 of the hint ladder: a question that points at the idea the first check needs. Never code. */
  nudge: string;
}

export const ARABIC_TASKS: Partial<Record<TopicId, ArabicTaskCopy>> = {
  'getting-started': {
    title: 'اجعل التطبيق لك',
    intro:
      'يبدأ كل تطبيق Angular بمكوّن (component) وقالب (template). غيّر هذا المكوّن وراقب المعاينة تتبعك.',
    nudge: 'أي سطر في كلاس App يحمل نص العنوان الذي تعرضه المعاينة، وبماذا ستستبدله؟',
    hint:
      'خاصية في الكلاس سطر مثل  subtitle = "Things to do today";  والقالب يقرأها بـ {{ subtitle }}. اضغط Run بعد كل تغيير.',
    checks: [
      'غيّر العنوان إلى اسم لوحتك',
      'أضف خاصية subtitle إلى كلاس App',
      'اعرضها في القالب بـ {{ subtitle }}',
    ],
  },
  components: {
    title: 'ابنِ بطاقة مهمة',
    intro:
      'المكوّن (component) هو كلاس وقالب وselector. ابنِ واحدًا لمهمة واحدة، ثم استخدمه مرتين.',
    nudge: 'أي جزء من إعدادات المكوّن يحمل القالب الذي تعرضه البطاقة، وماذا يكتب فيه الآن؟',
    hint:
      'الـ selector في task-card.ts هو "app-task-card"، فهذا هو الوسم الذي تكتبه في app.ts. لا يمكن استخدام المكوّن في قالب إلا بعد إدراجه في imports الخاصة بالمكوّن الذي يستخدمه.',
    checks: [
      'في task-card.ts، استبدل الـ TODO باسم مهمة حقيقي في القالب',
      'في app.ts، استورد TaskCard وأضفه إلى imports: [ ]',
      'استخدم <app-task-card /> مرتين على الأقل في قالب App',
    ],
  },
  binding: {
    title: 'أحيِ البطاقة',
    intro:
      'الـ binding يُبقي الشاشة والبيانات متزامنتين. امنح بطاقة المهمة عنوانًا وحالة done وزرًا يغيّرها.',
    nudge: 'كيف يعرض القالب قيمة خاصية من الكلاس، وأي خاصية تحتاجها البطاقة أولًا؟',
    hint:
      'زر يقلب قيمة يبدو هكذا  <button (click)="toggle()">  مع method  toggle() { this.done = !this.done; }  في الكلاس. لأن القالب يقرأ done، تتحدّث البطاقة تلقائيًا.',
    checks: [
      'Interpolation: أضف خاصية title واعرضها بـ {{ title }}',
      'Property binding: أضف خاصية done واربطها بـ [class.done]',
      'Event binding: أضف زرًا بـ (click) يستدعي method',
    ],
  },
  pipes: {
    title: 'نسّق شكل البطاقة',
    intro:
      'الـ pipe يغيّر طريقة عرض القيمة دون تغيير القيمة نفسها. اعرض تاريخ استحقاق بـ pipe مدمج، ثم اكتب pipe خاصًا بك يقصّر العناوين الطويلة.',
    nudge: 'ما نوع القيمة التي يتوقعها pipe التاريخ، وكيف تُنشئ واحدة في الكلاس؟',
    hint:
      'يُستخدم الـ pipe في القالب بعد شريط:  {{ due | date: "mediumDate" }}.  المكوّن الـ standalone يجب أن يدرج كل pipe يستخدمه في imports: [ ]، كما يفعل مع المكوّنات. في الـ pipe الخاص بك، text.slice(0, max) يعطيك أول max حرف.',
    checks: [
      'في task-card.ts، أضف تاريخ استحقاق للكلاس: due = new Date(2026, 0, 15);',
      'اعرضه بـ date pipe: {{ due | date }}',
      'استورد DatePipe من @angular/common وأضفه إلى imports: [ ]',
      'في shorten.pipe.ts، اجعل transform يقص النص بـ slice()',
      'استخدمه على العنوان: {{ title | shorten }}',
      'استورد ShortenPipe في task-card.ts وأضفه إلى imports: [ ]',
    ],
  },
  directives: {
    title: 'اعرض اللوحة كلها',
    intro:
      'الـ directives تضيف منطقًا وسلوكًا إلى القالب. كرّر قائمة مهام بـ @for، عالج القائمة الفارغة، ثم اكتب directive يظلّل المهمة عندما يمر مؤشر الفأرة فوقها.',
    nudge: 'ما الذي تحتاجه الحلقة في القالب لتدور عليه، وكيف سيبدو عنصر واحد في قائمتك؟',
    hint:
      'داخل host يمكنك الربط بالعنصر الذي تقع عليه الـ directive:  "(mouseenter)": "active.set(true)"  و  "[class.highlight]": "active()".  يحتاج الكلاس إلى signal اسمه active:  active = signal(false);  لرؤية @empty، اجعل tasks قائمة فارغة واضغط Run.',
    checks: [
      'في app.ts، أضف قائمة إلى كلاس App: tasks = [ { id: 1, title: "…" }, … ];',
      'كرّر عليها في القالب بـ @for (task of tasks; track task.id)',
      'اعرض عنوان كل مهمة داخل الحلقة: {{ task.title }}',
      'عالج القائمة الفارغة بـ @empty { … } بعد الحلقة',
      'في highlight.directive.ts، املأ host: (mouseenter)، (mouseleave) و [class.highlight]',
      'استخدمه: أضف appHighlight إلى المهام و HighlightDirective إلى imports: [ ]',
    ],
  },
  communication: {
    title: 'اجعل البطاقة قابلة لإعادة الاستخدام',
    intro:
      'حاليًا تعرض كل بطاقة النص نفسه. حوّل البطاقة إلى مكوّن يتحكم فيه الأب: يستقبل عنوانًا، يحتفظ بحالة done يمكن للأب مشاركتها، ويُبلّغ الأب عند التبديل.',
    nudge: 'كيف يعلن المكوّن الابن عن قيمة يجب أن يمررها له الأب؟',
    hint:
      'input و model و output دوال تستوردها من @angular/core. يُقرأ الـ signal input باستدعائه، فيقول القالب title() و done(). يُغيَّر الـ model بـ done.update(...) أو done.set(...). داخل الكلاس، this.toggled.emit(this.done()) يرسل القيمة إلى الأب.',
    checks: [
      'في task-card.ts، اجعل العنوان input: title = input.required<string>();',
      'اقرأه في القالب كاستدعاء دالة: {{ title() }}',
      'اجعل done نموذجًا: done = model(false);',
      'أضف output وأصدره عند تبديل البطاقة: toggled = output<boolean>();',
      'في app.ts، استورد TaskCard وامنح كل بطاقة عنوانًا: <app-task-card title="…" />',
      'استمع إلى الـ output في app.ts: <app-task-card (toggled)="…" />',
    ],
  },
  'template-tools': {
    title: 'رتّب الملخص',
    intro:
      'الملخص أدناه يصفّي القائمة نفسها مرتين ويكرّر markup الصف. سمِّ كل نتيجة مرة واحدة بـ @let، ثم عرّف الصف مرة كقالب وارسمه حيثما تحتاج.',
    nudge: 'كيف تُسمّي نتيجة محسوبة داخل القالب حتى تُحسب مرة واحدة فقط؟',
    hint:
      'يُرسم القالب بـ  <ng-container *ngTemplateOutlet="row; context: { $implicit: task }"></ng-container>.  داخل القالب، let-task يستقبل قيمة $implicit. يعمل @let مثل const في القالب:  @let open = tasks.filter((t) => !t.done);  ثم يُقرأ كـ open عادي.',
    checks: [
      'في task-summary.ts، سمِّ نتيجة مرة بـ @let: @let open = tasks.filter(...);',
      'عرّف الصف مرة كقالب: <ng-template #row let-task> … </ng-template>',
      'ارسمه بـ ngTemplateOutlet ومرّر المهمة كـ context',
      'استورد NgTemplateOutlet من @angular/common وأضفه إلى imports: [ ]',
      'في app.ts، استورد TaskSummary واعرضه بـ <app-task-summary />',
    ],
  },
  'content-projection': {
    title: 'ابنِ لوحة قابلة لإعادة الاستخدام',
    intro:
      'يجب أن تلفّ اللوحة ما يضعه الأب داخلها. اجعل اللوحة تعرض عنوانًا ومحتواها، واستخدم contentChild لتلاحظ متى لم يُمرَّر عنوان.',
    nudge: 'أي عنصر يحدّد للمكوّن المكان الذي يُوضع فيه ما يكتبه الأب بين وسوم المكوّن؟',
    hint:
      'المحتوى بين <app-panel> و </app-panel> يظهر فقط إذا وُجد ng-content له في اللوحة. يذهب العنصر إلى الفتحة المسماة عندما يطابق select، مثل السمة panel-title. يعثر contentChild("heading") على العنصر المعلَّم بـ #heading فيما عُرض؛ استدعِ heading() لقراءته، ويكون undefined عندما لا يُمرَّر شيء.',
    checks: [
      'في panel.ts، اعرض المحتوى الرئيسي بفتحة افتراضية: <ng-content></ng-content>',
      'أضف فتحة مسماة للعنوان: <ng-content select="[panel-title]"></ng-content>',
      'أضف heading = contentChild("heading") إلى الكلاس',
      'في app.ts، استورد Panel ولفّ البطاقات داخل <app-panel>',
      'أرسل عنوانًا إلى الفتحة المسماة: <h2 panel-title #heading>Today</h2>',
      'امنح هذا العنوان مرجع القالب الذي يطلبه contentChild',
    ],
  },
  lifecycle: {
    title: 'شغّل العداد وأوقفه',
    intro:
      'يُنشأ المكوّن، يعيش فترة، ثم يُدمَّر. اصنع عدادًا يبدأ العد عند إنشائه وينظّف نفسه عند إزالته، ثم أضف زرًا يزيله حتى تراقب ذلك.',
    nudge: 'في أي لحظة من حياة المكوّن يُناسب بدء المؤقت، وأي واجهة تضيف هذه الدالة إلى الكلاس؟',
    hint:
      'احتفظ بمعرّف المؤقّت في حقل:  private timer?: ReturnType<typeof setInterval>;  يخزّن ngOnInit() قيمة setInterval(...) فيه، ويستدعي ngOnDestroy() دالة clearInterval(this.timer). اضغط زر Hide واقرأ لوحة الـ console: تظهر رسالة التدمير في لحظة إزالة المكوّن.',
    checks: [
      'في ticker.ts، نفّذ OnInit وابدأ مؤقّتًا في ngOnInit() بـ setInterval',
      'اجعل المؤقّت يضيف واحدًا إلى seconds كل ثانية: seconds.update(...)',
      'نظّف في ngOnDestroy() بـ clearInterval',
      'سجّل رسالة في ngOnDestroy() لتراها في الـ console',
      'في app.ts، استورد Ticker واعرضه بـ <app-ticker />',
      'لفّه داخل @if (showTicker()) وأضف زرًا يبدّل هذا الـ signal',
    ],
  },
  forms: {
    title: 'أضف نموذج مهمة',
    intro:
      'يُبنى النموذج التفاعلي (reactive form) في الكلاس ثم يُربط بالقالب. أنشئ نموذجًا بحقل مطلوب واحد، اعرض رسالة عند غيابه، وأضف العنوان إلى قائمة عندما يكون النموذج صالحًا.',
    nudge: 'ما الكائن الذي يمثّل النموذج كاملًا في الكلاس، وما الذي يمثّل حقلًا واحدًا داخله؟',
    hint:
      'تُبقي عناصر التحكم المكتوبة القيمة سلسلة:  new FormControl("", { nonNullable: true, validators: [Validators.required] }).  في add()، توقّف عندما يكون النموذج غير صالح واستدعِ this.form.markAllAsTouched() حتى تظهر الرسالة، وإلا اقرأ this.form.controls.title.value وأضفه إلى قائمة signal.',
    checks: [
      'في task-form.ts، ابنِ النموذج: form = new FormGroup({ title: new FormControl("") })',
      'اجعل العنوان مطلوبًا بـ Validators.required',
      'اربط القالب: [formGroup]="form" على <form> و formControlName="title" على الإدخال',
      'استورد ReactiveFormsModule من @angular/forms وأضفه إلى imports: [ ]',
      'عالج الإرسال بـ (ngSubmit)="add()" واكتب add()',
      'اعرض رسالة بـ @if عندما يكون العنوان غير صالح و touched',
      'في app.ts، استورد TaskForm واعرضه بـ <app-task-form />',
    ],
  },
  routing: {
    title: 'أضف صفحتين',
    intro:
      'يعرض الـ router مكوّنًا مختلفًا لكل عنوان URL. عرّف مسارين، مرّرهما إلى الـ router، ثم أضف روابط وموضعًا لعرض الصفحة. تحتفظ المعاينة باسم الصفحة بعد # لأنها تعمل بلا خادم.',
    nudge: 'ما الشيئان اللذان يربطهما كل route ببعضهما، وأي path يطابق الصفحة المعروضة على العنوان الأساسي؟',
    hint:
      'المسار كائن:  { path: "about", component: About }.  يوضع provideRouter في providers الخاصة بـ bootstrapApplication:  bootstrapApplication(App, { providers: [provideRouter(routes, withHashLocation())] }).  تبدو الروابط هكذا  <a routerLink="/about">About</a>.',
    checks: [
      'في app.routes.ts، أضف مسار الصفحة الرئيسية: { path: "", component: Home }',
      'أضف مسار about: { path: "about", component: About }',
      'في main.ts، مرّر المسارات إلى الـ router: provideRouter(routes, withHashLocation())',
      'في app.ts، اعرض الصفحة الحالية بـ <router-outlet /> واستورد RouterOutlet',
      'أضف روابط بـ routerLink واستورد RouterLink',
    ],
  },
  guards: {
    title: 'احمِ صفحة الإدارة',
    intro:
      'يقرّر الـ guard ما إذا كان المسار يجوز فتحه. صفحة الإدارة أدناه تفتح لأي زائر. اجعلها تفتح فقط عندما يكون الزائر مسجّل الدخول، وأرسل الباقين إلى الصفحة الرئيسية. إذا لم يكن في app.ts رابط Admin أو زر Log in، اضغط Reset file عليه.',
    nudge: 'كيف تحصل دالة الحارس على الخدمة التي تعرف ما إذا كان الزائر قد سجّل دخوله؟',
    hint:
      'الـ guard دالة تُرجع true للسماح للزائر، أو UrlTree لإعادة التوجيه. استدعِ inject(...) داخل الدالة للحصول على الخدمات. يُحمى المسار بإضافة  canActivate: [authGuard]  إلى كائنه، ويجب استيراد authGuard هناك.',
    checks: [
      'في auth.guard.ts، احصل على خدمة Auth بـ inject(Auth)',
      'اقرأ ما إذا كان الزائر مسجّل الدخول: auth.loggedIn()',
      'أرسل الباقين إلى الصفحة الرئيسية بـ Router.createUrlTree(["/"])',
      'في app.routes.ts، احمِ مسار الإدارة: canActivate: [authGuard]',
    ],
  },
  signals: {
    title: 'اجعل اللوحة تفاعلية',
    intro:
      'يحمل الـ signal قيمة ويُخبر Angular عند تغيّرها. أضف مهامًا وبدّلها بتحديث signal واحد، استخرج عدد المهام المفتوحة بـ computed()، وسجّله بـ effect().',
    nudge: 'كيف تغيّر signal يحمل قائمة بحيث تُبنى القائمة الجديدة من القديمة؟',
    hint:
      'لا تُغيَّر الـ signals في مكانها. يأخذ update() القائمة القديمة ويُرجع جديدة:  this.tasks.update((list) => [...list, newTask]).  يقرأ computed الـ signals باستدعائها:  computed(() => this.tasks().filter((t) => !t.done).length).  يوضع effect() في الـ constructor.',
    checks: [
      'في add()، أضف مهمة جديدة إلى القائمة بـ this.tasks.update(...)',
      'في toggle()، اقلب علامة done لمهمة واحدة بـ this.tasks.update(...)',
      'استخرج عدد المفتوح: remaining = computed(() => ...)',
      'اعرضه في القالب: {{ remaining() }}',
      'سجّله بـ effect() كلما تغيّر',
      'في app.ts، استورد Board واعرضه بـ <app-board />',
    ],
  },
  'signal-forms': {
    title: 'ابنِ نموذج تسجيل',
    intro:
      'يلفّ نموذج الـ signal قيمة signal تحمل بياناتك. حوّل حقول الإدخال العادية أدناه إلى حقول نموذج واحد، أضف القواعد في مكان واحد، واعرض الرسائل التي ينتجها كل حقل.',
    nudge: 'ما الذي يلفّه النموذج المبني على signals، وأي دالة تحوّله إلى نموذج ذي حقول؟',
    hint:
      'يُرجع form() شجرة حقول: f.email هو الحقل، و f.email() حالته، و f.email().errors() تسرد القواعد المخالفة. امنح قاعدة رسالة بـ required(path.email, { message: "Enter your email" }). يجب أن تأتي خاصية الكلاس التي تحمل النموذج بعد النموذج الذي تلفّه.',
    checks: [
      'أنشئ النموذج من الـ model: f = form(this.model, (path) => { ... })',
      'أضف قواعد في تلك الدالة: required(path.email)، email(path.email)، minLength(path.password, 8)',
      'اربط كلا الإدخالين بـ [formField]="f.email" و [formField]="f.password"',
      'استورد FormField من @angular/forms/signals وأضفه إلى imports: [ ]',
      'اعرض رسائل حقل بـ @for على f.email().errors()',
      'في app.ts، استورد Signup واعرضه بـ <app-signup />',
    ],
  },
  rxjs: {
    title: 'ابحث بمجرى أحداث',
    intro:
      'الكتابة مجرى أحداث. أرسل كل ضغطة مفتاح إلى Subject، انتظر حتى يتوقف المستخدم، تجاهل التكرار، وحدّث النتائج من المجرى. توقّف عن الاستماع عند تدمير المكوّن.',
    nudge: 'أي نوع من التدفقات (streams) يسمح لشيفرتك بدفع القيم إليه، قيمة لكل ضغطة مفتاح؟',
    hint:
      'الـ Subject مجرى تدفع إليه قيمًا بـ next(). ابنِ السلسلة مرة واحدة في الـ constructor:  this.typed.pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed()).subscribe((text) => { ... }).  يعمل takeUntilDestroyed في الـ constructor لأنه سياق حقن.',
    checks: [
      'أنشئ مجرى للنص المكتوب: typed = new Subject<string>()',
      'في onType()، ادفع القيمة إليه بـ .next(value)',
      'انتظر توقفًا بـ debounceTime(300)',
      'تجاهل التكرار بـ distinctUntilChanged()',
      'استمع بـ .subscribe(...) وحدّث term و results داخله',
      'توقّف عن الاستماع عند التدمير بـ takeUntilDestroyed()',
      'في app.ts، استورد Search واعرضه بـ <app-search />',
    ],
  },
  di: {
    title: 'شارك مخزنًا واحدًا',
    intro:
      'الخدمة كلاس تنشئه Angular مرة وتسلّمه لمن يطلبه. حوّل الكلاس الفارغ إلى مخزن مشترك، ثم دع مكوّنين منفصلين يستخدمان النسخة نفسها.',
    nudge: 'ما الذي يجعل الكلاس خدمة ينشئها Angular مرة واحدة ويشاركها، وأين تحدّد نطاق توفرها؟',
    hint:
      'الكلاس المعلَّم بـ @Injectable({ providedIn: "root" }) له نسخة مشتركة واحدة للتطبيق كله. اطلبه بحقل:  private store = inject(TaskStore);  يحصل المكوّنان على الكائن نفسه، فيظهر التغيير الذي يجريه أحدهما لدى الآخر.',
    checks: [
      'في task-store.ts، اجعله خدمة: @Injectable({ providedIn: "root" })',
      'احتفظ بالقائمة في signal: tasks = signal<string[]>([])',
      'أضف method اسمه add(title) يضع العنوان في القائمة',
      'في panels.ts، يحصل المكوّنان على المخزن: inject(TaskStore)',
      'اجعل الزر يستدعي المخزن، ودع العداد يعرض طوله: {{ store.tasks().length }}',
      'في app.ts، اعرض <app-adder /> و <app-counter />',
    ],
  },
  http: {
    title: 'اجلب بيانات حقيقية',
    intro:
      'يتحدث HttpClient إلى خادم ويُرجع observable. فعّله للتطبيق، اطلب من واجهة عامة ثلاثة todos عند بدء المكوّن، واعرض رسالة تحميل أو القائمة أو خطأ.',
    nudge: 'ما الذي يجب تفعيله في التطبيق كله قبل أن يطلب أي كلاس HttpClient، وأين تُوضع المزوّدات (providers) العامة؟',
    hint:
      'ترد الواجهة بـ { todos: [...] }، فعرّف النوع:  this.http.get<{ todos: Todo[] }>(url).subscribe({ next: (res) => ..., error: () => ... }).  نفّذ الطلب في ngOnInit (أو الـ constructor)، واضبط loading إلى false في كلا المعالجين. في main.ts توضع الـ providers في الوسيط الثاني لـ bootstrapApplication.',
    checks: [
      'في main.ts، فعّل HttpClient: provideHttpClient() في الـ providers',
      'في todos.ts، احصل عليه بـ inject(HttpClient)',
      'اطلب البيانات بـ http.get<...>("https://...")',
      'اشترك بمعالج next وآخر لـ error',
      'اعرض الحالات الثلاث: @if (loading())، @if (failed()) و @for على todos()',
    ],
  },
  resource: {
    title: 'حمّل مستخدمًا بـ resource()',
    intro:
      'يشغّل الـ resource محمّلًا غير متزامن كلما تغيّرت الـ signals التي يقرأها، ويحتفظ بحالات التحميل والخطأ والقيمة لك. حمّل المستخدم المختار، اعرض كل حالة، وأضف زر إعادة تحميل.',
    nudge: 'ما الجزآن اللذان يصفان الـ resource: الذي يحدد ما يُراقَب والذي يحدد كيفية الجلب؟',
    hint:
      'يستقبل المحمّل { params }، وهي القيمة التي أرجعتها دالة params:  loader: async ({ params }) => { await wait(400); return USERS.find((u) => u.id === params)!; }.  تكون value() غير معرّفة حتى أول إجابة، فاقرأها بـ ?. في القالب.',
    checks: [
      'أنشئ الـ resource: user = resource({ params, loader })',
      'اقرأ userId() داخل params، حتى يعيد تحميلًا عند اختيار جديد',
      'اكتب المحمّل كدالة async تنتظر ثم تجد المستخدم',
      'اعرض حالة التحميل بـ user.isLoading()',
      'اعرض القيمة بـ user.value()',
      'اعرض الفشل بـ user.error()',
      'أضف زر Reload يستدعي user.reload()',
    ],
  },
  interceptor: {
    title: 'اختم كل طلب',
    intro:
      'يرى الـ interceptor كل طلب قبل مغادرته. يتحدث التطبيق أدناه إلى خادم وهمي يبلّغ عن ترويسة Authorization التي استلمها. اكتب interceptor يضيف الترويسة ويسجّل كل طلب، وسجّله قبل الخادم الوهمي.',
    nudge: 'لماذا لا يستطيع المعترِض (interceptor) تعديل الطلب الذي يستلمه مباشرة، وكيف تحصل على نسخة معدّلة منه؟',
    hint:
      'الطلبات غير قابلة للتعديل، فانسخ واحدًا مع تغييرات:  const authed = req.clone({ setHeaders: { Authorization: "Bearer demo-token" } });  ثم أرجع next(authed). تعمل الـ interceptors بترتيب المصفوفة، ويجيب fakeBackend عن الطلب، فيجب أن يكون أخيرًا ليرى الترويسة.',
    checks: [
      'في auth.interceptor.ts، انسخ الطلب مع الترويسة: req.clone({ setHeaders: { Authorization: ... } })',
      'أرسل النسخة قدُمًا لا الأصل: return next(authed)',
      'سجّل كل طلب: console.log(req.method, req.url)',
      'في main.ts، استورد authInterceptor',
      'سجّله قبل fakeBackend: withInterceptors([authInterceptor, fakeBackend])',
    ],
  },
  'state-management': {
    title: 'ابنِ store صغيرًا',
    intro:
      'القائمة أدناه تعمل، لكن حالتها مفتوحة للجميع: يغيّر العرض الـ signal مباشرة، والعدد مخزَّن يدويًا. حوّل TodoStore إلى store حقيقي. أبقِ الحالة في signal خاص واحد، وأظهرها عبر قيم computed، ولا تغيّرها إلا عبر طرق تصنع كائنات جديدة. ويجب أن يظل العرض يعمل دون تعديل. (المحرر هنا لا يعرف إلا Angular، فتبني الـ store بيدك. أما SignalStore فهو الفكرة نفسها مكتوبة بـ withState وwithComputed وwithMethods.)',
    nudge: 'من يجب أن يملك حق تغيير الحالة، وكيف يحتفظ المخزن بهذا الحق لنفسه بينما يقرأ الآخرون فقط؟',
    hint:
      'ابدأ بالشكل:  private readonly state = signal<{ todos: Todo[] }>({ todos: [] });  ثم  todos = computed(() => this.state().todos);  و  remaining = computed(() => this.state().todos.filter((t) => !t.done).length);.  وتغيّر الطريقة الحالة بـ  this.state.update((s) => ({ ...s, todos: [...s.todos, newTodo] })).  وفي toggle مرّ على المهام بـ map وأعد { ...t, done: !t.done } للمهمة ذات المعرّف المطابق. وأعطِ كل مهمة جديدة معرّفًا، مثل Date.now() أو الطول زائد واحد.',
    checks: [
      'أبقِ الحالة في signal خاص واحد، مثل private readonly state = signal<{ todos: Todo[] }>(...)',
      'اعرض todos كقيمة computed للقراءة فقط: todos = computed(() => this.state().todos)',
      'احسب remaining بـ computed()، بعدّ المهام التي لم تكتمل',
      'في add()، غيّر الحالة بـ this.state.update(...)',
      'أضف المهمة بصنع مصفوفة جديدة بعامل spread: [...s.todos, ...]',
      'في toggle()، اصنع مهمة جديدة بـ map وعامل spread، فلا تتغير مهمة في مكانها',
      'لا تدفع (push) داخل مصفوفة أبدًا: أزل كل .push() من الـ store',
    ],
  },
  facade: {
    title: 'امنح اللوحة بابًا واحدًا',
    intro:
      'يجب ألا يعرف العرض أدناه شيئًا عن الواجهة أو المُنبّه. اكتب facade: خدمة واحدة تتحدث إلى الاثنين، وتعرض المهام فقط وطريقتين.',
    nudge: 'ما الخدمتان اللتان لا ينبغي أن تعرفهما الواجهة بعد الآن، وكيف يحصل الـ facade عليهما؟',
    hint:
      'يحتفظ الـ facade بالخدمات الأخرى في حقول خاصة:  private api = inject(TaskApi);  private notifier = inject(Notifier);.  تُنفَّذ الحقول بالترتيب، فالحقل الذي يقرأ this.notifier يجب أن يأتي بعد الحقل الذي ينشئه. بعد  await this.api.create(title)  حدّث القائمة واستدعِ this.notifier.show("Added " + title).',
    checks: [
      'في task-facade.ts، احصل على الخدمتين: inject(TaskApi) و inject(Notifier)',
      'في load()، اجلب القائمة من الواجهة وضعها في tasks',
      'في add(title)، أنشئ المهمة عبر الواجهة',
      'أضفها إلى tasks بـ this.tasks.update(...)',
      'أخبر المستخدم بـ notifier.show(...)',
      'اعرض رسالة المُنبّه كـ message، مثل message = this.notifier.message',
    ],
  },
  'change-detection': {
    title: 'اجعل بطاقة السعر OnPush',
    intro:
      'افتراضيًا تعيد Angular فحص المكوّن كلما أمكن أن شيئًا تغيّر. يُعاد فحص مكوّن OnPush فقط عندما يحصل إدخال على قيمة جديدة، أو يقع حدث داخله، أو يتغيّر signal يقرأه. حوّل البطاقة إلى OnPush، ثم اجعل التطبيق يغيّر السعر بطريقة OnPush.',
    nudge: 'أي إعداد يجعل المكوّن يُفحص فقط عند وجود سبب لذلك، ومن أين يُستورد؟',
    hint:
      'يقارن مكوّن OnPush الإدخال بالمرجع، فتغيير خاصية داخل الكائن نفسه يبدو كـ "لم يتغيّر شيء". استبدل الكائن:  this.item = { ...this.item, price: this.item.price + 1 };  جرّب الضغط على الزر بعد الخطوة 2 وقبل الخطوة 4 لترى السبب.',
    checks: [
      'في price-tag.ts، استورد ChangeDetectionStrategy من @angular/core',
      'اضبط changeDetection: ChangeDetectionStrategy.OnPush في المكوّن',
      'في app.ts، توقّف عن تغيير السعر في مكانه (لا this.item.price = ...)',
      'امنح البطاقة كائنًا جديدًا بدلًا من ذلك: this.item = { ...this.item, price: ... }',
    ],
  },
  'lazy-loading': {
    title: 'حمّل صفحة التقارير لاحقًا',
    intro:
      'تُستورد صفحة Reports في أعلى ملف المسارات، فيُحمَّل كودها مع التطبيق حتى إن لم يزرها أحد. حمّلها فقط عند فتح المسار. راقب الـ console: يجب أن يظهر سطر "reports file loaded" عند فتح الصفحة، لا عند بدء التطبيق.',
    nudge: 'لماذا يجعل الاستيراد العادي في أعلى ملف المسارات شيفرة الصفحة تُحمَّل مع التطبيق؟',
    hint:
      'المسار الكسول بلا مفتاح component:. فيه  loadComponent: () => import("./reports").then((m) => m.Reports).  استدعاء import(...) هو ما يجعل المتصفح يجلب الملف فقط عند فتح المسار. عندما لا تُستورد Reports في الأعلى، يجب حذف سطر الاستيراد أيضًا.',
    checks: [
      'في app.routes.ts، احذف الاستيراد العلوي لـ Reports',
      'حمّلها عند الطلب: loadComponent: () => import("./reports")',
      'اختر المكوّن من الوحدة بـ .then((m) => m.Reports)',
    ],
  },
  defer: {
    title: 'أجّل الرسم البياني الثقيل',
    intro:
      'يُنشأ الرسم أدناه فور بدء التطبيق، رغم أن أحدًا لا يحتاجه بعد. لفّه داخل كتلة @defer تُحمّله بعد انتظار قصير، مع عنصر نائب أثناء الانتظار ورسالة تحميل أثناء التحميل. راقب الـ console لمعرفة متى يُنشأ الرسم.',
    nudge: 'أي كتلة تؤجّل إنشاء محتواها، وما الذي يحدد متى يبدأ تحميله؟',
    hint:
      'يأخذ @defer مُحفّزًا:  @defer (on timer(1s)) { <app-heavy-chart /> } @placeholder { <p>Chart coming…</p> } @loading { <p>Loading the chart…</p> }.  مُحفّزات أخرى: on viewport و on idle و on interaction و on hover. يُنشأ المكوّن فقط عند إطلاق المُحفّز.',
    checks: [
      'لفّ <app-heavy-chart /> داخل @defer (on timer(1s)) { ... }',
      'أضف كتلة @placeholder { ... } تظهر أثناء الانتظار',
      'أضف كتلة @loading { ... } تظهر أثناء التحميل',
    ],
  },
  images: {
    title: 'حسّن صورة الغلاف',
    intro:
      'وسم <img> عادي بلا حجم يجعل الصفحة تقفز عند وصول الصورة، ويُحمَّل متأخرًا حتى عندما يكون أول ما يراه الزائر. استخدم NgOptimizedImage: امنحه الحجم، وعلِّم الغلاف كأولوية. وقد ينبّهك Angular بعدها (NG02956) إلى غياب رابط preconnect: في تطبيق حقيقي تضيف <link rel="preconnect" href="https://dummyjson.com"> إلى index.html. وليس في المعاينة ملف index.html، فاترك هذا التنبيه.',
    nudge: 'أي directive يحل محل الصورة العادية ليمنحك تحذيرات الحجم والتحميل الكسول، وكيف يستطيع المكوّن استخدامه؟',
    hint:
      'يستبدل NgOptimizedImage السمة src بـ ngSrc ويحتاج الحجم الحقيقي حتى يحجز المتصفح المساحة:  <img ngSrc="..." width="300" height="200" alt="..." />.  الصورة الظاهرة أولًا فقط تحصل على priority، لأن priority يحمّلها بشغف. الأخرى تبقى تُحمَّل بكسل تلقائيًا.',
    checks: [
      'استورد NgOptimizedImage من @angular/common وأضفه إلى imports: [ ]',
      'غيّر src إلى ngSrc على الصورتين',
      'امنح كل صورة width="300" و height="200"',
      'علِّم صورة الغلاف كأولوية: أضف السمة priority',
    ],
  },
  accessibility: {
    title: 'اجعل اللوحة قابلة للاستخدام بلا فأرة',
    intro:
      'اللوحة أدناه تعمل فقط لمن يستطيع النقر بالفأرة ورؤية الشاشة. استخدم أزرارًا حقيقية، امنح الزر الذي يحمل أيقونة فقط اسمًا، سمِّ حقل الإدخال، وأعلن التغييرات لقارئات الشاشة.',
    nudge: 'أي عنصر يعامله المتصفح أصلًا على أنه قابل للنقر ويمكن الوصول إليه بلوحة المفاتيح، فلا يحتاج div إلى التظاهر بذلك؟',
    hint:
      'الـ <button type="button"> قابل للتركيز ويعمل مع Enter و Space مجانًا؛ أما <div> فلا يفعل أيًّا منهما. العنصر الذي يحمل أيقونة فقط يحتاج aria-label حتى تجد قارئة الشاشة ما تقوله. الـ placeholder ليس تسمية: يختفي عند الكتابة. يجعل aria-live المتصفح يقرأ التغييرات على ذلك العنصر.',
    checks: [
      'استخدم عناصر <button> حقيقية لكل ما يمكن النقر عليه، لا <div (click)>',
      'امنح الزر الذي يحمل أيقونة فقط اسمًا: aria-label="Remove the task"',
      'وضّح ما يفعله تبديل المهمة: [attr.aria-pressed]="done()"',
      'امنح الإدخال تسمية حقيقية (<label> حوله، أو مع for="id")',
      'أعلن الرسالة لقارئات الشاشة: aria-live="polite" على <p> الخاص بها',
    ],
  },
  security: {
    title: 'أغلق ثغرة السكربت',
    intro:
      'التعليق أدناه يأتي من مستخدم، ويحتوي هجومًا مخفيًا: صورة يشغّل onerror فيها كودًا. يعطّل المكوّن حماية Angular بـ bypassSecurityTrustHtml، فينجح الهجوم (تضبط المعاينة window.pwned). أعد الحماية واعرض التعليق بأمان.',
    nudge: 'ما الحماية التي يمنحها Angular عادةً تلقائيًا وقد عطّلها استدعاء التجاوز؟',
    hint:
      'تنظّف Angular أي شيء مربوط بـ [innerHTML]: تبقي <b> وتحذف onerror و script. يقول bypassSecurityTrustHtml لـ Angular "أثق بهذا"، وهذا صحيح فقط لـ HTML كتبته بنفسك. يعرض {{ raw }} النص كما كُتب، بما فيه الوسوم، لأن الاستيفاء يهربه.',
    checks: [
      'توقّف عن تجاوز Angular: احذف استدعاء bypassSecurityTrustHtml',
      'احذف DomSanitizer الذي لم تعد تستخدمه (الاستيراد والحقل)',
      'اربط النص الخام بـ [innerHTML]="raw": تزيل Angular الأجزاء الخطرة',
      'اعرض التعليق أيضًا كنص عادي بـ {{ raw }}، الذي لا يشغّل أي كود أبدًا',
    ],
  },
  'error-handling': {
    title: 'عالج الأخطاء حيث تنتمي',
    intro:
      'زرّان يتعمّدان الفشل. التقط الخطأ الأول حيث يحدث وقل ما الخطأ. لكل ما لم تتوقعه، اكتب معالج أخطاء عامًا واحدًا يسجّل الخطأ ويخبر المستخدم برسالة ودّية، وسجّله للتطبيق كله.',
    nudge: 'أي عبارة تجعل الشيفرة تتابع عملها عند فشل تحليل النص، وأين تذكر ما الذي حدث؟',
    hint:
      'التقط الأخطاء التي يمكنك توقعها قرب موضع حدوثها:  try { ... } catch { this.info.set("That data is not valid JSON.") }.  تصل الأخطاء التي لم يلتقطها أحد إلى ErrorHandler في Angular. استبدله بتوفير خاص بك:  providers: [{ provide: ErrorHandler, useClass: AppErrorHandler }]  في bootstrapApplication، واستورد ErrorHandler من @angular/core هناك.',
    checks: [
      'في risky.ts، التقط JSON السيئ: لفّ JSON.parse داخل try { ... } catch { ... }',
      'في الـ catch، أخبر المستخدم بـ this.info.set(...)',
      'في app-error-handler.ts، سجّل الخطأ بـ console.error(error)',
      'اعرض رسالة ودّية عبر ErrorState: inject(ErrorState) و .show(...)',
      'في main.ts، استورد AppErrorHandler',
      'سجّله: { provide: ErrorHandler, useClass: AppErrorHandler }',
    ],
  },
  animations: {
    title: 'حرّك القائمة',
    intro:
      'تظهر العناصر أدناه وتختفي بقفزة. أضف animate.enter و animate.leave لكل عنصر، اكتب CSS يمنحها تلاشيًا قصيرًا، وأوقف الحركة لمن طلب نظامه حركة أقل.',
    nudge: 'أي سمة تخبر Angular باسم الكلاس الذي يُضاف أثناء وصول العنصر؟',
    hint:
      'يضيف animate.enter صنفًا عند إدراج العنصر، ويبقي animate.leave العنصر في الصفحة حتى تنتهي حركة الصنف الذي يضيفه. في CSS:  .fade-in { animation: fade-in 300ms ease-out; }  و  @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }.  في استعلام الوسائط للحركة المخفّضة، اضبط animation: none لكلا الصنفين.',
    checks: [
      'أضف animate.enter="fade-in" إلى العنصر في القالب',
      'أضف animate.leave="fade-out" إلى العنصر نفسه',
      'في styles.css، اكتب @keyframes للتلاشي',
      'امنح صنف الدخول حركة: .fade-in { animation: ... }',
      'امنح صنف الخروج حركة أيضًا',
      'احترم الحركة المخفّضة: @media (prefers-reduced-motion: reduce) { ... }',
    ],
  },
  'dynamic-components': {
    title: 'اختر الأداة وقت التشغيل',
    intro:
      'أي مكوّن يُعرض ليس معروفًا دائمًا عند كتابة القالب. احتفظ بالمكوّن المختار في signal، ارسمه بـ ngComponentOutlet، ومرّر إليه إدخالًا. أداتان جاهزتان لك في widgets.ts.',
    nudge: 'أي نوع من القيم يمكن أن يحمله signal ليمثّل مكوّنًا كاملًا لا نصًا؟',
    hint:
      'يحمل الـ signal الكلاس نفسه لا نسخة:  widget = signal<Type<unknown>>(NotesWidget);  (Type يأتي من @angular/core). في القالب:  <ng-container *ngComponentOutlet="widget(); inputs: { title: \'Today\' }" />  أو الصيغة الطويلة بـ [ngComponentOutletInputs]. عندما يتغيّر الـ signal، تدمر Angular المكوّن القديم وتنشئ الجديد.',
    checks: [
      'احتفظ بالأداة الحالية في signal: widget = signal<Type<unknown>>(NotesWidget)',
      'اجعل كل زر يختار أداته: (click)="widget.set(StatsWidget)"',
      'ارسم المكوّن المختار: <ng-container *ngComponentOutlet="widget()" />',
      'مرّر إليه إدخالًا: inputs: { title: "Today" } بعد المكوّن، أو [ngComponentOutletInputs]',
      'استورد NgComponentOutlet من @angular/common وأضفه إلى imports: [ ]',
    ],
  },
  'drag-drop': {
    title: 'اسحب المهام بين الأعمدة',
    intro:
      'اللوحة عمودان ولا شيء يتحرك. استخدم الـ CDK لإعادة ترتيب المهام داخل عمود ونقلها بين الأعمدة، ثم أضف أزرارًا حتى يعيد الترتيب من لا يستطيع استخدام الفأرة.',
    nudge: 'ما اللبنتان في CDK اللتان تجعلان الحاوية هدفًا للإفلات والعنصر قابلًا للسحب، وأين يجب أن يسجّلهما المكوّن؟',
    hint:
      'يحصل drop(event: CdkDragDrop<string[]>) على القائمة التي خرج منها العنصر (event.previousContainer.data) والقائمة التي هبط فيها (event.container.data). القائمة نفسها: moveItemInArray(event.container.data, event.previousIndex, event.currentIndex). قائمتان مختلفتان: transferArrayItem(event.previousContainer.data, event.container.data, event.previousIndex, event.currentIndex). يمكن لزر استدعاء moveItemInArray(list, index, index - 1) مع فهرس الحلقة من @for (... ; track task; let i = $index).',
    checks: [
      'استورد CdkDropList و CdkDrag من @angular/cdk/drag-drop وأضفهما إلى imports: [ ]',
      'اجعل كل عمود قائمة إسقاط: أضف cdkDropList و [cdkDropListData] إلى كلا الـ <section>',
      'اجعل كل مهمة قابلة للسحب: أضف cdkDrag إلى عناصر <div> الخاصة بالمهمة',
      'اربط الأعمدة: cdkDropListGroup على الغلاف، أو [cdkDropListConnectedTo]',
      'عالج الإسقاط: (cdkDropListDropped)="drop($event)" على كلا العمودين',
      'في drop()، أعد الترتيب داخل عمود بـ moveItemInArray، وانقل بين الأعمدة بـ transferArrayItem',
      'أضف زر Move up لكل مهمة To do حتى تعمل القائمة بلا فأرة',
    ],
  },
  i18n: {
    title: 'اعرض اللوحة بثلاث لغات محلية',
    intro:
      'يبدو التاريخ والسعر والعدد مختلفين لكل قارئ. البطاقة أدناه تعرضها بطريقة واحدة فقط. سجّل الألمانية والعربية، اعرض كل قيمة باللغة المحلية المختارة، اختر الجمع الصحيح، وبدّل اتجاه الصفحة للنص من اليمين إلى اليسار.',
    nudge: 'لماذا لا يعرف pipe التاريخ اللغة الألمانية افتراضيًا، وما الذي يجب تسجيله قبل أن يستخدمها؟',
    hint:
      'يأخذ date pipe المعاملات (format, timezone, locale) ويأخذ currency pipe المعاملات (code, display, digits, locale)، فمرّر undefined أو قيمة للوسط:  due | date: "longDate" : undefined : locale().  يعطي computed(() => locale() === "ar" ? "rtl" : "ltr") الاتجاه. يجب تسجيل اللغة المحلية قبل أن يستخدمها pipe، والاستيراد يأتي من @angular/common/locales/de (تصدير افتراضي).',
    checks: [
      'سجّل بيانات اللغة المحلية للألمانية والعربية: registerLocaleData(localeDe)، registerLocaleData(localeAr)',
      'اعرض تاريخ الاستحقاق بـ date pipe واللغة المحلية المختارة: {{ due | date: "longDate" : undefined : locale() }}',
      'اعرض السعر بـ currency pipe باليورو، مع اللغة المحلية المختارة',
      'اختر الجمع الصحيح: [ngPlural]="count" مع ngPluralCase لـ =0 و =1 و other',
      'اضبط اتجاه المحتوى ولغته: [attr.dir] و [attr.lang]',
      'استورد DatePipe و CurrencyPipe و NgPlural و NgPluralCase في imports: [ ] الخاصة بالمكوّن',
    ],
  },
  devtools: {
    title: 'ارفع البطاقة إلى دليل الأسلوب',
    intro:
      'هذه البطاقة تعمل، لكنها مكتوبة بالأسلوب القديم. أعد كتابتها كما يوصي دليل أسلوب Angular اليوم، دون تغيير ما تفعله: يجب أن تبدو المعاينة وتتصرف تمامًا كما كانت قبل وبعد.',
    nudge: 'كيف يطلب دليل الأسلوب أن يحصل الكلاس على خدمة بدل أن يُدرجها معاملًا في المُنشئ؟',
    hint:
      'البطاقة نفسها بأسلوب جديد: title = input("") و tags = input<string[]>([]) تُقرآن كـ title() و tags(). تصبح علامة done إشارة، فمدخل host هو  "[class.is-done]": "done()"  والتحويم  "(mouseenter)": "onEnter()".  يحتاج @for إلى track:  @for (tag of tags(); track tag).  لا يتغيّر app.ts الذي يستخدم البطاقة.',
    checks: [
      'احصل على الخدمات بـ inject() بدل معامل في الـ constructor',
      'استخدم input() و output() بدل @Input() و @Output()',
      'استخدم خاصية host بدل @HostBinding و @HostListener',
      'استخدم @if و @for في القالب بدل *ngIf و *ngFor',
      'استخدم ربط صنف بدل ngClass: [class.done]="done()"',
      'علِّم المدخلات والمخرجات والخدمات المحقونة بـ readonly',
    ],
  },
  ssr: {
    title: 'اجعل الصفحة آمنة على الخادم',
    intro:
      'على الخادم لا يوجد window ولا navigator، فالكود الذي يقرأها أثناء إنشاء المكوّن يعطل الصفحة. تتظاهر المعاينة بأنها خادم (انظر server-sim.ts ومفتاح SIMULATE_SERVER في main.ts)، فتبدأ البطاقة أدناه بخطأ في الـ console. انقل القراءات الخاصة بالمتصفح إلى موضع يعمل في المتصفح فقط، واعرض عنصرًا نائبًا حتى تُعرف القيم.',
    nudge: 'أي دالة تعمل في المتصفح فقط بعد أن تُرسم الصفحة، وماذا تستورد لتستخدمها؟',
    hint:
      'يعمل afterNextRender(() => { ... }) مرة واحدة، في المتصفح، بعد أول رسم، ولا يعمل أبدًا على خادم. ضع القراءات الثلاث فيه واكتب النتائج في signals تبدأ بـ null. حتى ذلك يمكن للقالب عرض "Measuring in the browser…". لرؤية القيم الحقيقية، اضبط SIMULATE_SERVER إلى false في main.ts واضغط Run.',
    checks: [
      'في viewport-info.ts، استورد afterNextRender من @angular/core',
      'اقرأ window.innerWidth فقط داخل afterNextRender(() => { ... })',
      'اقرأ navigator.language داخله أيضًا',
      'و matchMedia(...) كذلك',
      'ابدأ بقيم موجودة على خادم، مثل signal<number | null>(null)',
      'اعرض عنصرًا نائبًا حتى تُعرف قيم المتصفح: @if (...) { ... } @else { ... }',
    ],
  },
  testing: {
    title: 'اختبر البطاقة واعثر على الخطأ',
    intro:
      'اكتب اختبارات لمساعدات التسعير ولبطاقة المهمة، ثم اضغط Run tests. سيفشل أحد اختباراتك لأن pricing.ts فيه خطأ. اقرأ رسالة الفشل، اعثر على السطر، وأصلح الكود حتى تنجح كل الاختبارات.',
    nudge: 'كيف تجمع الاختبارات المتصلة تحت اسم واحد، وكيف تسمّي كل اختبار على حدة؟',
    hint:
      'للاختبار ثلاثة أجزاء: arrange، act، assert. شغّل اختبار التسعير أولًا واقرأ الفشل: يذكر ما كان متوقعًا وما أرجعته الدالة، وهذا يشير إلى السطر. خصم 10% من 50 هو 45 لا 40، فيجب أن يحسب withDiscount قيمة total * (1 - percent / 100). للبطاقة: أنشئها، استدعِ detectChanges() حتى ترسمها Angular، انقر الزر، استدعِ detectChanges() مجددًا، ثم اقرأ fixture.nativeElement.',
    checks: [
      'في pricing.spec.ts، جمّع الاختبارات بـ describe("...", () => { ... }) واكتب كل واحد بـ it("...", () => { ... })',
      'اختبر totalOf: expect(totalOf(10, 3)).toBe(30)',
      'اختبر withDiscount: expect(withDiscount(50, 10)).toBe(45)',
      'في task-card.spec.ts، أنشئ المكوّن كما تفعل Angular: TestBed.createComponent(TaskCard)',
      'ارسمه بـ fixture.detectChanges()، ومجددًا بعد النقرة',
      'انقر الزر: fixture.nativeElement.querySelector("button").click()',
      'افحص الصفحة بـ expect(fixture.nativeElement...).toContain(...) أو .toBeTrue()',
      'أصلح الخطأ في pricing.ts: يجب أن يخصم withDiscount نسبة من الإجمالي',
    ],
  },
  deploy: {
    title: 'أبقِ الإعدادات خارج الكود',
    intro:
      'تعرض البطاقة أدناه إلى أين يرسل التطبيق طلباته، وعنوان التطوير مكتوب داخل الكود. هذا يعمل على جهازك ويتعطل يوم تنشر. انقل القيم إلى ملفي environment واقرأها من هناك. يستخدم ng build الملف environment.ts، ويستخدم ng serve الملف environment.development.ts؛ والمعاينة لا تستطيع تبديل الملفات عنك فتستورد environment.ts. غيّر هذا الاستيراد إلى ./environment.development لترى القيم الأخرى.',
    nudge: 'أي ملف يستخدمه بناء الإنتاج لإعداداته، وإلى أين يجب أن يشير العنوان فيه؟',
    hint:
      'كل ملف environment يصدّر كائنًا واحدًا: export const environment = { production: true, apiUrl: "/api" }; وملف التطوير فيه production: false و apiUrl: "http://localhost:3000/api". في المكوّن استورد { environment } from "./environment" واجعله متاحًا للقالب، مثلًا apiUrl = environment.apiUrl; و mode = environment.production ? "production" : "development";. فلا يبقى في ملف المكوّن عنوان خاص به.',
    checks: [
      'في environment.ts، اضبط production: true وعنوان apiUrl ليس localhost، مثل "/api"',
      'في environment.development.ts، اضبط production: false وعنوان apiUrl على localhost',
      'في api-status.ts، استورد environment من ./environment',
      'اقرأ environment.apiUrl بدل العنوان المكتوب في الكود',
      'اعرض الوضع من environment.production',
      'احذف عنوان localhost المكتوب من api-status.ts',
    ],
  },
  'reading-errors': {
    title: 'أصلح التطبيق بقراءة أخطائه',
    intro:
      'في قائمة الطلبات هذه ثلاثة أخطاء، وتخبرك المعاينة بكل واحد منها. افتح الـ console تحت المعاينة، واقرأ الخطأ الأول، وأصلحه في الملف الذي يذكره. ثم اقرأ التالي. الأخطاء: مكوّن لم تستورده الصفحة (NG0304)، و pipe لم تستورده البطاقة (NG0302)، و method مستدعاة باسم خاطئ (TypeError: ... is not a function). وحين تصلح الثلاثة يظهر الطلبان والمجموع.',
    nudge: 'ماذا يخبرك رمز الخطأ عن المكوّن الذي لم يتعرّف عليه Angular، وماذا يجب أن تفعل الصفحة قبل استخدامه؟',
    hint:
      'اقرأ كل خطأ إلى آخره. يذكر NG0304 اسم المكوّن ويقول أضفه إلى "@Component.imports": في order-page.ts أضف  OrderCard  إلى الاستيراد من "./order-card" وأضف  imports: [OrderCard]  إلى الـ decorator. ويقول NG0302 إن الـ pipe المسمى "currency" غير موجود: في order-card.ts اكتب  import { CurrencyPipe } from "@angular/common"  وأضف  imports: [CurrencyPipe].  ويذكر الـ TypeError اسم الدالة الناقصة: في الصنف total، والقالب يستدعي totl.',
    checks: [
      'NG0304: استورد OrderCard في الصفحة، في سطر الاستيراد وفي imports: [OrderCard]',
      'NG0302: استورد CurrencyPipe من @angular/common في البطاقة: imports: [CurrencyPipe]',
      'TypeError: استدعِ الـ method باسمها الحقيقي total() في قالب الصفحة',
    ],
  },
  migration: {
    title: 'اجعل مكوّنًا قديمًا يعمل بلا zone.js',
    intro:
      'كُتبت بطاقة الطلب هذه لتطبيق Angular أقدم كان يستخدم zone.js. اضغط Refresh: تقول "Loading…" ولا تتقدم أبدًا. فالمعاينة، مثل أي تطبيق Angular جديد، تعمل بلا zone.js، فلا شيء يعيد رسم الشاشة عندما يجيب الخادم المزيّف. انقل البطاقة إلى Angular الحديث: signals لما يتغير، وinput() وcomputed() بدل @Input() وngOnChanges، وinject() و@if. وبعدها يعمل Refresh.',
    nudge: 'من دون zone.js، ما الذي يُخبر Angular بأن قيمة تغيّرت حتى تُرسم الشاشة من جديد؟',
    hint:
      'ابدأ بالحقول:  loading = signal(false);  و  status = signal(\'\');  وفي الـ callback اكتب  this.loading.set(false); this.status.set(status);.  ويصبح الـ input  orderId = input(0)  وتقرؤه بـ this.orderId()، ويُحسب منه العنوان:  label = computed(() => \'Order #\' + this.orderId()).  واحصل على الخدمة بـ  private readonly api = inject(OrderApi).  وفي القالب استدعِ الـ signals:  {{ label() }}،  واستبدل *ngIf بـ  @if (loading()) { ... } @else if (status()) { ... }.',
    checks: [
      'احفظ loading وstatus في signals: loading = signal(false) وstatus = signal(\'\')',
      'غيّرهما بـ .set() داخل الـ callback، لا بـ this.status = ...',
      'استخدم input() بدل @Input(): orderId = input(0)',
      'استبدل ngOnChanges بعنوان label محسوب بـ computed()',
      'احصل على OrderApi بـ inject() بدل معامل في الـ constructor',
      'استخدم @if في القالب بدل *ngIf، واحذف NgIf من الـ imports',
    ],
  },
};

export function hasArabicTask(topicId: TopicId): boolean {
  return topicId in ARABIC_TASKS;
}
