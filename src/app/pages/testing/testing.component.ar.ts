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
import { DEMO_TESTS, totalOf } from './testing-demos';
import { TestingComponent } from './testing.component';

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
  runTests: 'شغّل الاختبارات',
  putBug: 'ضع خطأ في الكود',
  pressRun: 'اضغط «شغّل الاختبارات».',
  resultsAria: 'نتائج الاختبار',
  pass: '✓ نجح',
  fail: '✗ فشل',
  ofPassed: 'من',
  passedWord: 'نجحت',
} as const;

const DEMO_NAMES_AR = [
  'سلة فارغة لا تكلّف شيئًا',
  'عنصر واحد بكمية 1 يكلّف سعره',
  'الكمية تضرب السعر',
  'عدة بنود تُجمع معًا',
] as const;

/**
 * Arabic body for Testing. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CodeBlockDirective,
    CommonMistakeComponent,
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
    <app-lesson-player [topicId]="'testing'" [section]="section()">
      <ng-template appLessonSection="why">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="الاختبار" illustration="testing">
            الاختبار برنامج صغير يستخدم كودك ويتحقّق من الجواب. حين يفشل يخبرك بالضبط ماذا انكسر، فتستطيع تغيير الكود بثقة.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="كل تغيير قد يكسر شيئًا بعيدًا">
            <p class="mt-2 text-sm text-stone-400">
              أصلِح حساب سعرًا وقد تتوقف صفحة الدفع. التحقق اليدوي من كل صفحة بعد كل تغيير بطيء وممل، وستهرب من خطوات.
              الاختبارات تفحص نيابة عنك، في ثوانٍ، في كل مرة.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="2 · النموذج الذهني" heading="كاشف دخان لكودك">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">هادئ</strong> بينما كل شيء يعمل. لا تفكّر فيه.</li>
              <li><strong class="text-stone-100">صاخب</strong> لحظة انكسار شيء، ويشير إلى الغرفة.</li>
              <li><strong class="text-stone-100">رخيص</strong> مقارنة بالعثور على الحريق بالرائحة.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="3 · ماذا تختبر" heading="اختبر ما سيلاحظه المستخدم">
            <p class="mt-2 text-sm text-stone-400">
              اختبر السلوك: «عند نقر الزر يرتفع العدّ». لا تختبر كيف يفعل الكود ذلك من الداخل، مثل اسم دالة خاصة.
              اختبارات السلوك تبقى ناجحة حين ترتّب الكود، وتفشل فقط حين ينكسر شيء حقيقي.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="أي اختبار أفضل؟">
            <app-predict-output
              [challenge]="behaviourChallenge"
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

      <ng-template appLessonSection="anatomy">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الشكل" heading="رتّب، نفّذ، أكّد">
            <div class="mt-3 grid gap-3 sm:grid-cols-3">
              @for (step of aaaAr; track step.name) {
                <div class="rounded-xl bg-stone-800 p-4">
                  <p class="font-mono text-sm font-bold text-gold-300" dir="ltr">{{ step.name }}</p>
                  <p class="mt-1 text-sm text-stone-300">{{ step.text }}</p>
                </div>
              }
            </div>
            <pre class="mt-4" [appCode]="anatomyCode"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="الكلمات" heading="describe وit وexpect">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><code class="text-gold-300" dir="ltr">describe('name', () => {{ '{' }} ... {{ '}' }})</code> يجمع اختبارات عن شيء واحد.</li>
              <li><code class="text-gold-300" dir="ltr">it('does something', () => {{ '{' }} ... {{ '}' }})</code> اختبار واحد. اكتب الاسم كجملة.</li>
              <li>
                <code class="text-gold-300" dir="ltr">expect(actual).toBe(expected)</code>
                يتحقّق من الجواب. وهناك غيرها مثل
                <code class="text-gold-300" dir="ltr">toEqual</code>
                و
                <code class="text-gold-300" dir="ltr">toContain</code>.
              </li>
            </ul>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              هذه الكلمات نفسها في أدوات التشغيل التي تستخدمها مشاريع Angular (Jasmine مع Karma، أو Vitest)، فما تتعلّمه هنا ينتقل.
              شغّلها بـ
              <code class="text-gold-300" dir="ltr">ng test</code>.
            </p>
          </app-lesson-card>


          <app-lesson-card class="mt-5" label="الخطافات والمطابقات" heading="beforeEach وtoBe والحالة المشتركة">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><code class="text-gold-300" dir="ltr">beforeEach()</code> تعمل قبل كل اختبار في مجموعتها والمجموعات الداخلية؛ و<code class="text-gold-300" dir="ltr">afterEach()</code> بعدها. ضع كائنًا جديدًا هناك كي لا تتشارك الاختبارات الحالة.</li>
              <li><code class="text-gold-300" dir="ltr">toBe</code> تستخدم <code class="text-gold-300" dir="ltr">===</code>. والكائنات المنفصلة، أو <code class="text-gold-300" dir="ltr">0.1 + 0.2</code>، تحتاج <code class="text-gold-300" dir="ltr">toEqual</code>. وJasmine تقترح ذلك في رسالة الفشل.</li>
            </ul>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapAnatomy" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="component">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="TESTBED" heading="ابنِ الـ component في ورشة اختبار صغيرة">
            <p class="mt-2 text-sm text-stone-400">
              <code class="text-gold-300" dir="ltr">TestBed</code>
              ينشئ component كما يفعل Angular، ويعطيك
              <strong class="text-stone-200">fixture</strong>:
              مقبضًا للـ component وHTML الخاص به.
              أنشئه، غيّر شيئًا، استدعِ
              <code class="text-gold-300" dir="ltr">fixture.detectChanges()</code>
              حتى يحدّث Angular الصفحة، ثم افحص الصفحة.
            </p>
            <pre class="mt-4" [appCode]="componentCode"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="الخدمات وHTTP" heading="الوهميات تبقي الاختبارات سريعة وخاصة">
            <p class="mt-2 text-sm text-stone-400">
              يجب ألا يستدعي الاختبار الخادم الحقيقي. أعطِ الـ component وهميًا بدلًا منه، ولـ HTTP استخدم أدوات الاختبار التي تجيب من كودك.
            </p>
            <pre class="mt-3" [appCode]="httpCode"></pre>
          </app-lesson-card>

          <app-common-mistake
            class="mt-5"
            title="نسيان detectChanges()"
            [wrong]="mistakeDetectWrong"
            [right]="mistakeDetectRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            نقر الزر يغيّر البيانات، لكن HTML لا يتحدّث إلا بعد أن يشغّل Angular فحصًا. بلا
            <code class="text-gold-300" dir="ltr">fixture.detectChanges()</code>
            يقرأ الاختبار الصفحة القديمة ويفشل.
          </app-common-mistake>


          <app-lesson-card class="mt-5" label="TestBed في Angular 22" heading="تحديث بلا zone ومدخلات signal والـ spies">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>يحدّث <code class="text-gold-300" dir="ltr">TestBed</code> بلا zone الصفحة بنفسه، فغالبًا يكفي <code class="text-gold-300" dir="ltr">await fixture.whenStable()</code> بعد نقرة. و<code class="text-gold-300" dir="ltr">detectChanges()</code> ما زالت تفرض رسمًا فورًا. وإيقاف الكشف التلقائي بـ <code class="text-gold-300" dir="ltr">autoDetectChanges(false)</code> يرمي خطأً. والحركات متوقفة افتراضيًا في الاختبارات.</li>
              <li>مدخل signal للقراءة فقط من الخارج: عيّنه بـ <code class="text-gold-300" dir="ltr">fixture.componentRef.setInput('name', value)</code>. والإسناد إلى الخاصية خطأ نوعي ويكسر القالب في وقت التشغيل.</li>
              <li><code class="text-gold-300" dir="ltr">jasmine.createSpyObj('Svc', {{ '{' }} load: value {{ '}' }})</code> تبني وهمًا دواله spies بقيم إرجاع. و<code class="text-gold-300" dir="ltr">spyOn</code> العارية تعيد <code class="text-gold-300" dir="ltr">undefined</code> حتى تضيف <code class="text-gold-300" dir="ltr">and.returnValue</code>.</li>
            </ul>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapComponent" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="runner">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="جرّب" heading="اكسر الكود وشاهد الاختبارات تمسكه">
            <p class="mt-2 text-sm text-stone-400">
              هذه الاختبارات الأربعة تفحص دالة تجمع سلة تسوّق. دوال حقيقية تعمل على كود حقيقي في هذه الصفحة.
              شغّلها، ثم فعّل الخطأ (الكود ينسى الضرب في الكمية) وشغّلها مرة أخرى.
            </p>
            <div class="mt-3 flex flex-wrap items-center gap-3">
              <button type="button" (click)="runAr()" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">{{ ui.runTests }}</button>
              <label class="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-stone-200">
                <input type="checkbox" [checked]="buggy()" (change)="buggy.set($any($event.target).checked); results.set(null)" class="h-4 w-4 accent-[rgb(var(--gold-400))]" />
                {{ ui.putBug }}
              </label>
            </div>
            <pre class="mt-3" [appCode]="buggy() ? buggyCode : fixedCode"></pre>
            <ul class="mt-4 space-y-2" aria-live="polite" [attr.aria-label]="ui.resultsAria">
              @if (results(); as list) {
                @for (result of list; track result.name) {
                  <li class="rounded-xl border px-3 py-2 text-sm" [class]="result.passed ? 'border-emerald-500/40 text-emerald-300' : 'border-rose-400/50 text-rose-200'">
                    <span class="font-bold">{{ result.passed ? ui.pass : ui.fail }}</span> {{ result.name }}
                    @if (!result.passed) { <span class="mt-1 block font-mono text-xs text-rose-300" dir="ltr">{{ result.message }}</span> }
                  </li>
                }
                <li class="text-sm font-semibold" [class]="failedCount() ? 'text-rose-300' : 'text-emerald-300'">
                  {{ list.length - failedCount() }} {{ ui.ofPassed }} {{ list.length }} {{ ui.passedWord }}
                </li>
              } @else {
                <li class="text-sm text-stone-500">{{ ui.pressRun }}</li>
              }
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="رتّب الخطوات" heading="أصلِح اختبارًا فاشلًا">
            <app-order-steps
              [steps]="fixSteps"
              explanation="اقرأ الرسالة أولًا. تخبرك بالمتوقّع وما حصلت عليه. ثم اعثر على السطر الذي يعطي الجواب الخاطئ، أصلحه، وأعد تشغيل الاختبارات حتى تنجح."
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
            title="اختبار الداخل بدل النتيجة"
            [wrong]="mistakeInsideWrong"
            [right]="mistakeInsideRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            اختبار يعرف كيف يعمل الكود ينكسر كلما رتّبته، حتى حين لا شيء خاطئ. افحص ما سيراه المستخدم أو ما تعيده الدالة.
          </app-common-mistake>


          <app-lesson-card class="mt-5" label="التركيز وغير المتزامن" heading="fit وxit وانتظار الـ promises">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><code class="text-gold-300" dir="ltr">fit()</code> تركّز اختبارًا: وحين يوجد واحد يشغّل Jasmine الاختبارات المركّزة فقط. و<code class="text-gold-300" dir="ltr">xit()</code> تتخطّى اختبارًا. وترك <code class="text-gold-300" dir="ltr">fit</code> يجعل المجموعة تبدو ناجحة بينما معظم الاختبارات لا تعمل.</li>
              <li>اختبار يستدعي <code class="text-gold-300" dir="ltr">.then(expect...)</code> بلا <code class="text-gold-300" dir="ltr">await</code> قد ينتهي قبل أن يعمل الـ promise، فلا تفشل قيمة خاطئة. اجعل الاختبار <code class="text-gold-300" dir="ltr">async</code> وانتظر القيمة.</li>
            </ul>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapRunner" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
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
export class TestingArComponent extends TestingComponent {
  protected readonly ui = UI;

  protected runAr(): void {
    const total = (lines: { price: number; qty: number }[]) => totalOf(lines, this.buggy());
    this.results.set(
      DEMO_TESTS.map((test, i) => {
        try {
          test.run(total);
          return { name: DEMO_NAMES_AR[i]!, passed: true, message: '' };
        } catch (error) {
          return { name: DEMO_NAMES_AR[i]!, passed: false, message: (error as Error).message };
        }
      }),
    );
  }

  protected readonly aaaAr = [
    { name: 'Arrange', text: 'جهّز المشهد: أنشئ الـ component أو البيانات.' },
    { name: 'Act', text: 'افعل الشيء الواحد الذي تريد فحصه: انقر، استدعِ، غيّر.' },
    { name: 'Assert', text: 'تحقّق من النتيجة بـ expect().' },
  ];

  protected override readonly behaviourChallenge: PredictChallenge = {
    question: 'أي اختبار يبقى ناجحًا بعد إعادة تسمية دالة داخلية؟',
    options: [
      { id: 'a', text: 'expect(cmp.helper).toHaveBeenCalled()' },
      { id: 'b', text: 'expect(page.textContent).toContain("Total: 30")' },
      { id: 'c', text: 'expect(cmp["internalState"]).toBe(3)' },
      { id: 'd', text: 'expect(cmp.constructor.name).toBe("Cart")' },
    ],
    correct: 'b',
    explanation: 'فقط الاختبار الذي يفحص ما سيراه المستخدم مستقل عن بناء الكود من الداخل.',
  };

  protected override readonly fixSteps = [
    'يفشل اختبار ويعرض رسالة',
    'اقرأ ما كان متوقعًا وما استُلم',
    'اعثر على سطر الكود الذي ينتج الجواب الخاطئ',
    'أصلحه',
    'أعد تشغيل الاختبارات حتى تنجح',
  ];

  protected override readonly recapWhy = [
    'الاختبار يستخدم كودك ويتحقّق من الجواب، فالتغييرات تصبح آمنة.',
    'اختبر سلوكًا سيلاحظه المستخدم، لا تفاصيل خاصة.',
    'الاختبارات هادئة حين يعمل كل شيء وصاخبة حين ينكسر.',
  ];
  protected override readonly recapAnatomy = [
    'كل اختبار له ثلاثة أجزاء: رتّب، نفّذ، أكّد.',
    'beforeEach تبقي الاختبارات مستقلة؛ وtoBe هي ===، وtoEqual تقارن القيم.',
    'ng test يشغّلها، مع Jasmine أو Vitest، بنفس الكلمات.',
    'describe يجمع، it اختبار واحد، expect يفحص النتيجة.',
  ];
  protected override readonly recapComponent = [
    'TestBed.createComponent يعطيك fixture؛ وwhenStable غالبًا تحدّث صفحة بلا zone.',
    'عيّن مدخلات signal بـ componentRef.setInput()؛ والإسناد يكسرها.',
    'استخدم وهميات وcreateSpyObj وHttpTestingController حتى لا تلمس الاختبارات خادمًا حقيقيًا.',
    'استدعِ fixture.detectChanges() بعد كل تغيير قبل قراءة الصفحة.',
  ];
  protected override readonly recapRunner = [
    'الاختبار الفاشل يعرض المتوقع والمستلَم.',
    'انتظر الـ promises في اختبارات async؛ وfit تشغّل المواصفات المركّزة فقط.',
    'شغّل الاختبارات كثيرًا: التغييرات الصغيرة تجعل الفشل سهل الاكتشاف.',
    'أصلِح الكود لا الاختبار، إلا إن كان الاختبار نفسه خاطئًا.',
  ];

  protected override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'ما الأجزاء الثلاثة للاختبار؟',
      answer: 'رتّب (جهّز المشهد)، نفّذ (افعل الشيء الواحد)، أكّد (تحقّق من النتيجة).',
    },
    {
      question: 'لماذا تستدعي fixture.detectChanges() في الاختبار؟',
      answer: 'Angular لا يحدّث HTML إلا عند تشغيل فحص. بدونه يقرأ الاختبار الصفحة القديمة.',
    },
    {
      question: 'لماذا تتجنّب اختبار التفاصيل الخاصة؟',
      answer: 'مثل هذه الاختبارات تنكسر كلما رتّبت الكود، حتى حين لا شيء خاطئ، فتضيع وقتًا ولا تحمي شيئًا.',
    },
  ];
}
