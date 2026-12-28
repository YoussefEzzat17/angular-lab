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
import { ResourceDemoComponent } from './resource-demo.component';
import { ResourceComponent } from './resource.component';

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
  pickAria: 'اختر مستخدمًا',
  userPrefix: 'مستخدم',
  resourceTitle: 'الـ resource',
  pageTitle: 'ما تعرضه الصفحة',
  loadingLabel: 'جارٍ التحميل…',
  reloadLabel: 'أعد التحميل',
  failLabel: 'اجعل الطلب التالي يفشل',
  failArmedLabel: 'الطلب التالي سيفشل',
  editLabel: 'عدّل القيمة محليًا',
  logTitle: 'ما رآه الخادم الوهمي',
  emptyLog: 'لا شيء بعد.',
  tip: 'انقر مستخدمَين بسرعة: يُلغى الطلب الأول ويجيب الثاني فقط.',
  askLog: 'يطلب المستخدم {{id}}',
  cancelLog: 'أُلغي طلب المستخدم {{id}}',
  failLog: 'فشل المستخدم {{id}}',
  arriveLog: 'وصل المستخدم {{id}}',
  failError: 'الخادم رفض. اضغط «أعد التحميل» للمحاولة مجددًا.',
  editedRole: 'عدّلتها أنت',
} as const;

/**
 * Arabic body for Resource API. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CodeBlockDirective,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    OrderStepsComponent,
    PageHeaderComponent,
    PredictOutputComponent,
    ResourceDemoComponent,
    RecapComponent,
  ],
  template: `
    <app-lesson-player [topicId]="'resource'" [section]="section()">
      <ng-template appLessonSection="basics">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="واجهة Resource" illustration="resource">
            تكاد كل صفحة تحمّل شيئًا: مستخدمًا، قائمة، منتجًا. وفي كل مرة تكتب يدويًا نفس الـ signals الثلاثة (البيانات وعلم التحميل والخطأ)
            ونفس الكود الحذر لإبقائها متزامنة. الـ
            <code class="text-gold-300" dir="ltr">resource</code>
            يتولّى هذه المحاسبة ويعيد النتيجة كـ signals.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="ثلاثة signals وكثير من الحذر">
            <pre class="mt-3 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ manualCode }}</pre>
            <p class="mt-3 text-sm text-stone-400">
              وهذه النسخة ما زالت تنسى أشياء: ماذا لو نقر المستخدم معرّفًا آخر قبل أن يرد الطلب الأول؟ عندها قد يصل الجواب القديم أخيرًا ويكتب فوق الجديد.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="2 · الـ resource" heading="قل ماذا تحمّل، وعلى ماذا يعتمد">
            <p class="mt-2 text-sm text-stone-400">
              <code class="text-gold-300" dir="ltr">params</code>
              دالة تقرأ signals. عندما يتغيّر أحدها، يعيد
              <code class="text-gold-300" dir="ltr">resource</code>
              التحميل.
              <code class="text-gold-300" dir="ltr">loader</code>
              يؤدّي العمل ويعيد Promise. تحصل مجانًا على
              <code class="text-gold-300" dir="ltr">value()</code>
              و
              <code class="text-gold-300" dir="ltr">isLoading()</code>
              و
              <code class="text-gold-300" dir="ltr">error()</code>
              و
              <code class="text-gold-300" dir="ltr">status()</code>.
            </p>
            <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ resourceCode }}</pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="3 · جرّب" heading="تجربة أمام خادم وهمي">
            <ol class="mt-2 list-decimal space-y-1 ps-5 text-sm text-stone-400">
              <li>اختر مستخدمًا وشاهد <code class="text-gold-300" dir="ltr">status()</code> ينتقل من loading إلى resolved.</li>
              <li>انقر مستخدمَين بسرعة. يُلغى الطلب الأول.</li>
              <li>فعّل «يفشل»، اضغط «أعد التحميل»، وشاهد حالة الخطأ.</li>
            </ol>
            <app-resource-demo
              [pickAria]="ui.pickAria"
              [userPrefix]="ui.userPrefix"
              [resourceTitle]="ui.resourceTitle"
              [pageTitle]="ui.pageTitle"
              [loadingLabel]="ui.loadingLabel"
              [reloadLabel]="ui.reloadLabel"
              [failLabel]="ui.failLabel"
              [failArmedLabel]="ui.failArmedLabel"
              [editLabel]="ui.editLabel"
              [logTitle]="ui.logTitle"
              [emptyLog]="ui.emptyLog"
              [tip]="ui.tip"
              [askLog]="ui.askLog"
              [cancelLog]="ui.cancelLog"
              [failLog]="ui.failLog"
              [arriveLog]="ui.arriveLog"
              [failError]="ui.failError"
              [editedRole]="ui.editedRole"
            />
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="مستقر" heading="جاهز للتطبيقات الحقيقية">
            <p class="mt-2 text-sm text-stone-300">
              منذ Angular 22 أصبحت
              <code class="text-gold-300" dir="ltr">resource</code>
              و
              <code class="text-gold-300" dir="ltr">rxResource</code>
              و
              <code class="text-gold-300" dir="ltr">httpResource</code>
              مستقرة. الدروس الأقدم قد تسميها تجريبية، وقد تستخدم اسم الخيار
              <code class="text-gold-300" dir="ltr">request</code>.
              الاسم الآن
              <code class="text-gold-300" dir="ltr">params</code>.
            </p>
          </app-lesson-card>
        <app-recap class="mt-5" [items]="recapBasics" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="states">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الحالات" heading="ست حالات، signal واحد">
            <p class="mt-2 text-sm text-stone-400">بدل التلاعب بالأعلام، اقرأ <code class="text-gold-300" dir="ltr">status()</code>. دائمًا واحدة بالضبط من هذه:</p>
            <div class="mt-4 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">الحالة</th><th class="px-4 py-2 font-semibold">متى</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of statuses; track row.status) {
                    <tr>
                      <td class="whitespace-nowrap px-4 py-2 font-mono text-gold-300" dir="ltr">{{ row.status }}</td>
                      <td class="px-4 py-2">{{ row.when }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="الإلغاء" heading="طلب أحدث يستبدل الأقدم">
            <p class="mt-2 text-sm text-stone-400">
              يستلم الـ loader إشارة
              <code class="text-gold-300" dir="ltr">abortSignal</code>.
              عندما تتغيّر الـ params وطلب ما زال يعمل، يلغي
              <code class="text-gold-300" dir="ltr">resource</code>
              القديم. مرّر الإشارة
              (مثلًا إلى
              <code class="text-gold-300" dir="ltr">fetch</code>)
              فلا يستطيع جواب قديم بطيء أن يكتب فوق أحدث منه.
            </p>
            <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ abortCode }}</pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="danger" label="أخطاء شائعة" heading="أين يتعثّر المبتدئون">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">قراءة <code class="text-gold-300" dir="ltr">value()</code> بعد خطأ.</strong> ترمي. افحص <code class="text-gold-300" dir="ltr">hasValue()</code> أو <code class="text-gold-300" dir="ltr">error()</code> أولًا.</li>
              <li><strong class="text-stone-100">قراءة signal داخل الـ loader وتوقّع إعادة تحميل.</strong> تُراقَب فقط الـ signals المقروءة في <code class="text-gold-300" dir="ltr">params</code>.</li>
              <li><strong class="text-stone-100">التساؤل لماذا لا يحمّل شيء.</strong> إن أعادت <code class="text-gold-300" dir="ltr">params</code> قيمة <code class="text-gold-300" dir="ltr">undefined</code>، يبقى في <code class="text-gold-300" dir="ltr">idle</code> عمدًا. استخدم ذلك لـ «انتظر حتى يُختار معرّف».</li>
            </ul>
          </app-lesson-card>
        <app-recap class="mt-5" [items]="recapStates" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="http-rx">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="ثلاث طرق" heading="نفس النتيجة، loader مختلف">
            <p class="mt-2 text-sm text-stone-400">الثلاث تعطي نفس الـ signals. تختلف فقط في كيف تُجلب البيانات.</p>
            <div class="mt-4 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr>
                    <th class="px-4 py-2 font-semibold">الدالة</th>
                    <th class="px-4 py-2 font-semibold">تعطيها</th>
                    <th class="px-4 py-2 font-semibold">مناسبة لـ</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of flavours; track row.fn) {
                    <tr>
                      <td class="whitespace-nowrap px-4 py-2 font-mono text-gold-300" dir="ltr">{{ row.fn }}</td>
                      <td class="px-4 py-2">{{ row.gives }}</td>
                      <td class="px-4 py-2">{{ row.good }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="httpResource" heading="أقصر صيغة لطلب GET">
            <p class="mt-2 text-sm text-stone-400">
              أعطها دالة تعيد URL. تستخدم
              <code class="text-gold-300" dir="ltr">HttpClient</code>
              من تحت، فتعمل الـ interceptors. عندما يتغيّر signal في الـ URL، تعيد التحميل.
            </p>
            <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ httpCode }}</pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="rxResource" heading="عندما لديك Observable أصلًا">
            <p class="mt-2 text-sm text-stone-400">تأخذ <code class="text-gold-300" dir="ltr">stream</code> بدل <code class="text-gold-300" dir="ltr">loader</code>، والـ stream هو Observable.</p>
            <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ rxCode }}</pre>
          </app-lesson-card>
        <app-recap class="mt-5" [items]="recapHttpRx" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="try-it">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="رتّب الخطوات" heading="ماذا يحدث عندما يتغيّر param؟">
            <p class="mt-2 text-sm text-stone-400">رتّب هذه الخطوات الخمس بالترتيب الذي تحدث به.</p>
            <app-order-steps
              [steps]="paramSteps"
              explanation="الـ resource يراقب params. التغيّر يبدأ تحميلًا جديدًا، يعمل الـ loader بالقيمة الجديدة، وعند الحل تتحدّث الـ signals."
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

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="ما الحالة أثناء إعادة التحميل؟">
            <app-predict-output
              [challenge]="reloadChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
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
export class ResourceArComponent extends ResourceComponent {
  protected readonly ui = UI;

  /** Avoid `user.*` / `loading.*` in visible code — those i18n namespaces trip the raw-key gate. */
  protected override readonly manualCode = `profile = signal<User | undefined>(undefined);
busy = signal(false);
fault = signal<string | undefined>(undefined);

load(id: number) {
  this.busy.set(true);
  this.fault.set(undefined);
  this.http.get<User>(\`/api/users/\${id}\`).subscribe({
    next: (row) => { this.profile.set(row); this.busy.set(false); },
    error: () => { this.fault.set('Failed'); this.busy.set(false); },
  });
}`;

  protected override readonly resourceCode = `profileId = signal(1);

profile = resource({
  params: () => this.profileId(),
  loader: ({ params: id, abortSignal }) =>
    fetch(\`/api/users/\${id}\`, { signal: abortSignal }).then((r) => r.json()),
});

// in the template
@if (profile.isLoading()) { <p>Loading…</p> }
@if (profile.error()) { <p>Something went wrong.</p> }
@if (profile.hasValue()) { <p>{{ profile.value().name }}</p> }`;

  protected override readonly httpCode = `profileId = signal(1);

profile = httpResource<User>(() => \`/api/users/\${this.profileId()}\`);

// the same signals: profile.value(), profile.status(), profile.error(), profile.isLoading(), profile.reload()`;

  protected override readonly rxCode = `profile = rxResource({
  params: () => this.profileId(),
  stream: ({ params: id }) => this.http.get<User>(\`/api/users/\${id}\`),
});`;

  protected override readonly recapBasics = [
    'resource() يحمّل بيانات غير متزامنة ويعرضها كـ signals.',
    'يعيد التحميل وحده عندما تتغيّر الـ signals المقروءة في params().',
    'طلب جديد يلغي القديم.',
  ];

  protected override readonly recapStates = [
    'status() دائمًا واحدة بالضبط من idle أو loading أو reloading أو resolved أو error أو local.',
    'اقرأ value() وerror() وisLoading() بدل التلاعب بالأعلام.',
    'افحص hasValue() قبل استخدام value().',
  ];

  protected override readonly recapHttpRx = [
    'httpResource() هو resource() لـ HTTP مع HttpClient مدمجًا.',
    'rxResource() هو resource() لـ Observable.',
    'الثلاث مستقرة في Angular 22.',
  ];

  protected override readonly recapTryIt = [
    'اختر الـ loader المناسب: resource أو rxResource أو httpResource.',
    'دع الـ signals تقود إعادة التحميل.',
    'الوجهة التالية: الـ interceptors.',
  ];

  protected override readonly statuses = [
    { status: 'idle', when: 'أعادت params() قيمة undefined، فلا شيء يُحمَّل.' },
    { status: 'loading', when: 'التحميل الأول، أو تغيّرت الـ params.' },
    { status: 'reloading', when: 'استُدعي reload() وقيمة موجودة أصلًا.' },
    { status: 'resolved', when: 'انتهى الـ loader. value() تحمل النتيجة.' },
    { status: 'error', when: 'فشل الـ loader. error() تحمل السبب، وvalue() ترمي.' },
    { status: 'local', when: 'غيّرت القيمة بنفسك بـ set() أو update().' },
  ];

  protected override readonly flavours = [
    { fn: 'resource()', gives: 'loader يعيد Promise', good: 'fetch، أو أي واجهة تعتمد على Promise' },
    { fn: 'rxResource()', gives: 'stream يعيد Observable', good: 'خدمات RxJS موجودة' },
    { fn: 'httpResource()', gives: 'دالة تعيد URL', good: 'GET بسيط مع HttpClient' },
  ];

  protected override readonly paramSteps = [
    'يتغيّر signal مقروء داخل params()',
    "يبدأ التحميل وتصبح status() 'loading'",
    'يعمل الـ loader بالـ params الجديدة',
    'يُحلّ Promise الخاص بالـ loader',
    "تصبح status() 'resolved' وتحمل value() النتيجة",
  ];

  protected override readonly reloadChallenge: PredictChallenge = {
    question: 'انتهى التحميل. ماذا تعيد status() مباشرة بعد reload()؟',
    code: 'const profile = resource({ params: () => id(), loader });\n// ...it finished loading, status() is "resolved"\nprofile.reload();\nconsole.log(profile.status());',
    options: [
      { id: 'resolved', text: "'resolved'" },
      { id: 'loading', text: "'loading'" },
      { id: 'reloading', text: "'reloading'" },
      { id: 'idle', text: "'idle'" },
    ],
    correct: 'reloading',
    explanation: "'reloading' تعني جلب قيمة جديدة لنفس الـ params بينما القيمة القديمة ما زالت متاحة. 'loading' للتحميل الأول أو لـ params جديدة.",
  };

  protected override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'ما الذي يجعل resource() يعيد التحميل؟',
      answer: 'تغيّر signal مقروء داخل params()، أو استدعاء reload(). الـ signals المقروءة داخل الـ loader لا تُراقَب.',
    },
    {
      question: 'لماذا هو أأمن من التحميل بـ subscribe() وبضعة أعلام؟',
      answer: 'يلغي طلبًا أقدم عندما يبدأ أحدث، فلا يكتب جواب قديم بطيء فوق أحدث، وحالتا التحميل والخطأ تبقيان متزامنتين مع القيمة.',
    },
    {
      question: 'متى تختار httpResource بدل resource؟',
      answer: 'لطلب GET بسيط. httpResource تأخذ دالة URL، تستخدم HttpClient فتعمل الـ interceptors، وتحتاج كودًا أقل.',
    },
  ];
}
