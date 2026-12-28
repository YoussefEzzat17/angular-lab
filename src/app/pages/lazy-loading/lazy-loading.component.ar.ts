import { ChangeDetectionStrategy, Component } from '@angular/core';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { OrderStepsComponent } from '../../shared/order-steps.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import type { PredictChallenge } from '../../shared/predict-output.component';
import { PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import { TermComponent } from '../../shared/term.component';
import { LazyLoadingComponent } from './lazy-loading.component';
import { PreloadingDemoComponent, STRATEGIES } from './preloading-demo.component';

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
  eagerBtn: 'استيرادات Eager',
  lazyBtn: 'loadComponent (كسول)',
  strategyAria: 'استراتيجية التحميل المسبق',
  chunkLabel: 'KB مقطع',
  ready: '✓ نُزّل مسبقًا',
  waiting: 'لم يُنزَّل بعد',
  background: 'نُزّل في الخلفية:',
  idleResult: 'انقر صفحة لترى كم ينتظر المستخدم.',
  instant: '{{path}} فُتحت فورًا؛ مقطعها كان في المتصفح مسبقًا.',
  wait: '{{path}} جعلت المستخدم ينتظر حوالي {{wait}} ms بينما نُزّل مقطعها {{kb}} KB.',
} as const;

/**
 * Arabic body for Lazy Loading. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonMistakeComponent,
    RecapComponent,
    PreloadingDemoComponent,
    PredictOutputComponent,
    OrderStepsComponent,
    TermComponent,
    CodeBlockDirective,
    KnowledgeCheckComponent,
    PageHeaderComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
  ],
  template: `
    <app-lesson-player [topicId]="'lazy-loading'" [section]="section()">
      <ng-template appLessonSection="basics">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-page-header title="التحميل الكسول" illustration="lazy">
        التحميل الكسول يعني أن كود المسار يُنزَّل فقط
        <strong class="text-gold-300">حين يزوره المستخدم فعلًا</strong>،
        بدل شحن مكوّن كل صفحة داخل
        <app-term term="bundle">bundle</app-term>
        الـ JavaScript الرئيسي من أول تحميل.
      </app-page-header>

      <app-lesson-card class="mt-8" tone="amber" label="نموذج ذهني" heading="مطعم يطبخ حسب الطلب">
        <p class="mt-2 text-sm text-stone-400">
          تطبيق Eager مثل بوفيه: كل طبق يُطهى قبل جلوس أول ضيف، فالفتح يطول. تطبيق كسول يطبخ الطبق عند الطلب، فتفتح الأبواب بسرعة وقد يأخذ أول طبق من كل نوع وقتًا أطول قليلًا.
          <strong class="text-stone-200">التحميل المسبق</strong>
          هو المطبخ يجهّز الأطباق الشائعة في لحظة هدوء.
        </p>
      </app-lesson-card>

      <app-lesson-card class="mt-10" label="1 · المشكلة" heading="كل مسار يُشحَن فورًا، زُر أم لم يُزر">
        <p class="mt-2 text-sm text-stone-400">
          مع
          <code class="text-gold-300" dir="ltr">import</code>
          عادي، يدمج Angular مكوّن المسار في الحزمة الرئيسية — الملف الذي يجب أن ينزّله المتصفح ويحلّله قبل أن يبدأ التطبيق، حتى لصفحات قد لا يفتحها أحد.
        </p>
      </app-lesson-card>

      <app-lesson-card class="mt-5" label="2 · تغيير بسطر، مردود حقيقي" heading="استيراد Eager مقابل loadComponent">
        <div class="mt-5 grid gap-4 sm:grid-cols-2">
          <div class="min-w-0 rounded-xl bg-stone-800 p-4">
            <p class="text-xs font-bold text-rose-300">❌ قبل — كل مكوّن في الحزمة الرئيسية</p>
            <pre class="mt-2 overflow-x-auto text-[11px] leading-relaxed text-stone-300" dir="ltr">import &#123; Products &#125; from './exercises/product-card/product-card';
import &#123; Checkout &#125; from './exercises/checkout/checkout';

export const routes: Routes = [
  &#123; path: 'products', component: Products &#125;,
  &#123; path: 'checkout', component: Checkout &#125;,
];</pre>
          </div>
          <div class="min-w-0 rounded-xl bg-gold-950/30 p-4">
            <p class="text-xs font-bold text-emerald-300">✅ بعد — الكود يُحمَّل عند زيارة المسار فقط</p>
            <pre class="mt-2 overflow-x-auto text-[11px] leading-relaxed text-gold-100" dir="ltr">export const routes: Routes = [
  &#123; path: 'products', loadComponent: () =&gt;
      import('./exercises/product-card/product-card')
        .then(m =&gt; m.Products) &#125;,
  &#123; path: 'checkout', loadComponent: () =&gt;
      import('./exercises/checkout/checkout')
        .then(m =&gt; m.Checkout) &#125;,
];</pre>
          </div>
        </div>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="رتّبها" heading="ماذا يحدث عند فتح مسار كسول؟">
        <p class="mt-2 text-sm text-stone-400">ضع هذه الخطوات الأربع بالترتيب في أول زيارة لـ /admin.</p>
        <app-order-steps
          [steps]="lazySteps"
          explanation="لا يُنزَّل شيء لـ /admin حتى يطلبه الزائر. يجد الموجّه المسار الكسول، ينزّل المتصفح ذلك المقطع، ثم يُنشأ المكوّن."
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
      <app-common-mistake class="mt-5" title="استيراد المكوّن أعلى ملف المسارات" [wrong]="mistakeEagerWrong" [right]="mistakeEagerRight" [eyebrow]="ui.mistakeEyebrow" [avoidLabel]="ui.avoid" [doThisLabel]="ui.doThis" [ariaPrefix]="ui.mistakeAria">
        سطر
        <code class="text-gold-300" dir="ltr">import</code>
        أعلى الملف جزء من أول تنزيل. لتقسيم الكود، حمّل المكوّن بـ
        <code class="text-gold-300" dir="ltr">loadComponent</code>
        و
        <code class="text-gold-300" dir="ltr">import()</code>
        ديناميكي داخل المسار.
      </app-common-mistake>
        <app-recap class="mt-5" [items]="recapBasics" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="bundles">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-lesson-card class="mt-5" variant="highlight" label="3 · جرّب — حزمة Eager مقابل كسول" heading="راقب ما يجب أن ينزّله المتصفح عند أول تحميل">
        <p class="mt-2 text-sm text-stone-400">
          اختر استراتيجية تحميل، ثم انقر مسارًا. وضع Eager يحسب كود كل مسار ضمن الحزمة منذ بدء التطبيق. الوضع الكسول ينزّل مقطع المسار لحظة التنقّل إليه فقط.
        </p>

        <div class="mt-4 flex flex-wrap gap-2">
          <button type="button" (click)="setStrategy('eager')" class="rounded-lg px-4 py-2 text-sm font-semibold transition"
            [class.bg-gold-solid]="strategy() === 'eager'" [class.text-white]="strategy() === 'eager'"
            [class.bg-stone-800]="strategy() !== 'eager'" [class.text-stone-300]="strategy() !== 'eager'">{{ ui.eagerBtn }}</button>
          <button type="button" (click)="setStrategy('lazy')" class="rounded-lg px-4 py-2 text-sm font-semibold transition"
            [class.bg-gold-solid]="strategy() === 'lazy'" [class.text-white]="strategy() === 'lazy'"
            [class.bg-stone-800]="strategy() !== 'lazy'" [class.text-stone-300]="strategy() !== 'lazy'">{{ ui.lazyBtn }}</button>
        </div>

        <div class="mt-5 rounded-xl bg-stone-900 p-4">
          <p class="text-xs text-stone-400">الحزمة الابتدائية عند بدء التطبيق</p>
          <div class="mt-2 h-3 w-full overflow-hidden rounded-full bg-stone-800">
            <div class="h-full w-full origin-left rtl:origin-right transition-transform duration-300 ease-in-out rounded-full bg-gold-500" [style.transform]="'scaleX(' + initialBundlePercent() / 100 + ')'"></div>
          </div>
          <p class="mt-2 text-sm text-stone-300">
            <strong class="text-gold-300">{{ initialBundleKb() }} KB</strong> في الحزمة الرئيسية
            <span class="text-stone-500">(هيكل التطبيق = 40 KB{{ strategy() === 'eager' ? ' + كل المسارات' : '' }})</span>
          </p>
        </div>

        <div class="mt-4 grid gap-3 sm:grid-cols-3">
          @for (route of routeChunksAr; track route.path) {
            <button type="button" (click)="navigateTo(route)" class="rounded-xl border border-stone-800 bg-stone-900 p-4 text-start transition hover:border-gold-400/50">
              <p class="text-sm font-semibold text-stone-100">{{ route.label }}</p>
              <p class="mt-1 text-xs text-stone-500" dir="ltr">{{ route.path }} · {{ route.kb }} KB</p>
              @if (strategy() === 'lazy') {
                @if (loadedChunks().has(route.path)) {
                  <p class="mt-2 text-xs font-semibold text-emerald-400">✓ نُزّل المقطع</p>
                } @else {
                  <p class="mt-2 text-xs font-semibold text-stone-500">لم يُجلب بعد — انقر للزيارة</p>
                }
              }
            </button>
          }
        </div>

        @if (lastEvent()) {
          <p class="mt-4 text-xs text-stone-500">{{ lastEvent() }}</p>
        }
      </app-lesson-card>

      <app-lesson-card class="mt-5" label="4 · لماذا يهم" heading="حزمة ابتدائية أصغر، أول رسم أسرع">
        <div class="mt-4 grid gap-3 sm:grid-cols-3">
          <div class="rounded-xl bg-stone-800 p-4">
            <p class="text-xs font-bold text-gold-300">حزمة رئيسية أصغر</p>
            <p class="mt-1 text-xs text-stone-400">المتصفح ينزّل ويحلّل أقل JavaScript قبل أن يصبح التطبيق تفاعليًا.</p>
          </div>
          <div class="rounded-xl bg-stone-800 p-4">
            <p class="text-xs font-bold text-gold-300">تحميل عند الطلب</p>
            <p class="mt-1 text-xs text-stone-400">مقطع المسار يُجلب لحظة تنقّل المستخدم إليه فقط.</p>
          </div>
          <div class="rounded-xl bg-stone-800 p-4">
            <p class="text-xs font-bold text-gold-300">تغيير بسطر</p>
            <p class="mt-1 text-xs text-stone-400"><code class="text-gold-300" dir="ltr">component: X</code> يصبح <code class="text-gold-300" dir="ltr">loadComponent: () =&gt; import(...)</code>.</p>
          </div>
        </div>
      </app-lesson-card>
        <app-recap class="mt-5" [items]="recapBundles" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="preloading">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <app-lesson-card class="mt-8" label="تحميل مسبق · استراتيجيات" heading="جلب المقاطع الكسولة في الخلفية">
          <p class="mt-2 text-sm text-stone-400">
            التحميل الكسول يؤخّر كود المسار حتى يفتحه المستخدم. التحميل المسبق ينزّل تلك المقاطع في الخلفية بعد رسم الشاشة الأولى، فيبدو التنقّل التالي فوريًا. افتراضي Angular هو
            <code class="text-gold-300" dir="ltr">NoPreloading</code>.
          </p>
          <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">import &#123; provideRouter, withPreloading, PreloadAllModules &#125; from '@angular/router';

provideRouter(routes, withPreloading(PreloadAllModules));</pre>
        </app-lesson-card>

        <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="اختر استراتيجية وانقر الصفحات" headingSize="lg">
          <p class="mt-2 text-sm text-stone-400">
            قارن وقت الانتظار عند أول نقرة مع البيانات المستهلكة في الخلفية. لا خيار مجاني: تتبادل أحدهما بالآخر.
          </p>
          <app-preloading-demo
            [strategyAria]="ui.strategyAria"
            [strategies]="strategiesAr"
            [chunkLabel]="ui.chunkLabel"
            [readyLabel]="ui.ready"
            [waitingLabel]="ui.waiting"
            [backgroundLabel]="ui.background"
            [idleResult]="ui.idleResult"
            [instantResult]="ui.instant"
            [waitResult]="ui.wait"
          />
        </app-lesson-card>

        <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="متى يُنزَّل مقطع admin؟">
          <app-predict-output
            [challenge]="preloadChallenge"
            [checkLabel]="ui.checkAnswer"
            [retryLabel]="ui.tryAgain"
            [correctLabel]="ui.correct"
            [notQuiteLabel]="ui.notQuite"
            [pickFirst]="ui.pickFirst"
          />
        </app-lesson-card>
        <app-recap class="mt-5" [items]="recapPreloading" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="devtools">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <app-lesson-card class="mt-10" label="أدوات المطوّر · قِس" heading="شاهد كل مقطع يُحمَّل في المتصفح">
          <p class="mt-2 text-sm text-stone-400">
            افتح تبويب Network، أعد التحميل، وصفِّ حسب JS. ملف المسار الكسول يظهر فقط بعد التنقّل إليه.
            قارن حجم النقل الابتدائي قبل وبعد إضافة
            <code class="text-gold-300" dir="ltr">loadComponent</code>.
          </p>
          <ul class="mt-4 space-y-2 text-sm text-stone-300">
            <li>Chrome / Edge: DevTools → Network → صفِّ <code class="text-gold-300" dir="ltr">JS</code></li>
            <li>الطرفية: <code class="text-gold-300" dir="ltr">ng build</code> يسرد كل مقطع وحجمه</li>
          </ul>
        </app-lesson-card>

      <app-lesson-card class="mt-5" variant="danger" label="أخطاء شائعة" heading="أخطاء تحميل كسول تجنّبها">
        <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
          <li><strong class="text-stone-100">استيراد مكوّن كسول في مكان آخر.</strong> استيراد عادي واحد في الحزمة الرئيسية يعيده إليها، فلا يبقى المقطع منفصلًا.</li>
          <li><strong class="text-stone-100">تحميل كل شيء كسولًا.</strong> كل مقطع طلب إضافي. قسّم حسب المسار أو الميزة الكبيرة، لا حسب مكوّن صغير.</li>
          <li><strong class="text-stone-100">عدم فحص مخرجات البناء.</strong> شغّل <code class="text-gold-300" dir="ltr">ng build</code> واقرأ أحجام المقاطع — هذه الطريقة الوحيدة لتعرف أنها نجحت.</li>
        </ul>
      </app-lesson-card>

        <app-recap class="mt-5" [items]="recapDevtools" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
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
export class LazyLoadingArComponent extends LazyLoadingComponent {
  protected readonly ui = UI;

  protected readonly routeChunksAr = [
    { path: '/products', label: 'المنتجات', kb: 38 },
    { path: '/checkout', label: 'الدفع', kb: 22 },
    { path: '/favorites', label: 'المفضّلة', kb: 14 },
  ];

  protected readonly strategiesAr = STRATEGIES.map((s) => {
    switch (s.id) {
      case 'none':
        return { ...s, label: 'بلا تحميل مسبق', blurb: 'لا يُنزَّل شيء حتى يتنقّل المستخدم. أصغر أول تحميل، لكن أول نقرة على كل صفحة تنتظر.' };
      case 'all':
        return { ...s, label: 'PreloadAllModules', blurb: 'بعد جاهزية الصفحة الأولى، يُجلب كل مقطع كسول في الخلفية. نقرات سريعة، لكنه ينزّل صفحات قد لا يزورها أحد.' };
      default:
        return { ...s, label: 'انتقائي', blurb: 'استراتيجية مخصّصة تحمّل مسبقًا فقط المسارات ذات data: { preload: true }، الصفحات التي يفتحها معظم الناس تاليًا.' };
    }
  });

  override setStrategy(strategy: 'eager' | 'lazy'): void {
    this.strategy.set(strategy);
    this.loadedChunks.set(new Set());
    this.lastEvent.set(
      strategy === 'eager'
        ? 'وضع Eager: كل مسار موجود مسبقًا في الحزمة الرئيسية.'
        : 'وضع كسول: لا يُجلب شيء حتى تزور مسارًا.',
    );
  }

  override navigateTo(route: { path: string; label: string; kb: number }): void {
    if (this.strategy() === 'eager') {
      this.lastEvent.set(`انتقلت إلى ${route.path} — كوده نُزّل عند بدء التطبيق.`);
      return;
    }
    const already = this.loadedChunks().has(route.path);
    this.loadedChunks.update((chunks) => new Set(chunks).add(route.path));
    this.lastEvent.set(
      already
        ? `انتقلت إلى ${route.path} — المقطع كان مخزَّنًا، بلا تنزيل جديد.`
        : `انتقلت إلى ${route.path} — جُلب مقطعه ${route.kb} KB عند الطلب.`,
    );
  }

  override readonly lazySteps = [
    'الزائر ينقر رابطًا إلى /admin',
    'الموجّه يطابق المسار الكسول',
    'المتصفح ينزّل مقطع admin',
    'Angular ينشئ مكوّن admin ويعرضه',
  ];

  override readonly preloadChallenge: PredictChallenge = {
    question: 'التطبيق يستخدم withPreloading(PreloadAllModules) و/admin مسار كسول. المستخدم يفتح الصفحة الرئيسية ولا ينقر شيئًا. هل نُزّل مقطع admin؟',
    options: [
      { id: 'yes', text: 'نعم، في الخلفية بعد جاهزية الشاشة الأولى' },
      { id: 'no', text: 'لا، المسارات الكسولة تُنزَّل عند التنقّل فقط' },
      { id: 'login', text: 'فقط بعد تسجيل الدخول' },
    ],
    correct: 'yes',
    explanation: 'PreloadAllModules يجلب كل مقطع كسول بعد استقرار التطبيق، دون انتظار نقرة. المسار ما زال كسولًا لأول تحميل، لكن عند النقر غالبًا يكون الكود جاهزًا. لتوفير البيانات استخدم استراتيجية انتقائية.',
  };

  protected override readonly recapBasics = [
    'loadComponent ينزّل الصفحة فقط عند فتح مسارها.',
    'أول تنزيل يصغر، فيبدأ التطبيق أسرع.',
    'تغيير بسطر واحد لكل مسار.',
  ];
  protected override readonly recapBundles = [
    'مسارات Eager تُدمج معًا؛ الكسولة تصبح مقاطع منفصلة.',
    'قارن الحجم الابتدائي لترى ما يوفّره التحميل الكسول.',
    'قِس الأحجام الحقيقية بعد كل بناء.',
  ];
  protected override readonly recapPreloading = [
    'استراتيجية تحميل مسبق تنزّل المقاطع الكسولة في الخلفية.',
    'PreloadAllModules يجلب الكل بعد أول تحميل؛ بلا تحميل مسبق ينتظر النقرة.',
    'اختر الاستراتيجية التي تناسب حركة المستخدمين.',
  ];
  protected override readonly recapDevtools = [
    'تبويب Network يظهر كل مقطع وهو يُحمَّل.',
    'ابحث عن ملفات .js جديدة عند فتح مسار كسول.',
    'افحص الحجم والتوقيت قبل تغييرك وبعده.',
  ];

  override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'ما التغيير بسطر الذي يحوّل مسار Eager إلى كسول؟',
      answer: "component: X يصبح loadComponent: () => import('./path').then(m => m.X).",
    },
    {
      question: 'لماذا يزيل الـ resolver الحاجة لمؤشّر تحميل يدوي في المكوّن؟',
      answer: 'الموجّه ينتظر جلب البيانات من الـ resolver قبل تفعيل المسار، فيبدأ المكوّن والبيانات جاهزة.',
    },
    {
      question: 'ماذا يمكن أن يُرجع CanActivateFn، وما معنى كل قيمة؟',
      answer: 'true (اسمح)، false (امنع)، أو UrlTree (أعد التوجيه) — إرجاع UrlTree يتجنّب ومضة الصفحة الممنوعة قبل إعادة التوجيه.',
    },
  ];
}
