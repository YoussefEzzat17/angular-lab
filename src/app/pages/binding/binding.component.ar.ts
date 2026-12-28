import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeOutputComponent } from '../../shared/code-output.component';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { FlowDiagramComponent } from '../../shared/flow-diagram.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { OrderStepsComponent } from '../../shared/order-steps.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { PredictChallenge, PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import { AttributePropertyDemoComponent } from './attribute-property-demo.component';
import { BINDINGS, BindingDecoderDemoComponent, BindingInfo } from './binding-decoder-demo.component';
import { BindingComponent } from './binding.component';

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
  frame: 'النتيجة في المتصفح',
  decoderGroupAria: 'صيغ الربط',
  decoderClass: 'الـ class',
  decoderTemplate: 'الـ template',
  decoderAngular: 'Angular:',
  decoderUseFor: 'استخدمه لـ:',
  apField: 'حقل يبدأ بالقيمة الظاهرة أدناه',
  apRead: 'اقرأ الاثنين',
  apAttribute: 'سمة HTML',
  apProperty: 'خاصية DOM',
  apPress: 'اضغط الزر',
} as const;

const AR_BINDINGS: BindingInfo[] = BINDINGS.map((b) => {
  switch (b.id) {
    case 'interpolation':
      return {
        ...b,
        name: 'Interpolation',
        directionText: 'class → template',
        angularDoes: 'يضع القيمة في الصفحة كنص، ويحدّث النص كلما تغيّرت القيمة.',
        useFor: 'لعرض شيء: اسم، سعر، عدد.',
      };
    case 'property':
      return {
        ...b,
        name: 'Property binding',
        directionText: 'class → template',
        angularDoes: 'يضبط خاصية العنصر بالقيمة الحقيقية، فتبقى القيمة المنطقية منطقية.',
        useFor: 'للتحكّم بعنصر: disabled، hidden، src، أو class في CSS.',
      };
    case 'event':
      return {
        ...b,
        name: 'Event binding',
        directionText: 'template → class',
        angularDoes: 'يستمع للحدث ويشغّل دالتك عند حدوثه. $event يحمل تفاصيل الحدث.',
        useFor: 'للتفاعل مع المستخدم: نقرة، مفتاح، أو تغيّر إدخال.',
      };
    case 'two-way':
      return {
        ...b,
        name: 'Two-way binding',
        directionText: 'class ↔ template',
        angularDoes: 'يعرض القيمة في الحقل ويكتب كل تغيير في الـ class: ربط خاصية وربط حدث في واحد.',
        useFor: 'لحقول النماذج حيث يعدّل المستخدم قيمة تعرضها أنت أيضًا.',
      };
  }
});

/**
 * Arabic body for Binding. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AttributePropertyDemoComponent,
    BindingDecoderDemoComponent,
    CodeOutputComponent,
    CommonMistakeComponent,
    FlowDiagramComponent,
    FormsModule,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    OrderStepsComponent,
    PageHeaderComponent,
    PredictOutputComponent,
    RecapComponent,
  ],
  template: `
    <app-lesson-player [topicId]="'binding'" [section]="section()">

      <ng-template appLessonSection="overview">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="ربط البيانات" illustration="binding">
            الربط (binding) هو الطريقة التي تبقى بها class الـ component في TypeScript وtemplate الـ HTML متزامنين،
            من دون أن تكتب
            <code class="text-gold-300" dir="ltr">document.querySelector</code>
            أو تحدّث الـ DOM يدويًا. هناك أربعة أنواع — interpolation وproperty binding وevent binding وtwo-way binding —
            لكل منها اتجاه مختلف لتدفّق البيانات، كما يظهر في المخطّط على كل بطاقة أدناه.
            عدّل ملف هذا الـ component، احفظه، وشاهد النتائج تتحدّث في المتصفح.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="إبقاء الشاشة والبيانات متوافقين">
            <p class="mt-2 text-sm text-stone-400">
              الـ component يحمل بيانات: عنوانًا، عدّادًا، وهل الزر متاح. الصفحة يجب أن تعرضها، وأن تخبر الـ component عندما يفعل المستخدم شيئًا.
              فعل ذلك يدويًا يعني البحث عن العناصر، ونسخ القيم إليها، ونسخها منها، في كل مرة يتغيّر شيء.
              الربط هو Angular يؤدّي ذلك نيابة عنك.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="2 · النموذج الذهني" heading="تلفاز وجهاز تحكّم" tone="amber">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">الشاشة</strong> تعرض ما يعرفه الـ component. هذا هو interpolation وproperty binding: البيانات تسري <strong class="text-stone-100">نزولًا</strong>، من الـ class إلى الـ template.</li>
              <li><strong class="text-stone-100">جهاز التحكّم</strong> يخبر الـ component بما فعله المستخدم. هذا هو event binding: الأحداث تسري <strong class="text-stone-100">صعودًا</strong>، من الـ template إلى الـ class.</li>
              <li><strong class="text-stone-100">سبّورة مشتركة</strong> هي two-way binding: أيّ طرف يكتب عليها، والاثنان يريان الشيء نفسه دائمًا.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="3 · جرّب" heading="اقرأ الأنواع الأربعة للربط">
            <p class="mt-2 text-sm text-stone-400">اضغط كل صيغة وشاهد اتجاه السهم.</p>
            <app-binding-decoder-demo
              [bindings]="arBindings"
              [groupAria]="ui.decoderGroupAria"
              [classLabel]="ui.decoderClass"
              [templateLabel]="ui.decoderTemplate"
              [angularLabel]="ui.decoderAngular"
              [useForLabel]="ui.decoderUseFor"
            />
          </app-lesson-card>
          <app-recap class="mt-5" [items]="recap0" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="interpolation">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">

          <div class="mt-10 grid gap-5 md:grid-cols-2">
            <app-lesson-card label="01 · INTERPOLATION" heading="اعرض عنوانًا">
              <p class="mt-2 text-sm text-stone-400">
                أبسط ربط: ضع خاصية من الـ class داخل النص بأقواس معقوفة مزدوجة. Angular يعيد رسمها
                تلقائيًا كلما تغيّرت الخاصية — بلا تحديث يدوي للـ DOM.
              </p>
              <app-flow-diagram class="mt-4 block" from="practiceTitle" to="{{ '{{ practiceTitle }}' }}" direction="right" />
              <p class="mt-2 text-xs text-stone-400">
                غيّر <code class="text-gold-300" dir="ltr">practiceTitle</code> أدناه إلى فيلمك أو مسلسلك المفضّل.
              </p>
              <div class="mt-5 rounded-xl bg-stone-800 p-4">
                <span class="text-stone-400">اختيارك:</span>
                <strong dir="ltr">{{ practiceTitle }}</strong>
              </div>
              <p class="mt-4 text-xs text-stone-500">تلميح: <span dir="ltr">{{ '{{ practiceTitle }}' }}</span></p>
            </app-lesson-card>
          </div>

          <app-lesson-card class="mt-5" label="ماذا يُوضع داخلها" heading="أي تعبير، لا عبارة">
            <p class="mt-2 text-sm text-stone-400">
              بين الأقواس يمكنك كتابة أي شيء <em>ينتج قيمة</em>: خاصية، حساب، استدعاء دالة، شرط.
              لا يمكنك كتابة عبارات مثل <code class="text-gold-300" dir="ltr">let x = 1</code> أو كتلة
              <code class="text-gold-300" dir="ltr">if</code>.
            </p>
            <app-code-output
              class="mt-4 block"
              [code]="expressionCode"
              caption="كل سطر تعبير. Angular يحسب قيمته ويطبعها."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              <p dir="ltr">{{ movie.title }}</p>
              <p dir="ltr">{{ movie.title.toUpperCase() }}</p>
              <p dir="ltr">{{ movie.rating * 10 }}%</p>
              <p dir="ltr">{{ movie.year >= 1990 ? 'Modern' : 'Classic' }}</p>
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع الناتج" heading="اقرأ الـ template ثم خمّن ما يظهر">
            <app-predict-output
              [challenge]="interpolationChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>
          <app-recap class="mt-5" [items]="recap1" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="property-binding">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <div class="grid gap-5 md:grid-cols-2">
            <app-lesson-card label="02 · PROPERTY BINDING" heading="تحكّم بزر">
              <p class="mt-2 text-sm text-stone-400">
                الأقواس المربّعة تربط خاصية من الـ class بخاصية DOM حقيقية (وليست سمة HTML)، فتَمرّ القيم المنطقية
                والكائنات والمصفوفات كقيم JavaScript حقيقية بدل نصوص.
              </p>
              <app-flow-diagram class="mt-4 block" from="isNotAvailable" to="[disabled]" direction="right" />
              <p class="mt-2 text-xs text-stone-400">بدّل التوفّر، ثم افحص خاصية الزر المرتبطة.</p>
              <div class="mt-5 flex items-center gap-3">
                <button
                  [disabled]="isNotAvailable"
                  class="rounded-xl bg-gold-solid px-4 py-2 font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-700"
                >
                  تشغيل الحلقة
                </button>
                <button
                  type="button"
                  (click)="isNotAvailable = !isNotAvailable"
                  class="rounded-xl border border-stone-700 px-3 py-2 text-xs font-semibold text-stone-300 hover:bg-stone-800"
                >
                  بدّل <code class="text-gold-300" dir="ltr">isNotAvailable</code>
                </button>
              </div>
              <p class="mt-4 text-xs text-stone-500">
                تلميح: <code class="text-gold-300" dir="ltr">[disabled]</code>
              </p>
            </app-lesson-card>
          </div>

          <app-lesson-card class="mt-5" label="أكثر من الخصائص" heading="اربط class أو style أو attribute">
            <p class="mt-2 text-sm text-stone-400">
              الأقواس المربّعة نفسها يمكنها تشغيل class CSS واحد أو إيقافه، أو ضبط style، أو ضبط سمة HTML بلا خاصية مقابلة
              (مثل <code class="text-gold-300" dir="ltr">aria-label</code> التي تستخدم البادئة
              <code class="text-gold-300" dir="ltr">attr.</code>).
            </p>
            <app-code-output
              class="mt-4 block"
              [code]="styleCode"
              caption="حرّك الشريط: عرض الشريط والرسالة يتبعانه."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              <div class="h-3 overflow-hidden rounded-full bg-stone-800"><div class="h-full rounded-full bg-gold-400" [style.width.%]="progress"></div></div>
              <p class="mt-3 text-sm" [class.text-gold-300]="progress >= 70" [class.text-stone-400]="progress < 70">
                {{ progress >= 70 ? 'أوشكت على الانتهاء' : 'تابع' }} ({{ progress }}%)
              </p>
              <input type="range" min="0" max="100" [value]="progress" (input)="setProgress($event)" aria-label="التقدّم" class="mt-3 w-full accent-[rgb(var(--gold-400))]" />
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="لماذا الخاصية لا السمة" heading="السمة بداية، والخاصية هي القيمة الحيّة">
            <p class="mt-2 text-sm text-stone-400">
              في HTML، <code class="text-gold-300" dir="ltr">value="Castle in the Sky"</code> هي
              <strong class="text-stone-200">سمة (attribute)</strong>: القيمة الابتدائية المكتوبة في الـ markup.
              للعنصر أيضًا <strong class="text-stone-200">خاصية (property)</strong>،
              <code class="text-gold-300" dir="ltr">input.value</code>، تتغيّر أثناء الكتابة. ربط الخاصية يضبط الحيّة منهما.
            </p>
            <app-attribute-property-demo
              [fieldLabel]="ui.apField"
              [readLabel]="ui.apRead"
              [attributeHeading]="ui.apAttribute"
              [propertyHeading]="ui.apProperty"
              [pressLabel]="ui.apPress"
            />
          </app-lesson-card>
          <app-recap class="mt-5" [items]="recap2" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="event-binding">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <div class="grid gap-5 md:grid-cols-2">
            <app-lesson-card label="03 · EVENT BINDING" heading="قيّم عنوانًا">
              <p class="mt-2 text-sm text-stone-400">
                الأقواس تربط حدث DOM بدالة في الـ class. البيانات تسري الآن بالاتجاه الآخر — من الـ template
                إلى الـ class — في كل مرة يتفاعل المستخدم مع الصفحة.
              </p>
              <app-flow-diagram class="mt-4 block" from="(click)" to="giveRating()" direction="right" />
              <p class="mt-2 text-xs text-stone-400">
                اضغط الزر، ثم غيّر النقاط المضافة في <code class="text-gold-300" dir="ltr">giveRating()</code>.
              </p>
              <div class="mt-5 flex items-center gap-4">
                <button (click)="giveRating()" class="rounded-xl bg-gold-solid px-4 py-2 font-semibold text-white">
                  امنح نجمة ★
                </button>
                <strong>{{ stars }} نجوم</strong>
              </div>
              <p class="mt-4 text-xs text-stone-500">
                تلميح: <code class="text-gold-300" dir="ltr">(click)</code>
              </p>
            </app-lesson-card>
          </div>

          <app-lesson-card class="mt-5" label="كائن الحدث" heading="$event يحمل التفاصيل">
            <p class="mt-2 text-sm text-stone-400">
              داخل ربط حدث، <code class="text-gold-300" dir="ltr">$event</code> هو ما أرسله المتصفح: لنقرة، تفاصيل الفأرة؛ للكتابة، عنصر الإدخال.
              يمكنك أيضًا الربط بمفتاح معيّن.
            </p>
            <app-code-output
              class="mt-4 block"
              [code]="eventCode"
              caption="اكتب شيئًا ثم اضغط Enter. حدثان مختلفان يغذّيان دالتين مختلفتين."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              <input aria-label="اكتب ثم اضغط Enter" (input)="onType($event)" (keyup.enter)="submit()" placeholder="اكتب هنا…"
                     class="w-full rounded-xl border border-stone-600 bg-stone-800 px-3 py-2 text-stone-100 focus:border-gold-400 focus:outline-none" dir="ltr" />
              <p class="mt-3 text-sm text-stone-400">تكتب: <strong class="text-stone-100" dir="ltr">{{ typed || '—' }}</strong></p>
              <p class="mt-1 text-sm text-stone-400">أُرسل: <strong class="text-stone-100" dir="ltr">{{ submitted || '—' }}</strong></p>
            </app-code-output>
          </app-lesson-card>
          <app-recap class="mt-5" [items]="recap3" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="two-way">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <div class="grid gap-5 md:grid-cols-2">
            <app-lesson-card label="04 · TWO-WAY BINDING" heading="اكتب مراجعة">
              <p class="mt-2 text-sm text-stone-400">
                صيغة «موزة في صندوق» تجمع ربط الخاصية وربط الحدث في واحد: الحقل يعرض قيمة الـ class،
                وكل ضغطة مفتاح تُكتب مباشرة فيها — الاتجاهان معًا.
              </p>
              <app-flow-diagram class="mt-4 block" from="[(ngModel)]" to="review" direction="both" />
              <p class="mt-2 text-xs text-stone-400">اكتب مراجعة وشاهدها تتحدّث بلا ضغط زر.</p>
              <input
                aria-label="مراجعتك"
                [(ngModel)]="review"
                class="mt-5 w-full rounded-xl border border-stone-600 bg-stone-800 px-3 py-2.5 text-stone-100 focus:border-gold-400 focus:outline-none"
                placeholder="هذا العمل..."
              />
              <p class="mt-4 rounded-xl bg-stone-800 p-4 text-stone-200">
                {{ review || 'ستظهر مراجعتك الحيّة هنا.' }}
              </p>
              <p class="mt-4 text-xs text-stone-500">
                تلميح: <code class="text-gold-300" dir="ltr">[(ngModel)]</code>
              </p>
            </app-lesson-card>
          </div>

          <app-lesson-card class="mt-5" label="تحت الغطاء" heading="الربط ثنائي الاتجاه ربطان في واحد">
            <p class="mt-2 text-sm text-stone-400">
              <code class="text-gold-300" dir="ltr">[(ngModel)]</code> اختصار. مكتوبًا بالكامل هو ربط خاصية يعرض القيمة، زائد ربط حدث يكتب التغييرات.
              الحقلان أدناه يسلكان السلوك نفسه.
            </p>
            <app-code-output
              class="mt-4 block"
              [code]="twoWayCode"
              caption="الصيغة الطويلة تفعل تمامًا ما تفعله صيغة الموزة في الصندوق."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              <input aria-label="الصيغة الطويلة" [ngModel]="longForm" (ngModelChange)="longForm = $event"
                     class="w-full rounded-xl border border-stone-600 bg-stone-800 px-3 py-2 text-stone-100 focus:border-gold-400 focus:outline-none" dir="ltr" />
              <p class="mt-3 text-sm text-stone-400">الـ class يحتفظ بـ: <strong class="text-stone-100" dir="ltr">{{ longForm || '—' }}</strong></p>
            </app-code-output>
          </app-lesson-card>

          <div class="mt-8 rounded-2xl border border-gold-400/20 bg-gold-950/30 p-6">
            <h2 class="font-bold text-gold-200">التحدّي الأخير</h2>
            <p class="mt-2 text-sm text-stone-300">
              أضف زر إعادة تعيين يضع العنوان نصًا فارغًا، والنجوم على 0، والمراجعة نصًا فارغًا.
              استخدم event binding وتأكد أن كل القيم الحيّة في الواجهة تُصفَّر.
            </p>
          </div>
          <app-recap class="mt-5" [items]="recap4" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="practice">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="اختر" heading="أي ربط يؤدّي هذه المهمة؟">
            <app-predict-output
              [challenge]="showChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="اختر مرة أخرى" heading="وهذه؟">
            <app-predict-output
              [challenge]="reactChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="رتّبها" heading="ماذا يحدث عندما تكتب في حقل مربوط ثنائي الاتجاه؟">
            <app-order-steps
              [steps]="typingSteps"
              explanation="الحدث يصعد إلى الـ class، ثم القيمة الجديدة تنزل إلى الصفحة. الربط ثنائي الاتجاه مجرد هاتين الرحلتين مربوطتين معًا."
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

          <app-common-mistake
            class="mt-5"
            title="استخدام interpolation لقيمة منطقية"
            [wrong]="mistakeBoolWrong"
            [right]="mistakeBoolRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            الـ interpolation دائمًا يصنع نصًا. النص "false" ما زال قيمة غير فارغة، فالسمة موجودة والزر يبقى معطّلًا.
            الأقواس المربّعة تمرّر القيمة المنطقية الحقيقية.
          </app-common-mistake>

          <app-common-mistake
            class="mt-5"
            title="تشغيل عمل ثقيل داخل الأقواس"
            [wrong]="mistakeCostWrong"
            [right]="mistakeCostRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            دالة داخل الـ template تُنفَّذ في كل دورة اكتشاف تغييرات، حتى إن لم يتغيّر ما تستخدمه. احسب القيمة مرة بـ
            <code class="text-gold-300" dir="ltr">computed()</code>، والـ template يقرأها فقط.
          </app-common-mistake>

          <app-lesson-card class="mt-5" label="اثنان آخران انتبه لهما" heading="زلّات صيغة تمنع الصفحة من التجميع">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">الموزة في الصندوق بالعكس.</strong> الصيغة هي <code class="text-gold-300" dir="ltr">[(ngModel)]</code>: أقواس مربّعة في الخارج، مستديرة في الداخل.</li>
              <li><strong class="text-stone-100">نسيان FormsModule.</strong> بدونه في <code class="text-gold-300" dir="ltr">imports</code> للـ component، يقول Angular إنه لا يستطيع الربط بـ <code class="text-gold-300" dir="ltr">ngModel</code>.</li>
            </ul>
          </app-lesson-card>

          <app-knowledge-check
            [items]="recapItems"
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
export class BindingArComponent extends BindingComponent {
  protected readonly ui = UI;
  protected readonly arBindings = AR_BINDINGS;

  override readonly interpolationChallenge: PredictChallenge = {
    question: 'ماذا يعرض هذا الـ template في الصفحة؟',
    code: "<p>{{ '2' + 3 }}</p>\n<p>{{ 2 + 3 }}</p>",
    options: [
      { id: 'b', text: '5 و 5' },
      { id: 'd', text: 'خطأ، لأنك لا تستطيع خلط النص والأرقام' },
      { id: 'a', text: '23 و 5' },
      { id: 'c', text: '23 و 23' },
    ],
    correct: 'a',
    explanation:
      "تعبيرات الـ template تتبع قواعد JavaScript. '2' + 3 يضمّ النص فيظهر 23. و2 + 3 يجمع الأرقام فيظهر 5.",
  };

  protected override readonly recap0 = [
    'الربط يبقي الـ class والصفحة متزامنين نيابة عنك.',
    'البيانات تسري نزولًا (من الـ class إلى الصفحة) والأحداث تصعد (من الصفحة إلى الـ class).',
    'الربط ثنائي الاتجاه هو الاثنان معًا.',
  ];
  protected override readonly recap1 = [
    '{{ }} يحوّل أي تعبير إلى نص.',
    'التعبيرات تنتج قيمة؛ العبارات مثل let أو if غير مسموحة.',
    'Angular يحدّث النص كلما تغيّرت الخاصية.',
  ];
  protected override readonly recap2 = [
    '[ ] يضبط خاصية DOM حقيقية، فتمرّ القيم المنطقية والكائنات كما هي.',
    '[class.x] و[style.x] و[attr.x] تغطّي الـ classes والـ styles والسمات.',
    'السمة هي القيمة الابتدائية، والخاصية هي الحيّة.',
  ];
  protected override readonly recap3 = [
    '( ) يستمع لحدث ويشغّل دالة.',
    '$event يحمل ما أرسله المتصفح.',
    'keyup.enter والمرشّحات المشابهة تتفاعل مع مفتاح واحد فقط.',
  ];
  protected override readonly recap4 = [
    '[(ngModel)] هو [ngModel] زائد (ngModelChange).',
    'يحتاج FormsModule في imports للـ component.',
    'استخدمه لحقول النماذج؛ واستخدم input() وoutput() بين الـ components.',
  ];

  protected override readonly showChallenge: PredictChallenge = {
    question: 'صفحة يجب أن تعرض اسم المستخدم داخل عنوان. أي ربط يناسب؟',
    options: [
      { id: 'event', text: '(click)="..."' },
      { id: 'two-way', text: '[(ngModel)]="name"' },
      { id: 'interp', text: '{{ name }}' },
      { id: 'prop', text: '[disabled]="name"' },
    ],
    correct: 'interp',
    explanation:
      'عرض قيمة كنص هو تمامًا ما صُمم له الـ interpolation. البيانات تنزل من الـ class إلى الـ template، ولا شيء يحتاج أن يعود.',
  };

  protected override readonly reactChallenge: PredictChallenge = {
    question: 'زر "Save" يجب أن يشغّل دالة عند الضغط. أي ربط يناسب؟',
    options: [
      { id: 'interp', text: '{{ save() }}' },
      { id: 'prop', text: '[click]="save()"' },
      { id: 'two-way', text: '[(ngModel)]="save"' },
      { id: 'event', text: '(click)="save()"' },
    ],
    correct: 'event',
    explanation:
      'التفاعل مع المستخدم هو event binding. الأقواس تعني «استمع لهذا الحدث»، والدالة تُنفَّذ عند حدوثه.',
  };

  protected override readonly typingSteps = [
    'المستخدم يكتب حرفًا في الحقل',
    'المتصفح يطلق حدث input',
    'ngModel يكتب النص الجديد في خاصية الـ class',
    'Angular يفحص الـ template مرة أخرى',
    'الفقرة أسفل الحقل تعرض النص الجديد',
  ];

  override readonly recapItems: KnowledgeCheckItem[] = [
    {
      question: 'إذا سرت البيانات من الـ component إلى الـ template، أي ربط تستخدم؟',
      answer:
        'Interpolation {{ }} أو property binding [ ] — كلاهما يعرض قيمة، لكنهما يستهدفان مكانين مختلفين (نص مقابل خاصية عنصر).',
    },
    {
      question: 'ما الفرق في [(ngModel)] مقارنة بـ [ ] و( ) منفصلين؟',
      answer:
        'هو الاثنان معًا — يقرأ القيمة ويعيد كتابة تغييرات المستخدم، فيبقي الـ component والحقل متزامنين تلقائيًا.',
    },
    {
      question: 'لماذا تستخدم [src] بدل src="{{ imageUrl }}"؟',
      answer:
        '[src] يقرأ imageUrl كقيمة JavaScript حقيقية (property binding) — الطريقة المعتادة والآمن لربط قيم غير نصية مثل الصور أو القيم المنطقية.',
    },
  ];
}
