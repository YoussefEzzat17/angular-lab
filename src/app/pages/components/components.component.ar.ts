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
import { GreetingDemoComponent, HostDemoComponent, ProfileCardComponent, ScopedDemoComponent } from './components-demos';
import { ComponentsComponent } from './components.component';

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
} as const;

/**
 * Arabic body for Components. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CodeBlockDirective,
    CodeOutputComponent,
    CommonMistakeComponent,
    GreetingDemoComponent,
    HostDemoComponent,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    PageHeaderComponent,
    PredictOutputComponent,
    ProfileCardComponent,
    RecapComponent,
    ScopedDemoComponent,
  ],
  template: `
    <app-lesson-player [topicId]="'components'" [section]="section()">
      <!-- ── Anatomy ── -->
      <ng-template appLessonSection="anatomy">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="أساسيات الـ Components" illustration="components">
            الـ component هو القطعة التي تبني منها كل شيء. فيه
            <strong class="text-stone-200">class</strong> لبياناته وسلوكه، و
            <strong class="text-stone-200">template</strong> لما يعرضه، و
            <strong class="text-stone-200">styles</strong> لمظهره.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="صفحة واحدة كبيرة يصعب تغييرها">
            <p class="mt-2 text-sm text-stone-400">
              إن كانت الشاشة كلها ملفًا ضخمًا واحدًا، فتغيير صغير قد يكسر شيئًا بعيدًا، وتنسخ البطاقة أو الزر نفسه مرارًا.
              تقسيم الشاشة إلى components يعطي كل قطعة مهمة واحدة ومكانًا واحدًا تعيش فيه.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="2 · النموذج الذهني" heading="وسم HTML مخصّص تصمّمه بنفسك">
            <p class="mt-2 text-sm text-stone-400">
              في HTML أوسمة مثل <code class="text-gold-300" dir="ltr">&lt;button&gt;</code> و
              <code class="text-gold-300" dir="ltr">&lt;input&gt;</code>.
              الـ component يتيح لك اختراع وسمك، مثل
              <code class="text-gold-300" dir="ltr">&lt;app-greeting /&gt;</code>،
              وتقرّر ماذا يعرض وماذا يفعل. ومتى وُجد تستخدمه قدر ما تشاء.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="3 · الأجزاء الثلاثة" heading="الـ class والـ template والتنسيقات">
            <app-code-output
              class="mt-4 block"
              [code]="anatomyCode"
              caption="تعريف واحد، مستخدَم مرتين ببيانات مختلفة. كل استخدام نسخة مستقلة."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              <div class="space-y-2">
                <app-greeting-demo name="Ada" />
                <app-greeting-demo name="Grace" />
              </div>
            </app-code-output>
            <ul class="mt-4 list-disc space-y-1 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">الـ class</strong> يحمل البيانات، هنا input اسمه name.</li>
              <li><strong class="text-stone-100">الـ template</strong> هو الـ HTML الذي يستخدم تلك البيانات.</li>
              <li>
                <strong class="text-stone-100">الـ decorator</strong>،
                <code class="text-gold-300" dir="ltr">&#64;Component</code>،
                يربطهما معًا ويعطي الـ component وسمه.
              </li>
            </ul>
          </app-lesson-card>

          <app-common-mistake
            class="mt-5"
            title="استخدام component دون استيراده"
            [wrong]="mistakeImportWrong"
            [right]="mistakeImportRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            الـ standalone component يعرف فقط الـ components المدرجة في
            <code class="text-gold-300" dir="ltr">imports</code>
            الخاصة به. من غير الاستيراد يقول Angular إن العنصر غير معروف.
          </app-common-mistake>

          <app-recap class="mt-5" [items]="recapAnatomy" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <!-- ── Selector ── -->
      <ng-template appLessonSection="selector">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="اسم الوسم" heading="الـ selector يحدّد كيف تكتب الـ component">
            <p class="mt-2 text-sm text-stone-400">
              <code class="text-gold-300" dir="ltr">selector: 'app-greeting'</code>
              يعني أن تكتب
              <code class="text-gold-300" dir="ltr">&lt;app-greeting /&gt;</code>
              حيثما تريده.
              البادئة،
              <code class="text-gold-300" dir="ltr">app-</code>
              افتراضيًا، تمنع تصادم أوسمتك مع عناصر HTML الحقيقية.
            </p>
            <pre class="mt-4" [appCode]="selectorCode"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="من الجيد أن تعرف" heading="الـ selectors تتبع قواعد CSS">
            <div class="mt-3 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr>
                    <th class="px-4 py-2 font-semibold">Selector</th>
                    <th class="px-4 py-2 font-semibold">تكتب</th>
                    <th class="px-4 py-2 font-semibold">الاستخدام</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of selectorRows; track row.selector) {
                    <tr>
                      <td class="whitespace-nowrap px-4 py-2 font-mono text-gold-300" dir="ltr">{{ row.selector }}</td>
                      <td class="whitespace-nowrap px-4 py-2 font-mono text-xs" dir="ltr">{{ row.usage }}</td>
                      <td class="px-4 py-2">{{ row.note }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="أي وسم يعرض هذا الـ component؟">
            <app-predict-output
              [challenge]="selectorChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapSelector" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <!-- ── Styling ── -->
      <ng-template appLessonSection="styling">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="المشكلة" heading="CSS عام، فقاعدة واحدة قد تغيّر الصفحة كلها">
            <p class="mt-2 text-sm text-stone-400">
              في CSS العادي قاعدة مثل
              <code class="text-gold-300" dir="ltr">.tag</code>
              تنطبق على كل عنصر يحمل هذا الـ class في أي مكان.
              Angular يتجنّب ذلك افتراضيًا: التنسيقات التي تكتبها في component تنطبق فقط على
              template ذلك الـ component. هذا يُسمّى
              <strong class="text-stone-200">view encapsulation</strong>.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="شاهد" heading="نفس اسم الـ class، واحد فقط يُنسَّق">
            <app-code-output
              class="mt-4 block"
              [code]="scopedCode"
              caption="العنصران يحملان class اسمه tag. الذهبية فقط داخل الـ component، لأن القاعدة تخصّ ذلك الـ component."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              <div class="flex flex-wrap items-center gap-3">
                <app-scoped-demo label="وسم داخل الـ component" />
                <span class="tag">وسم خارجي</span>
              </div>
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label=":host" heading="نسّق وسم الـ component نفسه من الداخل">
            <p class="mt-2 text-sm text-stone-400">
              وسم الـ component هو الـ
              <em>host</em>.
              داخل تنسيقات الـ component،
              <code class="text-gold-300" dir="ltr">:host</code>
              يستهدف ذلك الوسم.
              أضف
              <code class="text-gold-300" dir="ltr">display: block</code>
              هناك، لأن الأوسمة المخصّصة تكون inline افتراضيًا.
            </p>
            <app-code-output
              class="mt-4 block"
              [code]="hostCode"
              caption="الحدّ المتقطّع يخصّ عنصر الـ host، وهو <app-host-demo>."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              <app-host-demo><p class="text-sm text-stone-300">محتوى داخل الـ host.</p></app-host-demo>
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="المفتاح" heading="أوضاع الـ Encapsulation">
            <pre class="mt-3" [appCode]="encapsulationCode"></pre>
            <ul class="mt-3 list-disc space-y-1 ps-5 text-sm text-stone-300">
              <li>
                <code class="text-gold-300" dir="ltr">Emulated</code>
                (الافتراضي): Angular يضيف attributes لتبقى التنسيقات داخلية.
              </li>
              <li>
                <code class="text-gold-300" dir="ltr">None</code>:
                تصبح التنسيقات عامة. استخدمه نادرًا.
              </li>
              <li>
                <code class="text-gold-300" dir="ltr">ShadowDom</code>:
                عزل المتصفح نفسه.
              </li>
            </ul>
          </app-lesson-card>

          <app-common-mistake
            class="mt-5"
            title="تنسيق عناصر داخلية لطفل من الأب"
            [wrong]="mistakeStyleWrong"
            [right]="mistakeStyleRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            تنسيقات الأب تتوقف عند وسم الطفل. لتغيير مظهر الطفل، اجعل الطفل يقبل input أو
            CSS custom property، بدل الوصول إلى داخله.
          </app-common-mistake>

          <app-recap class="mt-5" [items]="recapStyling" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <!-- ── Try it ── -->
      <ng-template appLessonSection="try-it">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="جرّب" heading="استخدم component واحدًا مرات كثيرة">
            <p class="mt-2 text-sm text-stone-400">
              املأ اسمًا ودورًا، ثم أضف الشخص. كل بطاقة استخدام منفصل لنفس الـ component.
            </p>
            <div class="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <label class="block text-xs text-stone-400">الاسم
                <input
                  type="text"
                  dir="ltr"
                  [value]="name()"
                  (input)="name.set($any($event.target).value)"
                  class="mt-1 w-full rounded-xl border border-stone-600 bg-stone-800 px-3 py-2 text-sm text-stone-100 focus:border-gold-400 focus:outline-none"
                />
              </label>
              <label class="block text-xs text-stone-400">الدور
                <input
                  type="text"
                  dir="ltr"
                  [value]="role()"
                  (input)="role.set($any($event.target).value)"
                  class="mt-1 w-full rounded-xl border border-stone-600 bg-stone-800 px-3 py-2 text-sm text-stone-100 focus:border-gold-400 focus:outline-none"
                />
              </label>
              <button
                type="button"
                (click)="add()"
                class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover"
              >
                أضف شخصًا
              </button>
            </div>
            @if (emptyName()) {
              <p class="mt-2 text-sm text-rose-300">أدخل اسمًا أولًا.</p>
            }
            <app-code-output
              class="mt-4 block"
              [code]="tryCode"
              caption="قائمة الأشخاص تعيش في الأب. الحلقة تصنع بطاقة لكل عنصر."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              <div class="space-y-2">
                @for (person of people(); track person.id) {
                  <app-profile-card [name]="person.name" [role]="person.role" />
                } @empty {
                  <p class="text-sm text-stone-500">لا أشخاص بعد.</p>
                }
              </div>
            </app-code-output>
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
export class ComponentsArComponent extends ComponentsComponent {
  protected readonly ui = UI;

  protected override readonly selectorRows = [
    { selector: 'app-card', usage: '<app-card />', note: 'عنصر. الاختيار المعتاد لـ component.' },
    { selector: '[appHighlight]', usage: '<p appHighlight>', note: 'attribute. يُستخدم مع الـ directives لا الـ components.' },
    { selector: '.app-card', usage: '<div class="app-card">', note: 'class. يعمل، لكنه نادر الاستخدام.' },
  ];

  protected override readonly selectorChallenge: PredictChallenge = {
    question: "لدى component قيمة selector: 'app-badge'. أي سطر يعرضه؟",
    options: [
      { id: 'a', text: '<badge />' },
      { id: 'b', text: '<div app-badge></div>' },
      { id: 'c', text: '<app-badge />' },
      { id: 'd', text: '<AppBadge />' },
    ],
    correct: 'c',
    explanation:
      'الـ element selector هو اسم الوسم حرفيًا كما كُتب. وتذكّر أن تدرج الـ component في imports أيضًا.',
  };

  protected override readonly recapAnatomy = [
    'الـ component هو class وtemplate وتنسيقات، يربطها @Component.',
    'الـ selector هو الوسم المخصّص الذي تكتبه لاستخدامه.',
    'أدرج الـ component في imports قبل استخدام وسمه.',
  ];
  protected override readonly recapSelector = [
    'الـ element selectors مثل app-card هي الاختيار المعتاد للـ components.',
    'استخدم بادئة مثل app- حتى لا تتصادم أوسمتك مع HTML الحقيقي.',
    'الـ attribute selectors تخصّ الـ directives.',
  ];
  protected override readonly recapStyling = [
    'تنسيقات الـ component تنطبق افتراضيًا على template الخاص به فقط.',
    ':host ينسّق وسم الـ component نفسه، وغالبًا يحتاج display: block.',
    'يمكن تغيير الـ encapsulation، لكن Emulated هو الافتراضي المناسب.',
  ];
  protected override readonly recapTry = [
    'يمكن استخدام component واحد مرات كثيرة قدر ما تشاء.',
    'الأب يملك البيانات ويمرّرها للأسفل عبر الـ inputs.',
    'الوجهة التالية: data binding، كيف يعرض الـ template تلك البيانات.',
  ];

  protected override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'ما الأجزاء الثلاثة للـ component؟',
      answer:
        'class للبيانات والسلوك، وtemplate للـ HTML، وتنسيقات للمظهر. الـ decorator @Component يربطها معًا.',
    },
    {
      question: 'لماذا لا تؤثّر تنسيقات component في components أخرى؟',
      answer: 'بسبب view encapsulation: Angular يقيّد تنسيقات الـ component بـ template الخاص به افتراضيًا.',
    },
    {
      question: 'ماذا يستهدف :host؟',
      answer:
        'وسم الـ component نفسه، مثل <app-card>. أضف display: block هناك لأن الأوسمة المخصّصة تكون inline افتراضيًا.',
    },
  ];
}
