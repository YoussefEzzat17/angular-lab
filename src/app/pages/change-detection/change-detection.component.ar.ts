import { ChangeDetectionStrategy, Component } from '@angular/core';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CodeOutputComponent } from '../../shared/code-output.component';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { FlowDiagramComponent } from '../../shared/flow-diagram.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { RecapComponent } from '../../shared/recap.component';
import { TermComponent } from '../../shared/term.component';
import { CD_EVENTS, CdTreeDemoComponent } from './cd-tree-demo.component';
import {
  CdDefaultCardComponent,
  CdOnPushCardComponent,
  CdSignalReaderComponent,
  CdTimerDemoComponent,
  ChangeDetectionComponent,
} from './change-detection.component';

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
  code: 'الكود',
  sees: 'ما يراه المستخدم',
  mutate: 'عدّل الاسم',
  replace: 'استبدل المستخدم',
  increment: 'زِد الـ signal',
  eagerLabel: 'استراتيجية Eager (الـ Default القديم)',
  onPushLabel: 'استراتيجية OnPush',
  signalCaption: 'مكوّن OnPush يقرأ signal',
  plainLabel: 'حقل عادي:',
  signalLabel: 'Signal:',
  changeButton: 'غيّره بعد ثانية',
  nudgeButton: 'انقر داخل الصندوق',
  idleValue: 'لم يتغيّر',
  doneValue: 'تغيّر!',
  treeIntro: 'نموذج مبسّط لقواعد Angular — يبيّن أي المكوّنات يُعاد فحصها، لا أزمنة حقيقية.',
  treeAria: 'شجرة المكوّنات',
  strategyAria: 'استراتيجية اكتشاف التغيير',
  fireHeading: 'الآن أطلق حدثًا',
  reset: 'إعادة تعيين',
  idleSummary: 'الكل يبدأ على Default. أطلق حدثًا، ثم حوّل بعض المكوّنات إلى OnPush وأطلقه مرة أخرى.',
  resultTemplate: '{{story}} النتيجة: فُحص {{checked}} من {{total}} مكوّنات.',
  checked: '✓ فُحص',
  skipped: '⊘ تُرك',
} as const;

/**
 * Arabic body for Change Detection. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CdTimerDemoComponent,
    CodeOutputComponent,
    CommonMistakeComponent,
    RecapComponent,
    TermComponent,
    CdTreeDemoComponent,
    CdDefaultCardComponent,
    CdOnPushCardComponent,
    CdSignalReaderComponent,
    FlowDiagramComponent,
    CodeBlockDirective,
    KnowledgeCheckComponent,
    PageHeaderComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
  ],
  template: `
    <app-lesson-player [topicId]="'change-detection'" [section]="section()">
      <ng-template appLessonSection="default">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-page-header title="اكتشاف التغيير" illustration="change-detection">
        بعد أن يحدث شيء (نقرة، استجابة، مؤقّت)، يمرّ Angular على شجرة المكوّنات ويعيد فحص ما يعرضه كل قالب.
        الاستراتيجية الأقدم
        <code class="text-gold-300" dir="ltr">Eager</code>
        (كانت تُسمّى Default) تفحص
        <em>كل</em>
        مكوّن في كل مرة. مع
        <app-term term="onpush"><code class="text-gold-300" dir="ltr">OnPush</code></app-term>
        يُعاد فحص المكوّن فقط حين يتغيّر شيء يعتمد عليه —
        فيعمل تطبيق كبير بجهد أقل بكثير.
      </app-page-header>

      <div class="mt-10 grid gap-5 md:grid-cols-2">
        <app-lesson-card label="1 · استراتيجيتان" heading="افحص الكل مقابل افحص ما تغيّر">
          <p class="mt-2 text-sm text-stone-400">
            <strong class="text-stone-200">Eager (الـ Default السابق):</strong>
            أعد فحص هذا المكوّن كلما قد يكون شيء في التطبيق قد تغيّر.<br />
            <strong class="text-stone-200">OnPush (الافتراضي منذ Angular 22):</strong>
            أعد الفحص فقط حين يحصل
            <code class="text-gold-300" dir="ltr">input()</code>
            على
            <em>مرجع جديد</em>،
            أو يطلق حدث داخل المكوّن، أو يتغيّر signal يقرأه.
          </p>
          <app-flow-diagram class="mt-4 block" from="يحدث شيء" to="Angular يعيد فحص الشجرة" direction="right" />
          <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ onPushCode }}</pre>
        </app-lesson-card>
      </div>

      <app-lesson-card class="mt-5" label="النموذج الذهني" heading="مفتّش مبانٍ" tone="amber">
        <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
          <li><strong class="text-stone-100">اكتشاف التغيير</strong> مفتّش يمرّ على المبنى ويحدّث لافتة كل باب تغيّر.</li>
          <li><strong class="text-stone-100">Eager:</strong> بعد أي ضجيج، يعيد المفتّش فحص كل غرفة — آمن، لكنه بطيء في مبنى كبير.</li>
          <li><strong class="text-stone-100">OnPush:</strong> يزور المفتّش فقط الغرف التي لديها سبب: طرق من الداخل، طرد جديد، أو رنّ signal.</li>
        </ul>
      </app-lesson-card>

      <app-lesson-card class="mt-5" label="ما يبدأ الفحص" heading="Angular يعيد الفحص بعد هذه الأشياء">
        <p class="mt-2 text-sm text-stone-400">
          مكتبة اسمها
          <strong class="text-stone-200">zone.js</strong>
          تراقب انتهاء العمل وتخبر Angular «قد يكون شيء تغيّر»:
        </p>
        <ul class="mt-3 list-disc space-y-1 ps-5 text-sm text-stone-300">
          <li>حدث DOM مثل <code class="text-gold-300" dir="ltr">(click)</code> أو <code class="text-gold-300" dir="ltr">(input)</code></li>
          <li>مؤقّت: <code class="text-gold-300" dir="ltr">setTimeout</code> أو <code class="text-gold-300" dir="ltr">setInterval</code></li>
          <li>استجابة HTTP أو Promise اكتمل</li>
        </ul>
        <p class="mt-3 text-sm text-stone-400">الاستراتيجية تقرّر <em>كم</em> من الشجرة يُعاد فحصه في كل مرة. هذا كل الفرق بين Eager وOnPush.</p>
      </app-lesson-card>
      <app-recap class="mt-5" [items]="recapDefault" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="onpush">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-lesson-card class="mt-10" variant="highlight" label="2 · شاهده" heading="أي المكوّنات يُعاد فحصها؟">
        <ol class="mt-2 list-decimal space-y-1 ps-5 text-sm text-stone-400">
          <li>أطلق <strong class="text-stone-200">انقر داخل البطاقة #2</strong> والكل على Eager — تُفحص الخمسة.</li>
          <li>حوّل البطاقات والترويسة إلى <strong class="text-stone-200">OnPush</strong> وأطلقه مرة أخرى. يُفحص أقل، لكن البطاقة #2 تتحدّث.</li>
          <li>الآن حوّل <strong class="text-stone-200">AppComponent</strong> إلى OnPush وأطلق <strong class="text-stone-200">مؤقّت في AppComponent</strong>. ماذا يحدث للشجرة كلها؟</li>
        </ol>
        <app-cd-tree-demo
          [intro]="ui.treeIntro"
          [treeAria]="ui.treeAria"
          [strategyAria]="ui.strategyAria"
          [fireHeading]="ui.fireHeading"
          [resetLabel]="ui.reset"
          [idleSummary]="ui.idleSummary"
          [resultTemplate]="ui.resultTemplate"
          [checkedLabel]="ui.checked"
          [skippedLabel]="ui.skipped"
          [events]="cdEventsAr"
        />
      </app-lesson-card>

      <div class="mt-5 grid gap-5 md:grid-cols-2">
        <app-lesson-card variant="highlight" label="3 · جرّب" heading="عدّل مقابل استبدل">
          <p class="mt-2 text-sm text-stone-400">
            البطاقتان تستلمان نفس كائن
            <code class="text-gold-300" dir="ltr">user</code>.
            تعديله يبقي نفس المرجع، فلا تلاحظ بطاقة OnPush. استبداله بكائن جديد يفعل.
          </p>
          <div class="mt-4 grid gap-3 sm:grid-cols-2">
            <app-cd-default-card [user]="user" [strategyLabel]="ui.eagerLabel" />
            <app-cd-onpush-card [user]="user" [strategyLabel]="ui.onPushLabel" />
          </div>
          <div class="mt-4 flex flex-wrap gap-3">
            <button type="button" (click)="mutate()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold hover:bg-stone-800">{{ ui.mutate }}</button>
            <button type="button" (click)="replace()" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">{{ ui.replace }}</button>
          </div>
          <p class="mt-3 text-xs text-stone-500">
            الأب يحمل الآن <strong class="text-stone-300">{{ user.name }}</strong>. إن بقيت بطاقة OnPush على اسم أقدم، فهذه هي الفكرة.
          </p>
        </app-lesson-card>
      </div>

      <app-lesson-card class="mt-5" variant="danger" label="أخطاء شائعة" heading="لماذا يبدو OnPush أحيانًا معطوبًا">
        <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
          <li><strong class="text-stone-100">تعديل كائن.</strong> <code class="text-gold-300" dir="ltr">user.name = 'x'</code> يبقي نفس المرجع. استبدل الكائن: <code class="text-gold-300" dir="ltr">user = &#123; ...user, name: 'x' &#125;</code>.</li>
          <li><strong class="text-stone-100">تغيير حقل عادي من مؤقّت أو ردّ.</strong> لا شيء يعلّم المكوّن بأنه متسخ. خزّن القيمة في <code class="text-gold-300" dir="ltr">signal()</code>.</li>
          <li><strong class="text-stone-100">اللجوء إلى <code class="text-gold-300" dir="ltr">markForCheck()</code> في كل مكان.</strong> علامة أن الحالة يجب أن تكون signal أو تأتي عبر أنبوب <code class="text-gold-300" dir="ltr">async</code>.</li>
        </ul>
      </app-lesson-card>
      <app-recap class="mt-5" [items]="recapOnPush" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="signals-cd">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div class="mt-10 grid gap-5 md:grid-cols-2">
        <app-lesson-card class="md:col-span-2" label="3 · الـ signals تناسب OnPush" heading="قراءة signal تعلّم المكوّن نيابةً عنك">
          <p class="mt-2 text-sm text-stone-400">
            هذا المكوّن OnPush بلا مدخلات أصلًا، لكنه يتحدّث حين تنقر أدناه لأن قالبه يقرأ signal.
            Angular يتتبّع القراءة ويعيد فحص ذلك المكوّن بالضبط — لذلك الـ signals وOnPush هما الزوج الموصى به.
          </p>
          <div class="mt-4 grid items-center gap-3 sm:grid-cols-[1fr_auto]">
            <app-cd-signal-reader [caption]="ui.signalCaption" />
            <button type="button" (click)="ticks.increment()" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">{{ ui.increment }}</button>
          </div>
        </app-lesson-card>
      </div>

      <app-recap class="mt-5" [items]="recapSignals" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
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
      <ng-template appLessonSection="zoneless">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <app-lesson-card class="mt-10" label="من يقرع الجرس؟" heading="Angular يفحص فقط حين يُخبره أحد">
          <p class="mt-2 text-sm text-stone-400">
            Angular لا يراقب بياناتك طوال الوقت. شيء ما يجب أن
            <em>يوقظه</em>
            ويقول «قد يكون شيء تغيّر». لسنوات كان ذلك دور
            <strong class="text-stone-200">zone.js</strong>،
            مكتبة تستمع لكل نقرة ومؤقّت وطلب. يمكن أيضًا تشغيل التطبيقات
            <strong class="text-stone-200">بلا zone.js</strong>
            (
            <code class="text-gold-300" dir="ltr">provideZonelessChangeDetection()</code>
            ) والاعتماد على signals واضحة بدلًا منه.
          </p>
        </app-lesson-card>

        <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="مؤقّت يغيّر شيئين. أيهما يظهر؟">
          <p class="mt-2 text-sm text-stone-400">
            هذا المكوّن OnPush. اضغط الزر الأول وانتظر: مؤقّت يضبط حقلًا عاديًا. اضغط الثاني وانتظر: مؤقّت يضبط signal. ثم اضغط «انقر داخل الصندوق».
          </p>
          <app-code-output class="mt-4 block" [code]="timerCode" caption="الـ signal يخبر Angular أنه تغيّر فتتحدّث الشاشة. الحقل العادي يتغيّر بصمت، فتبقى الشاشة قديمة حتى يوقظ حدث داخل المكوّن." [codeLabel]="ui.code" [seesLabel]="ui.sees">
            <app-cd-timer-demo
              [plainLabel]="ui.plainLabel"
              [signalLabel]="ui.signalLabel"
              [changeButton]="ui.changeButton"
              [nudgeButton]="ui.nudgeButton"
              [idleValue]="ui.idleValue"
              [doneValue]="ui.doneValue"
            />
          </app-code-output>
        </app-lesson-card>

        <app-lesson-card class="mt-5" label="القائمة" heading="ما يوقظ مكوّن OnPush أو بلا zone">
          <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
            <li><strong class="text-stone-100">حدث</strong> يُعالَج في قالبه، مثل نقرة.</li>
            <li><strong class="text-stone-100">signal</strong> يُقرأ في قالبه يتغيّر.</li>
            <li><code class="text-gold-300" dir="ltr">input()</code> يستلم قيمة جديدة.</li>
            <li>أنبوب <code class="text-gold-300" dir="ltr">async</code> يحصل على قيمة جديدة.</li>
            <li>تستدعي <code class="text-gold-300" dir="ltr">markForCheck()</code> بنفسك، الملاذ الأخير.</li>
          </ul>
        </app-lesson-card>

        <app-common-mistake class="mt-5" title="تغيير حقل عادي من مؤقّت أو طلب" [wrong]="mistakeTimerWrong" [right]="mistakeTimerRight" [eyebrow]="ui.mistakeEyebrow" [avoidLabel]="ui.avoid" [doThisLabel]="ui.doThis" [ariaPrefix]="ui.mistakeAria">
          حقل عادي يتغيّر دون إخبار Angular، فيمكن لمكوّن OnPush أو بلا zone أن يعرض بيانات قديمة. أبقِ الحالة التي يقرأها القالب في signal.
        </app-common-mistake>

        <app-recap class="mt-5" [items]="recapZoneless" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>
    </app-lesson-player>
  `,
})
export class ChangeDetectionArComponent extends ChangeDetectionComponent {
  protected readonly ui = UI;

  protected readonly cdEventsAr = CD_EVENTS.map((e) => {
    switch (e.id) {
      case 'click-card':
        return {
          ...e,
          label: 'انقر داخل البطاقة #2',
          story: 'أُطلق حدث داخل البطاقة #2. Angular يعلّم تلك البطاقة وكل أب فوقها بأنها «متسخة»، فيُفحص المسار من الجذر إلى البطاقة.',
        };
      case 'new-input':
        return {
          ...e,
          label: 'App يرسل كائنًا جديدًا للقائمة',
          story: 'استلمت ProductList مرجعًا جديدًا عبر input()، فهي متسخة. أولادها يُفحصون فقط إن كانوا Default (أو متسخين بأنفسهم).',
        };
      default:
        return {
          ...e,
          label: 'مؤقّت في AppComponent',
          story: 'عمل مؤقّت وغيّر حقلًا عاديًا. لم يُعلَّم شيء بأنه متسخ، فتُعاد فقط مكوّنات Default — جذر OnPush يتخطّى الشجرة كلها.',
        };
    }
  });

  protected override readonly recapDefault = [
    'Angular يعيد فحص القوالب بعد حدث أو مؤقّت أو استجابة.',
    'Eager (الـ Default السابق) يفحص كل مكوّن؛ OnPush يفحص فقط من لديه سبب.',
    'OnPush هو الافتراضي للمكوّنات الجديدة في Angular 22.',
  ];
  protected override readonly recapOnPush = [
    'مكوّن OnPush يُعاد فحصه بعد input بمرجع جديد، أو حدث داخله، أو signal يقرأه.',
    'استبدل الكائنات بدل تعديلها.',
    'أقل مكوّنات مفحوصة يعني أقل عمل في كل دورة.',
  ];
  protected override readonly recapSignals = [
    'قراءة signal في القالب تعلّم ذلك المكوّن نيابةً عنك.',
    'لذلك الـ signals وOnPush هما الزوج الموصى به.',
    'لا حاجة لـ markForCheck() يدويًا.',
  ];
  protected override readonly recapZoneless = [
    'Angular يفحص فقط حين يوقظه شيء.',
    'الأحداث والـ signals والمدخلات الجديدة وأنبوب async توقظ مكوّن OnPush.',
    'أبقِ حالة القالب في signals، مع zone.js أو بدونه.',
  ];

  override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'متى يُعاد فحص مكوّن OnPush؟',
      answer: 'حين يستلم أحد مدخلاته مرجعًا جديدًا، أو يطلق معالج حدث داخله، أو يبث أنبوب async، أو يتغيّر signal يُقرأ في قالبه.',
    },
    {
      question: 'لماذا تعديل كائن ممرَّر لطفل OnPush لا يحدّثه؟',
      answer: 'OnPush يقارن المدخل بالمرجع. user.name = "x" يبقي نفس الكائن؛ تمرير كائن جديد ({ ...user, name: "x" }) يفعل.',
    },
    {
      question: 'لماذا تعمل الـ signals وOnPush معًا جيدًا؟',
      answer: 'قراءة signal في القالب تخبر Angular أي مكوّن يعتمد عليها، فيُعاد فحص ذلك المكوّن فقط عند التغيّر — بلا تمرير مراجع جديدة يدويًا.',
    },
  ];
}
