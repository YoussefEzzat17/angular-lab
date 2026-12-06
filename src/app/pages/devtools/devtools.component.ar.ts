import { ChangeDetectionStrategy, Component } from '@angular/core';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { LessonFigureComponent } from '../../shared/lesson-figure.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { PredictChallenge, PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import { DevtoolsComponent } from './devtools.component';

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
  checkReview: 'تحقّق من مراجعتي',
  startAgain: 'ابدأ من جديد',
  whatWrong: 'ما الخطأ؟',
  foundOf: 'وجدت {{found}} من {{total}} مشاكل حقيقية.',
  falseAlarms: '{{n}} من علاماتك لم تكن مشاكل.',
  found: '✓ وُجد:',
  missed: '✕ فُقد:',
  notProblem: '! ليست مشكلة:',
  fine: 'سليم:',
} as const;

/**
 * Arabic body for DevTools and Style Guide. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CodeBlockDirective,
    CommonMistakeComponent,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonFigureComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    PageHeaderComponent,
    PredictOutputComponent,
    RecapComponent,
  ],
  template: `
    <app-lesson-player [topicId]="'devtools'" [section]="section()">
      <ng-template appLessonSection="why">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="أدوات المطوّر ودليل الأسلوب" illustration="devtools">
            عادتان تفصلان من يكتب Angular عمّن يعمل به جيدًا: القدرة على
            <em>النظر داخل</em>
            تطبيق يعمل، وكتابة الكود كما يفعل بقية المجتمع.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="لا تستطيع إصلاح ما لا تراه">
            <p class="mt-2 text-sm text-stone-400">
              حين تكون قيمة خاطئة على الشاشة، التخمين بطيء. وحين يسمّي كل مطوّر الأشياء بشكل مختلف، يقضي الفريق وقته في فك الأسلوب بدل بناء الميزات.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="2 · النموذج الذهني" heading="أشعة سينية وقاموس مشترك">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">DevTools</strong> الأشعة السينية: تُظهر المكوّنات داخل الصفحة وبياناتها ومدة الفحوصات.</li>
              <li><strong class="text-stone-100">دليل الأسلوب</strong> القاموس المشترك: نفس الكلمات والأشكال في كل مكان، فيقرأ أي أحد كود أي أحد.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="أين تعمل؟">
            <app-predict-output
              [challenge]="devChallenge"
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

      <ng-template appLessonSection="devtools">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الإضافة" heading="Angular DevTools يضيف تبويب Angular لمتصفحك">
            <p class="mt-2 text-sm text-stone-400">
              Angular DevTools إضافة مجانية لـ Chrome وFirefox. افتح أدوات المطوّر في المتصفح على صفحة تشغّل Angular في وضع التطوير فتحصل على تبويب
              <strong class="text-stone-200">Angular</strong>
              بلوحتين.
            </p>
          </app-lesson-card>

          <app-lesson-figure
            class="mt-5"
            caption="لوحة المكوّنات: الشجرة يسارًا، وبيانات المكوّن المحدد يمينًا."
            description="عمودان. يسارًا شجرة مكوّنات: app-root يضم app-list الذي يضم app-card المميّز. يمينًا خصائص app-card: title هي Ada، count هو 3."
          >
            <svg viewBox="0 0 440 190" role="presentation" fill="none" xmlns="http://www.w3.org/2000/svg" style="direction:ltr">
              <rect x="6" y="6" width="428" height="178" rx="10" fill="rgb(var(--stone-900))" stroke="rgb(var(--stone-700))" stroke-width="1.5" />
              <path d="M200 6 V184" stroke="rgb(var(--stone-700))" stroke-width="1.5" />
              <g font-family="ui-monospace, monospace" font-size="12" font-weight="600">
                <text x="20" y="34" fill="rgb(var(--stone-400))">&lt;app-root&gt;</text>
                <text x="34" y="60" fill="rgb(var(--stone-400))">&lt;app-list&gt;</text>
                <rect x="40" y="72" width="140" height="26" rx="6" fill="rgb(var(--gold-500) / 0.18)" />
                <text x="50" y="90" fill="rgb(var(--gold-300))">&lt;app-card&gt;</text>
                <text x="34" y="124" fill="rgb(var(--stone-400))">&lt;app-footer&gt;</text>
                <text x="216" y="34" fill="rgb(var(--gold-300))">app-card</text>
                <text x="216" y="64" fill="rgb(var(--stone-300))">title: "Ada"</text>
                <text x="216" y="88" fill="rgb(var(--stone-300))">count: 3</text>
                <text x="216" y="112" fill="rgb(var(--stone-300))">OnPush</text>
              </g>
            </svg>
          </app-lesson-figure>

          <app-lesson-card class="mt-5" label="اللوحتان" heading="غرض كل واحدة">
            <div class="mt-3 grid gap-4 sm:grid-cols-2">
              <div class="rounded-xl bg-stone-800 p-4">
                <p class="font-bold text-gold-300">Components</p>
                <ul class="mt-2 list-disc space-y-1 ps-5 text-sm text-stone-300">
                  <li>انظر شجرة المكوّنات والتوجيهات.</li>
                  <li>انقر واحدًا لقراءة مدخلاته ومخرجاته وحالته.</li>
                  <li>عدّل قيمة وشاهد الصفحة تتغيّر.</li>
                  <li>انتقل إلى العنصر في تبويب Elements.</li>
                </ul>
              </div>
              <div class="rounded-xl bg-stone-800 p-4">
                <p class="font-bold text-gold-300">Profiler</p>
                <ul class="mt-2 list-disc space-y-1 ps-5 text-sm text-stone-300">
                  <li>سجّل وأنت تنقر في التطبيق.</li>
                  <li>انظر كل دورة اكتشاف تغيير ومدتها.</li>
                  <li>اعثر على المكوّن الذي يُفحص أكثر من اللازم.</li>
                  <li>اربطه بـ OnPush والـ signals لإصلاحه.</li>
                </ul>
              </div>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="وحدة التحكم" heading="مساعدات قليلة في وضع التطوير">
            <p class="mt-2 text-sm text-stone-400">
              في بناء تطوير، يعرض Angular مساعدات على عامة اسمها
              <code class="text-gold-300" dir="ltr">ng</code>.
              اختر عنصرًا في تبويب Elements (يصبح
              <code class="text-gold-300" dir="ltr">$0</code>)
              وجرّب:
            </p>
            <pre class="mt-3" [appCode]="consoleCode" dir="ltr"></pre>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              هذه المساعدات تُزال من بنايات الإنتاج. لا تعتمد عليها في كود تشحنه.
              ولا يوجد
              <code class="text-gold-300" dir="ltr">ng.profiler</code>:
              فالـ Profiler في تبويب امتداد DevTools.
            </p>
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><code class="text-gold-300" dir="ltr">getComponent</code> تحتاج عنصر المضيف للمكوّن. عنصر <code class="text-gold-300" dir="ltr">&lt;span&gt;</code> عادي داخل قالب يعيد <code class="text-gold-300" dir="ltr">null</code>؛ استخدم <code class="text-gold-300" dir="ltr">getOwningComponent</code> له.</li>
              <li>عرض OnPush لا يتجدّد حين تسند حقلًا من وحدة التحكم. استدعِ <code class="text-gold-300" dir="ltr">ng.applyChanges($0)</code> بعدها.</li>
            </ul>
          </app-lesson-card>

          <app-common-mistake class="mt-5" title="تحليل بناء إنتاج" [wrong]="mistakeProdWrong" [right]="mistakeProdRight" [eyebrow]="ui.mistakeEyebrow" [avoidLabel]="ui.avoid" [doThisLabel]="ui.doThis" [ariaPrefix]="ui.mistakeAria">
            DevTools يحتاج بناء تطوير لرؤية المكوّنات وبياناتها. بنايات الإنتاج مصغّرة ومجرّدة، فالإضافة تُظهر القليل. حلّل بـ
            <code class="text-gold-300" dir="ltr">ng serve</code>.
          </app-common-mistake>

          <app-recap class="mt-5" [items]="recapDevtools" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="style">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="جرّب" heading="راجع هذا المكوّن مقابل دليل الأسلوب">
            <p class="mt-2 text-sm text-stone-400">
              اقرأ الكود، ثم علّم كل ما يخالف دليل أسلوب Angular. اثنان من الخيارات سليمات. ثم اضغط «تحقّق من مراجعتي».
            </p>
            <pre class="mt-3" [appCode]="reviewCode" dir="ltr"></pre>
            <fieldset class="mt-4">
              <legend class="text-sm font-semibold text-stone-100">{{ ui.whatWrong }}</legend>
              <ul class="mt-2 space-y-2">
                @for (c of candidates; track c.id) {
                  <li>
                    <label class="flex min-h-11 cursor-pointer items-start gap-2 rounded-xl border border-stone-700 px-3 py-2 text-sm text-stone-200 hover:bg-stone-800">
                      <input type="checkbox" [checked]="ticked().has(c.id)" (change)="toggle(c.id)" class="mt-0.5 h-4 w-4 accent-[rgb(var(--gold-400))]" />
                      <span>{{ c.text }}</span>
                    </label>
                  </li>
                }
              </ul>
            </fieldset>
            <div class="mt-3 flex flex-wrap items-center gap-3">
              <button type="button" (click)="checked.set(true)" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">{{ ui.checkReview }}</button>
              <button type="button" (click)="reset()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">{{ ui.startAgain }}</button>
            </div>
            @if (checked()) {
              <div class="mt-4 rounded-xl border border-stone-700 bg-stone-900 p-4" aria-live="polite" data-testid="feedback">
                <p class="font-semibold text-stone-100">{{ ui.foundOf.replace('{{found}}', '' + score().found).replace('{{total}}', '' + score().total) }}</p>
                @if (score().falseAlarms > 0) { <p class="mt-1 text-sm text-amber-300">{{ ui.falseAlarms.replace('{{n}}', '' + score().falseAlarms) }}</p> }
                <ul class="mt-3 space-y-2 text-sm">
                  @for (c of candidates; track c.id) {
                    <li [class]="c.real ? (ticked().has(c.id) ? 'text-emerald-300' : 'text-rose-300') : (ticked().has(c.id) ? 'text-amber-300' : 'text-stone-400')">
                      {{ c.real ? (ticked().has(c.id) ? ui.found : ui.missed) : (ticked().has(c.id) ? ui.notProblem : ui.fine) }} {{ c.why }}
                    </li>
                  }
                </ul>
              </div>
            }
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="بعد" heading="نفس المكوّن، بالأسلوب الموصى به">
            <pre class="mt-3" [appCode]="fixedCode" dir="ltr"></pre>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapStyle" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="naming">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الأسماء" heading="الملفات والأصناف والمحدّدات">
            <div class="mt-3 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">الشيء</th><th class="px-4 py-2 font-semibold">الموصى به</th><th class="px-4 py-2 font-semibold">عادة أقدم</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of naming; track row.thing) {
                    <tr>
                      <td class="px-4 py-2 text-stone-200">{{ row.thing }}</td>
                      <td class="whitespace-nowrap px-4 py-2 font-mono text-xs text-gold-300" dir="ltr">{{ row.good }}</td>
                      <td class="whitespace-nowrap px-4 py-2 font-mono text-xs" dir="ltr">{{ row.old }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              المشاريع القائمة غالبًا تبقي الأسماء الأقدم، مثل
              <code class="text-gold-300" dir="ltr">UserCardComponent</code>
              في
              <code class="text-gold-300" dir="ltr">user-card.component.ts</code>.
              كلاهما صالح؛ كن متسقًا داخل مشروع واحد. إصدارات CLI الأحدث تولّد الأسماء الأقصر.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="البنية" heading="عادات تبقي المشروع مقروءًا">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>مفهوم واحد لكل ملف، وأبقِ الملفات صغيرة.</li>
              <li>جمّع حسب الميزة (<code class="text-gold-300" dir="ltr">cart/</code>، <code class="text-gold-300" dir="ltr">checkout/</code>)، لا حسب النوع (<code class="text-gold-300" dir="ltr">components/</code>، <code class="text-gold-300" dir="ltr">services/</code>).</li>
              <li>ضع ما يستخدمه القالب فقط كـ <code class="text-gold-300" dir="ltr">protected</code>، وعلّم المدخلات والمخرجات والاستعلامات <code class="text-gold-300" dir="ltr">readonly</code>. وما زال المترجم يسمح بـ <code class="text-gold-300" dir="ltr">private</code> في القوالب؛ فـ <code class="text-gold-300" dir="ltr">protected</code> عادة دليل الأسلوب لا قاعدة بناء.</li>
              <li>استخدم <code class="text-gold-300" dir="ltr">inject()</code> بدل معاملات المنشئ، وكائن <code class="text-gold-300" dir="ltr">host</code> بدل <code class="text-gold-300" dir="ltr">&#64;HostBinding</code> و<code class="text-gold-300" dir="ltr">&#64;HostListener</code>.</li>
              <li>سمِّ المعالج بما يفعل (<code class="text-gold-300" dir="ltr">saveUser()</code>)، لا بالحدث (<code class="text-gold-300" dir="ltr">onClick()</code>).</li>
              <li>تجنّب <code class="text-gold-300" dir="ltr">any</code>. أعطِ الأشياء نوعًا حقيقيًا.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="أي اسم أفضل؟">
            <app-predict-output
              [challenge]="nameChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapNaming" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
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
export class DevtoolsArComponent extends DevtoolsComponent {
  protected readonly ui = UI;

  protected override readonly candidates = [
    { id: 'selector', real: true, text: "المحدّد 'userCard' ليس kebab-case ببادئة", why: "المحدّدات يجب أن تكون kebab-case ببادئة، مثل 'app-user-card'." },
    { id: 'input', real: true, text: '@Input() مستخدم بدل input()', why: 'مدخلات الـ signal بـ input() هي الطريقة الحديثة المكتوبة.' },
    { id: 'output', real: true, text: '@Output() مع EventEmitter بلا نوع', why: 'استخدم output<string>() ليعرف المستمعون ماذا يستلمون.' },
    { id: 'any', real: true, text: "النوع 'any' على name", why: 'أعطِ name نوعًا حقيقيًا، مثل string.' },
    { id: 'ctor', real: true, text: 'الخدمة تُحقن عبر المنشئ', why: 'فضّل inject()، أقصر ويعمل مع الوراثة والدوال.' },
    { id: 'handler', real: true, text: "الطريقة اسمها 'handleClick'", why: 'سمِّ المعالج بما يفعل، مثل selectUser().' },
    { id: 'templateurl', real: false, text: 'القالب في ملف HTML منفصل (templateUrl)', why: 'ملف منفصل سليم وشائع للقوالب الأكبر.' },
    { id: 'standalone', real: false, text: 'المكوّن يستخدم مصفوفة imports بلا NgModule', why: 'المكوّنات المستقلة هي الافتراضي الحديث.' },
  ];

  protected override readonly naming = [
    { thing: 'ملف المكوّن', good: 'user-card.ts', old: 'user-card.component.ts' },
    { thing: 'صنف المكوّن', good: 'UserCard', old: 'UserCardComponent' },
    { thing: 'المحدّد', good: 'app-user-card', old: 'userCard' },
    { thing: 'صنف التوجيه', good: 'Highlight', old: 'HighlightDirective' },
    { thing: 'المعالج', good: 'selectUser()', old: 'handleClick()' },
  ];

  protected override readonly devChallenge: PredictChallenge = {
    question: 'تفتح Angular DevTools على موقع إنتاج وترى القليل. لماذا؟',
    options: [
      { id: 'a', text: 'الإضافة معطّلة' },
      { id: 'b', text: 'بنايات الإنتاج مصغّرة ومجرّدة من معلومات التطوير التي تحتاجها' },
      { id: 'c', text: 'الصفحة لا تستخدم Angular' },
      { id: 'd', text: 'متصفحك يحجبها' },
    ],
    correct: 'b',
    explanation: 'DevTools يقرأ معلومات توجد فقط في بنايات التطوير. شغّل ng serve لتفحص المكوّنات وبياناتها.',
  };

  protected override readonly nameChallenge: PredictChallenge = {
    question: 'أي اسم طريقة يتبع دليل الأسلوب؟',
    options: [
      { id: 'a', text: 'handleClick()' },
      { id: 'b', text: 'onButtonClicked()' },
      { id: 'c', text: 'saveDraft()' },
      { id: 'd', text: 'doStuff()' },
    ],
    correct: 'c',
    explanation: 'المعالج يجب أن يقول ماذا يفعل، لا أي حدث أطلقه. ثم يبقى مفهومًا حين يستدعيه حدث آخر مثل ضغط مفتاح.',
  };

  protected override readonly recapWhy = [
    'DevTools يتيح لك النظر داخل تطبيق يعمل.',
    'دليل الأسلوب يعطي الفريق طريقة مشتركة لكتابة Angular.',
    'كلاهما يوفّر الوقت: أقل تخمينًا وأقل فكًا للأساليب.',
  ];
  protected override readonly recapDevtools = [
    'Angular DevTools يضيف تبويب Angular بلوحة Components وProfiler (ولا يوجد ng.profiler).',
    'يعمل على بنايات التطوير، فاستخدم ng serve.',
    'ng.getComponent تحتاج المضيف؛ وgetOwningComponent تصعد؛ وapplyChanges تجدّد OnPush بعد تعديل من وحدة التحكم.',
    'مساعدات ng في وحدة التحكم مثل ng.getComponent($0) للتطوير فقط.',
  ];
  protected override readonly recapStyle = [
    'استخدم محدّدات kebab-case ببادئة، وinput() وoutput()، وinject()، وأنواعًا حقيقية.',
    'سمِّ المعالج بما يفعل، لا بالحدث.',
    'templateUrl ومصفوفة imports سليمان.',
  ];
  protected override readonly recapNaming = [
    'إصدارات CLI الأحدث تولّد أسماء قصيرة مثل user-card.ts وUserCard.',
    'الأسماء الأقدم بلحقة Component ما زالت صالحة؛ ابقَ متسقًا في المشروع.',
    'جمّع حسب الميزة، أبقِ الملفات صغيرة؛ وفضّل protected لأعضاء القالب فقط (وprivate ما زالت تُبنى).',
  ];

  protected override readonly checkItems: KnowledgeCheckItem[] = [
    { question: 'ماذا تُظهر لوحة Profiler؟', answer: 'كل دورة اكتشاف تغيير ومدتها، لتعثر على مكوّن يُفحص أكثر من اللازم.' },
    { question: 'لماذا تسمّي طريقة saveDraft() لا onClick()؟', answer: 'اسم يقول ماذا يفعل الكود يبقى مفهومًا حين يستدعيه حدث آخر، ويُقرأ أفضل في القالب.' },
    { question: 'لماذا يحتاج DevTools بناء تطوير؟', answer: 'يقرأ معلومات مكوّنات تزيلها بنايات الإنتاج عند التصغير والتجريد.' },
  ];
}
