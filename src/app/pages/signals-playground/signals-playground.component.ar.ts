import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CodeOutputComponent } from '../../shared/code-output.component';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { FlowDiagramComponent } from '../../shared/flow-diagram.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { OrderStepsComponent } from '../../shared/order-steps.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import type { PredictChallenge } from '../../shared/predict-output.component';
import { PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import { SignalOrObservableComponent } from '../../shared/signal-or-observable.component';
import { SIGNAL_OR_OBSERVABLE_AR } from '../../shared/signal-or-observable.copy';
import { ComputedCacheDemoComponent } from './computed-cache-demo.component';
import { InteropDemoComponent } from './interop-demo.component';
import { SignalsPlaygroundComponent } from './signals-playground.component';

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
  checkOrder: 'تحقّق من الترتيب',
  startOver: 'ابدأ من جديد',
  orderHelped: 'رتّبنا خطوة واحدة لك. رتّب الباقي.',
  rightOrder: 'هذا هو الترتيب الصحيح.',
  partialOrder: '{{right}} من {{total}} خطوات في مكانها الصحيح.',
  partialHint: 'الخضراء صحيحة. حرّك الباقي وتحقّق مرة أخرى.',
  moveUp: 'حرّك لأعلى: ',
  moveDown: 'حرّك لأسفل: ',
  code: 'الكود',
  sees: 'ما يراه المستخدم',
  frame: 'النتيجة في المتصفح',
  priceUp: 'price + 1',
  qtyUp: 'quantity + 1',
  noteHint: 'note (لا يستخدمه total)',
  changeNote: 'غيّر الملاحظة',
  showTotal: 'أظهر total في الـ template (يقرأ الـ computed)',
  totalFormula: 'total = price × quantity =',
  ranBefore: 'عمل الـ computed',
  ranAfter: ' مرة.',
  unread: 'لا شيء يقرأ total الآن.',
  toSignalTitle: 'Observable → signal · toSignal()',
  toSignalLead: 'كل زر يستدعي next() على Subject. الـ signal يحتفظ بآخر قيمة فقط.',
  latestLabel: 'latest =',
  beforeFirst: 'قبل أول next() يظهر initialValue (0).',
  toObservableTitle: 'Signal → Observable · toObservable()',
  toObservableLead: 'اضغط زر الدفعة: يضبط الـ signal ثلاث مرات متتالية.',
  setOnce: 'ضبط مرة واحدة',
  setBurst: 'ضبط 3 مرات بسرعة',
  signalValue: 'signal value =',
  emittedLabel: 'أُصدر من الـ Observable:',
  nothingYet: 'لا شيء بعد',
  categoryAria: 'الفئة',
  itemAria: 'العنصر',
} as const;

/**
 * Arabic body for Signals. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CodeBlockDirective,
    CodeOutputComponent,
    CommonMistakeComponent,
    ComputedCacheDemoComponent,
    CurrencyPipe,
    FlowDiagramComponent,
    InteropDemoComponent,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    OrderStepsComponent,
    PageHeaderComponent,
    PredictOutputComponent,
    RecapComponent,
    SignalOrObservableComponent,
  ],
  template: `
    <app-lesson-player [topicId]="'signals'" [section]="section()">
      <ng-template appLessonSection="basics">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-page-header title="الإشارات (Signals)" illustration="signals">
        قبل الـ Signals، كان على Angular أن يفحص كل component عند كل حدث ليرى ما تغيّر — موثوق لكنه مُهدر.
        <code class="text-gold-300" dir="ltr">signal()</code>
        قيمة تعرف بالضبط من يقرأها، فيحدّث Angular فقط ما يعتمد عليها فعليًا. غيّر المنتج والكمية أدناه وشاهد كل قيمة معتمدة تتحدّث وحدها.
      </app-page-header>

      <app-lesson-card class="mt-10" label="النموذج الذهني" heading="الـ Signals تعمل مثل خلايا جدول البيانات" tone="amber">
        <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
          <li><strong class="text-stone-100" dir="ltr">signal()</strong> خلية تحمل قيمة، مثل <code class="text-gold-300" dir="ltr">A1 = 50</code>.</li>
          <li><strong class="text-stone-100" dir="ltr">computed()</strong> خلية صيغة، مثل <code class="text-gold-300" dir="ltr">C1 = A1 * B1</code>. غيّر A1 فيُصلح C1 نفسه — لا تحدّثه يدويًا أبدًا.</li>
          <li><strong class="text-stone-100" dir="ltr">effect()</strong> تنبيه يعمل كلما تغيّرت خلية يراقبها. هكذا تشغّل أثرًا جانبيًا: حفظ ملف، إرسال سجل، أو مناداة خادم.</li>
          <li><strong class="text-stone-100">استدعاء <code class="text-gold-300" dir="ltr">price()</code></strong> مثل الإشارة إلى خلية داخل صيغة. هكذا يعرف Angular من يعتمد على ماذا.</li>
        </ul>
      </app-lesson-card>

      <div class="mt-5 grid gap-5 md:grid-cols-2">
        <app-lesson-card label="1 · SIGNAL()" heading="حالة تفاعلية">
          <p class="mt-2 text-sm text-stone-400">
            <code class="text-gold-300" dir="ltr">signal()</code>
            ينشئ حالة تفاعلية. اقرأ الـ signal باستدعائه بـ
            <code class="text-gold-300" dir="ltr">()</code>.
          </p>
          <app-flow-diagram class="mt-4 block" from="signal(50)" to="price()" direction="right" />
          <div class="mt-5 space-y-2 rounded-xl bg-stone-800 p-4">
            <p>المنتج: <strong dir="ltr">{{ productName() }}</strong></p>
            <p>السعر: <strong>{{ price() | currency }}</strong></p>
            <p>الكمية: <strong>{{ quantity() }}</strong></p>
          </div>
          <div class="mt-4 flex items-center gap-3">
            <span class="text-sm text-stone-400">جرّب تغيير السعر:</span>
            <button (click)="decreasePrice()" class="min-h-11 rounded-lg border border-stone-600 px-4 py-1 hover:bg-stone-800">− $5</button>
            <button (click)="increasePrice()" class="min-h-11 rounded-lg border border-stone-600 px-4 py-1 hover:bg-stone-800">+ $5</button>
          </div>
          <p class="mt-4 text-xs text-stone-500">مثال: <code class="text-gold-300" dir="ltr">this.price()</code></p>
        </app-lesson-card>

        <app-lesson-card label="2 · SET()" heading="استبدل قيمة">
          <p class="mt-2 text-sm text-stone-400">
            <code class="text-gold-300" dir="ltr">set()</code>
            يستبدل القيمة الحالية بقيمة جديدة.
          </p>
          <app-flow-diagram class="mt-4 block" from="(click)" to="productName.set()" direction="right" />
          <button (click)="changeProduct()" class="mt-5 rounded-xl bg-gold-solid px-4 py-2.5 font-semibold text-white hover:bg-gold-solid-hover">
            غيّر Protein إلى Creatine
          </button>
          <p class="mt-4 rounded-xl bg-stone-800 p-4 text-stone-300">المنتج الحالي: <strong class="text-stone-100" dir="ltr">{{ productName() }}</strong></p>
        </app-lesson-card>

        <app-lesson-card label="3 · UPDATE()" heading="غيّر باستخدام القيمة الحالية">
          <p class="mt-2 text-sm text-stone-400">
            <code class="text-gold-300" dir="ltr">update()</code>
            يحسب قيمة جديدة من الحالية. الكمية لا تنزل أبدًا عن 1.
          </p>
          <app-flow-diagram class="mt-4 block" from="(click)" to="quantity.update()" direction="right" />
          <div class="mt-5 flex items-center gap-4"><button (click)="decreaseQuantity()" class="grid h-11 w-11 place-items-center rounded-xl border border-stone-600 text-xl hover:bg-stone-800">−</button><strong class="text-2xl">{{ quantity() }}</strong><button (click)="increaseQuantity()" class="grid h-10 w-10 place-items-center rounded-xl bg-gold-solid text-xl text-white hover:bg-gold-solid-hover">+</button></div>
          <p class="mt-4 text-xs text-stone-500"><code class="text-gold-300" dir="ltr">set(5)</code> يختار قيمة. <code class="text-gold-300" dir="ltr">update(value =&gt; value + 1)</code> يستخدم القديمة.</p>
        </app-lesson-card>
      </div>
      <app-common-mistake
        class="mt-5"
        title="نسيان استدعاء الـ signal"
        [wrong]="mistakeCallWrong"
        [right]="mistakeCallRight"
        [eyebrow]="ui.mistakeEyebrow"
        [avoidLabel]="ui.avoid"
        [doThisLabel]="ui.doThis"
        [ariaPrefix]="ui.mistakeAria"
      >
        الـ signal دالة. بلا الأقواس تمسك الـ signal نفسه لا القيمة داخله، فتطبع الصفحة شيئًا مثل
        <code class="text-gold-300" dir="ltr">[Signal: 3]</code>.
      </app-common-mistake>

      <app-common-mistake
        class="mt-5"
        title="تعديل كائن داخل signal"
        [wrong]="mistakeMutateWrong"
        [right]="mistakeMutateRight"
        [eyebrow]="ui.mistakeEyebrow"
        [avoidLabel]="ui.avoid"
        [doThisLabel]="ui.doThis"
        [ariaPrefix]="ui.mistakeAria"
      >
        الـ signal يلاحظ فقط عندما
        <em>تستبدل</em>
        قيمته. تعديل خاصية للكائن الذي يحمله يغيّر البيانات، لكن لا يُبلَّغ أحد. استبدل الكائن بنسخة.
      </app-common-mistake>

      <app-recap class="mt-5" [items]="recapBasics" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="computed">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <div class="mt-10 grid gap-5 md:grid-cols-2">
        <app-lesson-card label="4 · COMPUTED()" heading="قيمة مشتقّة">
          <p class="mt-2 text-sm text-stone-400"><code class="text-gold-300" dir="ltr">computed()</code> ينشئ قيمة من Signals أخرى. لا تُحدَّث يدويًا أبدًا.</p>
          <div class="mt-5 rounded-xl bg-stone-800 p-4"><p>السعر: {{ price() | currency }}</p><p>الكمية: {{ quantity() }}</p><p class="mt-2 text-lg">السعر الإجمالي: <strong class="text-gold-300">{{ totalPrice() | currency }}</strong></p></div>
          <pre class="mt-4 overflow-x-auto text-xs text-gold-200" dir="ltr">price ───────┐
             ├──→ totalPrice
quantity ────┘</pre>
        </app-lesson-card>
      </div>

      <app-lesson-card class="mt-5" variant="highlight" label="5 · سلسلة تفاعلية" heading="تغيير واحد، تحديثات تلقائية عدة">
        <p class="mt-2 text-sm text-stone-400">عند كمية 5 أو أكثر يُطبَّق خصم $10 تلقائيًا.</p>
        <div class="mt-5 grid gap-3 sm:grid-cols-4"><div class="rounded-xl bg-stone-900 p-4"><p class="text-xs text-stone-400">السعر</p><strong>{{ price() | currency }}</strong></div><div class="rounded-xl bg-stone-900 p-4"><p class="text-xs text-stone-400">الكمية</p><strong>{{ quantity() }}</strong></div><div class="rounded-xl bg-stone-900 p-4"><p class="text-xs text-stone-400">المجموع الفرعي</p><strong>{{ subtotal() | currency }}</strong></div><div class="rounded-xl bg-stone-900 p-4"><p class="text-xs text-stone-400">الخصم</p><strong class="text-emerald-400">−{{ discount() | currency }}</strong></div></div>
        <p class="mt-4 rounded-xl bg-gold-500/15 p-4 text-lg">السعر النهائي: <strong class="text-gold-200">{{ finalPrice() | currency }}</strong></p>
        <pre class="mt-4 overflow-x-auto text-xs text-gold-200" dir="ltr">quantity changes
       ↓
subtotal changes → discount changes → finalPrice changes</pre>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="توقّع الناتج" heading="ماذا يُرجع computed()؟">
        <app-predict-output
          [challenge]="computedChallenge"
          [checkLabel]="ui.checkAnswer"
          [retryLabel]="ui.tryAgain"
          [correctLabel]="ui.correct"
          [notQuiteLabel]="ui.notQuite"
          [pickFirst]="ui.pickFirst"
        />
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="متى يعمل computed فعليًا؟" headingSize="lg">
        <p class="mt-2 text-sm text-stone-400">
          غيّر
          <strong class="text-stone-200">price</strong>
          و
          <strong class="text-stone-200">quantity</strong>
          وراقب عدّاد التشغيل. ثم غيّر الملاحظة، وأخيرًا ألغِ تحديد «أظهر total» وغيّر السعر مرات.
        </p>
        <app-computed-cache-demo
          [priceUpLabel]="ui.priceUp"
          [qtyUpLabel]="ui.qtyUp"
          [noteHint]="ui.noteHint"
          [changeNoteLabel]="ui.changeNote"
          [showTotalLabel]="ui.showTotal"
          [totalFormula]="ui.totalFormula"
          [ranBefore]="ui.ranBefore"
          [ranAfter]="ui.ranAfter"
          [unreadLabel]="ui.unread"
        />
        <p class="mt-3 text-xs text-stone-500">قواعد للتذكّر: كسول (بلا قراءة بلا عمل)، مخزَّن مؤقتًا (نفس الجواب بلا عمل)، ويعيد التشغيل فقط عندما يتغيّر signal قرأه.</p>
      </app-lesson-card>
      <app-recap class="mt-5" [items]="recapComputed" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="effects">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-lesson-card class="mt-5" label="6 · EFFECT()" heading="شغّل كودًا كلما تغيّر signal">
        <p class="mt-2 text-sm text-stone-400">
          <code class="text-gold-300" dir="ltr">effect()</code>
          يقول: «كلما تغيّر أي signal أقرؤه، شغّل هذا الكود مرة أخرى.» يعمل
          <strong class="text-stone-200">مرة فورًا</strong>،
          ثم بعد كل تغيير. استخدمه لأشياء تحدث
          <em>خارج</em>
          الـ template: التسجيل، الحفظ في
          <code class="text-gold-300" dir="ltr">localStorage</code>،
          التحليلات، أو التحدّث مع مكتبة غير Angular.
        </p>
        <app-flow-diagram class="mt-4 block" from="finalPrice()" to="effect()" direction="right" />
        <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">constructor() &#123;
  effect(() =&gt; &#123;
    // reading finalPrice() tells Angular: "re-run me when this changes"
    console.log('Cart changed:', this.finalPrice());
  &#125;);
&#125;</pre>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="جرّب · راقب عمل الـ effect" heading="غيّر الكمية واقرأ السجل">
        <p class="mt-2 text-sm text-stone-400">ظهر السطر الأول عند تحميل الصفحة. ثم كل تغيير يضيف سطرًا. تحت الكمية 5 لا خصم؛ عند 5 أو أكثر خصم $10.</p>
        <div class="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" data-testid="effect-qty-down" (click)="decreaseQuantity()" class="grid h-11 w-11 place-items-center rounded-xl border border-stone-600 text-xl hover:bg-stone-800" aria-label="أنقص الكمية">−</button>
          <span class="min-w-24 text-center">الكمية: <strong data-testid="effect-qty">{{ quantity() }}</strong></span>
          <button type="button" data-testid="effect-qty-up" (click)="increaseQuantity()" class="grid h-11 w-11 place-items-center rounded-xl border border-stone-600 text-xl hover:bg-stone-800" aria-label="زد الكمية">+</button>
          <span class="text-sm text-stone-400">السعر النهائي: <strong class="text-gold-200">{{ finalPrice() | currency }}</strong></span>
        </div>
        <div class="mt-4 rounded-xl bg-stone-950 p-4">
          <div class="flex items-center justify-between">
            <p class="text-xs font-bold tracking-wider text-stone-500">سجل الـ EFFECT</p>
            <button type="button" data-testid="effect-clear" (click)="clearEffectLog()" class="text-xs font-semibold text-stone-400 hover:text-stone-200">امسح</button>
          </div>
          <ul class="mt-2 space-y-1 text-sm text-emerald-300" data-testid="effect-log" aria-live="polite" dir="ltr">
            @for (line of effectLog(); track $index) {
              <li>{{ line }}</li>
            } @empty {
              <li class="text-stone-600" dir="rtl">مُسح السجل — غيّر الكمية لترى الـ effect يعمل مرة أخرى.</li>
            }
          </ul>
        </div>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="danger" label="الخطأ الأشيع" heading="لا تستخدم effect() لحساب قيمة">
        <p class="mt-2 text-sm text-stone-300">نسخ signal إلى آخر داخل effect يعمل أول الأمر، لكنه أبطأ وسهل الوقوع في حلقات، والصيغة أوضح.</p>
        <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-rose-300" dir="ltr">// ❌ an effect used to derive a value
effect(() =&gt; this.finalPrice.set(this.price() * this.quantity()));</pre>
        <pre class="mt-3 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-emerald-300" dir="ltr">// ✅ a formula cell: always correct, nothing to forget
readonly finalPrice = computed(() =&gt; this.price() * this.quantity());</pre>
        <p class="mt-4 text-sm text-stone-300">
          <strong class="text-stone-100">قاعدة إرشادية:</strong>
          تحتاج قيمة تُعرض في الـ template؟ استخدم
          <code class="text-gold-300" dir="ltr">computed()</code>.
          تحتاج أن
          <em>تفعل</em>
          شيئًا — حفظ، تسجيل، استدعاء API؟ استخدم
          <code class="text-gold-300" dir="ltr">effect()</code>.
        </p>
      </app-lesson-card>
      <app-recap class="mt-5" [items]="recapEffects" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="linked">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <app-lesson-card class="mt-10" label="المشكلة" heading="قيمة تتبع أخرى، ويمكن تغييرها يدويًا">
          <p class="mt-2 text-sm text-stone-400">
            تخيّل متجرًا بقائمة فئات وقائمة «العنصر المحدد». عندما تتغيّر الفئة، يجب أن يعود العنصر المحدد إلى أول عنصر في القائمة الجديدة.
            لكن المستخدم يستطيع أيضًا اختيار عنصر آخر يدويًا.
            <code class="text-gold-300" dir="ltr">computed()</code>
            للقراءة فقط، فلا يمكن ضبطه يدويًا.
            <code class="text-gold-300" dir="ltr">linkedSignal()</code>
            signal يعيد الحساب عندما يتغيّر مصدره، ويمكن ضبطه مع ذلك.
          </p>
        </app-lesson-card>

        <app-lesson-card class="mt-5" variant="highlight" label="شاهد" heading="غيّر الفئة، ثم اختر عنصرًا">
          <div class="mt-3 flex flex-wrap gap-2" role="group" [attr.aria-label]="ui.categoryAria">
            @for (c of categories; track c) {
              <button type="button" [attr.aria-pressed]="category() === c" (click)="category.set(c)"
                      class="min-h-11 rounded-xl border px-4 text-sm font-semibold transition"
                      [class]="category() === c ? 'border-gold-400 bg-gold-500/15 text-gold-200' : 'border-stone-700 text-stone-300 hover:bg-stone-800'" dir="ltr">{{ c }}</button>
            }
          </div>
          <div class="mt-3 flex flex-wrap gap-2" role="group" [attr.aria-label]="ui.itemAria">
            @for (item of itemsOfCategory(); track item) {
              <button type="button" [attr.aria-pressed]="selectedItem() === item" (click)="selectedItem.set(item)"
                      class="min-h-11 rounded-xl border px-4 text-sm font-semibold transition"
                      [class]="selectedItem() === item ? 'border-gold-400 bg-gold-500/15 text-gold-200' : 'border-stone-700 text-stone-300 hover:bg-stone-800'" dir="ltr">{{ item }}</button>
            }
          </div>
          <app-code-output
            class="mt-4 block"
            [code]="linkedCode"
            caption="اختر آخر عنصر، ثم غيّر الفئة: يعود التحديد إلى أول عنصر في القائمة الجديدة."
            [codeLabel]="ui.code"
            [seesLabel]="ui.sees"
            [frameLabel]="ui.frame"
          >
            <p class="text-sm text-stone-300" dir="ltr">category = <strong class="text-gold-300">{{ category() }}</strong></p>
            <p class="text-sm text-stone-300" dir="ltr">selectedItem = <strong class="text-gold-300">{{ selectedItem() }}</strong></p>
          </app-code-output>
        </app-lesson-card>

        <app-lesson-card class="mt-5" label="الاختيار" heading="computed أم linkedSignal أم effect؟">
          <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
            <li><code class="text-gold-300" dir="ltr">computed()</code>: القيمة تُحسب
              <em>دائمًا</em>
              من غيرها. لا أحد يضبطها.</li>
            <li><code class="text-gold-300" dir="ltr">linkedSignal()</code>: تُحسب من غيرها،
              <em>ويمكن</em>
              للمستخدم تجاوزها حتى يتغيّر المصدر.</li>
            <li><code class="text-gold-300" dir="ltr">effect()</code>: افعل شيئًا خارج الـ signals، مثل التسجيل أو الحفظ. ليست طريقة لحساب قيمة.</li>
          </ul>
        </app-lesson-card>

        <app-recap class="mt-5" [items]="recapLinked" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="component-signals">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <app-lesson-card class="mt-8" variant="danger" label="المشكلة" heading="الـ decorators تخفي الجزء التفاعلي">
          <p class="mt-2 text-sm text-stone-400">
            مع
            <code class="text-gold-300" dir="ltr">&#64;Input()</code>
            قيمة الأب خاصية عادية، فلا يستطيع الـ component التفاعل معها بلا
            <code class="text-gold-300" dir="ltr">ngOnChanges</code>.
            مع
            <code class="text-gold-300" dir="ltr">input()</code>
            القيمة signal، فيستطيع
            <code class="text-gold-300" dir="ltr">computed()</code>
            أو
            <code class="text-gold-300" dir="ltr">effect()</code>
            الاعتماد عليها مباشرة.
          </p>
        </app-lesson-card>

        <app-lesson-card class="mt-5" label="SIGNALS الـ COMPONENT" heading="input() وoutput() كـ signals">
          <p class="mt-2 text-sm text-stone-400">
            الـ components تستطيع استخدام الـ signals لواجهتها أيضًا.
            <code class="text-gold-300" dir="ltr">input()</code>
            يقرأ قيمة من الأب ويُرجع signal تقرؤه بـ
            <code class="text-gold-300" dir="ltr">()</code>.
            <code class="text-gold-300" dir="ltr">output()</code>
            يحل محل
            <code class="text-gold-300" dir="ltr">&#64;Output()</code>
            و
            <code class="text-gold-300" dir="ltr">EventEmitter</code>.
          </p>
          <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">readonly price = input.required&lt;number&gt;();
readonly added = output&lt;number&gt;();

// inside the component
this.added.emit(this.price() * 2);</pre>
        </app-lesson-card>
      <app-recap class="mt-5" [items]="recapComponent" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="interop">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <app-lesson-card class="mt-10" label="التوافق" heading="جسر بين Observables والـ signals">
          <p class="mt-2 text-sm text-stone-400">
            HttpClient والـ Router يُرجعان Observables.
            <code class="text-gold-300" dir="ltr">toSignal()</code>
            يشترك نيابة عنك ويعرض أحدث قيمة كـ signal، ويلغي الاشتراك تلقائيًا عند تدمير الـ component.
          </p>
          <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">readonly products = toSignal(this.http.get&lt;Product[]&gt;('/api/products'), &#123; initialValue: [] &#125;);</pre>
          <p class="mt-3 text-sm text-stone-400">في الاتجاه الآخر، <code class="text-gold-300" dir="ltr">toObservable()</code> يحوّل signal إلى Observable.</p>
        </app-lesson-card>

        <app-lesson-card class="mt-5" tone="amber" label="النموذج الذهني" heading="سبورة وشريط أخبار">
          <p class="mt-2 text-sm text-stone-400">
            الـ signal سبورة: تعرض القيمة الحالية دائمًا بلا تاريخ. الـ Observable شريط أخبار: يعلن كل حدث عند حدوثه.
            <code class="text-gold-300" dir="ltr">toSignal()</code>
            ينسخ أحدث عنوان إلى سبورة.
            <code class="text-gold-300" dir="ltr">toObservable()</code>
            يقرأ السبورة ويعلنها بعد أن تهدأ الأمور، فالتغييرات المتتالية تُعلن معًا كالقيمة النهائية.
          </p>
        </app-lesson-card>

        <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="اعبر الجسر في الاتجاهين" headingSize="lg">
          <app-interop-demo
            [toSignalTitle]="ui.toSignalTitle"
            [toSignalLead]="ui.toSignalLead"
            [latestLabel]="ui.latestLabel"
            [beforeFirst]="ui.beforeFirst"
            [toObservableTitle]="ui.toObservableTitle"
            [toObservableLead]="ui.toObservableLead"
            [setOnceLabel]="ui.setOnce"
            [setBurstLabel]="ui.setBurst"
            [signalValueLabel]="ui.signalValue"
            [emittedLabel]="ui.emittedLabel"
            [nothingYet]="ui.nothingYet"
          />
        </app-lesson-card>
      <app-signal-or-observable class="mt-5 block" [copy]="signalOrObservable.copy" [situations]="signalOrObservable.situations" />
      <app-recap class="mt-5" [items]="recapInterop" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="try-it">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <app-lesson-card class="mt-10" variant="highlight" label="جرّب" heading="أضف signal بنفسك">
          <p class="mt-2 text-sm text-stone-400">
            أضف signal اسمه
            <code class="text-gold-300" dir="ltr">shippingFee</code>
            (مثلًا
            <code class="text-gold-300" dir="ltr">signal(5)</code>)
            و
            <code class="text-gold-300" dir="ltr">total</code>
            computed يضيفه إلى المجموع الفرعي. ثم اعرضه في الـ template بـ
            <code class="text-gold-300" dir="ltr">{{ '{{ total() | currency }}' }}</code>.
          </p>
        </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="رتّبها" heading="ماذا يحدث عندما يتغيّر signal">
        <p class="mt-2 text-sm text-stone-400">رتّب الخطوات كما يؤدّيها Angular بعد <code class="text-gold-300" dir="ltr">quantity.set(5)</code>.</p>
        <app-order-steps
          [steps]="updateSteps"
          explanation="set() يؤشر الأشياء فقط كقديمة. الـ computed يعمل لاحقًا عندما يقرأه شيء، والـ template (أو effect) هو من يقرأ، فالشاشة تحصل دائمًا على القيمة المشتقّة الجديدة."
          [checkLabel]="ui.checkOrder"
          [resetLabel]="ui.startOver"
          [helpedLabel]="ui.orderHelped"
          [rightOrderLabel]="ui.rightOrder"
          [partialLabel]="ui.partialOrder"
          [partialHint]="ui.partialHint"
          [moveUpAria]="ui.moveUp"
          [moveDownAria]="ui.moveDown"
        />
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
export class SignalsPlaygroundArComponent extends SignalsPlaygroundComponent {
  protected readonly ui = UI;

  protected override effectLogLine(finalPrice: number): string {
    return `effect → السعر النهائي $${finalPrice}`;
  }

  override readonly computedChallenge: PredictChallenge = {
    question: 'ماذا يطبع هذا؟',
    code: 'const price = signal(10);\nconst double = computed(() => price() * 2);\nprice.set(25);\nconsole.log(double());',
    options: [
      { id: 'a', text: '20' },
      { id: 'b', text: '50' },
      { id: 'c', text: '10' },
      { id: 'd', text: 'undefined' },
    ],
    correct: 'b',
    explanation: 'الـ computed يُحسب دائمًا من القيمة الحالية للـ signals التي يقرأها. price صار 25 عند قراءة double()، فالجواب 50.',
  };

  protected override readonly recapBasics = [
    'الـ signal يحمل قيمة؛ اقرأه باستدعائه، set() يستبدله، update() يغيّره من القيمة القديمة.',
    'الـ Signals تعمل مثل خلايا جدول: غيّر واحدة فيتحدّث ما يعتمد عليها.',
    'استبدل الكائنات بدل تعديلها في مكانها.',
  ];
  protected override readonly recapComputed = [
    'computed() خلية صيغة: تُحسب من signals أخرى.',
    'كسول ومخزَّن: يعمل عند القراءة فقط وعندما يتغيّر مصدر.',
    'لا يمكنك ضبط قيمة computed.',
  ];
  protected override readonly recapEffects = [
    'effect() يشغّل كودًا كلما تغيّرت الـ signals التي يقرأها.',
    'استخدمه للآثار الجانبية مثل التسجيل أو الحفظ، لا لحساب قيمة.',
    'إن احتجت قيمة مشتقّة، استخدم computed().',
  ];
  protected override readonly recapLinked = [
    'linkedSignal() يتبع مصدرًا ويعيد التعيين عندما يتغيّر المصدر.',
    'بخلاف computed()، يمكنك أيضًا set() يدويًا.',
    'استخدمه لتحديد يعتمد على قائمة.',
  ];
  protected override readonly recapComponent = [
    'input() وoutput() نسختا الـ signals من الـ decorators القديمة.',
    'اقرأ inputًا باستدعائه: title().',
    'input.required() يجعل البناء يفشل إن نسيه الأب.',
  ];
  protected override readonly signalOrObservable = SIGNAL_OR_OBSERVABLE_AR;
  protected override readonly recapInterop = [
    'toSignal() يحوّل Observable إلى signal.',
    'toObservable() يحوّل signal إلى Observable.',
    'استخدم الجسر عندما يلتقي RxJS والـ signals.',
  ];
  protected override readonly recapTry = [
    'عندما يتغيّر signal، كل ما قرأه يُؤشَّر قديمًا ويتحدّث لاحقًا.',
    'الـ Signals تجعل تدفق البيانات ظاهرًا وسهل التتبّع.',
    'الوجهة التالية: Signal Forms وRxJS.',
  ];

  override readonly updateSteps = [
    'quantity.set(5) يخزّن القيمة الجديدة',
    'كل ما يعتمد على quantity يُؤشَّر كقديم',
    'Angular يشغّل اكتشاف التغيير للـ template المتأثر',
    'الـ template يقرأ total()، فيعيد الـ computed الحساب مرة بالقيمة الجديدة',
  ];

  override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'لماذا نكتب count() في الـ template بدل count؟',
      answer:
        'count هو الـ Signal نفسه (مرجع دالة)؛ count() يقرأ قيمته الحالية — واستدعاؤه يسجّل الـ template كمعتمد فيتحدّث تلقائيًا.',
    },
    {
      question: 'متى تلجأ إلى computed() بدل إعادة حساب قيمة يدويًا في كل موضع تحتاجها؟',
      answer:
        'كلما كانت القيمة مشتقّة 100٪ من Signals أخرى — computed() يتتبّع الاعتماد ويعيد الحساب بنفسه، فلا تنسى تحديث موضع.',
    },
    {
      question: 'ما الفرق بين effect() وcomputed()؟',
      answer:
        'computed() يُرجع قيمة مشتقّة تقرأها في مكان آخر؛ effect() يشغّل أثرًا جانبيًا (تسجيل، localStorage) ولا يُرجع شيئًا صالحًا للاستخدام — لا تستخدم effect() لاشتقاق حالة.',
    },
  ];
}
