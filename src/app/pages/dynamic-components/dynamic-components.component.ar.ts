import { NgComponentOutlet } from '@angular/common';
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
import { DynamicComponentsComponent } from './dynamic-components.component';
import { ChartWidgetComponent, NoteWidgetComponent, TableWidgetComponent } from './widgets';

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
  widgetAria: 'ودجت',
  titleLabel: 'العنوان (مدخل للودجت)',
  addChart: 'أضف مخططًا',
  addTable: 'أضف جدولًا',
  addNote: 'أضف ملاحظة',
  removeLast: 'أزل الأخير',
  widgetsCount: 'الودجات:',
  nothingYet: 'لا شيء هنا بعد.',
} as const;

/**
 * Arabic body for Dynamic Components. Logic and demos come from the English component; only copy and the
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
    NgComponentOutlet,
    PageHeaderComponent,
    PredictOutputComponent,
    RecapComponent,
  ],
  template: `
    <app-lesson-player [topicId]="'dynamic-components'" [section]="section()">
      <ng-template appLessonSection="why">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="المكوّنات الديناميكية" illustration="dynamic-components">
            عادة تكتب وسم المكوّن في القالب فيكون ثابتًا عند البناء. المكوّن
            <strong class="text-stone-200">الديناميكي</strong>
            تختاره
            <em>أثناء تشغيل التطبيق</em>:
            لوحة يختار المستخدم ودجاتها، أو نموذج يُبنى من قائمة إعدادات.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="المكوّن غير معروف حتى لاحقًا">
            <p class="mt-2 text-sm text-stone-400">
              تخيل لوحة يحفظ فيها كل مستخدم ودجاته: مخطط، جدول، ملاحظة. لا تستطيع كتابة قالب ثابت لكل مزيج ممكن.
              تحتاج طريقة تقول «ضع <em>هذا</em> المكوّن هنا»، حيث «هذا» قيمة في متغيّر.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="2 · النموذج الذهني" heading="إطار صورة فارغ وكومة صور">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">الإطار</strong> هو المكان في قالبك (مخرج أو حاوية).</li>
              <li><strong class="text-stone-100">الصور</strong> أصناف مكوّنات كتبتها مسبقًا.</li>
              <li><strong class="text-stone-100">تختار</strong> أي صورة تدخل الإطار وقت التشغيل، ويمكنك تمرير مدخلاتها.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="هل هذا مكوّن ديناميكي؟">
            <app-predict-output
              [challenge]="dynamicChallenge"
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

      <ng-template appLessonSection="outlet">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="جرّب" heading="مخرج واحد، ثلاثة مكوّنات">
            <div class="mt-3 flex flex-wrap gap-2" role="group" [attr.aria-label]="ui.widgetAria">
              @for (w of widgets; track w.id) {
                <button type="button" [attr.aria-pressed]="choice().id === w.id" (click)="choice.set(w)"
                        class="min-h-11 rounded-xl border px-4 text-sm font-semibold transition"
                        [class]="choice().id === w.id ? 'border-gold-400 bg-gold-500/15 text-gold-200' : 'border-stone-700 text-stone-300 hover:bg-stone-800'">{{ w.label }}</button>
              }
            </div>
            <label class="mt-3 block text-xs text-stone-400" for="dyn-title-ar">{{ ui.titleLabel }}</label>
            <input id="dyn-title-ar" type="text" [value]="title()" (input)="title.set($any($event.target).value)"
                   class="mt-1 w-full rounded-xl border border-stone-600 bg-stone-800 px-3 py-2 text-sm text-stone-100 focus:border-gold-400 focus:outline-none sm:max-w-sm" />
            <app-code-output class="mt-4 block" [code]="outletCode" caption="نفس سطر القالب يعرض مكوّنًا مختلفًا كلما تغيّر المتغيّر. والمدخلات تتبعه." [codeLabel]="ui.code" [seesLabel]="ui.sees">
              <ng-container [ngComponentOutlet]="choice().component" [ngComponentOutletInputs]="outletInputs()" />
            </app-code-output>
          </app-lesson-card>

          <app-common-mistake class="mt-5" title="تمرير اسم المكوّن كنص" [wrong]="mistakeNameWrong" [right]="mistakeNameRight" [eyebrow]="ui.mistakeEyebrow" [avoidLabel]="ui.avoid" [doThisLabel]="ui.doThis" [ariaPrefix]="ui.mistakeAria">
            المخرج يحتاج
            <em>صنف</em>
            المكوّن نفسه، لا سلسلة. أبقِ خريطة من أسمائك إلى الأصناف مثل
            <code class="text-gold-300" dir="ltr">&#123; chart: ChartWidget &#125;</code>
            وابحث عن الصنف.
          </app-common-mistake>


          <app-lesson-card class="mt-5" label="الحقن والربط" heading="مرّر injector، وأبقِ المدخلات متزامنة">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><code class="text-gold-300" dir="ltr">ngComponentOutletInjector</code> هو injector الأب للمكوّن المنشأ. الرموز الموفَّرة هناك تُوجد؛ ووضعها في كائن المدخلات لا يفيد الحقن.</li>
              <li>يبقي المخرج النسخة نفسها حين يبقى الصنف كما هو وتتغيّر المدخلات فقط. وصنف جديد يدمّر النسخة القديمة أولًا. والمخرجات لا تُربط عبر المخرج.</li>
            </ul>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapOutlet" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="create">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="في الكود" heading="createComponent حين تحتاج تحكمًا كاملًا">
            <p class="mt-2 text-sm text-stone-400">
              المخرج يكفي لـ «اعرض هذا». حين تضيف وتزيل عدة، وتحتفظ بمقبض لكل واحد، أو تتفاعل مع أحداث، استخدم
              <code class="text-gold-300" dir="ltr">ViewContainerRef</code>:
              مكان فارغ تملؤه من صنفك.
              <code class="text-gold-300" dir="ltr">createComponent</code>
              يُرجع
              <code class="text-gold-300" dir="ltr">ComponentRef</code>
              مع
              <code class="text-gold-300" dir="ltr">setInput()</code>
              و
              <code class="text-gold-300" dir="ltr">destroy()</code>.
            </p>
            <pre class="mt-3" [appCode]="createCode" dir="ltr"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="أضف ودجات ثم أزل الأخيرة">
            <div class="mt-3 flex flex-wrap items-center gap-2">
              <button type="button" (click)="addWidget(0)" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">{{ ui.addChart }}</button>
              <button type="button" (click)="addWidget(1)" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">{{ ui.addTable }}</button>
              <button type="button" (click)="addWidget(2)" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">{{ ui.addNote }}</button>
              <button type="button" (click)="removeLast()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">{{ ui.removeLast }}</button>
              <p class="text-sm text-stone-300" aria-live="polite">{{ ui.widgetsCount }} <strong class="text-gold-300" data-testid="count">{{ count() }}</strong></p>
            </div>
            <div class="mt-4 min-h-16 space-y-2 rounded-xl border border-dashed border-stone-700 p-3">
              <ng-container #host />
              @if (count() === 0) { <p class="text-sm text-stone-500">{{ ui.nothingYet }}</p> }
            </div>
          </app-lesson-card>

          <app-common-mistake class="mt-5" title="نسيان تدمير ما أنشأته" [wrong]="mistakeLeakWrong" [right]="mistakeLeakRight" [eyebrow]="ui.mistakeEyebrow" [avoidLabel]="ui.avoid" [doThisLabel]="ui.doThis" [ariaPrefix]="ui.mistakeAria">
            مكوّن أُنشئ بالكود لا يُزال مع القالب. استدعِ
            <code class="text-gold-300" dir="ltr">destroy()</code>
            (أو امسح الحاوية) عند الانتهاء، وإلا يستمر في الخلفية.
          </app-common-mistake>


          <app-lesson-card class="mt-5" label="setInput والمسح" heading="علّم OnPush، اربط، وانهِ">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><code class="text-gold-300" dir="ltr">setInput()</code> تمر عبر Angular وتجدّد عرض OnPush. والإسناد العادي إلى <code class="text-gold-300" dir="ltr">instance</code> لا يفعل. واسم ليس مدخلًا يسجّل <code class="text-gold-300" dir="ltr">NG0303</code> ولا يضبط الحقل.</li>
              <li><code class="text-gold-300" dir="ltr">inputBinding(name, signal)</code> تبقي المدخل متزامنًا مع الـ signal في كل فحص. وتمرير قيمة ثابتة مرة لا يكفي.</li>
              <li><code class="text-gold-300" dir="ltr">clear()</code> تدمّر كل عرض في الحاوية. و<code class="text-gold-300" dir="ltr">detach()</code> تخرج واحدًا دون تدميره. ومكوّن أُنشئ بـ <code class="text-gold-300" dir="ltr">createComponent()</code> المستقلة لا يُدمَّر مع الصفحة؛ استدعِ <code class="text-gold-300" dir="ltr">destroy()</code> بنفسك.</li>
            </ul>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapCreate" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="when">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="اختر" heading="غالبًا لا تحتاج مكوّنًا ديناميكيًا">
            <div class="mt-3 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">الموقف</th><th class="px-4 py-2 font-semibold">استخدم</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of choices; track row.situation) {
                    <tr><td class="px-4 py-2 text-stone-200">{{ row.situation }}</td><td class="px-4 py-2 font-mono text-xs text-gold-300" dir="ltr">{{ row.use }}</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="اختر أبسط أداة">
            <app-predict-output
              [challenge]="toolChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapWhen" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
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
export class DynamicComponentsArComponent extends DynamicComponentsComponent {
  protected readonly ui = UI;
  protected readonly noteBody = 'تذكّر مراجعة الدرس غدًا.';

  protected outletInputs(): Record<string, unknown> {
    const base: Record<string, unknown> = { title: this.title() };
    if (this.choice().id === 'note') {
      base['body'] = this.noteBody;
    }
    return base;
  }

  protected override readonly widgets = [
    { id: 'chart', label: 'مخطط', component: ChartWidgetComponent },
    { id: 'table', label: 'جدول', component: TableWidgetComponent },
    { id: 'note', label: 'ملاحظة', component: NoteWidgetComponent },
  ];

  constructor() {
    super();
    this.title.set('تقدّم الأسبوع');
    this.choice.set(this.widgets[0]);
  }

  protected override readonly dynamicChallenge: PredictChallenge = {
    question: 'أيّ منها يختار المكوّن وقت التشغيل؟',
    options: [
      { id: 'a', text: '<app-chart-widget />' },
      { id: 'b', text: '<ng-container [ngComponentOutlet]="widgetType()" />' },
      { id: 'c', text: '<app-card><p>Hello</p></app-card>' },
      { id: 'd', text: '<router-outlet />' },
    ],
    correct: 'b',
    explanation: 'المخرج وحده يأخذ صنف المكوّن من متغيّر. الأول ثابت عند البناء، والثالث إسقاط محتوى، ومخرج الموجّه يختار حسب URL.',
  };

  protected override readonly toolChallenge: PredictChallenge = {
    question: 'بطاقة تعرض أحد تخطيطين حسب boolean لديك. ما أبسط أداة؟',
    options: [
      { id: 'a', text: 'createComponent' },
      { id: 'b', text: 'ngComponentOutlet' },
      { id: 'c', text: '@if مع @else' },
      { id: 'd', text: 'injector مخصّص' },
    ],
    correct: 'c',
    explanation: 'لمجموعة صغيرة ثابتة، @if أو @switch أبسط وأسهل قراءة. استخدم مكوّنًا ديناميكيًا حين تكون المجموعة مفتوحة أو تأتي من بيانات.',
  };

  protected override readonly choices = [
    { situation: 'تخطيطان أو ثلاثة معروفة', use: '@if or @switch' },
    { situation: 'صفحة لكل URL', use: 'the router' },
    { situation: 'غلّف ما يكتبه الأب', use: 'ng-content' },
    { situation: 'مجموعة يبنيها المستخدم أو البيانات', use: 'ngComponentOutlet' },
    { situation: 'أضف وأزل وتحكّم بكثير في الكود', use: 'ViewContainerRef.createComponent' },
  ];

  protected override readonly recapWhy = [
    'المكوّن الديناميكي يُختار أثناء تشغيل التطبيق.',
    'مفيد حين تأتي مجموعة المكوّنات من بيانات أو المستخدم.',
    'تحمل صنف المكوّن في متغيّر وتعرضه في مخرج.',
  ];
  protected override readonly recapOutlet = [
    'ngComponentOutlet يعرض صنف المكوّن الذي تعطيه؛ وnull لا ترسم شيئًا.',
    'ngComponentOutletInputs تمرّر القيم؛ وngComponentOutletInjector تضبط injector الأب.',
    'مرّر الصنف، لا سلسلة نصية. الصنف نفسه يبقي النسخة؛ وصنف جديد يستبدلها.',
  ];
  protected override readonly recapCreate = [
    'ViewContainerRef.createComponent يبني مكوّنًا في الكود؛ وclear() تدمّر كل عرض.',
    'setInput() تجدّد OnPush؛ والإسناد العادي لا يفعل. وinputBinding() تتبع signal.',
    'دمّر ما تنشئه؛ وcreateComponent() المستقلة غير مربوطة بالصفحة.',
  ];
  protected override readonly recapWhen = [
    'لمجموعة صغيرة ثابتة استخدم @if أو @switch.',
    'الموجّه للصفحات، ng-content للأغلفة.',
    'المكوّن الديناميكي حين تكون المجموعة مفتوحة النهاية.',
  ];

  protected override readonly checkItems: KnowledgeCheckItem[] = [
    { question: 'ماذا يحتاج ngComponentOutlet؟', answer: 'صنف المكوّن نفسه في متغيّر. يمكنك تمرير مدخلات بـ ngComponentOutletInputs.' },
    { question: 'متى تستخدم createComponent بدل المخرج؟', answer: 'حين تضيف وتزيل عدة مكوّنات في الكود وتحتاج مقبضًا لكل واحد.' },
    { question: 'لماذا يكون @if أفضل غالبًا من مكوّن ديناميكي؟', answer: 'لقليل من الخيارات المعروفة أبسط وأسهل قراءة، والمترجم يتحقق من كل شيء عند البناء.' },
  ];
}
