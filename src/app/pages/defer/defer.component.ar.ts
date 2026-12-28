import { ChangeDetectionStrategy, Component } from '@angular/core';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { OrderStepsComponent } from '../../shared/order-steps.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import type { PredictChallenge } from '../../shared/predict-output.component';
import { PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import { DeferHeavyWidgetComponent } from './defer-heavy-widget.component';
import { DeferComponent } from './defer.component';

/** Shared chrome labels for widgets inside this Arabic lesson. */
const UI = {
  remember: 'تذكّر',
  recapAria: 'ملخص',
  knowledgeEyebrow: 'تحقق من فهمك',
  knowledgeHeading: 'أسئلة سريعة',
  knowledgeLead: 'فكّر في كل إجابة قبل أن تكشفها.',
  qPrefix: 'س: ',
  aPrefix: 'ج:',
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
  loadWidget: 'حمّل الودجت',
  createdSoFar: 'الودجات المُنشأة حتى الآن:',
  placeholderWhen: 'عنصر نائب: الودجت لم يُحمَّل بعد.',
  loading: 'جارٍ التحميل…',
  clickLoad: 'انقر لتحميل الودجت',
  timerPlaceholder: 'عنصر نائب: يصل خلال نحو 4 ثوانٍ…',
  viewportPlaceholder: 'عنصر نائب: مرّرني إلى الشاشة',
  widgetTitle: '📊 وُدجت ثقيل حُمّل',
  widgetDetail: 'أُنشئ في {{createdAt}}. كوده لم يكن في أول تنزيل.',
} as const;

/**
 * Arabic body for @defer. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RecapComponent,
    DeferHeavyWidgetComponent,
    CodeBlockDirective,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    OrderStepsComponent,
    PageHeaderComponent,
    PredictOutputComponent,
  ],
  template: `
    <app-lesson-player [topicId]="'defer'" [section]="section()">
      <ng-template appLessonSection="basics">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="كتل @defer" illustration="defer">
            بعض أجزاء الصفحة ثقيلة وغير لازمة فورًا: مخطط في أسفل الصفحة، محرّر خلف زر، قسم تعليقات.
            <code class="text-gold-300" dir="ltr">&#64;defer</code>
            يخبر Angular بترك ذلك الجزء خارج أول تنزيل وجلبه لاحقًا.
            قالبك يبقى قطعة HTML واحدة؛ Angular يتولّى التقسيم.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · الفكرة" heading="لفّ الجزء الثقيل في @defer">
            <p class="mt-2 text-sm text-stone-400">
              المحتوى داخل
              <code class="text-gold-300" dir="ltr">&#64;defer</code>
              يُنزَّل فقط حين يطلق
              <strong class="text-stone-200">المحفّز</strong>.
              حتى ذلك تعرض
              <code class="text-gold-300" dir="ltr">&#64;placeholder</code>.
              أثناء التنزيل يمكن عرض
              <code class="text-gold-300" dir="ltr">&#64;loading</code>،
              وإن فشل التنزيل
              <code class="text-gold-300" dir="ltr">&#64;error</code>.
            </p>
            <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ basicsCode }}</pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="2 · الكتل الأربع" heading="غرض كل كتلة">
            <div class="mt-3 grid gap-3 sm:grid-cols-2">
              <div class="rounded-xl bg-stone-950 p-4">
                <p class="font-mono text-sm font-bold text-gold-300" dir="ltr">&#64;defer</p>
                <p class="mt-1 text-sm text-stone-300">المحتوى الحقيقي. مكوّناته وتوجيهاته وأنابيبه تُجلب عند إطلاق المحفّز.</p>
              </div>
              <div class="rounded-xl bg-stone-950 p-4">
                <p class="font-mono text-sm font-bold text-gold-300" dir="ltr">&#64;placeholder</p>
                <p class="mt-1 text-sm text-stone-300">يظهر قبل المحفّز. يُشحَن مع الصفحة، فابقِه صغيرًا وبنفس حجم المحتوى الحقيقي.</p>
              </div>
              <div class="rounded-xl bg-stone-950 p-4">
                <p class="font-mono text-sm font-bold text-gold-300" dir="ltr">&#64;loading</p>
                <p class="mt-1 text-sm text-stone-300">يظهر أثناء التنزيل. <code class="text-gold-300" dir="ltr">after 100ms; minimum 1s</code> يمنع وميض مؤشّر لحظة.</p>
              </div>
              <div class="rounded-xl bg-stone-950 p-4">
                <p class="font-mono text-sm font-bold text-gold-300" dir="ltr">&#64;error</p>
                <p class="mt-1 text-sm text-stone-300">يظهر إن فشل التنزيل، مثل انقطاع الاتصال.</p>
              </div>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="3 · جرّب" heading="حمّله عند الطلب بشرط">
            <p class="mt-2 text-sm text-stone-400">
              هذه الكتلة تستخدم
              <code class="text-gold-300" dir="ltr">&#64;defer (when loadIt())</code>.
              لا يُنشأ شيء حتى تضغط الزر. العدّاد يبيّن كم مرة أُنشئ الودجت حقًا.
            </p>
            <div class="mt-4 flex flex-wrap items-center gap-3">
              <button type="button" data-testid="defer-load" (click)="loadIt.set(true)"
                      class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white transition hover:bg-gold-solid-hover">{{ ui.loadWidget }}</button>
              <p class="text-sm text-stone-300">{{ ui.createdSoFar }} <strong class="text-gold-300" data-testid="defer-count">{{ stats.created() }}</strong></p>
            </div>
            <div class="mt-4">
              @defer (when loadIt()) {
                <app-defer-heavy-widget [title]="ui.widgetTitle" [detail]="ui.widgetDetail" />
              } @placeholder {
                <div class="rounded-xl border border-dashed border-stone-700 p-4 text-sm text-stone-500" data-testid="defer-placeholder">{{ ui.placeholderWhen }}</div>
              } @loading (minimum 500ms) {
                <div class="rounded-xl border border-gold-500/40 p-4 text-sm text-gold-300">{{ ui.loading }}</div>
              }
            </div>
            <p class="mt-3 text-xs text-stone-500">كتلة مؤجّلة تُحمَّل مرة واحدة. غادر هذا القسم وعد لتجربتها مجددًا.</p>
          </app-lesson-card>
        <app-recap class="mt-5" [items]="recapBasics" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="triggers">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="المحفّزات" heading="متى يبدأ التنزيل؟">
            <p class="mt-2 text-sm text-stone-400">ضع المحفّز بين قوسين بعد <code class="text-gold-300" dir="ltr">&#64;defer</code>. بلا محفّز، ينتظر Angular فراغ المتصفح.</p>
            <div class="mt-4 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">المحفّز</th><th class="px-4 py-2 font-semibold">يُحمَّل عندما</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of triggers; track row.trigger) {
                    <tr>
                      <td class="whitespace-nowrap px-4 py-2 font-mono text-gold-300" dir="ltr">{{ row.trigger }}</td>
                      <td class="px-4 py-2">{{ row.when }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ triggersCode }}</pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب · on interaction" heading="يُحمَّل عند نقر العنصر النائب">
            <p class="mt-2 text-sm text-stone-400">العنصر النائب زر واحد، فيستخدمه Angular كمحفّز.</p>
            <div class="mt-4">
              @defer (on interaction) {
                <app-defer-heavy-widget [title]="ui.widgetTitle" [detail]="ui.widgetDetail" />
              } @placeholder {
                <button type="button" data-testid="defer-interaction" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-100 hover:bg-stone-800">{{ ui.clickLoad }}</button>
              } @loading (minimum 500ms) {
                <div class="rounded-xl border border-gold-500/40 p-4 text-sm text-gold-300">{{ ui.loading }}</div>
              }
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب · on timer" heading="يُحمَّل وحده بعد ثوانٍ">
            <p class="mt-2 text-sm text-stone-400">هذه تستخدم <code class="text-gold-300" dir="ltr">on timer(4s)</code>. انتظر وشاهد العنصر النائب يتحوّل إلى الودجت.</p>
            <div class="mt-4">
              @defer (on timer(4s)) {
                <app-defer-heavy-widget [title]="ui.widgetTitle" [detail]="ui.widgetDetail" />
              } @placeholder {
                <div class="rounded-xl border border-dashed border-stone-700 p-4 text-sm text-stone-500">{{ ui.timerPlaceholder }}</div>
              } @loading (minimum 500ms) {
                <div class="rounded-xl border border-gold-500/40 p-4 text-sm text-gold-300">{{ ui.loading }}</div>
              }
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب · on viewport" heading="يُحمَّل عند دخوله الشاشة بالتمرير">
            <p class="mt-2 text-sm text-stone-400">الصندوق أدناه هو العنصر النائب. مرّر حتى يظهر على الشاشة فيستبدله الودجت.</p>
            <div class="h-40" aria-hidden="true"></div>
            @defer (on viewport) {
              <app-defer-heavy-widget [title]="ui.widgetTitle" [detail]="ui.widgetDetail" />
            } @placeholder {
              <div class="grid h-24 place-items-center rounded-xl border border-dashed border-stone-700 text-sm text-stone-500">{{ ui.viewportPlaceholder }}</div>
            } @loading (minimum 500ms) {
              <div class="rounded-xl border border-gold-500/40 p-4 text-sm text-gold-300">{{ ui.loading }}</div>
            }
          </app-lesson-card>
        <app-recap class="mt-5" [items]="recapTriggers" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="prefetch">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="جلب مسبق" heading="نزّل مبكرًا، اعرض لاحقًا">
            <p class="mt-2 text-sm text-stone-400">
              <code class="text-gold-300" dir="ltr">prefetch</code>
              يأخذ نفس المحفّزات، لكنه ينزّل الكود فقط. المحتوى يظهر عند المحفّز الرئيسي.
              فتصبح النقرة فورية: ابدأ التنزيل عند التمرير فوقه، واعرض عند النقر.
            </p>
            <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ prefetchCode }}</pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="danger" label="مزالق" heading="متى يؤذي @defer بدل أن يساعد">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">تأجيل ما يراه الناس أولًا.</strong> محتوى أعلى الصفحة يجب أن يكون في أول تنزيل.</li>
              <li><strong class="text-stone-100">عنصر نائب بحجم خاطئ.</strong> إن كان المحتوى الحقيقي أطول، تقفز الصفحة. أعطِ النائب نفس الارتفاع.</li>
              <li><strong class="text-stone-100">استخدام المكوّن في مكان آخر بنفس الملف.</strong> مكوّن داخل وخارج <code class="text-gold-300" dir="ltr">&#64;defer</code>، أو عبر <code class="text-gold-300" dir="ltr">viewChild</code>، يعود للحزمة الفورية.</li>
              <li><strong class="text-stone-100">تأجيل كود غير مستقل.</strong> فقط المكوّنات والتوجيهات والأنابيب المستقلة يمكن تأجيلها.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="@defer مقابل المسارات الكسولة" heading="أيّهما أستخدم؟">
            <p class="mt-2 text-sm text-stone-400">
              التحميل الكسول يقسّم حسب
              <strong class="text-stone-200">الصفحة</strong>:
              يصل كود المسار عند التنقّل.
              <code class="text-gold-300" dir="ltr">&#64;defer</code>
              يقسّم حسب
              <strong class="text-stone-200">جزء من الصفحة</strong>:
              يصل قسم عند محفّز. استخدم الاثنين: مسارات للصفحات،
              <code class="text-gold-300" dir="ltr">&#64;defer</code>
              للأجزاء الثقيلة داخلها.
            </p>
          </app-lesson-card>
        <app-recap class="mt-5" [items]="recapPrefetch" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="try-it">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="توقّع" heading="اختر المحفّز المناسب">
            <app-predict-output
              [challenge]="triggerChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="رتّبها" heading="حياة كتلة مؤجّلة">
            <p class="mt-2 text-sm text-stone-400">ضع هذه الخطوات الخمس بالترتيب في صفحة فيها كتلة <code class="text-gold-300" dir="ltr">on viewport</code>.</p>
            <app-order-steps
              [steps]="lifeSteps"
              explanation="العنصر النائب يُشحَن مع الصفحة. عند إطلاق المحفّز يعرض Angular كتلة التحميل، ينزّل المقطع، ويستبدل بالمحتوى الحقيقي."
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

        <app-recap class="mt-5" [items]="recapTryIt" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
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
export class DeferArComponent extends DeferComponent {
  protected readonly ui = UI;

  protected override readonly triggers = [
    { trigger: 'on idle', when: 'المتصفح ليس لديه عمل آخر. هذا هو الافتراضي.' },
    { trigger: 'on immediate', when: 'فور رسم الصفحة. ما زال مقطعًا منفصلًا، لكنه غير حاجب.' },
    { trigger: 'on timer(5s)', when: 'بعد وقت ثابت، مثل 5 ثوانٍ.' },
    { trigger: 'on viewport', when: 'العنصر النائب يدخل الشاشة بالتمرير.' },
    { trigger: 'on interaction', when: 'المستخدم ينقر أو يضغط مفتاحًا على النائب.' },
    { trigger: 'on hover', when: 'المؤشّر أو تركيز لوحة المفاتيح يصل إلى النائب.' },
    { trigger: 'when condition', when: 'تعبير مثل user().isPremium يصبح true. يطلق مرة واحدة.' },
  ];

  protected override readonly triggerChallenge: PredictChallenge = {
    question: 'أي محفّز يحمّل التعليقات فقط حين يمرّر القارئ إليها؟',
    code: '@defer (___) {\n  <app-comments />\n} @placeholder {\n  <div class="h-40">Comments</div>\n}',
    options: [
      { id: 'idle', text: 'on idle' },
      { id: 'timer', text: 'on timer(5s)' },
      { id: 'viewport', text: 'on viewport' },
      { id: 'immediate', text: 'on immediate' },
    ],
    correct: 'viewport',
    explanation: 'on viewport يراقب النائب ويبدأ التحميل عند دخوله الشاشة. الباقي يحمّل سواء وصل القارئ أم لا.',
  };

  protected override readonly lifeSteps = [
    'الصفحة ترسم @placeholder',
    'المحفّز يطلق، مثل دخول النائب الشاشة',
    'Angular يعرض @loading أثناء تنزيل الكود',
    'يصل الكود المُنزَّل',
    'محتوى @defer الحقيقي يستبدل كتلة التحميل',
  ];

  protected override readonly recapBasics = [
    '@defer تلفّ جزءًا من القالب ليُحمَّل لاحقًا.',
    '@placeholder يظهر أولًا، @loading أثناء التنزيل، @error عند الفشل.',
    'الكود المؤجّل يُقسَّم إلى ملف خاص.',
  ];
  protected override readonly recapTriggers = [
    'المحفّز يقرّر متى يبدأ التنزيل: viewport أو interaction أو hover أو idle أو timer أو شرط.',
    'on viewport يناسب محتوى أسفل الطيّة؛ on interaction لما يجب أن يطلبه المستخدم.',
    'يمكنك دمج المحفّزات.',
  ];
  protected override readonly recapPrefetch = [
    'prefetch ينزّل مبكرًا ويعرض الكتلة لاحقًا.',
    'لا تؤجّل محتوى ظاهر في الشاشة الأولى.',
    'مكوّن مؤجّل يجب ألا يُستخدم خارج @defer وإلا عاد للحزمة الرئيسية.',
  ];
  protected override readonly recapTryIt = [
    'اختر المحفّز الذي يطابق لحظة حاجة المستخدم للمحتوى.',
    'العناصر النائبة بنفس حجم المحتوى الحقيقي لتجنّب قفزات التخطيط.',
    'تعرف الآن ثلاث أدوات أداء: OnPush ومسارات كسولة وعروض مؤجّلة.',
  ];

  protected override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'ما الفرق بين @defer ومسار كسول؟',
      answer: 'المسار الكسول يقسّم حسب الصفحة ويُحمَّل عند التنقّل. @defer يقسّم حسب جزء من الصفحة ويُحمَّل عند محفّزه. يعملان معًا جيدًا.',
    },
    {
      question: 'لماذا يجب أن يكون @placeholder بنفس حجم المحتوى الحقيقي؟',
      answer: 'عند استبدال النائب، حجم مختلف يدفع كل شيء ويسبب قفزة في الصفحة.',
    },
    {
      question: 'ماذا يفعل prefetch؟',
      answer: 'ينزّل الكود المؤجّل عند محفّزه الخاص مثل hover، دون عرض. المحتوى يظهر عند المحفّز الرئيسي فيبدو فوريًا.',
    },
  ];
}
