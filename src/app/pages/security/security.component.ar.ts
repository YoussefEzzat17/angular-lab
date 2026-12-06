import { ChangeDetectionStrategy, Component } from '@angular/core';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CodeOutputComponent } from '../../shared/code-output.component';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import type { PredictChallenge } from '../../shared/predict-output.component';
import { PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import { SecurityComponent } from './security.component';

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
  sampleAria: 'نص عيّنة',
  payloadLabel: 'نص من «مستخدم»',
  escaped: '{{ text }} (مُهرَّب)',
  sanitized: '[innerHTML]="text" (مُنقّى)',
  kept: 'ما أبقاه Angular',
  nothing: '(لا شيء)',
  pressHref: '(اضغط الزر)',
  readHref: 'اقرأ الـ href',
  suspicious: 'رابط مشبوه',
  boundValue: 'القيمة المربوطة:',
  realHref: 'الـ href الحقيقي:',
} as const;

/**
 * Arabic body for Security Basics. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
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
    <app-lesson-player [topicId]="'security'" [section]="section()">
      <ng-template appLessonSection="why">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="أساسيات الأمان" illustration="security">
            أكبر خطر ويب يساعد Angular فيه هو
            <strong class="text-stone-200">cross-site scripting (XSS)</strong>:
            يحصل المهاجم على JavaScript خاص به ليعمل داخل صفحتك، فيقرأ ما يراه مستخدمك ويتصرّف باسمه.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="صفحتك تعرض نصًا كتبه شخص آخر">
            <p class="mt-2 text-sm text-stone-400">
              تعليق، اسم مستخدم، مصطلح بحث في الـ URL: كله يأتي من الخارج. إن وضعت صفحتك ذلك النص في HTML كما هو، تعليق مثل
              <code class="text-gold-300" dir="ltr">&lt;img src=x onerror="steal()"&gt;</code>
              يصبح كودًا حقيقيًا، ويعمل لكل زائر.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="2 · النموذج الذهني" heading="عامل نص الخارج كطرد من غريب">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>
                <strong class="text-stone-100">هرّبه:</strong>
                أظهره كنص عادي، لا كـ markup. Angular يفعل هذا لـ
                <code ngNonBindable class="text-gold-300" dir="ltr">{{ '{{ }}' }}</code>
                تلقائيًا.
              </li>
              <li>
                <strong class="text-stone-100">نقّه:</strong>
                إن وجب إظهار بعض HTML، احذف الأجزاء الخطرة أولًا. Angular يفعل هذا لـ
                <code class="text-gold-300" dir="ltr">[innerHTML]</code>.
              </li>
              <li><strong class="text-stone-100">لا تفتح الطرد بالقوة:</strong> لا تعطّل الفحوصات لنص لم تكتبه.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="ماذا تعرض الصفحة؟">
            <app-predict-output
              [challenge]="escapeChallenge"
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

      <ng-template appLessonSection="escaping">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="جرّب" heading="أطعم الصفحة نصًا خطيرًا">
            <p class="mt-2 text-sm text-stone-400">
              اختر حمولة، أو اكتب حملتك. نفس النص يُعرض بطريقتين. لا شيء هنا يشغّل سكربتًا: هذا موضوع الدرس.
            </p>
            <div class="mt-3 flex flex-wrap gap-2" role="group" [attr.aria-label]="ui.sampleAria">
              @for (p of payloadsAr; track p.id) {
                <button type="button" [attr.aria-pressed]="text() === p.text" (click)="text.set(p.text)"
                        class="min-h-11 rounded-xl border px-3 text-sm font-semibold transition"
                        [class]="text() === p.text ? 'border-gold-400 bg-gold-500/15 text-gold-200' : 'border-stone-700 text-stone-300 hover:bg-stone-800'">{{ p.label }}</button>
              }
            </div>
            <label class="mt-3 block text-xs text-stone-400" for="payload-ar">{{ ui.payloadLabel }}</label>
            <textarea id="payload-ar" rows="2" [value]="text()" (input)="text.set($any($event.target).value)"
                      class="mt-1 w-full rounded-xl border border-stone-600 bg-stone-800 px-3 py-2 font-mono text-xs text-stone-100 focus:border-gold-400 focus:outline-none" dir="ltr"></textarea>
            <app-code-output
              class="mt-4 block"
              [code]="escapeCode"
              caption="الاستيفاء يعرض كل حرف. [innerHTML] يسمح بوسوم آمنة مثل العريض، ويزيل السكربتات ومعالجات الأحداث."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
            >
              <p ngNonBindable class="text-xs font-bold text-stone-500">{{ '{{ text }}' }} (مُهرَّب)</p>
              <pre class="mt-1 break-words rounded-lg bg-stone-950 p-2 font-mono text-xs text-gold-200" data-testid="escaped" dir="ltr">{{ text() }}</pre>
              <p class="mt-3 text-xs font-bold text-stone-500"><code dir="ltr">[innerHTML]="text"</code> (مُنقّى)</p>
              <div class="mt-1 rounded-lg bg-stone-950 p-2 text-sm text-stone-200" data-testid="sanitized" [innerHTML]="text()"></div>
              <p class="mt-3 text-xs font-bold text-stone-500">{{ ui.kept }}</p>
              <pre class="mt-1 break-words rounded-lg bg-stone-950 p-2 font-mono text-xs text-emerald-300" data-testid="kept" dir="ltr">{{ cleaned() || ui.nothing }}</pre>
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="الروابط" heading="الروابط الخطرة تُعطَّل أيضًا">
            <p class="mt-2 text-sm text-stone-400">
              الرابط قد يشغّل كودًا إن بدأ بـ
              <code class="text-gold-300" dir="ltr">javascript:</code>.
              Angular يفحص الـ URLs المربوطة بـ
              <code class="text-gold-300" dir="ltr">[href]</code>
              و
              <code class="text-gold-300" dir="ltr">[src]</code>،
              وإن بدا أحدها غير آمن يضيف
              <code class="text-gold-300" dir="ltr">unsafe:</code>
              في الأمام حتى لا يشغّله المتصفح.
            </p>
            <div class="mt-3 flex flex-wrap items-center gap-3">
              <a #link [href]="badUrl" (click)="$event.preventDefault()" class="text-sm font-semibold text-gold-300 underline">{{ ui.suspicious }}</a>
              <button type="button" (click)="readHref()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">{{ ui.readHref }}</button>
            </div>
            <p class="mt-2 break-words text-xs text-stone-300" data-testid="href">
              {{ ui.boundValue }}
              <code class="font-mono" dir="ltr">{{ badUrl }}</code>
              <br />
              {{ ui.realHref }}
              <code class="font-mono" dir="ltr">{{ realHref() || ui.pressHref }}</code>
            </p>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapEscaping" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="bypass">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="danger" label="الفخ" heading="bypassSecurityTrust يعطّل الإنذار">
            <p class="mt-2 text-sm text-stone-300">
              أحيانًا يزيل Angular شيئًا أردته حقًا، مثل فيديو مضمّن.
              <code class="text-gold-300" dir="ltr">DomSanitizer</code>
              فيه دوال اسمها
              <code class="text-gold-300" dir="ltr">bypassSecurityTrustHtml</code>
              و
              <code class="text-gold-300" dir="ltr">...Url</code>
              و
              <code class="text-gold-300" dir="ltr">...ResourceUrl</code>
              وغيرها. تخبر Angular «أعدك أن هذا آمن» وتتخطّى كل فحص. إن كان الوعد خاطئًا، يعمل كود المهاجم.
            </p>
            <pre class="mt-3" [appCode]="bypassCodeAr"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="متى يجوز؟" heading="فقط لنص كتبته أو نقّيته بنفسك">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>سلسلة كتبتها في كودك، بلا شيء من مستخدم مخلوطًا.</li>
              <li>HTML نقّته مكتبة موثوقة على <em>خادمك</em> بقائمة سماح صارمة.</li>
              <li>أبدًا: تعليق، اسم، معامل URL، أو أي شيء جُلب من مكان لا تسيطر عليه.</li>
            </ul>
          </app-lesson-card>

          <app-common-mistake
            class="mt-5"
            title="التجاوز لإسكات تحذير"
            [wrong]="mistakeBypassWrongAr"
            [right]="mistakeBypassRightAr"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            إن أزال Angular شيئًا، اسأل أولًا لماذا. غالبًا الإصلاح الصحيح هو التوقّف عن HTML الخام (اعرض نصًا، أو ابنِ العناصر في الـ template)، لا تعطيل الحماية.
          </app-common-mistake>


          <app-lesson-card class="mt-5" label="النوع الصحيح" heading="عناوين الموارد وSafeValue في النص">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>ربط <code class="text-gold-300" dir="ltr">src</code> لـ <code class="text-gold-300" dir="ltr">iframe</code> عنوان مورد. يرفض Angular أي قيمة غير معلَّمة بـ <code class="text-gold-300" dir="ltr">bypassSecurityTrustResourceUrl()</code>، حتى عنوان <code class="text-gold-300" dir="ltr">https</code> عادي (<code class="text-gold-300" dir="ltr">NG0904</code>). وتجاوز URL نوع خاطئ.</li>
              <li>استيفاء قيمة متجاوَزة يطبع رسالة تبدأ بـ <code class="text-gold-300" dir="ltr">SafeValue must use [property]=binding</code>، لا الـ markup. استخدم ربط خاصية مثل <code class="text-gold-300" dir="ltr">[innerHTML]</code>.</li>
              <li>ربط سمة حدث من نص (<code class="text-gold-300" dir="ltr">[attr.onclick]</code>) مرفوض عند الترجمة. اكتب مستمع قالب مثل <code class="text-gold-300" dir="ltr">(click)</code>.</li>
            </ul>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapBypass" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="practices">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الحدود" heading="ما يحميه Angular، وما لا يستطيع">
            <div class="mt-3 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">Angular يحمي</th><th class="px-4 py-2 font-semibold">أنت تحمي</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of limitsAr; track row.mine) {
                    <tr><td class="px-4 py-2">{{ row.angular }}</td><td class="px-4 py-2">{{ row.mine }}</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="عادات" heading="قائمة أمان قصيرة">
            <ol class="mt-3 list-decimal space-y-1 ps-5 text-sm text-stone-300">
              <li>
                اعرض نص المستخدم بـ
                <code ngNonBindable class="text-gold-300" dir="ltr">{{ '{{ }}' }}</code>.
                استخدم
                <code class="text-gold-300" dir="ltr">[innerHTML]</code>
                فقط حين تحتاج markup.
              </li>
              <li>
                لا تستخدم
                <code class="text-gold-300" dir="ltr">bypassSecurityTrust*</code>
                على أي شيء يمكن لمستخدم التأثير عليه.
              </li>
              <li>تحقّق من الصلاحيات على الخادم. الـ guard يخفي الصفحات فقط؛ لا يحمي API.</li>
              <li>
                أبقِ الرموز خارج الـ URLs وخارج
                <code class="text-gold-300" dir="ltr">localStorage</code>
                حين تستطيع؛ فضّل كوكيز آمنة يضبطها الخادم.
              </li>
              <li>أرسل فقط الرؤوس والرموز التي يحتاجها الطلب، وإلى API الخاص بك فقط.</li>
              <li>أبقِ Angular وحزمك محدَّثة.</li>
            </ol>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="هل هذا آمن؟">
            <app-predict-output
              [challenge]="bypassChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>


          <app-lesson-card class="mt-5" label="HTTP" heading="الرموز والأصول وXSRF">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>المعترض الذي يضبط <code class="text-gold-300" dir="ltr">Authorization</code> على كل طلب يجب أن يفحص عنوان URL أولًا، وإلا يتسرب الرمز إلى أصول أخرى.</li>
              <li>دعم XSRF في Angular يقرأ الكوكي <code class="text-gold-300" dir="ltr">XSRF-TOKEN</code> ويضبط الترويسة <code class="text-gold-300" dir="ltr">X-XSRF-TOKEN</code> على طلبات نفس الأصل التي تغيّر البيانات (لا GET أو HEAD، ولا الأصول الأخرى). أعد تسميتهما بـ <code class="text-gold-300" dir="ltr">withXsrfConfiguration()</code> حين يستخدم خادمك أسماء أخرى.</li>
            </ul>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapPractices" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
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
export class SecurityArComponent extends SecurityComponent {
  protected readonly ui = UI;

  constructor() {
    super();
    this.text.set(this.payloadsAr[2].text);
  }

  protected readonly payloadsAr = [
    { id: 'plain', label: 'نص عادي', text: 'مرحبا، درس لطيف!' },
    { id: 'bold', label: 'وسم آمن', text: 'هذا <b>عريض</b> و <i>مائل</i>.' },
    { id: 'script', label: 'وسم سكربت', text: 'مرحبًا <script>alert("hacked")</script> هناك' },
    { id: 'onerror', label: 'معالج حدث', text: '<img src="x" onerror="alert(\'hacked\')"> صورة' },
  ];

  /** Avoid `user.*` / comment patterns that trip the raw-key gate. */
  protected readonly bypassCodeAr = `private sanitizer = inject(DomSanitizer);

// DANGEROUS if note comes from outside
safe = this.sanitizer.bypassSecurityTrustHtml(note);

<div [innerHTML]="safe"></div>      <!-- now ANY script in note will run -->`;

  protected readonly mistakeBypassWrongAr = `html = this.sanitizer.bypassSecurityTrustHtml(note);`;
  protected readonly mistakeBypassRightAr = `<p>{{ note }}</p>        <!-- plain text is always safe -->`;

  protected readonly limitsAr = [
    { angular: 'يهرب النص في {{ }} والسمات', mine: 'فحص الصلاحيات على الخادم' },
    { angular: 'ينقّي [innerHTML] و[href] و[src]', mine: 'التحقق من كل إدخال على الخادم' },
    { angular: 'يحجب السكربتات داخل HTML المربوط', mine: 'إبقاء الأسرار خارج كود الواجهة' },
    { angular: 'يحذّر حين يزيل شيئًا', mine: 'اختيار أين تُخزَّن الرموز' },
    { angular: 'يعطيك افتراضيات آمنة', mine: 'تحديث Angular وحزمك' },
  ];

  protected override readonly escapeChallenge: PredictChallenge = {
    question: 'اسم المستخدم هو <b>Ada</b>. كتبت <p>{{ name }}</p>. ماذا تعرض الصفحة؟',
    options: [
      { id: 'a', text: 'Ada بخط عريض' },
      { id: 'b', text: 'الأحرف <b>Ada</b> كنص عادي' },
      { id: 'c', text: 'لا شيء' },
      { id: 'd', text: 'خطأ' },
    ],
    correct: 'b',
    explanation: 'الاستيفاء يهرّب النص، فأقواس الزاوية تظهر كأحرف ولا تصبح HTML حقيقيًا أبدًا.',
  };

  protected override readonly bypassChallenge: PredictChallenge = {
    question: 'أي سطر هو الأخطر؟',
    options: [
      { id: 'a', text: '<p>{{ note }}</p>' },
      { id: 'b', text: '<div [innerHTML]="note"></div>' },
      { id: 'c', text: 'safe = sanitizer.bypassSecurityTrustHtml(note);' },
      { id: 'd', text: '<input [value]="note">' },
    ],
    correct: 'c',
    explanation: 'التجاوز يتخطّى كل فحص على نص يمكن لمستخدم التحكم به. الباقي يهرّبه Angular أو ينقّيه.',
  };

  protected override readonly recapWhy = [
    'XSS يتيح للمهاجم تشغيل كوده في صفحتك.',
    'نص الخارج يجب تهريبه أو تنقيته قبل وصوله إلى HTML.',
    'Angular يفعل الاثنين افتراضيًا.',
  ];
  protected override readonly recapEscaping = [
    '{{ }} يعرض النص كأحرف، فلا يعمل markup.',
    '[innerHTML] يبقي الوسوم الآمنة ويزيل السكربتات ومعالجات الأحداث.',
    'Angular يعطّل روابط javascript: بإضافة unsafe: في الأمام.',
  ];
  protected override readonly recapBypass = [
    'bypassSecurityTrust* تخبر Angular بتخطّي فحوصاته؛ استخدم النوع الصحيح (resource URL لـ iframe src).',
    'استخدمها فقط على نص كتبته؛ واستيفاء SafeValue يعطي رسالة تحذير.',
    'إن أزال Angular شيئًا، غيّر نهجك قبل تعطيل الحماية.',
    'استخدمها فقط على نص كتبته، لا على أي شيء يمكن لمستخدم التأثير عليه.',
  ];
  protected override readonly recapPractices = [
    'Angular يحرس الصفحة؛ الخادم يجب أن يحرس البيانات.',
    'أرسل Authorization إلى واجهتك فقط؛ وافتراضيات XSRF هي XSRF-TOKEN وX-XSRF-TOKEN.',
    'أبقِ الرموز والحزم والرؤوس تحت السيطرة.',
    'افحص الصلاحيات وتحقّق من الإدخال على الخادم في كل مرة.',
  ];

  protected override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'ما هو cross-site scripting؟',
      answer: 'يحصل المهاجم على JavaScript خاص به ليعمل داخل صفحتك، فيقرأ البيانات ويتصرّف باسم المستخدم.',
    },
    {
      question: 'لماذا {{ note }} آمن والتجاوز ليس كذلك؟',
      answer: 'الاستيفاء يحوّل النص إلى أحرف فلا يعمل أبدًا. التجاوز يخبر Angular بتخطّي الفحوصات، فيعمل أي سكربت في النص.',
    },
    {
      question: 'هل يحمي route guard الـ API؟',
      answer: 'لا. الـ guard يخفي الصفحات في المتصفح فقط. يجب أن يفحص الخادم الصلاحيات في كل طلب.',
    },
  ];
}
