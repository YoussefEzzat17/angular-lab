import { ChangeDetectionStrategy, Component } from '@angular/core';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CodeOutputComponent } from '../../shared/code-output.component';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { PredictChallenge, PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import { SsrComponent } from './ssr.component';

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
  modeAria: 'وضع الرسم',
  pretend: 'تظاهر أن هذا الكود يعمل على الخادم',
  measure: 'قِس النافذة',
  platform: 'المنصة:',
  width: 'عرض النافذة:',
  goodFor: 'مناسب لـ',
  costs: 'التكلفة',
} as const;

/**
 * Arabic body for SSR and Hydration. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CodeBlockDirective,
    CodeOutputComponent,
    CommonMistakeComponent,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    PageHeaderComponent,
    PredictOutputComponent,
    RecapComponent,
  ],
  template: `
    <app-lesson-player [topicId]="'ssr'" [section]="section()">
      <ng-template appLessonSection="why">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="SSR والترطيب" illustration="ssr">
            افتراضيًا يُبنى تطبيق Angular في المتصفح: يرسل الخادم صفحة شبه فارغة وكثيرًا من JavaScript، والـ JavaScript يرسم كل شيء.
            <strong class="text-stone-200">الرسم من جانب الخادم (SSR)</strong>
            يرسم النسخة الأولى من الصفحة على خادم، فيرى الزائر محتوى حقيقيًا فورًا.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="صفحة فارغة بينما يصل JavaScript">
            <p class="mt-2 text-sm text-stone-400">
              مع الرسم من جانب العميل، ينتظر الزائر تنزيل JavaScript وتشغيله قبل أن يظهر شيء. على هاتف بطيء قد تكون ثوانٍ من شاشة بيضاء.
              محركات البحث ومعاينات الروابط قد ترى أيضًا صفحة فارغة لأنها لا تشغّل JavaScript دائمًا.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="2 · النموذج الذهني" heading="وجبة تُقدَّم جاهزة، ثم تُضاف أدوات المائدة">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">الخادم</strong> يطبخ الطبق (HTML) ويرسله، فيبدأ الضيف بالنظر فورًا.</li>
              <li><strong class="text-stone-100">المتصفح</strong> ثم يحمّل Angular و<em>يرطّب</em> الصفحة: يربط معالجات النقر بـ HTML الموجود.</li>
              <li><strong class="text-stone-100">بلا إعادة رسم.</strong> الترطيب يعيد استخدام HTML الموجود بدل رميه.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="3 · هذا الموقع" heading="Angular Lab مرسوم من العميل">
            <p class="mt-2 text-sm text-stone-400">
              هذا الموقع بلا خادم، ملفات فقط على CDN، فيستخدم الرسم من جانب العميل. ذلك مناسب لتطبيق تعلّم. بقية الدرس تبيّن ما يتغيّر حين تضيف خادمًا.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="ماذا يرى محرك بحث؟">
            <app-predict-output
              [challenge]="seoChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapWhy" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="modes">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="جرّب" heading="قارن ثلاث طرق للرسم">
            <div class="mt-3 flex flex-wrap gap-2" role="group" [attr.aria-label]="ui.modeAria">
              @for (m of modes; track m.id) {
                <button type="button" [attr.aria-pressed]="mode().id === m.id" (click)="mode.set(m)"
                        class="min-h-11 rounded-xl border px-4 text-sm font-semibold transition"
                        [class]="mode().id === m.id ? 'border-gold-400 bg-gold-500/15 text-gold-200' : 'border-stone-700 text-stone-300 hover:bg-stone-800'">{{ m.label }}</button>
              }
            </div>
            <p class="mt-3 text-sm text-stone-300">{{ mode().where }}</p>
            <div class="mt-4 space-y-3" role="img" [attr.aria-label]="barsDescription()">
              @for (bar of bars(); track bar.name) {
                <div>
                  <div class="flex justify-between text-xs text-stone-400"><span>{{ bar.name }}</span><span dir="ltr">{{ bar.ms }} ms</span></div>
                  <div class="mt-1 h-3 overflow-hidden rounded-full bg-stone-800">
                    <div class="h-full w-full origin-left rtl:origin-right transition-transform duration-300 ease-in-out rounded-full bg-gold-400" [style.transform]="'scaleX(' + bar.percent / 100 + ')'"></div>
                  </div>
                </div>
              }
            </div>
            <p class="mt-2 text-xs text-stone-500">أرقام توضيحية لهاتف بطيء، لإظهار شكل كل وضع. التوقيت الحقيقي يعتمد على تطبيقك والشبكة.</p>
            <dl class="mt-4 grid gap-3 sm:grid-cols-2">
              <div class="rounded-xl bg-stone-800 p-3"><dt class="text-xs font-bold text-emerald-300">{{ ui.goodFor }}</dt><dd class="mt-1 text-sm text-stone-200">{{ mode().good }}</dd></div>
              <div class="rounded-xl bg-stone-800 p-3"><dt class="text-xs font-bold text-rose-300">{{ ui.costs }}</dt><dd class="mt-1 text-sm text-stone-200">{{ mode().cost }}</dd></div>
            </dl>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="الترطيب" heading="اربط بـ HTML، لا تعد بناءه">
            <p class="mt-2 text-sm text-stone-400">
              فعّله بموفّر واحد.
              <code class="text-gold-300" dir="ltr">withEventReplay()</code>
              يتذكّر النقرات قبل انتهاء تحميل Angular ويعيدها، فلا تضيع نقرة مبكرة.
            </p>
            <pre class="mt-3" [appCode]="hydrationCode" dir="ltr"></pre>
          </app-lesson-card>


          <app-lesson-card class="mt-5" label="ذاكرة النقل" heading="أعد استخدام إجابات HTTP من الخادم">
            <p class="mt-2 text-sm text-stone-400">
              <code class="text-gold-300" dir="ltr">provideClientHydration()</code>
              تخزّن أصلًا إجابات
              <code class="text-gold-300" dir="ltr">HttpClient</code>
              من نوع GET (وHEAD) في الصفحة وتعيدها في المتصفح، فلا تحتاج
              <code class="text-gold-300" dir="ltr">TransferState</code>
              يدويًا لذلك.
              و<code class="text-gold-300" dir="ltr">withNoHttpTransferCache()</code>
              توقف ذلك فيُرسل كل طلب من جديد. وPOST لا يُخزَّن ما لم تمرّر
              <code class="text-gold-300" dir="ltr">withHttpTransferCacheOptions({{ '{' }} includePostRequests: true {{ '}' }})</code>.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="تدريجي" heading="رطّب جزءًا عند الحاجة">
            <p class="mt-2 text-sm text-stone-400">
              مع الترطيب التدريجي،
              <code class="text-gold-300" dir="ltr">&#64;defer (hydrate on viewport)</code>
              ما زال يضع محتوى الجزء في HTML الخادم، ويرطّبه المتصفح لاحقًا.
              أما
              <code class="text-gold-300" dir="ltr">on viewport</code>
              العادي فلا يعمل على الخادم، فيرسم الخادم
              <code class="text-gold-300" dir="ltr">&#64;placeholder</code>
              فقط.
              و<code class="text-gold-300" dir="ltr">ngSkipHydration</code>
              على المضيف تخبر المتصفح ألا يعيد استخدام DOM ذلك المكوّن؛ والخادم ما زال يرسمه.
            </p>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapModes" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="browser-only">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="المشكلة" heading="على الخادم لا يوجد window">
            <p class="mt-2 text-sm text-stone-400">
              الرسم الأول يعمل في Node.js، لا في متصفح. لا
              <code class="text-gold-300" dir="ltr">window</code>،
              ولا شاشة، ولا
              <code class="text-gold-300" dir="ltr">localStorage</code>.
              كود يلمسها يعطّل الرسم. الحل أن تسأل Angular أين أنت، أو تشغّل ذلك الكود فقط بعد الرسم في متصفح.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="أين يعمل هذا الكود؟">
            <label class="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-stone-200">
              <input type="checkbox" [checked]="pretendServer()" (change)="pretendServer.set($any($event.target).checked)" class="h-4 w-4 accent-[rgb(var(--gold-400))]" />
              {{ ui.pretend }}
            </label>
            <app-code-output class="mt-4 block" [code]="guardCode" caption="الحارس يسأل Angular عن المنصة. على الخادم يتخطّى عمل المتصفح فقط." [codeLabel]="ui.code" [seesLabel]="ui.sees">
              <p class="text-sm text-stone-200">
                {{ ui.platform }} <strong class="text-gold-300" data-testid="platform">{{ platformNameAr() }}</strong>
              </p>
              <p class="mt-2 text-sm text-stone-200">{{ ui.width }} <strong class="text-gold-300" data-testid="width">{{ widthAr() }}</strong></p>
              <button type="button" (click)="measureAr()" class="mt-3 min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">{{ ui.measure }}</button>
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="عادات آمنة" heading="ثلاث طرق للبقاء آمنًا">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">احقن، لا تصل إلى العامة.</strong> استخدم <code class="text-gold-300" dir="ltr">inject(DOCUMENT)</code> بدل <code class="text-gold-300" dir="ltr">document</code>.</li>
              <li><strong class="text-stone-100">انتظر المتصفح.</strong> ضع عمل DOM في <code class="text-gold-300" dir="ltr">afterNextRender()</code>، الذي لا يعمل على الخادم.</li>
              <li><strong class="text-stone-100">افحص المنصة</strong> بـ <code class="text-gold-300" dir="ltr">isPlatformBrowser(inject(PLATFORM_ID))</code> حين يجب التفرع.</li>
            </ul>
          </app-lesson-card>

          <app-common-mistake class="mt-5" title="قراءة window في المنشئ" [wrong]="mistakeWindowWrong" [right]="mistakeWindowRight" [eyebrow]="ui.mistakeEyebrow" [avoidLabel]="ui.avoid" [doThisLabel]="ui.doThis" [ariaPrefix]="ui.mistakeAria">
            المنشئ يعمل على الخادم أيضًا، حيث لا يوجد
            <code class="text-gold-300" dir="ltr">window</code>.
            انقل العمل إلى
            <code class="text-gold-300" dir="ltr">afterNextRender()</code>.
          </app-common-mistake>


          <app-lesson-card class="mt-5" label="بعد الرسم" heading="afterNextRender وafterRenderEffect">
            <p class="mt-2 text-sm text-stone-400">
              يشغّل الخادم الـ constructor وخطافات دورة الحياة مثل
              <code class="text-gold-300" dir="ltr">ngOnInit()</code>.
              ولا يشغّل دوال الرجوع في
              <code class="text-gold-300" dir="ltr">afterNextRender()</code>،
              ولا مشغّلات
              <code class="text-gold-300" dir="ltr">&#64;defer</code>.
              أما
              <code class="text-gold-300" dir="ltr">effect()</code>
              فما زالت تعمل على الخادم.
              و<code class="text-gold-300" dir="ltr">afterRenderEffect()</code>
              تعمل في المتصفح فقط بعد الرسم، ثم مرة أخرى حين تتغيّر الـ signals التي تقرأها.
            </p>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapBrowser" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="routes">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="لكل مسار" heading="اختر وضعًا لكل صفحة">
            <p class="mt-2 text-sm text-stone-400">
              لست مضطرًا لاختيار وضع واحد للتطبيق كله. قائمة مسارات خادم تقول كيف يُرسم كل URL:
              <code class="text-gold-300" dir="ltr">Prerender</code>
              عند البناء،
              <code class="text-gold-300" dir="ltr">Server</code>
              في كل طلب، أو
              <code class="text-gold-300" dir="ltr">Client</code>
              في المتصفح.
            </p>
            <pre class="mt-3" [appCode]="routesCode" dir="ltr"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="الإعداد" heading="إضافة SSR لمشروع">
            <pre class="mt-3" [appCode]="addCode" dir="ltr"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="أي وضع يناسب هذه الصفحة؟">
            <app-predict-output
              [challenge]="routeChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>


          <app-lesson-card class="mt-5" label="المعاملات" heading="جهّز مسبقًا مسارًا بمعاملات">
            <p class="mt-2 text-sm text-stone-400">
              مسار
              <code class="text-gold-300" dir="ltr">Prerender</code>
              بمعاملات يحتاج
              <code class="text-gold-300" dir="ltr">getPrerenderParams()</code>
              ليعرف البناء أي صفحات يصنع.
              و<code class="text-gold-300" dir="ltr">fallback</code>
              فيه يكون افتراضيًا
              <code class="text-gold-300" dir="ltr">PrerenderFallback.Server</code>
              للمعاملات غير المدرجة.
            </p>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapRoutes" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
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
export class SsrArComponent extends SsrComponent {
  protected readonly ui = UI;

  protected override readonly modes = [
    {
      id: 'csr' as const,
      label: 'عميل (CSR)',
      where: 'الخادم يرسل هيكلًا فارغًا وJavaScript. المتصفح ينزّله ويرسم الصفحة.',
      htmlMs: 100,
      visibleMs: 1400,
      interactiveMs: 1400,
      good: 'تطبيقات خلف تسجيل دخول، لوحات وأدوات. الأبسط استضافة.',
      cost: 'شاشة فارغة حتى يعمل JavaScript، وأضعف لمحركات البحث ومعاينات الروابط.',
    },
    {
      id: 'ssr' as const,
      label: 'خادم (SSR)',
      where: 'خادم يرسم HTML لكل طلب، ثم يرطّبه المتصفح.',
      htmlMs: 600,
      visibleMs: 650,
      interactiveMs: 1500,
      good: 'صفحات تختلف حسب الزائر أو تتغيّر كثيرًا، ويجب أن تقرأها محركات البحث.',
      cost: 'تحتاج خادمًا، وكل طلب ينتظره ليرسم.',
    },
    {
      id: 'ssg' as const,
      label: 'تجهيز مسبق (SSG)',
      where: 'يُبنى HTML مرة عند البناء ويُخدم كملف من CDN. ثم يرطّبه المتصفح.',
      htmlMs: 80,
      visibleMs: 120,
      interactiveMs: 1000,
      good: 'صفحات واحدة للجميع: تسويق، وثائق، مدونات. سريع ورخيص.',
      cost: 'الصفحة حديثة بقدر آخر بناء فقط.',
    },
  ];

  constructor() {
    super();
    this.mode.set(this.modes[0]);
    this.width.set('لم يُقَس');
  }

  protected override bars(): { name: string; ms: number; percent: number }[] {
    const m = this.mode();
    const max = 1600;
    return [
      { name: 'وصول HTML', ms: m.htmlMs, percent: (m.htmlMs / max) * 100 },
      { name: 'المحتوى ظاهر', ms: m.visibleMs, percent: (m.visibleMs / max) * 100 },
      { name: 'الصفحة تفاعلية', ms: m.interactiveMs, percent: (m.interactiveMs / max) * 100 },
    ];
  }

  protected override barsDescription(): string {
    const m = this.mode();
    return `${m.label}: HTML عند ${m.htmlMs} ms، المحتوى ظاهر عند ${m.visibleMs} ms، تفاعلي عند ${m.interactiveMs} ms.`;
  }

  protected platformNameAr(): string {
    if (this.pretendServer()) return 'خادم (تظاهر)';
    return this.platformName() === 'browser' ? 'متصفح' : 'خادم';
  }

  protected widthAr(): string {
    const w = this.width();
    if (w === 'not measured' || w === 'لم يُقَس') return 'لم يُقَس';
    if (w.startsWith('skipped')) return 'تُخطّي: لا نافذة على الخادم';
    return w;
  }

  protected measureAr(): void {
    this.measure();
    // remap English messages set by measure()
    const w = this.width();
    if (w.startsWith('skipped')) this.width.set('تُخطّي: لا نافذة على الخادم');
    else if (w === 'not measured') this.width.set('لم يُقَس');
    else if (w === 'unknown') this.width.set('غير معروف');
  }

  protected override readonly seoChallenge: PredictChallenge = {
    question: 'زاحف يجلب صفحتك المرسومة من العميل دون تشغيل JavaScript. ماذا يرى؟',
    options: [
      { id: 'a', text: 'الصفحة كاملة بمحتواها' },
      { id: 'b', text: 'هيكلًا فارغًا تقريبًا' },
      { id: 'c', text: 'صفحة خطأ' },
      { id: 'd', text: 'الصور فقط' },
    ],
    correct: 'b',
    explanation: 'HTML الذي يصل شبه فارغ، والمحتوى يظهر بعد تشغيل JavaScript. مع SSR أو التجهيز المسبق يكون المحتوى في HTML مسبقًا.',
  };

  protected override readonly routeChallenge: PredictChallenge = {
    question: 'صفحة «من نحن» واحدة للجميع وتتغيّر مرتين في السنة. أي وضع الأنسب؟',
    options: [
      { id: 'a', text: 'عميل' },
      { id: 'b', text: 'خادم، في كل طلب' },
      { id: 'c', text: 'تجهيز مسبق عند البناء' },
      { id: 'd', text: 'لا شيء منها' },
    ],
    correct: 'c',
    explanation: 'واحدة للجميع ونادرًا ما تتغيّر، فابنِها مرة وخدم ملفًا عاديًا. هذا الأسرع والأرخص.',
  };

  protected override readonly recapWhy = [
    'رسم العميل يرسل هيكلًا فارغًا ويرسم كل شيء بـ JavaScript.',
    'SSR يرسل HTML جاهزًا، فتصبح الصفحة ظاهرة أسرع وأسهل للزواحف.',
    'الترطيب يربط Angular بذلك HTML دون إعادة رسمه.',
  ];
  protected override readonly recapModes = [
    'عميل: الأبسط استضافة. خادم: طازج لكل طلب. تجهيز مسبق: يُبنى مرة، الأسرع.',
    'provideClientHydration() تخزّن إجابات GET؛ وwithNoHttpTransferCache() توقف ذلك.',
    'المشغّل viewport مع hydrate يُبقي HTML الخادم؛ والمشغّل viewport وحده يترك الـ placeholder.',
    'المحتوى يظهر أسرع مع SSR والتجهيز؛ التفاعل ما زال ينتظر الترطيب.',
    'withEventReplay() يحفظ النقرات قبل اكتمال الترطيب.',
  ];
  protected override readonly recapBrowser = [
    'الرسم الأول يعمل في Node.js، بلا window أو localStorage.',
    'afterNextRender وafterRenderEffect تتخطّيان الخادم؛ وeffect() لا تفعل.',
    'لا تلمس window في منشئ.',
    'استخدم inject(DOCUMENT) أو afterNextRender أو isPlatformBrowser.',
  ];
  protected override readonly recapRoutes = [
    'اختر وضع رسم لكل مسار: Prerender أو Server أو Client.',
    'مسارات Prerender ذات المعاملات تحتاج getPrerenderParams()؛ والـ fallback Server افتراضيًا.',
    'ng add @angular/ssr يضبط كل شيء.',
    'الصفحات الواحدة للجميع تُجهَّز مسبقًا بأفضل شكل.',
  ];

  protected override readonly checkItems: KnowledgeCheckItem[] = [
    { question: 'ماذا يفعل الترطيب؟', answer: 'يربط Angular بـ HTML الذي أرسله الخادم مسبقًا، فتصبح الصفحة تفاعلية دون إعادة رسمها.' },
    { question: 'لماذا قد تكسر قراءة window في المنشئ SSR؟', answer: 'الرسم الأول يعمل في Node.js حيث لا يوجد window، فيرمي الكود. استخدم afterNextRender أو فحص المنصة.' },
    { question: 'أي وضع يناسب صفحة واحدة للجميع؟', answer: 'التجهيز المسبق (توليد ثابت): ابنِها مرة وخدم ملفًا عاديًا، سريعًا ورخيصًا.' },
  ];
}
