import { ChangeDetectionStrategy, Component } from '@angular/core';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CodeOutputComponent } from '../../shared/code-output.component';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { LessonFigureComponent } from '../../shared/lesson-figure.component';
import { OrderStepsComponent } from '../../shared/order-steps.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { PredictChallenge, PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import { ChangeDemoComponent, LifecycleProbeComponent, MeasureDemoComponent, TickerDemoComponent } from './lifecycle-demos';
import { LifecycleComponent } from './lifecycle.component';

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
  measurePrefix: 'قست نفسي بعد الرسم: ',
  measureSuffix: ' بكسل عرضًا',
  countLabel: 'count = ',
  doubledLabel: 'doubled (computed) = ',
  effectBefore: 'شغّل effect ',
  effectAfter: ' مرة',
  secondsPrefix: 'ثوانٍ منذ ظهوري: ',
  alivePrefix: 'أنا حيّ: ',
} as const;

/**
 * Arabic body for Lifecycle. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ChangeDemoComponent,
    CodeBlockDirective,
    CodeOutputComponent,
    CommonMistakeComponent,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonFigureComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    LifecycleProbeComponent,
    MeasureDemoComponent,
    OrderStepsComponent,
    PageHeaderComponent,
    PredictOutputComponent,
    RecapComponent,
    TickerDemoComponent,
  ],
  template: `
    <app-lesson-player [topicId]="'lifecycle'" [section]="section()">
      <!-- ── Overview ── -->
      <ng-template appLessonSection="overview">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="دورة حياة الـ Component" illustration="lifecycle">
            الـ component ليس موجودًا إلى الأبد. Angular ينشئه، ويعرضه، ويحدّثه، ثم يزيله أخيرًا.
            <strong class="text-stone-200">lifecycle hooks</strong>
            دوال صغيرة يستدعيها Angular في تلك اللحظات، فتشغّل كودك في الوقت المناسب.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="بعض الكود يحتاج أن يعمل في لحظة معيّنة">
            <p class="mt-2 text-sm text-stone-400">
              قد تريد بدء مؤقّت عند ظهور الـ component، وقياسه بعد رسمه، وإيقاف المؤقّت عند اختفائه.
              بلا لحظة واضحة لكل خطوة، تبدأ العمل مبكرًا، أو تنسى إيقافه فيبقى يعمل بلا داعٍ.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="2 · النموذج الذهني" heading="يوم بائع في متجر">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">التوظيف</strong> (<code class="text-gold-300" dir="ltr">constructor</code>): الشخص موجود لكن بلا تعليمات بعد.</li>
              <li><strong class="text-stone-100">الإحاطة</strong> (<code class="text-gold-300" dir="ltr">ngOnInit</code>): عرف وظيفته، فيبدأ العمل الحقيقي.</li>
              <li><strong class="text-stone-100">فتح المتجر</strong> (<code class="text-gold-300" dir="ltr">afterNextRender</code>): أرضية المتجر موجودة، فيرتّبها.</li>
              <li><strong class="text-stone-100">المغادرة</strong> (<code class="text-gold-300" dir="ltr">ngOnDestroy</code>): يرتّب أغراضه قبل أن يذهب.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-figure
            class="mt-5"
            caption="لحظات الـ component، والـ hook لكل واحدة."
            description="خط بأربع نقاط: الإنشاء (constructor)، الجاهزية (ngOnInit)، الرسم (afterNextRender)، والإزالة (ngOnDestroy)."
          >
            <svg viewBox="0 0 440 120" role="presentation" fill="none" xmlns="http://www.w3.org/2000/svg" style="direction:ltr">
              <path d="M30 50 H410" stroke="rgb(var(--stone-600))" stroke-width="2" stroke-linecap="round" />
              <g font-family="ui-monospace, monospace" font-size="11" font-weight="600" text-anchor="middle">
                <circle cx="40" cy="50" r="8" fill="rgb(var(--stone-900))" stroke="rgb(var(--gold-400))" stroke-width="2" />
                <text x="40" y="28" fill="rgb(var(--stone-300))">إنشاء</text>
                <text x="40" y="82" fill="rgb(var(--gold-300))">constructor</text>
                <circle cx="150" cy="50" r="8" fill="rgb(var(--stone-900))" stroke="rgb(var(--gold-400))" stroke-width="2" />
                <text x="150" y="28" fill="rgb(var(--stone-300))">جاهز</text>
                <text x="150" y="82" fill="rgb(var(--gold-300))">ngOnInit</text>
                <circle cx="280" cy="50" r="8" fill="rgb(var(--stone-900))" stroke="rgb(var(--gold-400))" stroke-width="2" />
                <text x="280" y="28" fill="rgb(var(--stone-300))">مرسوم</text>
                <text x="280" y="82" fill="rgb(var(--gold-300))">afterNextRender</text>
                <circle cx="400" cy="50" r="8" fill="rgb(var(--stone-900))" stroke="rgb(var(--gold-400))" stroke-width="2" />
                <text x="400" y="28" fill="rgb(var(--stone-300))">أُزيل</text>
                <text x="394" y="82" fill="rgb(var(--gold-300))">ngOnDestroy</text>
              </g>
            </svg>
          </app-lesson-figure>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="أيّهما يأتي أولًا؟">
            <app-predict-output
              [challenge]="orderChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapOverview" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <!-- ── Init and destroy ── -->
      <ng-template appLessonSection="init-destroy">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="ابدأ ونظّف" heading="ابدأ مؤقّتًا في ngOnInit، وأوقفه عند رحيل الـ component">
            <p class="mt-2 text-sm text-stone-400">
              أظهر الـ ticker، انتظر ثواني، ثم أخفه. راقب «المؤقّتات العاملة»: تعود إلى صفر لأن الـ component أوقف مؤقّته بنفسه.
            </p>
            <div class="mt-3 flex flex-wrap items-center gap-3">
              <button type="button" (click)="showTicker.set(!showTicker())" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">
                {{ showTicker() ? 'أخفِ الـ ticker' : 'أظهر الـ ticker' }}
              </button>
              <p class="text-sm text-stone-400">المؤقّتات العاملة: <strong class="text-stone-100" aria-live="polite">{{ log.timers() }}</strong></p>
            </div>
            <app-code-output
              class="mt-4 block"
              [code]="tickerCode"
              caption="DestroyRef.onDestroy بجانب الكود الذي يبدأ المؤقّت، فلا يُنسى أحدهما دون الآخر."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              @if (showTicker()) {
                <app-ticker-demo [secondsPrefix]="ui.secondsPrefix" />
              } @else {
                <p class="text-sm text-stone-500">الـ ticker اختفى، ومؤقّته معه.</p>
              }
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="أيّهما؟" heading="ngOnDestroy أم DestroyRef؟">
            <p class="mt-2 text-sm text-stone-400">
              كلاهما يعمل قبل إزالة الـ component مباشرة.
              <code class="text-gold-300" dir="ltr">DestroyRef</code>
              يتيح تسجيل التنظيف بجانب الكود الذي يحتاجه، حتى داخل دالة أو service.
              <code class="text-gold-300" dir="ltr">ngOnDestroy</code>
              دالة على الـ class. كلاهما صالح؛ أبقِ كل تنظيف قريبًا من بدايته.
            </p>
          </app-lesson-card>

          <app-common-mistake
            class="mt-5"
            title="بدء مؤقّت دون إيقافه أبدًا"
            [wrong]="mistakeLeakWrong"
            [right]="mistakeLeakRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            المؤقّت يبقى يعمل حتى بعد رحيل الـ component. مع الوقت تتراكم هذه التسرّبات وتبطئ الصفحة. اربط دائمًا البداية بإيقاف.
          </app-common-mistake>

          <app-recap class="mt-5" [items]="recapInit" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <!-- ── After render ── -->
      <ng-template appLessonSection="render">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الـ DOM" heading="بعض العمل يحتاج أن تُرسم الصفحة أولًا">
            <p class="mt-2 text-sm text-stone-400">
              قياس عنصر، أو التركيز على حقل، أو تشغيل مكتبة رسوم يحتاج HTML حقيقيًا على الشاشة. في الـ constructor لا يوجد بعد.
              <code class="text-gold-300" dir="ltr">afterNextRender()</code>
              يشغّل دالتك مرة واحدة، مباشرة بعد أن يرسم Angular الصفحة.
            </p>
            <app-code-output
              class="mt-4 block"
              [code]="measureCode"
              caption="العرض يُقرأ بعد الرسم، فهو رقم حقيقي لا صفر."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              <app-measure-demo [measurePrefix]="ui.measurePrefix" [measureSuffix]="ui.measureSuffix" />
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="من الجيد أن تعرف" heading="يعمل في المتصفح فقط">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>عند رسم التطبيق على خادم لا توجد شاشة، فيُتخطّى <code class="text-gold-300" dir="ltr">afterNextRender</code> هناك. لذلك هو المكان المناسب لكود يخصّ المتصفح فقط.</li>
              <li><code class="text-gold-300" dir="ltr">afterEveryRender</code> يعمل بعد كل رسم، للكود الذي يجب أن يتابع الـ DOM وهو يتغيّر.</li>
              <li>استدعِ هذه الدوال في الـ constructor أو في سياق injection آخر.</li>
            </ul>
          </app-lesson-card>

          <app-common-mistake
            class="mt-5"
            title="قراءة الصفحة في الـ constructor"
            [wrong]="mistakeDomWrong"
            [right]="mistakeDomRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            في الـ constructor لم يُرسم الـ template بعد، فالعنصر فارغ أو غير موجود. انتظر
            <code class="text-gold-300" dir="ltr">afterNextRender</code>.
          </app-common-mistake>

          <app-recap class="mt-5" [items]="recapRender" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <!-- ── Changes ── -->
      <ng-template appLessonSection="changes">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="تفاعل مع التغييرات" heading="دع الـ signals تراقب نيابة عنك">
            <p class="mt-2 text-sm text-stone-400">
              عندما يتغيّر input غالبًا تريد قيمة جديدة، أو أثرًا جانبيًا. مع signal inputs،
              <code class="text-gold-300" dir="ltr">computed()</code>
              يحسب القيمة الجديدة و
              <code class="text-gold-300" dir="ltr">effect()</code>
              يشغّل الأثر الجانبي. اضغط الزر وراقب الاثنين.
            </p>
            <div class="mt-3">
              <button type="button" (click)="count.update(n => n + 1)" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">أضف واحدًا إلى count</button>
            </div>
            <app-code-output
              class="mt-4 block"
              [code]="changeCode"
              caption="computed يعطيك قيمة. effect لشيء يحدث بسبب القيمة."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              <app-change-demo
                [count]="count()"
                [countLabel]="ui.countLabel"
                [doubledLabel]="ui.doubledLabel"
                [effectBefore]="ui.effectBefore"
                [effectAfter]="ui.effectAfter"
              />
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="الطريقة الأقدم" heading="ngOnChanges">
            <p class="mt-2 text-sm text-stone-400">
              الكود القديم يستخدم
              <code class="text-gold-300" dir="ltr">ngOnChanges(changes)</code>،
              يستدعيه Angular قبل
              <code class="text-gold-300" dir="ltr">ngOnInit</code>
              ومرة أخرى كلما تغيّر
              <code class="text-gold-300" dir="ltr">&#64;Input</code>
              مزيّن بالـ decorator.
              ويعمل أيضًا مع signal inputs، ويصل التغيير في
              <code class="text-gold-300" dir="ltr">changes</code>.
              لكن
              <code class="text-gold-300" dir="ltr">computed()</code>
              و
              <code class="text-gold-300" dir="ltr">effect()</code>
              يقرآن المدخل مباشرة دون hook، لذلك يفضّلهما الكود الجديد.
            </p>
            <pre class="mt-3" [appCode]="onChangesCode"></pre>
          </app-lesson-card>

          <app-common-mistake
            class="mt-5"
            title="استخدام effect() لحساب قيمة"
            [wrong]="mistakeEffectWrong"
            [right]="mistakeEffectRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            الـ effect الذي يضبط حقلًا آخر فقط هو قيمة مشتقّة متنكّرة.
            <code class="text-gold-300" dir="ltr">computed()</code>
            أبسط ولا يخرج عن التزامن أبدًا.
          </app-common-mistake>

          <app-recap class="mt-5" [items]="recapChanges" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <!-- ── Try it ── -->
      <ng-template appLessonSection="try-it">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="جرّب" heading="راقب component يُنشأ ويُدمَّر">
            <p class="mt-2 text-sm text-stone-400">
              اضغط الزر لإضافة الـ probe وإزالته. كل ضغطة تكتب الـ hooks التي شغّلها، بالترتيب، في السجل.
            </p>
            <div class="mt-3 flex flex-wrap gap-3">
              <button type="button" (click)="toggleProbe()" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">
                {{ showProbe() ? 'أزل الـ probe' : 'أضف الـ probe' }}
              </button>
              <button type="button" (click)="log.clear()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">امسح السجل</button>
            </div>
            <div class="mt-4 min-h-14">
              @if (showProbe()) {
                <app-lifecycle-probe label="probe" [alivePrefix]="ui.alivePrefix" />
              }
            </div>
            <ol class="mt-3 space-y-1 rounded-xl bg-stone-950 p-4 font-mono text-xs text-stone-300" aria-live="polite" aria-label="سجل دورة الحياة" dir="ltr">
              @for (line of log.lines(); track $index) {
                <li><span class="text-stone-500">{{ $index + 1 }}.</span> {{ line }}</li>
              } @empty {
                <li class="text-stone-500" dir="rtl">لا شيء بعد. أضف الـ probe.</li>
              }
            </ol>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="رتّبها" heading="حياة component واحد">
            <app-order-steps
              [steps]="orderSteps"
              explanation="الـ constructor يعمل أولًا، ثم ngOnInit بعد جاهزية الـ inputs. بعد أن يرسم Angular الصفحة يعمل afterNextRender. عند إزالة الـ component يعمل ngOnDestroy أخيرًا."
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
export class LifecycleArComponent extends LifecycleComponent {
  protected readonly ui = UI;

  protected override readonly orderChallenge: PredictChallenge = {
    question: 'أب يمرّر title="Totoro" لابنه. في أي hook يعتمد الابن أول مرة على أن title مضبوط؟',
    options: [
      { id: 'a', text: 'constructor' },
      { id: 'b', text: 'ngOnInit' },
      { id: 'c', text: 'ngOnDestroy' },
      { id: 'd', text: 'لا واحد منها' },
    ],
    correct: 'b',
    explanation: 'Angular يضبط الـ inputs بعد بناء الكائن، فالـ constructor مبكر جدًا. ngOnInit يعمل مباشرة بعد ضبط أول inputs.',
  };

  protected override readonly orderSteps = [
    'يعمل الـ constructor',
    'Angular يضبط الـ inputs',
    'يعمل ngOnInit',
    'Angular يرسم الصفحة، ثم يعمل afterNextRender',
    'يُزال الـ component ويعمل ngOnDestroy',
  ];

  protected override readonly recapOverview = [
    'الـ component يُنشأ، ويُعرض، ويُحدَّث، ثم يُدمَّر أخيرًا.',
    'الـ hooks دوال يستدعيها Angular في تلك اللحظات.',
    'الـ inputs غير جاهزة في الـ constructor؛ جاهزة في ngOnInit.',
  ];
  protected override readonly recapInit = [
    'ابدأ العمل في ngOnInit، بعد جاهزية الـ inputs.',
    'أوقف ذلك العمل في ngOnDestroy أو بـ DestroyRef.onDestroy.',
    'اربط دائمًا البداية بإيقاف.',
  ];
  protected override readonly recapRender = [
    'afterNextRender يعمل مرة واحدة بعد أن يرسم Angular الصفحة.',
    'استخدمه للقياس والتركيز ومكتبات المتصفح فقط.',
    'يُتخطّى على الخادم، فهو آمن لكود يحتاج متصفحًا.',
  ];
  protected override readonly recapChanges = [
    'computed() يحسب قيمة تتبع inputًا.',
    'effect() للآثار الجانبية، مثل التسجيل أو الحفظ.',
    'ngOnChanges الطريقة الأقدم. ما زال يعمل مع signal inputs، لكن الكود الجديد يفضّل computed() و effect().',
  ];
  protected override readonly recapTry = [
    'كل مرة يعيد @if الـ component فهو نسخة جديدة تمامًا.',
    'السجل يظهر الترتيب الحقيقي: constructor، ngOnInit، afterNextRender، ngOnDestroy.',
    'الوجهة التالية: النماذج والتنقّل.',
  ];

  protected override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'لماذا تبدأ العمل في ngOnInit لا في الـ constructor؟',
      answer: 'الـ inputs غير مضبوطة في الـ constructor. عند ngOnInit تكون جاهزة، فيستطيع العمل استخدامها.',
    },
    {
      question: 'أين توقف مؤقّتًا بدأته في ngOnInit؟',
      answer: 'في ngOnDestroy، أو في callback سجّلته بـ DestroyRef.onDestroy، حتى يتوقف عند رحيل الـ component.',
    },
    {
      question: 'متى تستخدم afterNextRender؟',
      answer: 'عندما يحتاج الكود DOM حقيقيًا، مثل قياس عنصر، أو يجب أن يعمل في المتصفح فقط.',
    },
  ];
}
