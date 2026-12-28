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
        { id: 'a', text: 'PriceTag is imported in the file, but it is not listed in the imports: [ ] of Cart.' },
        { id: 'b', text: 'The selector of a component must start with ng-, not app-.' },
        { id: 'c', text: 'total must be a signal, so that the template can read it.' },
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
        { id: 'a', text: 'PriceTag مستورد في الملف لكنه غير مدرج في imports: [ ] الخاصة بـ Cart.' },
        { id: 'b', text: 'يجب أن يبدأ selector المكوّن بـ ng- وليس app-.' },
        { id: 'c', text: 'يجب أن تكون total من نوع signal ليتمكن القالب من قراءتها.' },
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
        { id: 'a', text: 'The template needs a pipe to show a string.' },
        { id: 'b', text: 'The template reads nmae, but the class property is name.' },
        { id: 'c', text: 'Properties of a component must be private to be shown.' },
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
        { id: 'a', text: 'يحتاج القالب إلى pipe لعرض نص.' },
        { id: 'b', text: 'يقرأ القالب nmae بينما خاصية الكلاس اسمها name.' },
        { id: 'c', text: 'يجب أن تكون خصائص المكوّن private كي تُعرض.' },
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
        { id: 'a', text: 'The rows must be wrapped in an @if.' },
        { id: 'b', text: 'remove() must be called from ngOnDestroy.' },
        { id: 'c', text: 'The rows are tracked by position, so each row component stays at its place and receives the next item.' },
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
        { id: 'a', text: 'يجب لفّ الصفوف داخل @if.' },
        { id: 'b', text: 'يجب استدعاء remove() من ngOnDestroy.' },
        { id: 'c', text: 'تُتتبَّع الصفوف بموضعها، فيبقى كل مكوّن صف في مكانه ويستلم العنصر التالي.' },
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
        { id: 'a', text: 'amount must be changed to a plain property.' },
        { id: 'b', text: 'The Cart must import the input function.' },
        { id: 'c', text: 'The Cart uses the tag without giving a value to the required input.' },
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
        { id: 'a', text: 'يجب تحويل amount إلى خاصية عادية.' },
        { id: 'b', text: 'يجب أن يستورد Cart الدالة input.' },
        { id: 'c', text: 'يستخدم Cart الوسم دون أن يمنح قيمة للـ input المطلوب.' },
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
        { id: 'a', text: 'The component does not import FormsModule, so ngModel is not known in its template.' },
        { id: 'b', text: 'ngModel can only be used inside a <form> tag.' },
        { id: 'c', text: 'The coupon property must be a signal.' },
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
        { id: 'a', text: 'لا يستورد المكوّن FormsModule، فلا يعرف قالبه ngModel.' },
        { id: 'b', text: 'لا يعمل ngModel إلا داخل وسم <form>.' },
        { id: 'c', text: 'يجب أن تكون الخاصية coupon من نوع signal.' },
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
        { id: 'a', text: 'The Orders component is missing from the imports: [ ] of the menu.' },
        { id: 'b', text: 'The link points to /order, but the route path is orders.' },
        { id: 'c', text: 'A route with an empty path must come last.' },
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
        { id: 'a', text: 'مكوّن Orders غير موجود في imports: [ ] الخاصة بالقائمة.' },
        { id: 'b', text: 'يشير الرابط إلى /order بينما مسار الـ route هو orders.' },
        { id: 'c', text: 'يجب أن يأتي الـ route ذو المسار الفارغ في الأخير.' },
      ],
      correct: ['b'],
      explanation: 'يقارن الـ router الرابط بمسارات الـ routes مقارنة تامة. order لا يطابق orders، فلا يجد route.',
    },
  ),
};

export function drillQuestion(id: string, lang: 'en' | 'ar'): QuizQuestion | undefined {
  return DRILL_QUESTIONS[id]?.[lang];
}
