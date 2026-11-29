import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeOutputComponent } from '../../shared/code-output.component';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { PredictChallenge, PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import { TemplateToolsComponent } from './template-tools.component';
import { ItemListDemoComponent } from './template-tools-demos';

/** Shared chrome labels for widgets inside this Arabic lesson. */
const UI = {
  remember: 'تذكّر',
  recapAria: 'ملخص',
  knowledgeEyebrow: 'تحقق من فهمك',
  knowledgeHeading: 'أسئلة سريعة',
  knowledgeLead: 'فكّر في كل إجابة قبل أن تكشفها.',
  qPrefix: 'س: ',
  aPrefix: 'ج:',
  mistakeEyebrow: 'خطأ شائع',
  avoid: 'تجنّب',
  doThis: 'افعل هذا',
  mistakeAria: 'خطأ شائع: ',
  checkAnswer: 'تحقّق من إجابتي',
  tryAgain: 'حاول مرة أخرى',
  correct: 'صحيح.',
  notQuite: 'ليس تمامًا.',
  pickFirst: 'اختر إجابة أولًا.',
  code: 'الكود',
  sees: 'ما يراه المستخدم',
  frame: 'النتيجة في المتصفح',
  groupWith: 'جمّع بـ',
  drawTemplate: 'ارسم الـ template',
  stopDrawing: 'توقّف عن رسمه',
  notDrawn: 'الـ template لم يُرسَم بعد.',
  oneLess: 'أقل بواحد',
  oneMore: 'أكثر بواحد',
  itemLook: 'مظهر العنصر',
  plain: 'عادي',
  fancy: 'مزخرف',
} as const;

/**
 * Arabic body for Template Tools. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CodeOutputComponent,
    CommonMistakeComponent,
    ItemListDemoComponent,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    NgTemplateOutlet,
    PageHeaderComponent,
    PredictOutputComponent,
    RecapComponent,
  ],
  template: `
    <app-lesson-player [topicId]="'template-tools'" [section]="section()">
      <ng-template appLessonSection="container">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="أدوات القالب" illustration="template-tools">
            أدوات صغيرة تجعل الـ templates أنظف وتتيح إعادة استخدام الـ markup.
            <code class="text-gold-300" dir="ltr">ng-container</code> يجمّع بلا إضافة HTML،
            و<code class="text-gold-300" dir="ltr">ng-template</code> يخزّن قطعة markup لوقت لاحق،
            و<code class="text-gold-300" dir="ltr">&#64;let</code> يحفظ قيمة،
            و<code class="text-gold-300" dir="ltr">ngTemplateOutlet</code> يرسم template مخزَّنًا حيث تريد.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="عناصر الغلاف الزائدة تغيّر الصفحة">
            <p class="mt-2 text-sm text-stone-400">
              أحيانًا تحتاج تجميع عناصر لتطبيق توجيهة واحدة عليها، لكن
              <code class="text-gold-300" dir="ltr">&lt;div&gt;</code> غلافًا يكسر التخطيط، أو لا يُسمح به أصلًا
              (مثل <code class="text-gold-300" dir="ltr">&lt;div&gt;</code> داخل
              <code class="text-gold-300" dir="ltr">&lt;ul&gt;</code> أو جدول — HTML غير صالح).
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="2 · شاهد" heading="مجموعة بلا عنصر غلاف">
            <p class="mt-2 text-sm text-stone-400">
              الصف أدناه يباعد أبناءه المباشرين بفجوة. بدّل المفتاح وراقب B وC: داخل
              <code class="text-gold-300" dir="ltr">&lt;div&gt;</code> يصبحان ابنًا واحدًا وتختفي الفجوة بينهما.
            </p>
            <div class="mt-3 flex gap-2" role="group" [attr.aria-label]="ui.groupWith">
              <button type="button" [attr.aria-pressed]="useContainer()" (click)="useContainer.set(true)"
                      class="min-h-11 rounded-xl border px-4 text-sm font-semibold transition"
                      [class]="useContainer() ? 'border-gold-400 bg-gold-500/15 text-gold-200' : 'border-stone-700 text-stone-300 hover:bg-stone-800'">
                <code dir="ltr">ng-container</code>
              </button>
              <button type="button" [attr.aria-pressed]="!useContainer()" (click)="useContainer.set(false)"
                      class="min-h-11 rounded-xl border px-4 text-sm font-semibold transition"
                      [class]="!useContainer() ? 'border-gold-400 bg-gold-500/15 text-gold-200' : 'border-stone-700 text-stone-300 hover:bg-stone-800'">
                <code dir="ltr">div</code>
              </button>
            </div>
            <app-code-output
              class="mt-4 block"
              [code]="containerCode"
              caption="ng-container لا يضيف شيئًا إلى الصفحة. أبناؤه يصبحون أبناء مباشرين للصف."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              <div class="flex gap-6 rounded-lg bg-stone-900 p-3 text-sm text-stone-100" dir="ltr">
                <span class="rounded bg-stone-700 px-2 py-1">A</span>
                @if (useContainer()) {
                  <ng-container>
                    <span class="rounded bg-gold-500/30 px-2 py-1">B</span>
                    <span class="rounded bg-gold-500/30 px-2 py-1">C</span>
                  </ng-container>
                } @else {
                  <div>
                    <span class="rounded bg-gold-500/30 px-2 py-1">B</span>
                    <span class="rounded bg-gold-500/30 px-2 py-1">C</span>
                  </div>
                }
              </div>
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="معلومة مفيدة" heading="هل أحتاجه مع &#64;if و&#64;for؟">
            <p class="mt-2 text-sm text-stone-400">
              لا. كتل <code class="text-gold-300" dir="ltr">&#64;if</code> و<code class="text-gold-300" dir="ltr">&#64;for</code>
              ليست عناصر، فلا تضيف غلافًا أبدًا. استخدم
              <code class="text-gold-300" dir="ltr">ng-container</code>
              عندما تحتاج تعليق توجيهة على مجموعة، وغالبًا
              <code class="text-gold-300" dir="ltr">ngTemplateOutlet</code> التي ستراها بعد قليل.
            </p>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapContainer" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="template">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الفكرة" heading="الـ template وصفة، لا طبقًا جاهزًا">
            <p class="mt-2 text-sm text-stone-400">
              الـ markup داخل <code class="text-gold-300" dir="ltr">&lt;ng-template&gt;</code> لا يظهر.
              Angular يبقيه وصفة حتى يطلبه شيء للرسم. سمِّه بـ
              <code class="text-gold-300" dir="ltr">#greeting</code> حتى تشير إليه لاحقًا.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="شاهد" heading="لا يظهر شيء حتى ترسمه">
            <div class="mt-3">
              <button type="button" (click)="drawn.set(!drawn())" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">
                {{ drawn() ? ui.stopDrawing : ui.drawTemplate }}
              </button>
            </div>
            <app-code-output
              class="mt-4 block"
              [code]="templateCode"
              caption="الـ template موجود من البداية، لكنه يظهر فقط حيث يرسمه outlet."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              <ng-template #greeting let-name>
                <p class="rounded-lg bg-stone-800 px-3 py-2 text-stone-100" dir="ltr">Hello, <strong class="text-gold-300">{{ name }}</strong>!</p>
              </ng-template>
              @if (drawn()) {
                <ng-container [ngTemplateOutlet]="greeting" [ngTemplateOutletContext]="{ $implicit: 'Ada' }" />
              } @else {
                <p class="text-sm text-stone-500">{{ ui.notDrawn }}</p>
              }
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="اقرأها" heading="let-name و$implicit">
            <p class="mt-2 text-sm text-stone-400">
              يمكن أن يستقبل الـ template قيمًا.
              <code class="text-gold-300" dir="ltr">let-name</code> يأخذ القيمة الافتراضية للسياق، واسمها
              <code class="text-gold-300" dir="ltr">$implicit</code>.
              و<code class="text-gold-300" dir="ltr">let-i="index"</code> يأخذ قيمة بمفتاحها بدلًا من ذلك.
            </p>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapTemplate" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="let">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="المشكلة" heading="الحساب نفسه، مكتوب مرة بعد مرة">
            <p class="mt-2 text-sm text-stone-400">
              إن احتاج الـ template إلى <code class="text-gold-300" dir="ltr">price() * qty()</code> في ثلاثة مواضع، تكرّره، وأي تغيير صغير يجب أن يُجرى ثلاث مرات.
              <code class="text-gold-300" dir="ltr">&#64;let</code> يحسب القيمة مرة ويعطيها اسمًا.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="شاهد" heading="غيّر الكمية">
            <div class="mt-3 flex items-center gap-3">
              <button type="button" [attr.aria-label]="ui.oneLess" (click)="qty.update(n => Math.max(1, n - 1))" class="grid h-11 w-11 place-items-center rounded-xl border border-stone-600 text-stone-100 hover:bg-stone-800">−</button>
              <strong class="min-w-8 text-center text-stone-100" dir="ltr">{{ qty() }}</strong>
              <button type="button" [attr.aria-label]="ui.oneMore" (click)="qty.update(n => n + 1)" class="grid h-11 w-11 place-items-center rounded-xl border border-stone-600 text-stone-100 hover:bg-stone-800">+</button>
            </div>
            <app-code-output
              class="mt-4 block"
              [code]="letCode"
              caption="يُحسب total مرة واحدة، ثم يُقرأ مرتين."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              @let total = price * qty();
              <p class="text-sm text-stone-300">السعر: <strong class="text-stone-100" dir="ltr">{{ price }}</strong> × <span dir="ltr">{{ qty() }}</span></p>
              <p class="text-sm text-stone-300">الإجمالي: <strong class="text-gold-300" dir="ltr">{{ total }}</strong></p>
              <p class="text-sm text-stone-400">{{ total >= 100 ? 'توصيل مجاني' : 'أضف ' + (100 - total) + ' للتوصيل المجاني' }}</p>
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="القواعد" heading="أين يُستخدم متغيّر &#64;let">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>هو <strong class="text-stone-100">للقراءة فقط</strong>. لا يمكنك إسناد قيمة إليه لاحقًا.</li>
              <li>تستخدمه فقط <strong class="text-stone-100">بعد</strong> سطر التصريح، في نفس الـ template أو في واحد متداخل داخله.</li>
              <li>مفيد لفك signal مرة واحدة: <code class="text-gold-300" dir="ltr">&#64;let user = currentUser();</code></li>
            </ul>
          </app-lesson-card>

          <app-common-mistake
            class="mt-5"
            title="محاولة تغيير متغيّر &#64;let"
            [wrong]="mistakeLetWrong"
            [right]="mistakeLetRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            <code class="text-gold-300" dir="ltr">&#64;let</code> اسم لقيمة محسوبة، لا حقل.
            لتغيير شيء، غيّر الـ signal أو الحقل الذي جاءت منه.
          </app-common-mistake>

          <app-recap class="mt-5" [items]="recapLet" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="outlet">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الأداة" heading="ارسم template في المكان الذي تختاره">
            <p class="mt-2 text-sm text-stone-400">
              <code class="text-gold-300" dir="ltr">ngTemplateOutlet</code> يرسم template في ذلك الموضع،
              و<code class="text-gold-300" dir="ltr">ngTemplateOutletContext</code> يمرّر إليه قيمًا.
              أفضل استخدام: component يدع <em>مستدعيه</em> يقرّر كيف يبدو كل عنصر.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="شاهد" heading="قائمة واحدة، مظهران">
            <div class="mt-3 flex gap-2" role="group" [attr.aria-label]="ui.itemLook">
              <button type="button" [attr.aria-pressed]="look() === 'plain'" (click)="look.set('plain')"
                      class="min-h-11 rounded-xl border px-4 text-sm font-semibold transition"
                      [class]="look() === 'plain' ? 'border-gold-400 bg-gold-500/15 text-gold-200' : 'border-stone-700 text-stone-300 hover:bg-stone-800'">{{ ui.plain }}</button>
              <button type="button" [attr.aria-pressed]="look() === 'fancy'" (click)="look.set('fancy')"
                      class="min-h-11 rounded-xl border px-4 text-sm font-semibold transition"
                      [class]="look() === 'fancy' ? 'border-gold-400 bg-gold-500/15 text-gold-200' : 'border-stone-700 text-stone-300 hover:bg-stone-800'">{{ ui.fancy }}</button>
            </div>
            <ng-template #plainItem let-item><span class="text-sm text-stone-200"><bdi>{{ item }}</bdi></span></ng-template>
            <ng-template #fancyItem let-item let-i="index">
              <span class="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-500/10 px-3 py-1 text-sm text-gold-200">
                <span class="grid h-5 w-5 place-items-center rounded-full bg-gold-400 text-[11px] font-bold text-stone-950" dir="ltr">{{ i + 1 }}</span><bdi>{{ item }}</bdi>
              </span>
            </ng-template>
            <app-code-output
              class="mt-4 block"
              [code]="outletCode"
              caption="مكوّن القائمة لا يتغيّر. المستدعي يمرّر template مختلفًا."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              <app-item-list-demo [items]="movies" [itemTemplate]="look() === 'fancy' ? fancyItem : plainItem" />
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="ماذا يظهر؟">
            <app-predict-output
              [challenge]="outletChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapOutlet" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="try-it">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="جرّب" heading="جدول سلة يستخدم الأدوات الأربع">
            <p class="mt-2 text-sm text-stone-400">
              غيّر كمية. كل صف يُرسَم من template واحد عبر outlet داخل
              <code class="text-gold-300" dir="ltr">ng-container</code>، فلا يدخل عنصر زائد بين صفوف الجدول وخلاياه.
              الإجمالي الكلي هو <code class="text-gold-300" dir="ltr">&#64;let</code>.
            </p>
            <ng-template #row let-line>
              <td class="px-3 py-2 text-stone-200"><bdi>{{ line.name }}</bdi></td>
              <td class="px-3 py-2 text-stone-400" dir="ltr">{{ line.price }}</td>
              <td class="px-3 py-2">
                <label class="sr-only" [for]="'qty-ar-' + line.id">كمية {{ line.name }}</label>
                <input [id]="'qty-ar-' + line.id" type="number" min="0" [value]="line.qty" (input)="setQty(line.id, $any($event.target).valueAsNumber)"
                       class="w-16 rounded-lg border border-stone-600 bg-stone-800 px-2 py-1 text-stone-100 focus:border-gold-400 focus:outline-none" dir="ltr" />
              </td>
              <td class="px-3 py-2 text-end text-gold-300" dir="ltr">{{ line.price * line.qty }}</td>
            </ng-template>
            <div class="mt-4 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr>
                    <th class="px-3 py-2 font-semibold">الصنف</th>
                    <th class="px-3 py-2 font-semibold">السعر</th>
                    <th class="px-3 py-2 font-semibold">الكمية</th>
                    <th class="px-3 py-2 text-end font-semibold">إجمالي الصف</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-stone-800">
                  @for (line of cart(); track line.id) {
                    <tr><ng-container [ngTemplateOutlet]="row" [ngTemplateOutletContext]="{ $implicit: line }" /></tr>
                  }
                </tbody>
                @let total = grandTotal();
                <tfoot class="bg-stone-900">
                  <tr>
                    <td class="px-3 py-2 font-semibold text-stone-200" colspan="3">الإجمالي الكلي</td>
                    <td class="px-3 py-2 text-end font-bold text-gold-300" dir="ltr">{{ total }}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapTry" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
          <app-knowledge-check
            [items]="checkItems"
            [eyebrow]="ui.knowledgeEyebrow"
            [heading]="ui.knowledgeHeading"
            [lead]="ui.knowledgeLead"
            [questionPrefix]="ui.qPrefix"
            [answerPrefix]="ui.aPrefix"
          />
        </section>
      </ng-template>
    </app-lesson-player>
  `,
})
export class TemplateToolsArComponent extends TemplateToolsComponent {
  protected readonly ui = UI;

  protected override readonly movies = ['قلعة في السماء', 'جاري توتورو', 'الرحلة المدهشة'];

  protected override readonly cart = signal([
    { id: 1, name: 'دفتر', price: 12, qty: 2 },
    { id: 2, name: 'طقم أقلام', price: 8, qty: 1 },
    { id: 3, name: 'حقيبة ظهر', price: 40, qty: 1 },
  ]);

  protected override readonly outletChallenge: PredictChallenge = {
    question: 'أُعلن template بـ ng-template لكن لا شيء يرسمه. ماذا تعرض الصفحة؟',
    code: '<ng-template #hello><p>Hello</p></ng-template>',
    options: [
      { id: 'a', text: 'Hello' },
      { id: 'b', text: 'خطأ' },
      { id: 'c', text: 'لا شيء: الـ template مجرد وصفة' },
      { id: 'd', text: 'فقرة فارغة' },
    ],
    correct: 'c',
    explanation:
      'الـ template لا يفعل شيئًا وحده. يظهر فقط حيث يرسمه outlet، أو توجيهة مثل ngIf القديمة.',
  };

  protected override readonly recapContainer = [
    'ng-container يجمّع العناصر ولا يترك HTML خلفه.',
    'استخدمه لتعليق توجيهة مثل ngTemplateOutlet على مجموعة.',
    '@if و@for لا يضيفان غلافًا، فلا تحتاجانه.',
  ];
  protected override readonly recapTemplate = [
    'ng-template وصفة لا تُعرض حتى يرسمها شيء.',
    'سمِّه بـ #name واقرأ القيم بـ let-name.',
    'قيمة السياق الافتراضية اسمها $implicit.',
  ];
  protected override readonly recapLet = [
    '@let يحسب قيمة مرة ويعطيها اسمًا.',
    'للقراءة فقط ومتاح فقط بعد تصريحه.',
    'مفيد لفك signal مرة واحدة.',
  ];
  protected override readonly recapOutlet = [
    'ngTemplateOutlet يرسم template حيث تضعه.',
    'ngTemplateOutletContext يمرّر القيم إليه.',
    'مرّر template إلى component ليختار مستدعيه كيف تبدو العناصر.',
  ];
  protected override readonly recapTry = [
    'template واحد رسم كل الصفوف، فالـ markup كُتب مرة واحدة.',
    'ng-container أبقى الجدول صالحًا، بلا عنصر زائد في الصف.',
    'الوجهة التالية: التواصل بين الـ components.',
  ];

  protected override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'لماذا تستخدم ng-container بدل div؟',
      answer:
        'يجمّع العناصر من غير إضافة عنصر إلى الصفحة، فلا يغيّر التخطيط ولا يكسر بُنى مثل القوائم والجداول.',
    },
    {
      question: 'ما الفرق بين ng-template وng-container؟',
      answer:
        'ng-container يُرسَم فورًا لكنه لا يترك عنصرًا. ng-template لا يُرسَم أصلًا حتى يطلبه شيء مثل outlet.',
    },
    {
      question: 'ما متغيّر @let؟',
      answer:
        'اسم للقراءة فقط لقيمة حُسبت في الـ template. تستخدمه بعد تصريحه، في نفس الـ template أو في واحد متداخل.',
    },
  ];
}
