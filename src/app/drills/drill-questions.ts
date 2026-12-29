import type { QuizQuestion } from '../core/models/learning.models';

type Body = Omit<QuizQuestion, 'id' | 'type' | 'sectionId'>;

/**
 * One "what caused it?" question per drill, with the same fault in different code from the drill's own (a cart, not
 * the task board). The id is the drill id, so the review page finds it there instead of in a lesson's quiz bank.
 */
function entry(id: string, sectionId: string, en: Body, ar: Body): { en: QuizQuestion; ar: QuizQuestion } {
  return {
    en: { id, type: 'single', sectionId, ...en },
    ar: { id, type: 'single', sectionId, ...ar },
  };
}

export const DRILL_QUESTIONS: Record<string, { en: QuizQuestion; ar: QuizQuestion }> = {
  'drill-unknown-element': entry(
    'drill-unknown-element',
    'anatomy',
    {
      prompt: "The console says: NG0304: 'app-price-tag' is not a known element. The Cart page shows nothing where the price should be. What is the cause?",
      code: `import { Component } from '@angular/core';
import { PriceTag } from './price-tag';

@Component({
  selector: 'app-cart',
  template: \`<app-price-tag [amount]="total" />\`,
})
export class Cart {
  total = 40;
}`,
      choices: [
        { id: 'a', text: 'PriceTag is imported at the top of the file, but it is missing from the imports: [ ] of Cart.' },
        { id: 'b', text: 'Cart needs schemas: [CUSTOM_ELEMENTS_SCHEMA], because app-price-tag is a custom element that Angular cannot check.' },
        { id: 'c', text: 'total is a plain property, so the template cannot read it until it is changed to a signal.' },
      ],
      correct: ['a'],
      explanation: 'A standalone component only knows the components listed in its own imports: [ ]. The import line at the top of the file is not enough.',
    },
    {
      prompt: "يقول الـ console: NG0304: 'app-price-tag' is not a known element. وصفحة Cart لا تعرض شيئًا حيث يجب أن يظهر السعر. ما السبب؟",
      code: `import { Component } from '@angular/core';
import { PriceTag } from './price-tag';

@Component({
  selector: 'app-cart',
  template: \`<app-price-tag [amount]="total" />\`,
})
export class Cart {
  total = 40;
}`,
      choices: [
        { id: 'a', text: 'PriceTag مستورد في أعلى الملف لكنه غير مدرج في imports: [ ] الخاصة بـ Cart.' },
        { id: 'b', text: 'يحتاج Cart إلى schemas: [CUSTOM_ELEMENTS_SCHEMA] لأن app-price-tag عنصر مخصص لا يستطيع Angular فحصه.' },
        { id: 'c', text: 'total خاصية عادية، فلا يستطيع القالب قراءتها إلى أن تُحوَّل إلى signal.' },
      ],
      correct: ['a'],
      explanation: 'المكوّن المستقل لا يعرف إلا المكوّنات المدرجة في imports: [ ] الخاصة به. سطر الاستيراد في أعلى الملف لا يكفي.',
    },
  ),

  'drill-typo-property': entry(
    'drill-typo-property',
    'interpolation',
    {
      prompt: 'The product page shows the price, but the name is blank. There is no error in the console. What is the cause?',
      code: `@Component({
  selector: 'app-product',
  template: \`<h2>{{ nmae }}</h2><p>{{ price }} EGP</p>\`,
})
export class Product {
  name = 'Notebook';
  price = 25;
}`,
      choices: [
        { id: 'a', text: 'The interpolation needs the uppercase pipe, because {{ }} shows a string only after a pipe has formatted it.' },
        { id: 'b', text: 'The template reads nmae, but the class property is name, and Angular shows nothing for an unknown name.' },
        { id: 'c', text: 'name must be declared with the @Input() decorator, because a template can only show decorated properties.' },
      ],
      correct: ['b'],
      explanation: 'A template that reads a name the class does not have shows nothing, and here Angular does not report it. Check the spelling against the class.',
    },
    {
      prompt: 'تعرض صفحة المنتج السعر لكن الاسم فارغ، ولا يظهر أي خطأ في الـ console. ما السبب؟',
      code: `@Component({
  selector: 'app-product',
  template: \`<h2>{{ nmae }}</h2><p>{{ price }} EGP</p>\`,
})
export class Product {
  name = 'Notebook';
  price = 25;
}`,
      choices: [
        { id: 'a', text: 'يحتاج الـ interpolation إلى pipe من نوع uppercase لأن {{ }} لا تعرض نصًا إلا بعد أن تنسّقه pipe.' },
        { id: 'b', text: 'يقرأ القالب nmae بينما خاصية الكلاس اسمها name، ولا يعرض Angular شيئًا لاسم غير موجود.' },
        { id: 'c', text: 'يجب إعلان name بالـ decorator المسمّى @Input() لأن القالب لا يعرض إلا الخصائص المزخرفة.' },
      ],
      correct: ['b'],
      explanation: 'القالب الذي يقرأ اسمًا غير موجود في الكلاس لا يعرض شيئًا، ولا يبلّغ Angular عن ذلك هنا. قارن الإملاء بالكلاس.',
    },
  ),

  'drill-bad-track': entry(
    'drill-bad-track',
    'track',
    {
      prompt: 'Each row has a checkbox that its row component keeps in its own state. After the first item is removed, the checked box is on the wrong item. What is the cause?',
      code: `@for (item of items(); track $index) {
  <app-cart-row [item]="item" (removed)="remove(item.id)" />
}`,
      choices: [
        { id: 'a', text: 'track $index makes Angular recreate every row on each change, so the checkbox is reset on all the rows.' },
        { id: 'b', text: 'The checked state belongs to the item object, and remove(item.id) deletes the wrong object from items().' },
        { id: 'c', text: 'Rows are tracked by position, so after a removal each row component stays at its place and receives the next item.' },
      ],
      correct: ['c'],
      explanation: 'With track $index the identity of a row is its position. Removing an item moves the others up, but the state of each row component stays at its position. Track by item.id instead.',
    },
    {
      prompt: 'لكل صف خانة اختيار يحتفظ بحالتها مكوّن الصف نفسه. بعد حذف العنصر الأول تظهر الخانة المحددة على العنصر الخطأ. ما السبب؟',
      code: `@for (item of items(); track $index) {
  <app-cart-row [item]="item" (removed)="remove(item.id)" />
}`,
      choices: [
        { id: 'a', text: 'يجعل track $index الـ Angular يعيد إنشاء كل صف عند كل تغيير، فتُصفَّر الخانة في كل الصفوف المعروضة.' },
        { id: 'b', text: 'حالة الاختيار تخص كائن العنصر، ويحذف remove(item.id) الكائن الخطأ من items().' },
        { id: 'c', text: 'تُتتبَّع الصفوف بموضعها، فبعد الحذف يبقى كل مكوّن صف في مكانه ويستلم العنصر التالي مع حالته القديمة.' },
      ],
      correct: ['c'],
      explanation: 'مع track $index تكون هوية الصف هي موضعه. حذف عنصر يرفع الباقين، لكن حالة كل مكوّن صف تبقى مع موضعه. تتبّع بـ item.id بدلًا من ذلك.',
    },
  ),

  'drill-required-input': entry(
    'drill-required-input',
    'input',
    {
      prompt: 'The console says: NG0950: Input is required but no value is available yet. The Cart page is blank. What is the cause?',
      code: `@Component({
  selector: 'app-price-tag',
  template: \`<b>{{ amount() }}</b>\`,
})
export class PriceTag {
  amount = input.required<number>();
}

// in the Cart template:
// <app-price-tag />`,
      choices: [
        { id: 'a', text: 'amount must be declared with @Input({ required: true }), because input.required() cannot be read in a template.' },
        { id: 'b', text: 'amount() must be read inside an effect(), because a required input has no value during the first render.' },
        { id: 'c', text: 'The Cart uses the tag without giving a value to the required input, so reading amount() in the template throws NG0950.' },
      ],
      correct: ['c'],
      explanation: 'A required input has no value until the parent sets it. Reading amount() before that throws NG0950. Every parent must pass it.',
    },
    {
      prompt: 'يقول الـ console: NG0950: Input is required but no value is available yet. وصفحة Cart فارغة. ما السبب؟',
      code: `@Component({
  selector: 'app-price-tag',
  template: \`<b>{{ amount() }}</b>\`,
})
export class PriceTag {
  amount = input.required<number>();
}

// in the Cart template:
// <app-price-tag />`,
      choices: [
        { id: 'a', text: 'يجب إعلان amount بـ @Input({ required: true }) لأن input.required() لا يمكن قراءته داخل القالب.' },
        { id: 'b', text: 'يجب قراءة amount() داخل effect() لأن الـ input المطلوب لا قيمة له أثناء أول عرض.' },
        { id: 'c', text: 'يستخدم Cart الوسم دون أن يمنح قيمة للـ input المطلوب، فتفشل قراءة amount() في القالب برمي الخطأ NG0950.' },
      ],
      correct: ['c'],
      explanation: 'لا قيمة للـ input المطلوب حتى يضبطه المكوّن الأب. قراءة amount() قبل ذلك ترمي NG0950. على كل أب أن يمرّرها.',
    },
  ),

  'drill-ngmodel-import': entry(
    'drill-ngmodel-import',
    'template-driven',
    {
      prompt: "The console says: NG0303: Can't bind to 'ngModel' since it isn't a known property of 'input'. Typing does not change coupon. What is the cause?",
      code: `import { Component } from '@angular/core';

@Component({
  selector: 'app-coupon',
  template: \`<input name="coupon" [(ngModel)]="coupon" />\`,
})
export class Coupon {
  coupon = '';
}`,
      choices: [
        { id: 'a', text: 'The component does not list FormsModule in its imports: [ ] array, so ngModel is not known in its template.' },
        { id: 'b', text: 'ngModel works only inside a <form> element, so the bare input needs a parent form before it can be bound.' },
        { id: 'c', text: 'The component needs ReactiveFormsModule in imports: [ ], since [(ngModel)] is the main syntax of reactive forms.' },
      ],
      correct: ['a'],
      explanation: 'ngModel comes from FormsModule. A standalone component must list it in imports: [ ] before its template can use ngModel.',
    },
    {
      prompt: "يقول الـ console: NG0303: Can't bind to 'ngModel' since it isn't a known property of 'input'. والكتابة لا تغيّر coupon. ما السبب؟",
      code: `import { Component } from '@angular/core';

@Component({
  selector: 'app-coupon',
  template: \`<input name="coupon" [(ngModel)]="coupon" />\`,
})
export class Coupon {
  coupon = '';
}`,
      choices: [
        { id: 'a', text: 'لا يدرج المكوّن FormsModule في مصفوفة imports: [ ] الخاصة به، فلا يعرف قالبه الخاص ngModel.' },
        { id: 'b', text: 'لا يعمل ngModel إلا داخل عنصر <form>، فيحتاج الـ input المنفرد إلى form أب قبل أن يُربط.' },
        { id: 'c', text: 'يحتاج المكوّن إلى ReactiveFormsModule في imports: [ ] لأن [(ngModel)] هي صيغة النماذج التفاعلية.' },
      ],
      correct: ['a'],
      explanation: 'ngModel يأتي من FormsModule. على المكوّن المستقل أن يدرجه في imports: [ ] قبل أن يستخدمه قالبه.',
    },
  ),

  'drill-wrong-route': entry(
    'drill-wrong-route',
    'basics',
    {
      prompt: "Clicking Orders in the menu shows: NG04002: Cannot match any routes. URL Segment: 'order'. What is the cause?",
      code: `export const routes: Routes = [
  { path: '', component: Shop },
  { path: 'orders', component: Orders },
];

// in the menu:
// <a routerLink="/order">Orders</a>`,
      choices: [
        { id: 'a', text: 'The Orders component is missing from the imports: [ ] of the menu, so the link cannot create the page.' },
        { id: 'b', text: 'The link points to /order, but the route path is orders, and the router matches paths exactly, letter by letter.' },
        { id: 'c', text: 'The route with an empty path matches every URL first, so it must be moved after the orders route.' },
      ],
      correct: ['b'],
      explanation: 'The router compares the link with the route paths exactly. order does not match orders, so it finds no route.',
    },
    {
      prompt: "الضغط على Orders في القائمة يعرض: NG04002: Cannot match any routes. URL Segment: 'order'. ما السبب؟",
      code: `export const routes: Routes = [
  { path: '', component: Shop },
  { path: 'orders', component: Orders },
];

// in the menu:
// <a routerLink="/order">Orders</a>`,
      choices: [
        { id: 'a', text: 'مكوّن Orders غير موجود في imports: [ ] الخاصة بالقائمة، فلا يستطيع الرابط إنشاء الصفحة.' },
        { id: 'b', text: 'يشير الرابط إلى /order بينما مسار الـ route هو orders، ويطابق الـ router المسارات مطابقة تامة.' },
        { id: 'c', text: 'يطابق الـ route ذو المسار الفارغ كل عنوان أولًا، فيجب نقله بعد الـ route الخاص بـ orders.' },
      ],
      correct: ['b'],
      explanation: 'يقارن الـ router الرابط بمسارات الـ routes مقارنة تامة. order لا يطابق orders، فلا يجد route.',
    },
  ),

  'drill-mutated-signal': entry(
    'drill-mutated-signal',
    'basics',
    {
      prompt: 'Pressing Add item in the cart does nothing on the screen, and there is no error. What is the cause?',
      code: `export class Cart {
  items = signal<string[]>(['Notebook']);

  addItem() {
    this.items().push('Pen');
  }
}`,
      choices: [
        { id: 'a', text: 'A signal can only hold primitive values, so an array must be kept in a plain property or in a computed().' },
        { id: 'b', text: 'push() changes the array in place, so the signal never learns that its value changed.' },
        { id: 'c', text: 'The change runs outside the NgZone, so the screen needs ChangeDetectorRef.detectChanges() after push().' },
      ],
      correct: ['b'],
      explanation: 'A signal notices a change only when it is given a new value. Use items.update((list) => [...list, "Pen"]) so that the signal gets a new array.',
    },
    {
      prompt: 'الضغط على Add item في السلة لا يغيّر شيئًا على الشاشة، ولا يظهر خطأ. ما السبب؟',
      code: `export class Cart {
  items = signal<string[]>(['Notebook']);

  addItem() {
    this.items().push('Pen');
  }
}`,
      choices: [
        { id: 'a', text: 'لا يحمل الـ signal إلا القيم البسيطة، فيجب حفظ المصفوفة في خاصية عادية أو في computed().' },
        { id: 'b', text: 'يغيّر push() المصفوفة في مكانها، فلا يعرف الـ signal أن قيمته تغيّرت.' },
        { id: 'c', text: 'يجري التغيير خارج NgZone، فتحتاج الشاشة إلى ChangeDetectorRef.detectChanges() بعد push().' },
      ],
      correct: ['b'],
      explanation: 'لا يلاحظ الـ signal التغيير إلا حين تُعطيه قيمة جديدة. استخدم items.update((list) => [...list, "Pen"]) ليحصل على مصفوفة جديدة.',
    },
  ),

  'drill-leak': entry(
    'drill-leak',
    'memory-leaks',
    {
      prompt: 'The Orders page reloads its data every 5 seconds. After the user opens the page three times, it reloads three times every 5 seconds. What is the cause?',
      code: `export class Orders {
  constructor() {
    interval(5000).subscribe(() => this.reload());
  }

  reload() {
    /* fetch the orders */
  }
}`,
      choices: [
        { id: 'a', text: 'The timer must be started in ngOnInit() instead of the constructor, because the constructor runs only once per route.' },
        { id: 'b', text: 'reload() is called with the wrong this, so it must be written as an arrow function to reach the component.' },
        { id: 'c', text: 'Nothing ends the subscription to interval(), so each old Orders keeps running and reloading after it is destroyed.' },
      ],
      correct: ['c'],
      explanation: 'A new component is created on every visit, and each one starts a subscription that never ends. Add takeUntilDestroyed() to the pipe so that it ends with the component.',
    },
    {
      prompt: 'تعيد صفحة Orders تحميل بياناتها كل 5 ثوانٍ. وبعد أن يفتح المستخدم الصفحة ثلاث مرات تعيد التحميل ثلاث مرات كل 5 ثوانٍ. ما السبب؟',
      code: `export class Orders {
  constructor() {
    interval(5000).subscribe(() => this.reload());
  }

  reload() {
    /* fetch the orders */
  }
}`,
      choices: [
        { id: 'a', text: 'يجب بدء المؤقت في ngOnInit() بدلًا من constructor لأن constructor يعمل مرة واحدة فقط لكل route.' },
        { id: 'b', text: 'يُستدعى reload() بقيمة this خاطئة، فيجب كتابته على هيئة arrow function ليصل إلى المكوّن.' },
        { id: 'c', text: 'لا شيء ينهي الاشتراك في interval()، فيواصل كل Orders قديم عمله وإعادة التحميل بعد هدمه تمامًا.' },
      ],
      correct: ['c'],
      explanation: 'يُنشأ مكوّن جديد في كل زيارة، ويبدأ كل واحد اشتراكًا لا ينتهي. أضف takeUntilDestroyed() إلى الـ pipe لينتهي الاشتراك مع المكوّن.',
    },
  ),

  'drill-no-provider': entry(
    'drill-no-provider',
    'service',
    {
      prompt: 'The app fails with: NG0201: No provider found for `ReportService`. Source: Environment Injector. What is the cause?',
      code: `@Injectable()
export class ReportService {
  load() {
    return ['Q1', 'Q2'];
  }
}

@Component({ selector: 'app-reports', template: \`...\` })
export class Reports {
  private reports = inject(ReportService);
}`,
      choices: [
        { id: 'a', text: 'ReportService has @Injectable() with no providedIn, and no component lists it in providers, so nothing can create it.' },
        { id: 'b', text: 'inject() can only be used in a constructor, so the field initializer in Reports runs too early for ReportService.' },
        { id: 'c', text: 'ReportService must be added to the imports: [ ] of Reports, the same way a standalone component is.' },
      ],
      correct: ['a'],
      explanation: 'A class marked @Injectable() with no options is not provided anywhere. Add providedIn: "root" for one shared instance, or list it in providers.',
    },
    {
      prompt: 'يفشل التطبيق بالرسالة: NG0201: No provider found for `ReportService`. Source: Environment Injector. ما السبب؟',
      code: `@Injectable()
export class ReportService {
  load() {
    return ['Q1', 'Q2'];
  }
}

@Component({ selector: 'app-reports', template: \`...\` })
export class Reports {
  private reports = inject(ReportService);
}`,
      choices: [
        { id: 'a', text: 'لدى ReportService الـ @Injectable() بلا providedIn، ولا يدرجه أي مكوّن في providers، فلا يستطيع أحد إنشاءه.' },
        { id: 'b', text: 'لا يعمل inject() إلا داخل constructor، فيعمل مُهيِّئ الحقل في Reports مبكرًا جدًا على ReportService.' },
        { id: 'c', text: 'يجب إضافة ReportService إلى imports: [ ] الخاصة بـ Reports، كما يُفعل مع المكوّن المستقل.' },
      ],
      correct: ['a'],
      explanation: 'الكلاس المعلَّم بـ @Injectable() بلا خيارات غير موفَّر في أي مكان. أضف providedIn: "root" لنسخة مشتركة واحدة، أو أدرجه في providers.',
    },
  ),

  'drill-two-stores': entry(
    'drill-two-stores',
    'scope',
    {
      prompt: 'The badge in the menu says 0 items, while the cart list shows 3 items. Both use CartService. What is the cause?',
      code: `@Injectable({ providedIn: 'root' })
export class CartService {
  items = signal<string[]>([]);
}

@Component({
  selector: 'app-cart-list',
  providers: [CartService],
  template: \`...\`,
})
export class CartList {
  cart = inject(CartService);
}

@Component({ selector: 'app-badge', template: \`...\` })
export class Badge {
  cart = inject(CartService);
}`,
      choices: [
        { id: 'a', text: 'Badge must receive the count with input() from CartList, since two components can never share one signal.' },
        { id: 'b', text: 'providers: [CartService] gives CartList a second instance, so the two components use different stores.' },
        { id: 'c', text: 'A service with providedIn: root is created again for each component that calls inject(CartService).' },
      ],
      correct: ['b'],
      explanation: 'A service listed in a component\'s providers gets a new instance for that component. Remove it from providers so that both use the root instance.',
    },
    {
      prompt: 'تقول الشارة في القائمة 0 عناصر، بينما تعرض قائمة السلة 3 عناصر. كلاهما يستخدم CartService. ما السبب؟',
      code: `@Injectable({ providedIn: 'root' })
export class CartService {
  items = signal<string[]>([]);
}

@Component({
  selector: 'app-cart-list',
  providers: [CartService],
  template: \`...\`,
})
export class CartList {
  cart = inject(CartService);
}

@Component({ selector: 'app-badge', template: \`...\` })
export class Badge {
  cart = inject(CartService);
}`,
      choices: [
        { id: 'a', text: 'يجب أن تتلقى Badge العدد عبر input() من CartList لأن مكوّنين لا يستطيعان أبدًا مشاركة signal واحد.' },
        { id: 'b', text: 'يمنح providers: [CartService] المكوّن CartList نسخة ثانية، فيستخدم المكوّنان storeين مختلفين.' },
        { id: 'c', text: 'تُنشأ الخدمة ذات providedIn: root من جديد لكل مكوّن يستدعي inject(CartService).' },
      ],
      correct: ['b'],
      explanation: 'الخدمة المدرجة في providers الخاصة بمكوّن تحصل على نسخة جديدة لذلك المكوّن. احذفها من providers ليستخدم المكوّنان نسخة الـ root.',
    },
  ),

  'drill-inject-outside': entry(
    'drill-inject-outside',
    'basics',
    {
      prompt: 'Clicking Pay shows: NG0203: The `OrderService` token injection failed. `inject()` function must be called from an injection context. The page itself loads fine. What is the cause?',
      code: `export class Checkout {
  pay() {
    const orders = inject(OrderService);
    orders.send();
  }
}`,
      choices: [
        { id: 'a', text: 'OrderService is not provided in root, so inject() fails once it is called after the page has loaded.' },
        { id: 'b', text: 'inject() inside a method needs the runInInjectionContext() helper to be imported before it can find OrderService.' },
        { id: 'c', text: 'inject() runs on click, after Angular has created the component, so there is no injection context.' },
      ],
      correct: ['c'],
      explanation: 'inject() only works while Angular creates the class: in a field, the constructor or a factory. Store the service in a field and use it in pay().',
    },
    {
      prompt: 'الضغط على Pay يعرض: NG0203: The `OrderService` token injection failed. `inject()` function must be called from an injection context. بينما تُحمَّل الصفحة نفسها بشكل سليم. ما السبب؟',
      code: `export class Checkout {
  pay() {
    const orders = inject(OrderService);
    orders.send();
  }
}`,
      choices: [
        { id: 'a', text: 'لا تُوفَّر OrderService في root، فيفشل inject() حين يُستدعى بعد تحميل الصفحة.' },
        { id: 'b', text: 'يحتاج inject() داخل دالة إلى استيراد runInInjectionContext() قبل أن يجد OrderService.' },
        { id: 'c', text: 'يعمل inject() عند النقر بعد إنشاء المكوّن، فلا يوجد injection context.' },
      ],
      correct: ['c'],
      explanation: 'لا يعمل inject() إلا أثناء إنشاء Angular للكلاس: في حقل أو constructor أو factory. احفظ الخدمة في حقل واستخدمها في pay().',
    },
  ),

  'drill-http-error': entry(
    'drill-http-error',
    'states',
    {
      prompt: 'The server answers 404, and the Orders page keeps showing Loading… forever. What is the cause?',
      code: `this.http.get<Order[]>('/api/orders').subscribe((orders) => {
  this.orders.set(orders);
  this.loading.set(false);
});`,
      choices: [
        { id: 'a', text: 'Nothing handles the error, so after a failure the code that sets loading back to false never runs.' },
        { id: 'b', text: 'get() retries a failed request again and again, so the success callback never runs and loading stays true.' },
        { id: 'c', text: 'subscribe() must be called inside ngOnInit, otherwise a 404 response is dropped before it reaches the callback.' },
      ],
      correct: ['a'],
      explanation: 'A 404 skips the success callback. Add an error handler (or catchError) that sets loading to false and shows a message.',
    },
    {
      prompt: 'يجيب الخادم بـ 404، وتظل صفحة Orders تعرض Loading… إلى الأبد. ما السبب؟',
      code: `this.http.get<Order[]>('/api/orders').subscribe((orders) => {
  this.orders.set(orders);
  this.loading.set(false);
});`,
      choices: [
        { id: 'a', text: 'لا شيء يعالج الخطأ، فبعد الفشل لا يعمل الكود الذي يعيد loading إلى false.' },
        { id: 'b', text: 'يعيد get() الطلب الفاشل مرة بعد مرة، فلا تعمل دالة النجاح أبدًا ويظل loading على true.' },
        { id: 'c', text: 'يجب استدعاء subscribe() داخل ngOnInit وإلا سقطت استجابة 404 قبل أن تصل إلى الدالة.' },
      ],
      correct: ['a'],
      explanation: 'الخطأ 404 يتخطى دالة النجاح. أضف معالج error (أو catchError) يعيد loading إلى false ويعرض رسالة.',
    },
  ),
};

export function drillQuestion(id: string, lang: 'en' | 'ar'): QuizQuestion | undefined {
  return DRILL_QUESTIONS[id]?.[lang];
}
