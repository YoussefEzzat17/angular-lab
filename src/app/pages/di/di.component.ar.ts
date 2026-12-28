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
import { TermComponent } from '../../shared/term.component';
import {
  DiComponent,
  DiPrivateCounterComponent,
  DiSharedCounterComponent,
} from './di.component';
import { DiTreeDemoComponent } from './di-tree-demo.component';
import { ProviderRecipeDemoComponent } from './provider-recipe-demo.component';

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
  treeIntroBefore: 'كل مكوّن يطلب',
  treeIntroAfter: 'فعّل «وفّر هنا» لتعطي مكوّنًا (وكل ما تحته) نسخته الخاصة.',
  treeAria: 'شجرة المكوّنات',
  treeInstance: 'نسخة #',
  treeProvide: 'وفّر هنا',
  treeAdd: '+1 عنصر',
  treeItemsAria: 'عناصر في هذه السلة',
  treeReset: 'إعادة تعيين',
  treeRoot: 'من حاقن الجذر',
  treeOwn: 'نسخته الخاصة',
  treeShared: 'مشتركة من ',
  treeSummaryOne: 'نسخة واحدة مشتركة بين كل المكوّنات الخمسة.',
  treeSummaryMany: '{{n}} نسخ موجودة. المكوّنات بنفس الرقم تتشارك سلة واحدة.',
  recipeAria: 'وصفة الموفّر',
  recipeLangAria: 'رمز اللغة',
  recipeLang: 'رمز LANG:',
  recipeBuilt: 'الكائنات المُنشأة:',
  recipeSame: 'طُلب مرتين، نفس الكائن:',
  recipeYes: 'نعم',
  recipeNo: 'لا',
} as const;

const RECIPE_BLURBS = {
  class: 'Angular يستدعي new RealGreeter() نيابة عنك، ويمكن لـ RealGreeter أن inject() تبعياته.',
  fake: 'نفس الرمز، صنف مختلف. المستدعون لا يتغيّرون أبدًا. هكذا يستبدل الاختبار بنسخة وهمية.',
  value: 'تسلّم Angular كائنًا جاهزًا. لا يُنشأ شيء، فيبقى builds عند 0.',
  factory: 'دالة تقرّر ماذا تبني، ويمكنها قراءة رموز أخرى (هنا اللغة) أثناء ذلك.',
} as const;

/**
 * Arabic body for Dependency Injection. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CodeBlockDirective,
    CodeOutputComponent,
    CommonMistakeComponent,
    DiPrivateCounterComponent,
    DiSharedCounterComponent,
    DiTreeDemoComponent,
    FlowDiagramComponent,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    OrderStepsComponent,
    PageHeaderComponent,
    PredictOutputComponent,
    ProviderRecipeDemoComponent,
    RecapComponent,
    TermComponent,
  ],
  template: `
    <app-lesson-player [topicId]="'di'" [section]="section()">
      <ng-template appLessonSection="basics">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-page-header title="حقن التبعيات" illustration="di">
        يجب ألا يبني الـ component الأشياء التي يعتمد عليها — مكوّن يكتب
        <code class="text-gold-300" dir="ltr">new CartService()</code>
        لا يمكنه مشاركة تلك السلة مع مكوّن آخر، ويصعب اختباره.
        بدل ذلك <em>يطلب</em> من Angular واحدة بـ <code class="text-gold-300" dir="ltr">inject()</code>،
        و<app-term term="injector">حاقن</app-term> Angular يقرّر إن يسلّم نسخة مشتركة أو ينشئ جديدة.
        انقر العدادات أدناه لترى الفرق.
      </app-page-header>

      <app-lesson-card class="mt-8" variant="danger" label="المشكلة" heading="إن بنى كل مكوّن نسخته، لا شيء يُشارك">
        <p class="mt-2 text-sm text-stone-400">
          مكوّنان يكتبان <code class="text-gold-300" dir="ltr">new CartService()</code> فتصيران سلتان.
          إضافة عنصر في واحدة لا يظهر في الأخرى. ولاختبار أي مكوّن تُحصر بالخدمة الحقيقية ونداءاتها الشبكية.
        </p>
      </app-lesson-card>

      <app-lesson-card class="mt-5" tone="amber" label="النموذج الذهني" heading="مكتب استقبال فندق">
        <p class="mt-2 text-sm text-stone-400">
          لا تحمل مناشفك، تطلب من المكتب. المكتب (<strong class="text-stone-200">الحاقن</strong>) يعرف أين تُحفظ المناشف،
          يسلّمك المخزون المشترك، أو يجلب طقمًا جديدًا لغرفتك إن كان الفندق معدًّا كذلك.
          تقول فقط <em>ماذا</em> تحتاج، لا <em>كيف</em> يُصنع.
        </p>
      </app-lesson-card>

      <div class="mt-5 grid gap-5 md:grid-cols-2">
        <app-lesson-card label="1 · inject()" heading="اطلبه، لا تبنِه">
          <p class="mt-2 text-sm text-stone-400">
            صنف معلَّم <code class="text-gold-300" dir="ltr">&#64;Injectable</code> يمكن طلبه في أي مكان بـ
            <code class="text-gold-300" dir="ltr">inject(Service)</code>.
            <code class="text-gold-300" dir="ltr">providedIn: 'root'</code>
            يخبر Angular بإنشاء نسخة واحدة بالضبط للتطبيق كله.
          </p>
          <app-flow-diagram class="mt-4 block" from="inject(CartService)" to="الحاقن يسلّم النسخة" direction="right" />
          <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ rootCode }}</pre>
        </app-lesson-card>
      </div>
        <app-recap class="mt-5" [items]="recapBasics" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="service">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <app-lesson-card class="mt-10" label="الخدمة" heading="صنف عادي يستطيع Angular تسليمه">
          <p class="mt-2 text-sm text-stone-400">
            الخدمة صنف عادي يحمل منطقًا أو بيانات تريد مشاركتها. علّمه بـ
            <code class="text-gold-300" dir="ltr">&#64;Service()</code>
            فيجعله Angular متاحًا في كل مكان، منشئًا نسخة مشتركة واحدة أول مرة يطلبها أحد.
          </p>
          <pre class="mt-4" [appCode]="serviceCode"></pre>
        </app-lesson-card>

        <app-lesson-card class="mt-5" label="القديم والجديد" heading="&#64;Service() و&#64;Injectable">
          <p class="mt-2 text-sm text-stone-400">
            لخدمات على مستوى التطبيق، <code class="text-gold-300" dir="ltr">&#64;Service()</code> الشكل المختصر في Angular 22.
            معظم الكود الموجود والدروس تستخدم
            <code class="text-gold-300" dir="ltr">&#64;Injectable(&#123; providedIn: 'root' &#125;)</code>.
            كلاهما يعمل. إن أردت خدمة توفّرها بنفسك، استخدم
            <code class="text-gold-300" dir="ltr">&#64;Service(&#123; autoProvided: false &#125;)</code>
            وضعها في مصفوفة <code class="text-gold-300" dir="ltr">providers</code>.
          </p>
        </app-lesson-card>

        <app-common-mistake
          class="mt-5"
          title="خدمة بلا مزيّن"
          [wrong]="mistakeDecoratorWrong"
          [right]="mistakeDecoratorRight"
          [eyebrow]="ui.mistakeEyebrow"
          [avoidLabel]="ui.avoid"
          [doThisLabel]="ui.doThis"
          [ariaPrefix]="ui.mistakeAria"
        >
          بلا مزيّن لا يعرف Angular أن الصنف خدمة، فيفشل
          <code class="text-gold-300" dir="ltr">inject(CartService)</code>
          بخطأ «لا موفّر».
        </app-common-mistake>

        <app-recap class="mt-5" [items]="recapService" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="scope">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div class="mt-10 grid gap-5 md:grid-cols-2">
        <app-lesson-card variant="highlight" label="2 · نسخة مشتركة واحدة" heading="providedIn: 'root'">
          <p class="mt-2 text-sm text-stone-400">
            كلا المكوّنين يحقنان نفس خدمة الجذر. نفس رقم النسخة، نفس العدّاد — انقر أيًّا منهما.
          </p>
          <div class="mt-4 grid gap-3 sm:grid-cols-2">
            <app-di-shared-counter />
            <app-di-shared-counter />
          </div>
        </app-lesson-card>
        <app-lesson-card variant="highlight" class="md:col-span-2" label="3 · نسخة لكل واحد" heading="providers: [ … ] على المكوّن">
          <p class="mt-2 text-sm text-stone-400">
            عندما يدرج المكوّن الخدمة في <code class="text-gold-300" dir="ltr">providers</code> الخاصة به،
            Angular ينشئ نسخة جديدة لكل نسخة من ذلك المكوّن. أرقام مختلفة، عدّادات مستقلة.
          </p>
          <div class="mt-4 grid gap-3 sm:grid-cols-2">
            <app-di-private-counter />
            <app-di-private-counter />
          </div>
          <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ providersCode }}</pre>
        </app-lesson-card>
      </div>

      <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="نسختان، نفس الخدمة">
        <app-predict-output
          [challenge]="scopeChallenge"
          [checkLabel]="ui.checkAnswer"
          [retryLabel]="ui.tryAgain"
          [correctLabel]="ui.correct"
          [notQuiteLabel]="ui.notQuite"
          [pickFirst]="ui.pickFirst"
        />
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="شاهد · من يحصل على أي نسخة؟" heading="وفّر خدمة في مستويات مختلفة من الشجرة">
        <ol class="mt-2 list-decimal space-y-1 ps-5 text-sm text-stone-400">
          <li>اضغط <strong class="text-stone-200">+1 عنصر</strong> على البطاقة 1. كل مكوّن يظهر 1، لأنهم يتشاركون نسخة الجذر.</li>
          <li>فعّل <strong class="text-stone-200">وفّر هنا</strong> لـ ProductListComponent. القائمة وبطاقتاها تتشاركان سلة جديدة. الرأس والتطبيق ما زالا على الجذر.</li>
          <li>فعّله أيضًا للبطاقة 2. تغادر سلة القائمة وتحصل على سلة خاصة.</li>
        </ol>
        <app-di-tree-demo
          [introBefore]="ui.treeIntroBefore"
          [introAfter]="ui.treeIntroAfter"
          [treeAria]="ui.treeAria"
          [instancePrefix]="ui.treeInstance"
          [provideLabel]="ui.treeProvide"
          [addLabel]="ui.treeAdd"
          [itemsAria]="ui.treeItemsAria"
          [resetLabel]="ui.treeReset"
          [rootSource]="ui.treeRoot"
          [ownSource]="ui.treeOwn"
          [sharedPrefix]="ui.treeShared"
          [summaryOne]="ui.treeSummaryOne"
          [summaryMany]="ui.treeSummaryMany"
        />
      </app-lesson-card>
        <app-recap class="mt-5" [items]="recapScope" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="providers">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-lesson-card class="mt-8" tone="amber" label="النموذج الذهني" heading="الرمز اسم في قائمة">
        <p class="mt-2 text-sm text-stone-400">
          يمكن للصنف أن يكون رمز نفسه، لكن أحيانًا لا يوجد صنف تطلبه: عنوان URL، كائن إعدادات، علم ميزة.
          لتلك تصنع <code class="text-gold-300" dir="ltr">InjectionToken</code>.
          الموفّر وصفة المطبخ لذلك الاسم، ويمكنك تغيير الوصفة دون تغيير من يطلبها.
        </p>
        <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ tokenCode }}</pre>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="غيّر الوصفة، أبقِ المستدعي" headingSize="lg">
        <p class="mt-2 text-sm text-stone-400">
          المستدعي يكتب دائمًا <code class="text-gold-300" dir="ltr">inject(GREETER)</code>.
          اختر موفّرًا وشاهد ما يعود. هذا يشغّل حاقن Angular حقيقيًا.
        </p>
        <app-provider-recipe-demo
          [recipeAria]="ui.recipeAria"
          [langAria]="ui.recipeLangAria"
          [langLabel]="ui.recipeLang"
          [builtLabel]="ui.recipeBuilt"
          [sameLabel]="ui.recipeSame"
          [yesLabel]="ui.recipeYes"
          [noLabel]="ui.recipeNo"
          [blurbs]="recipeBlurbs"
        />
      </app-lesson-card>

      <div class="mt-5 grid gap-5 md:grid-cols-2">
        <app-lesson-card label="موفّرات مخصّصة" heading="بدّل التنفيذ بـ useClass أو useValue أو useFactory">
          <p class="mt-2 text-sm text-stone-400">
            الموفّر يخبر الحاقن كيف ينشئ رمزًا.
            <code class="text-gold-300" dir="ltr">useClass</code> يستبدل صنفًا بآخر،
            <code class="text-gold-300" dir="ltr">useValue</code> يوفّر قيمة ثابتة، و
            <code class="text-gold-300" dir="ltr">useFactory</code> يبني النسخة بدالة.
            الاختبارات تستخدم الفكرة نفسها لاستبدال خدمات حقيقية بوهمية.
          </p>
          <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">providers: [
  &#123; provide: CartService, useClass: FakeCartService &#125;,
  &#123; provide: API_URL, useValue: '/api' &#125;,
]</pre>
        </app-lesson-card>
      </div>

      <app-lesson-card class="mt-5" variant="danger" label="أخطاء شائعة" heading="أخطاء حقن التبعيات يجب تجنّبها">
        <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
          <li><strong class="text-stone-100">توقّع حالة مشتركة والحصول على نسخ.</strong> خدمة في <code class="text-gold-300" dir="ltr">providers</code> المكوّن تُنشأ من جديد لذلك المكوّن. استخدم <code class="text-gold-300" dir="ltr">providedIn: 'root'</code> عندما يجب أن يتشارك الجميع واحدة.</li>
          <li><strong class="text-stone-100">إنشاء خدمة بـ new.</strong> <code class="text-gold-300" dir="ltr">new CartService()</code> يتجاوز DI، فلا تحصل على تبعياتها ويصعب استبدالها في الاختبار. استخدم <code class="text-gold-300" dir="ltr">inject(CartService)</code>.</li>
          <li><strong class="text-stone-100">خدمتان تحتاج كل منهما الأخرى.</strong> التبعية الدائرية رائحة تصميم سيئة. انقل الجزء المشترك إلى خدمة ثالثة.</li>
        </ul>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="رتّب الخطوات" heading="ماذا يفعل inject(CartService)">
        <p class="mt-2 text-sm text-stone-400">رتّب الخطوات كما يؤدّيها الحاقن أول مرة يطلب فيها أحد خدمة جذر.</p>
        <app-order-steps
          [steps]="injectSteps"
          explanation="المكوّن يسمي الرمز فقط. الحاقن يبحث عن موفّر صاعدًا من المكوّن إلى الجذر. إن لم تكن هناك نسخة بعد ينشئ واحدة ويحتفظ بها، فكل طلب لاحق يحصل على نفس الكائن."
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

        <app-recap class="mt-5" [items]="recapProviders" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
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
      <ng-template appLessonSection="lazy">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <app-lesson-card class="mt-10" label="المشكلة" heading="خدمة كبيرة نادرًا ما تُستخدم ما زالت تكلّف كل زائر">
          <p class="mt-2 text-sm text-stone-400">
            إن استورد المكوّن خدمة ثقيلة أعلى الملف، يدخل كودها أول تنزيل حتى لو لم يضغط المستخدم الزر الذي يحتاجها.
            <code class="text-gold-300" dir="ltr">injectAsync()</code>
            يحمّل الخدمة فقط عندما تطلبها.
          </p>
        </app-lesson-card>

        <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="حمّل الخدمة عند الحاجة">
          <div class="mt-3 flex flex-wrap items-center gap-3">
            <button type="button" (click)="buildReport()" [disabled]="reportBusy()"
                    class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover disabled:cursor-not-allowed disabled:opacity-50">
              {{ reportBusy() ? 'جارٍ التحميل…' : 'ابنِ تقريرًا' }}
            </button>
            <p class="text-sm text-stone-400" aria-live="polite">حالة الخدمة: <strong class="text-stone-100">{{ reportStateAr() }}</strong></p>
          </div>
          <app-code-output class="mt-4 block" [code]="lazyCode" [codeLabel]="ui.code" [seesLabel]="ui.sees" caption="الضغطة الأولى تنزّل الخدمة. الضغطات اللاحقة تعيد استخدام نفس النسخة.">
            <p class="text-sm text-stone-200" aria-live="polite">{{ reportText() || 'لا تقرير بعد.' }}</p>
          </app-code-output>
        </app-lesson-card>

        <app-lesson-card class="mt-5" label="حسنٌ أن تعرف" heading="ما تحتاجه">
          <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
            <li>يجب أن توفّر الخدمة نفسها (<code class="text-gold-300" dir="ltr">&#64;Service()</code> أو <code class="text-gold-300" dir="ltr">providedIn: 'root'</code>).</li>
            <li>تعيد دالة. استدعِها و<code class="text-gold-300" dir="ltr">await</code> النتيجة، فتحصل على النسخة المشتركة الواحدة.</li>
            <li>يمكنك التحميل المسبق في وقت الخمول بـ <code class="text-gold-300" dir="ltr">&#123; prefetch: onIdle &#125;</code>، فتشعر النقرة بالفورية.</li>
          </ul>
        </app-lesson-card>

        <app-recap class="mt-5" [items]="recapLazy" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>
    </app-lesson-player>
  `,
})
export class DiArComponent extends DiComponent {
  protected readonly ui = UI;
  protected readonly recipeBlurbs = RECIPE_BLURBS;

  protected reportStateAr(): string {
    switch (this.reportState()) {
      case 'not loaded':
        return 'غير محمّلة';
      case 'loading':
        return 'جارٍ التحميل';
      default:
        return 'محمّلة';
    }
  }

  protected override readonly recapBasics = [
    'inject() يطلب من Angular نسخة جاهزة بدل بنائها.',
    'الحاقن يسلّم نفس النسخة لكل من يطلب.',
    'فكّر فيه كمكتب استقبال فندق: تطلب، فيوفّر.',
  ];
  protected override readonly recapScope = [
    "providedIn: 'root' يعطي نسخة مشتركة واحدة للتطبيق كله.",
    'providers على مكوّن يعطي ذلك المكوّن نسخته.',
    'الحاقن يبحث عن موفّر بدءًا من المكوّن صاعدًا.',
  ];
  protected override readonly recapProviders = [
    'الرمز الاسم الذي تطلبه؛ الموفّر وصفة ما تحصل عليه.',
    'useClass وuseValue وuseFactory تغيّر الوصفة لا المستدعي.',
    'هكذا تستبدل الاختبارات خدمة حقيقية بوهمية.',
  ];
  protected override readonly recapService = [
    'الخدمة صنف يحمل منطقًا أو بيانات مشتركة.',
    "@Service() الشكل المختصر في Angular 22؛ @Injectable({ providedIn: 'root' }) يعمل أيضًا.",
    'بلا مزيّن، لا يستطيع Angular حقن الصنف.',
  ];
  protected override readonly recapLazy = [
    'injectAsync() يحمّل خدمة أول مرة تحتاجها.',
    'كودها يذهب إلى ملف منفصل يُنزَّل لاحقًا.',
    'التحميل المسبق في الخمول يجعل أول استخدام فوريًا.',
  ];

  override readonly scopeChallenge: PredictChallenge = {
    question: 'PrivateCounter مدرج في providers المكوّن. وضعت نسختين من <app-di-private-counter /> في الصفحة وضغطت +1 مرة على الأولى. ماذا يظهر العدّادان؟',
    options: [
      { id: 'both1', text: '1 و1' },
      { id: 'one0', text: '1 و0' },
      { id: 'zeroes', text: '0 و0' },
    ],
    correct: 'one0',
    explanation:
      'providers على المكوّن ينشئ نسخة خدمة لكل نسخة مكوّن. العدّادان يمسكان كائنين مختلفين، فضغط +1 على واحد لا يمس الآخر. مع providedIn root كانا سيظهران 1 معًا.',
  };

  override readonly injectSteps = [
    'مكوّن يستدعي inject(CartService)',
    'الحاقن يبحث عن موفّر لذلك الرمز، بدءًا من المكوّن صاعدًا',
    'يجد providedIn root وينشئ النسخة لأنه لا يوجد أي منها بعد',
    'يخزّن النسخة ويعيدها، وكل inject() لاحق يحصل على نفسها',
  ];

  override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: "ماذا يعطيك providedIn: 'root'؟",
      answer: 'نسخة واحدة على مستوى التطبيق، تُنشأ كسولًا أول مرة يحقنها شيء — وتُزال بالـ tree-shaking إن لم يطلبها أحد.',
    },
    {
      question: 'متى تضع خدمة في providers مكوّن بدل ذلك؟',
      answer: 'عندما يحتاج كل مكوّن (أو كل نسخة منه) حالته الخاصة، مثل حالة تحرير لكل صف، ويجب تدمير النسخة مع المكوّن.',
    },
    {
      question: 'لماذا inject() أفضل من new Service() للاختبار؟',
      answer: 'في الاختبار يمكنك إخبار الحاقن بتوفير وهمي مكانه، فلا يلمس المكوّن المختبر الخدمة الحقيقية أو الشبكة.',
    },
  ];
}
