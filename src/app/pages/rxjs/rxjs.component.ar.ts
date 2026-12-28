import { AsyncPipe } from '@angular/common';
import { of } from 'rxjs';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CodeOutputComponent } from '../../shared/code-output.component';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { OrderStepsComponent } from '../../shared/order-steps.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import type { PredictChallenge } from '../../shared/predict-output.component';
import { PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import { SignalOrObservableComponent } from '../../shared/signal-or-observable.component';
import { SIGNAL_OR_OBSERVABLE_AR } from '../../shared/signal-or-observable.copy';
import { TermComponent } from '../../shared/term.component';
import { FlattenDemoComponent } from './flatten-demo.component';
import { MarbleDemoComponent } from './marble-demo.component';
import { RxjsComponent } from './rxjs.component';
import { SubjectRadioDemoComponent } from './subject-radio-demo.component';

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
  marbleOperatorAria: 'المشغّل',
  marbleInputAria: 'تيار الدخل',
  marbleIn: 'دخل:',
  marbleOut: 'خرج:',
  marbleEmpty: 'لا شيء',
  marbleSteady: 'ثابت',
  marbleBurst: 'دفعة ثم توقف',
  flattenModeAria: 'مشغّل التسطيح',
  flattenSend: 'أرسل طلبًا',
  flattenReset: 'إعادة تعيين',
  flattenHint: 'كل طلب يستغرق 1.5 ثانية. انقر بسرعة 3 مرات.',
  flattenRequest: 'طلب',
  flattenEmpty: 'لا طلبات بعد — اضغط الزر.',
  flattenAnswers: 'الإجابات بالترتيب:',
  radioStationAria: 'نوع الـ Subject',
  radioStationTitle: 'المحطة',
  radioNothingOnAir: 'لم يُبثّ شيء بعد',
  radioOnAir: 'على الهواء:',
  radioBroadcast: 'بثّ',
  radioReset: 'إعادة تعيين',
  radioListening: '● يستمع',
  radioNotListening: '○ لا يستمع',
  radioHeard: 'ما سمعه حتى الآن:',
  radioNothingYet: 'لا شيء بعد',
  radioInitial: 'جرّب: اضغط subscribe() على علي، ثم ابثّ أغنية.',
  radioNewStation: 'محطة جديدة. اضغط subscribe() على مستمع، ثم ابثّ أغنية.',
  radioReached: 'next(♪{{song}}) وصل إلى {{names}}.',
  radioNobody: 'next(♪{{song}}) خرج، لكن لا أحد مشترك — يضيع مع Subject عادي.',
  radioReplay: '{{name}} اشترك وتلقّى فورًا {{count}} أغنية/أغاني محفوظة.',
  radioLate: '{{name}} اشترك متأخرًا. الأغاني ♪1–♪{{songs}} سبق بثّها، وSubject العادي لا يعيدها.',
  radioFresh: '{{name}} اشترك. ابثّ أغنية الآن.',
  radioLeft: '{{name}} ألغى الاشتراك ولن يسمع الأغاني التالية.',
} as const;

const MARBLE_BLURBS = {
  map: 'تحويل كل قيمة. واحدة تدخل، واحدة تخرج، في اللحظة نفسها.',
  filter: 'يمرّر القيم المطابقة فقط ويسقط الباقي بصمت.',
  debounce: 'ينتظر 3 إطارات بلا قيمة جديدة، ثم يُصدر الأخيرة. هذا مشغّل صندوق البحث.',
  take: 'يأخذ أول قيمتين ثم يكتمل، ويلغي الاشتراك من المصدر أيضًا.',
  scan: 'مثل reduce، لكنه يُصدر المجموع الجاري بعد كل قيمة.',
} as const;

const FLATTEN_BLURBS = {
  switchMap: 'طلب جديد يلغي الذي ما زال يعمل. آخر إجابة وحدها تبقى — مثالي لصندوق البحث.',
  mergeMap: 'كل الطلبات تعمل معًا ولا يُلغى شيء. الإجابات تصل متى اكتملت.',
  concatMap: 'الطلبات تنتظر في طابور وتعمل واحدة تلو الأخرى، فتعود الإجابات بنفس ترتيب الإرسال.',
} as const;

const FLATTEN_STATUS = {
  queued: 'في الانتظار',
  running: 'يعمل…',
  done: '✓ أجاب',
  cancelled: '✕ أُلغي',
} as const;

const RADIO_BLURBS = {
  subject: 'مباشر فقط. من يتابع متأخرًا يفوت كل ما بُثّ قبله.',
  behavior: 'يتذكّر آخر أغنية. المستمع الجديد يسمعها فور الاشتراك.',
  replay: 'يتذكّر آخر أغنيتين ويعيدهما لكل مستمع جديد.',
} as const;

/**
 * Arabic body for RxJS. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AsyncPipe,
    SignalOrObservableComponent,
    CodeBlockDirective,
    CodeOutputComponent,
    CommonMistakeComponent,
    FlattenDemoComponent,
    FormsModule,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    MarbleDemoComponent,
    OrderStepsComponent,
    PageHeaderComponent,
    PredictOutputComponent,
    RecapComponent,
    SubjectRadioDemoComponent,
    TermComponent,
  ],
  template: `
    <app-lesson-player [topicId]="'rxjs'" [section]="section()">
      <ng-template appLessonSection="observables">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-page-header title="RxJS من الصفر" illustration="rxjs">
        RxJS مكتبة تساعدك على التعامل مع أي شيء يحدث «مع الوقت» — نقرة، كتابة في حقل، ردّ من API —
        كـ
        <strong class="text-gold-300"><app-term term="stream">تيار بيانات</app-term></strong>
        واحد يمكنك تصفيته وتحويله والتحكم به، بدل معالجة كل حدث على حدة.
        جرّب الأمثلة أدناه، وافتح الـ console لترى ما يحدث خلف الكواليس.
      </app-page-header>

      <app-lesson-card class="mt-8" tone="amber" label="النموذج الذهني" heading="نشرة تشترك فيها">
        <p class="mt-2 text-sm text-stone-400">
          الـ Observable نشرة. كتابتها لا تفعل شيئًا حتى يشترك أحد. بعدها تصل الأعداد مع الوقت (قيم)، وقد تنتهي (complete)
          أو تواجه مشكلة (error)، وكل قارئ يمكنه إلغاء الاشتراك متى شاء. المشغّلات هي المحرّر الذي يعيد كتابة كل عدد أو يصفيه أو يؤخّره قبل أن يصل لصندوقك.
        </p>
      </app-lesson-card>

      <app-lesson-card class="mt-5" label="1 · لماذا يوجد RxJS؟" heading="المشكلة قبل RxJS">
        <p class="mt-2 text-sm text-stone-400">
          عندما تتراكم أحداث مع الوقت (كتابة، نقرات، ردود API)، معالجتها بـ callbacks عادية تؤدي إلى
          <span class="text-gold-300">Callback Hell</span>:
          كل حدث يحتاج شرطه، وعليك إلغاء القديم يدويًا، ولا توجد طريقة موحّدة للجمع أو التصفية أو التأخير.
        </p>
        <div class="mt-5 grid gap-4 sm:grid-cols-2">
          <div class="min-w-0 rounded-xl bg-stone-800 p-4">
            <p class="text-xs font-bold text-rose-300">❌ بلا RxJS</p>
            <pre class="mt-2 overflow-x-auto text-[11px] leading-relaxed text-stone-300" dir="ltr">input.addEventListener('input', () =&gt; &#123;
  clearTimeout(timer);
  timer = setTimeout(() =&gt; &#123;
    fetch('/api?q=' + input.value)
      .then(res =&gt; res.json())
      .then(data =&gt; &#123;
        // a stale response can arrive after a fresh one and break the order
      &#125;);
  &#125;, 400);
&#125;);</pre>
          </div>
          <div class="min-w-0 rounded-xl bg-gold-950/30 p-4">
            <p class="text-xs font-bold text-emerald-300">✅ مع RxJS</p>
            <pre class="mt-2 overflow-x-auto text-[11px] leading-relaxed text-gold-100" dir="ltr">searchTerm$.pipe(
  debounceTime(400),
  distinctUntilChanged(),
  switchMap(q => this.api.search(q))
).subscribe(results => this.results = results);
// switchMap cancels any stale request automatically 👍</pre>
          </div>
        </div>
        <p class="mt-4 text-sm text-stone-400">
          إذن RxJS لا يختصر الكود فحسب — يحل ما يصعب يدويًا: إلغاء طلب قديم، تأخير ردّ، دمج مصادر، ومنع التكرار.
        </p>
      </app-lesson-card>

      <app-lesson-card class="mt-5" label="2 · ما هو Observable؟" heading="مصنع لقيم تصل مع الوقت">
        <p class="mt-2 text-sm text-stone-400">
          الـ <code class="text-gold-300" dir="ltr">Observable</code> «وعد» بقيم تأتي واحدة تلو أخرى، لا قيمة واحدة مثل Promise.
          حتى تستدعي <code class="text-gold-300" dir="ltr">.subscribe()</code> لا يحدث شيء — كعرض Netflix لا يُبثّ حتى تضغط تشغيل.
        </p>
        <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">Producer  ──▶  [ Observable Stream ]  ──▶  Subscriber
                 ──1──2──3──4──5──X (complete)
                     ↑ map/filter/… can transform each value before it reaches you</pre>

        <div class="mt-5 rounded-xl bg-stone-800 p-4">
          <div class="flex flex-wrap items-center gap-3">
            <button
              type="button"
              (click)="startTicker()"
              [disabled]="tickerRunning()"
              class="min-h-11 rounded-lg bg-gold-solid px-4 py-2 font-semibold text-white hover:bg-gold-solid-hover disabled:cursor-not-allowed disabled:opacity-40"
            >
              ▶ subscribe()
            </button>
            <button
              type="button"
              (click)="stopTicker()"
              [disabled]="!tickerRunning()"
              class="min-h-11 rounded-lg border border-rose-400/50 px-4 py-2 font-semibold text-rose-300 hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              ■ unsubscribe()
            </button>
            <span class="text-sm text-stone-400">
              الحالة: <strong [class.text-emerald-400]="tickerRunning()" [class.text-stone-500]="!tickerRunning()">{{ tickerRunning() ? 'يعمل 🟢' : 'متوقف ⚪' }}</strong>
            </span>
          </div>
          <p class="mt-4 text-sm text-stone-300">القيم المستلمة: <span class="text-gold-300">{{ tickerValues().join(', ') || '—' }}</span></p>
          <p class="mt-2 text-xs text-stone-500">اضغط subscribe، دع أرقامًا تصل، ثم unsubscribe — لاحظ التوقف الفوري، كإيقاف العرض مؤقتًا.</p>
        </div>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="danger" label="أخطاء شائعة" heading="أخطاء Observable يجب تجنّبها">
        <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
          <li><strong class="text-stone-100">توقّع حدوث شيء بلا subscribe().</strong> الـ Observable البارد لا يفعل شيئًا حتى يشترك أحد.</li>
          <li><strong class="text-stone-100">الاشتراك داخل اشتراك.</strong> الاشتراكات المتداخلة يصعب إلغاؤها وتسرّب بسهولة. اجمعها بـ <code class="text-gold-300" dir="ltr">switchMap</code>.</li>
          <li><strong class="text-stone-100">استخدام Observable لحالة محلية بسيطة.</strong> <code class="text-gold-300" dir="ltr">signal()</code> أقل كودًا لعداد أو مفتاح. احفظ Observables لتيارات الأحداث مع الوقت.</li>
        </ul>
      </app-lesson-card>
      <app-signal-or-observable class="mt-5 block" [copy]="signalOrObservable.copy" [situations]="signalOrObservable.situations" />
      <app-recap class="mt-5" [items]="recapObservables" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="operators">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-lesson-card class="mt-5" label="3 · أشهر المشغّلات" heading="map وfilter — إعادة تشكيل التيار في الطريق">
        <p class="mt-2 text-sm text-stone-400">
          المشغّلات دوال داخل <code class="text-gold-300" dir="ltr">.pipe()</code>، وكل واحدة تأخذ القيمة من الأعلى وتنتج قيمة جديدة للأسفل — كمحطات على خط إنتاج.
        </p>
        <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">source:  1──2──3──4──5──6──7──8──9──10
filter(even):    2────4────6────8────10
map(x => x*10):  20───40───60───80───100
take(3):         20───40───60|  (completes after 3 values)</pre>
        <button
          type="button"
          (click)="runOperatorsDemo()"
          [disabled]="operatorsRunning()"
          class="mt-4 rounded-lg bg-gold-solid px-4 py-2 font-semibold text-white hover:bg-gold-solid-hover disabled:cursor-not-allowed disabled:opacity-40"
        >
          تشغيل: source → filter(even) → map(×10) → take(3)
        </button>
        <div class="mt-4 rounded-xl bg-stone-800 p-4 text-sm text-stone-300">
          النتيجة: <span class="text-gold-300">{{ operatorsResult().join(', ') || '—' }}</span>
        </div>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="شاهد" heading="خط أنابيب، خطوة بخطوة">
        <p class="mt-2 text-sm text-stone-400">
          خمسة أرقام تدخل. <code class="text-gold-300" dir="ltr">filter</code> يبقي الفردية، و<code class="text-gold-300" dir="ltr">map</code> يضرب كلًا في عشرة.
          لا شيء يعمل حتى <code class="text-gold-300" dir="ltr">subscribe</code> في النهاية.
        </p>
        <app-code-output class="mt-4 block" [code]="pipelineCode" [codeLabel]="ui.code" [seesLabel]="ui.sees" caption="كل قيمة تمرّ بكل مشغّل بالترتيب، واحدة تلو الأخرى.">
          <ol class="space-y-1 font-mono text-xs text-stone-300" dir="ltr">
            @for (step of pipelineSteps; track step) {
              <li>{{ step }}</li>
            }
          </ol>
          <p class="mt-3 text-sm text-stone-300">النتيجة: <strong class="text-gold-300">{{ pipelineResult.join(', ') }}</strong></p>
        </app-code-output>
      </app-lesson-card>

      <app-common-mistake
        class="mt-5"
        title="اشتراك داخل اشتراك"
        [wrong]="mistakeNestedWrong"
        [right]="mistakeNestedRight"
        [eyebrow]="ui.mistakeEyebrow"
        [avoidLabel]="ui.avoid"
        [doThisLabel]="ui.doThis"
        [ariaPrefix]="ui.mistakeAria"
      >
        الاشتراكات المتداخلة يصعب إلغاؤها وتسرّب بسهولة. مشغّل تسطيح مثل
        <code class="text-gold-300" dir="ltr">switchMap</code>
        يفعل المهمة نفسها، ويلغي الطلب الداخلي القديم عند وصول قيمة جديدة.
      </app-common-mistake>

      <app-lesson-card class="mt-5" variant="highlight" label="مخططات الرخام" heading="ارسم التيار على خط زمني" headingSize="lg">
        <p class="mt-2 text-sm text-stone-400">
          قرّاء RxJS يقرؤون التيارات كـ <strong class="text-stone-200">marble diagrams</strong>:
          الزمن يسير من اليسار لليمين وكل رخامة قيمة. اختر مشغّلًا وتيار دخل أدناه. الخط السفلي ناتج المشغّل الحقيقي على ساعة افتراضية.
        </p>
        <app-marble-demo
          [operatorAria]="ui.marbleOperatorAria"
          [inputAria]="ui.marbleInputAria"
          [inLabel]="ui.marbleIn"
          [outLabel]="ui.marbleOut"
          [emptyLabel]="ui.marbleEmpty"
          [steadyLabel]="ui.marbleSteady"
          [burstLabel]="ui.marbleBurst"
          [blurbs]="marbleBlurbs"
        />
      </app-lesson-card>

      <app-lesson-card class="mt-5" label="4 · مشغّلات التسطيح" heading="ماذا يحدث عندما يصل طلب جديد؟">
        <p class="mt-2 text-sm text-stone-400">
          بعض المشغّلات تبدأ <strong class="text-stone-200">مهمة غير متزامنة جديدة لكل قيمة</strong> — مثل طلب HTTP لكل ضغطة مفتاح.
          السؤال: ماذا تفعل عندما تبدأ مهمة جديدة والسابقة ما زالت تعمل؟ الثلاثة يجيبون باختلاف:
        </p>
        <ul class="mt-3 list-disc space-y-1 ps-5 text-sm text-stone-300">
          <li><code class="text-gold-300" dir="ltr">switchMap</code> — <strong class="text-stone-100">ألغِ القديم</strong>. لصناديق البحث و«حمّل العنصر المحدد».</li>
          <li><code class="text-gold-300" dir="ltr">mergeMap</code> — <strong class="text-stone-100">شغّلها كلها بالتوازي</strong>. عندما تكون المهام مستقلة.</li>
          <li><code class="text-gold-300" dir="ltr">concatMap</code> — <strong class="text-stone-100">ضعها في طابور</strong>. عندما يهمّ الترتيب، كحفظ التعديلات واحدًا تلو الآخر.</li>
        </ul>
        <app-flatten-demo
          [modeAria]="ui.flattenModeAria"
          [sendLabel]="ui.flattenSend"
          [resetLabel]="ui.flattenReset"
          [hint]="ui.flattenHint"
          [requestLabel]="ui.flattenRequest"
          [emptyLabel]="ui.flattenEmpty"
          [answersLabel]="ui.flattenAnswers"
          [blurbs]="flattenBlurbs"
          [statusLabels]="flattenStatus"
        />
      </app-lesson-card>

      <app-lesson-card class="mt-5" label="7 · ورقة غش سريعة" heading="المشغّلات التي تستخدمها كل يوم">
        <div class="mt-4 overflow-x-auto rounded-xl border border-stone-800">
          <table class="w-full text-start text-sm">
            <thead class="bg-stone-800 text-stone-300">
              <tr>
                <th class="px-4 py-2 font-semibold">المشغّل</th>
                <th class="px-4 py-2 font-semibold">ماذا يفعل</th>
                <th class="px-4 py-2 font-semibold">مثال</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-stone-800 text-stone-400">
              @for (row of cheatSheetAr; track row.op) {
                <tr>
                  <td class="whitespace-nowrap px-4 py-2 font-mono text-gold-300" dir="ltr"><code>{{ row.op }}</code></td>
                  <td class="px-4 py-2">{{ row.desc }}</td>
                  <td class="whitespace-nowrap px-4 py-2 font-mono text-xs text-stone-500" dir="ltr"><code>{{ row.use }}</code></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </app-lesson-card>
      <app-recap class="mt-5" [items]="recapOperators" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="async-pipe">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-lesson-card
        class="mt-5"
        variant="success"
        label="6 · async pipe — الحل الأنظف"
        heading="دع Angular يشترك ويلغي الاشتراك نيابة عنك"
      >
        <p class="mt-2 text-sm text-stone-400">
          بدل استدعاء <code class="text-emerald-300" dir="ltr">.subscribe()</code> يدويًا وتذكّر
          <code class="text-emerald-300" dir="ltr">unsubscribe</code> في
          <code class="text-emerald-300" dir="ltr">ngOnDestroy</code>، استخدم
          <code class="text-emerald-300" dir="ltr">| async</code> في الـ template.
          يشترك تلقائيًا عند ظهور العنصر، ويلغي عند إزالته — فيستحيل تقريبًا تسرّب الذاكرة.
        </p>
        <div class="mt-5 grid gap-4 sm:grid-cols-2">
          <div class="min-w-0 rounded-xl bg-stone-900 p-4">
            <p class="text-xs font-bold text-rose-300">❌ الطريقة اليدوية</p>
            <pre class="mt-2 overflow-x-auto text-[11px] leading-relaxed text-stone-300" dir="ltr">movies$: Observable&lt;Movie[]&gt;;
movies: Movie[] = [];
private sub!: Subscription;

ngOnInit() &#123;
  this.sub = this.movies$.subscribe(
    m =&gt; this.movies = m
  );
&#125;

ngOnDestroy() &#123;
  this.sub.unsubscribe(); // easy to forget!
&#125;</pre>
          </div>
          <div class="min-w-0 rounded-xl bg-[rgb(var(--panel-success-bg))] p-4">
            <p class="text-xs font-bold text-emerald-300">✅ مع async pipe</p>
            <pre class="mt-2 overflow-x-auto text-[11px] leading-relaxed text-emerald-300" dir="ltr">movies$ = this.api.getMovies();

// in the template, that's it:
&#64;for (m of movies$ | async; track m.id) &#123;
  ...
&#125;
// no subscribe, no unsubscribe 🎉</pre>
          </div>
        </div>

        <div class="mt-5 rounded-xl bg-stone-800 p-4">
          <p class="text-xs text-stone-400">مثال يعمل الآن (نفس العداد أعلاه، لكن بـ async pipe):</p>
          <p class="mt-2 text-sm">
            القيمة الحالية: <strong class="text-emerald-300">{{ asyncDemo$ | async }}</strong>
          </p>
          <p class="mt-2 text-xs text-stone-500">لا زر اشتراك أو إلغاء هنا — الـ pipe يتولّى ذلك طالما الصفحة مفتوحة.</p>
        </div>
      </app-lesson-card>
      <app-recap class="mt-5" [items]="recapAsync" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="subjects">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-lesson-card class="mt-10" label="Subjects · لماذا توجد" heading="أحيانًا أنت من يدفع القيم">
        <p class="mt-2 text-sm text-stone-400">
          الـ Observable العادي <em>ينتج</em> قيمه — مؤقّت يدقّ، طلب HTTP يردّ. لكن بعض القيم تأتي من
          <strong class="text-stone-200">كودك أنت</strong>: زر في مكوّن يجب أن يتفاعل معه مكوّن آخر بلا علاقة مباشرة.
          لا شيء هنا لـ Observable أن «يلفّه».
        </p>
        <p class="mt-3 text-sm text-stone-400">
          الـ <code class="text-gold-300" dir="ltr">Subject</code> يحلّها. هو Observable
          <strong class="text-stone-200">مع</strong>
          دالة <code class="text-gold-300" dir="ltr">next(value)</code>: أي شخص يمكنه
          <code class="text-gold-300" dir="ltr">subscribe()</code> للاستماع، وأنت تستدعي
          <code class="text-gold-300" dir="ltr">next()</code> للبثّ.
        </p>
      </app-lesson-card>

      <app-lesson-card class="mt-5" label="النموذج الذهني" heading="محطة راديو مباشرة" tone="amber">
        <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
          <li><strong class="text-stone-100">المحطة</strong> هي الـ Subject. <code class="text-gold-300" dir="ltr">next(song)</code> تشغّل أغنية على الهواء.</li>
          <li><strong class="text-stone-100">المستمعون</strong> مشتركون. <code class="text-gold-300" dir="ltr">subscribe()</code> يضبط المحطة، و<code class="text-gold-300" dir="ltr">unsubscribe()</code> يطفئها.</li>
          <li><strong class="text-stone-100">كل من يستمع يسمع الأغنية نفسها في اللحظة نفسها.</strong> هذا يسمى <app-term term="multicasting">multicasting</app-term>.</li>
          <li><strong class="text-stone-100">المباشر يعني مباشر:</strong> إن تأخرت، الأغاني السابقة ذهبت — إلا إن احتفظت المحطة بذاكرة.</li>
        </ul>
        <p class="mt-3 text-sm text-stone-400">
          الـ Observable العادي عكس ذلك: عرض مسجّل يحصل فيه كل مستمع على نسخته من البداية.
        </p>
      </app-lesson-card>

      <app-lesson-card
        class="mt-5"
        variant="highlight"
        label="جرّب · محطة الراديو"
        heading="ابثّ، اشترك متأخرًا، وشاهد ما يتذكّره كل Subject"
      >
        <ol class="mt-2 list-decimal space-y-1 ps-5 text-sm text-stone-400">
          <li>اضغط <strong class="text-stone-200">subscribe()</strong> على علي، ثم ابثّ أغنيتين. علي يسمع الاثنتين.</li>
          <li>الآن اشترك سارة. انضمّت متأخرًا — ماذا تسمع؟</li>
          <li>بدّل إلى <strong class="text-stone-200">BehaviorSubject</strong> ثم <strong class="text-stone-200">ReplaySubject</strong>، وكرّر 1–2.</li>
        </ol>
        <app-subject-radio-demo
          [stationAria]="ui.radioStationAria"
          [stationTitle]="ui.radioStationTitle"
          [nothingOnAir]="ui.radioNothingOnAir"
          [onAirPrefix]="ui.radioOnAir"
          [broadcastLabel]="ui.radioBroadcast"
          [resetLabel]="ui.radioReset"
          [listeningLabel]="ui.radioListening"
          [notListeningLabel]="ui.radioNotListening"
          [heardLabel]="ui.radioHeard"
          [nothingYet]="ui.radioNothingYet"
          [blurbs]="radioBlurbs"
          [initialNote]="ui.radioInitial"
          [newStationNote]="ui.radioNewStation"
          [reachedNote]="ui.radioReached"
          [nobodyNote]="ui.radioNobody"
          [replayNote]="ui.radioReplay"
          [lateNote]="ui.radioLate"
          [freshNote]="ui.radioFresh"
          [leftNote]="ui.radioLeft"
        />
      </app-lesson-card>

      <app-lesson-card class="mt-5" label="العائلة" heading="أيها أختار؟">
        <div class="mt-3 grid gap-3 sm:grid-cols-2">
          <div class="rounded-xl bg-stone-950 p-4">
            <p class="font-bold text-stone-100">Subject</p>
            <p class="mt-1 text-xs text-stone-400">المشترك الجديد يحصل على: <strong class="text-stone-200">لا شيء من الماضي</strong></p>
            <p class="mt-2 text-sm text-stone-300">أحداث: نقرة، إشعار «حُفظ!»، رسالة تهمّ الآن فقط.</p>
          </div>
          <div class="rounded-xl bg-stone-950 p-4">
            <p class="font-bold text-stone-100">BehaviorSubject</p>
            <p class="mt-1 text-xs text-stone-400">المشترك الجديد يحصل على: <strong class="text-stone-200">القيمة الحالية فورًا</strong></p>
            <p class="mt-2 text-sm text-stone-300">حالة: المستخدم المسجّل، عدد السلة، الثيم. يحتاج قيمة ابتدائية.</p>
          </div>
          <div class="rounded-xl bg-stone-950 p-4">
            <p class="font-bold text-stone-100">ReplaySubject(n)</p>
            <p class="mt-1 text-xs text-stone-400">المشترك الجديد يحصل على: <strong class="text-stone-200">آخر n قيم</strong></p>
            <p class="mt-2 text-sm text-stone-300">تاريخ: آخر 3 إشعارات، لحاق بمحادثة، عمليات بحث حديثة.</p>
          </div>
          <div class="rounded-xl bg-stone-950 p-4">
            <p class="font-bold text-stone-100">Observable</p>
            <p class="mt-1 text-xs text-stone-400">المشترك الجديد يحصل على: <strong class="text-stone-200">تشغيله الخاص من جديد</strong></p>
            <p class="mt-2 text-sm text-stone-300">منتجون: طلبات HTTP، مؤقّتات، أحداث Router. لا يمكنك استدعاء next() عليه.</p>
          </div>
        </div>
      </app-lesson-card>

      <app-lesson-card class="mt-5" label="النمط العملي" heading="BehaviorSubject داخل خدمة">
        <p class="mt-2 text-sm text-stone-400">
          اجعل الـ Subject <strong class="text-stone-200">خاصًا</strong> وأعطِ الجميع عرضًا للقراءة فقط بـ
          <code class="text-gold-300" dir="ltr">asObservable()</code>. الخدمة وحدها تغيّر القيمة.
        </p>
        <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">&#64;Injectable(&#123; providedIn: 'root' &#125;)
export class CartCountService &#123;
  private readonly count = new BehaviorSubject&lt;number&gt;(0);
  readonly count$ = this.count.asObservable();   // read-only for everyone else

  add(): void &#123; this.count.next(this.count.value + 1); &#125;
&#125;</pre>
        <pre ngNonBindable class="mt-3 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">&lt;!-- any component, anywhere in the app --&gt;
&lt;span&gt;Cart: {{ cart.count$ | async }}&lt;/span&gt;</pre>
        <p class="mt-3 text-sm text-stone-400">
          شارة شريط التنقّل وصفحة المنتج لا تتحدّثان، ومع ذلك تعرضان الرقم نفسه — لأنهما تستمعان لمحطة واحدة.
        </p>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="danger" label="أخطاء شائعة" heading="أين تؤذي Subjects المبتدئين">
        <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
          <li><strong class="text-stone-100">كشف الـ Subject نفسه.</strong> إن استطاع مكوّن استدعاء <code class="text-gold-300" dir="ltr">next()</code> على Subject الخدمة، يستطيع أي أحد تغيير الحالة المشتركة. اعرض <code class="text-gold-300" dir="ltr">asObservable()</code>.</li>
          <li><strong class="text-stone-100">استخدام Subject عادي للحالة.</strong> مكوّن يُحمَّل لاحقًا لا يرى شيئًا ويبدو فارغًا. الحالة تحتاج BehaviorSubject.</li>
          <li><strong class="text-stone-100">نسيان إلغاء الاشتراك.</strong> الـ Subject يعيش بقدر عمر الخدمة، فـ <code class="text-gold-300" dir="ltr">subscribe()</code> اليدوي في مكوّن يسرّب. فضّل <code class="text-gold-300" dir="ltr">async</code> pipe.</li>
        </ul>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="success" label="ملاحظة Angular الحديثة" heading="Subjects أم signals؟">
        <p class="mt-2 text-sm text-stone-300">
          لحالة بسيطة في مكان واحد، غالبًا <code class="text-gold-300" dir="ltr">signal()</code> أقل كودًا من BehaviorSubject.
          لجأ إلى Subject عندما تكون القيمة <strong class="text-stone-100">تيار أحداث</strong> تريد تشكيله بمشغّلات مثل
          <code class="text-gold-300" dir="ltr">debounceTime</code> أو
          <code class="text-gold-300" dir="ltr">switchMap</code>
          — كصندوق البحث في القسم التالي. يمكنك الربط دائمًا بـ
          <code class="text-gold-300" dir="ltr">toSignal()</code>.
        </p>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="توقّع المخرجات" heading="ماذا يستقبل المشترك المتأخر؟">
        <app-predict-output
          [challenge]="behaviorChallenge"
          [checkLabel]="ui.checkAnswer"
          [retryLabel]="ui.tryAgain"
          [correctLabel]="ui.correct"
          [notQuiteLabel]="ui.notQuite"
          [pickFirst]="ui.pickFirst"
        />
      </app-lesson-card>
      <app-recap class="mt-5" [items]="recapSubjects" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="memory-leaks">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-lesson-card
        class="mt-5"
        variant="danger"
        label="5 · subscribe() ومشكلة تسرّب الذاكرة"
        heading="اشتراك تنسى إغلاقه يبقى يعمل إلى الأبد"
      >
        <p class="mt-2 text-sm text-stone-400">
          عندما تستدعي <code class="text-rose-300" dir="ltr">.subscribe()</code> على Observable ما زال حيًا (مثل interval أو أحداث Router)،
          يبقى ذلك الاشتراك «حيًا» في الذاكرة حتى بعد تدمير المكوّن. النتيجة: تتراكم الذاكرة، وأحيانًا يستمر الكود على عنصر لم يعد موجودًا.
        </p>
        <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-rose-300" dir="ltr">Open page   ──▶  subscribe()  ──▶  ✅ running
Close page  ──▶  nobody unsubscribed ──▶  ⚠️ still running in memory!
Open it again ──▶  subscribe() again ──▶  ⚠️⚠️ now 2 copies running together
...and so on: memory leak</pre>

        <div class="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            (click)="createLeakySubscription()"
            class="rounded-lg bg-rose-500 px-4 py-2 font-semibold text-white hover:bg-rose-400"
          >
            💥 افتح الصفحة (اشترك بلا تنظيف)
          </button>
          <button
            type="button"
            (click)="cleanupLeaks()"
            [disabled]="leakedSubscriptionsCount() === 0"
            class="rounded-lg border border-emerald-400/50 px-4 py-2 font-semibold text-emerald-300 hover:bg-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            🧹 نظّف كل الاشتراكات (ngOnDestroy)
          </button>
          <span class="text-sm">
            اشتراكات منسيّة ما زالت تعمل:
            <strong class="text-lg" [class.text-rose-400]="leakedSubscriptionsCount() > 0" [class.text-emerald-400]="leakedSubscriptionsCount() === 0">
              {{ leakedSubscriptionsCount() }}
            </strong>
          </span>
        </div>
        <p class="mt-4 text-sm text-stone-400">
          الإصلاح الكلاسيكي: خزّن كل اشتراك وامسحها في <code class="text-rose-300" dir="ltr">ngOnDestroy()</code>:
        </p>
        <pre class="mt-2 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-stone-300" dir="ltr">private sub = new Subscription();

ngOnInit() &#123;
  this.sub.add(this.someObservable$.subscribe(...));
&#125;

ngOnDestroy() &#123;
  this.sub.unsubscribe(); // closes every subscription that was added
&#125;</pre>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="success" label="الإصلاح الحديث" heading="takeUntilDestroyed() يغلقه نيابة عنك">
        <p class="mt-2 text-sm text-stone-400">
          بدل تخزين الاشتراكات، أضف مشغّلًا واحدًا في نهاية الـ pipe. يكتمل التيار عند تدمير المكوّن أو الخدمة.
          داخل constructor أو مُهيّئ حقل، استدعِه بلا وسائط.
        </p>
        <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ takeUntilCode }}</pre>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="هل يتوقف الـ interval؟">
        <app-predict-output
          [challenge]="leakChallenge"
          [checkLabel]="ui.checkAnswer"
          [retryLabel]="ui.tryAgain"
          [correctLabel]="ui.correct"
          [notQuiteLabel]="ui.notQuite"
          [pickFirst]="ui.pickFirst"
        />
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="رتّب الخطوات" heading="حياة اشتراك متسرّب">
        <p class="mt-2 text-sm text-stone-400">رتّب الخطوات كما تحدث عندما يشترك مكوّن في interval(1000) ولا ينظّف أبدًا.</p>
        <app-order-steps
          [steps]="leakSteps"
          explanation="الاشتراك يمسكه مؤقّت الـ interval لا مكوّنك، فتدمير المكوّن لا يوقفه. يستمر ويعيد إبقاء المكوّن في الذاكرة حتى يلغي أحد الاشتراك."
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
      <app-recap class="mt-5" [items]="recapLeaks" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="try-it">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-lesson-card
        class="mt-5"
        variant="highlight"
        label="4 · بحث حي"
        heading="صندوق بحث حقيقي يلغي الطلبات القديمة"
      >
        <p class="mt-2 text-sm text-stone-400">
          <code class="text-gold-300" dir="ltr">debounceTime(400)</code> ينتظر 400ms صمت بعد الكتابة قبل الإرسال.
          <code class="text-gold-300" dir="ltr">distinctUntilChanged()</code> يتخطّى البحث إن لم تتغيّر القيمة.
          <code class="text-gold-300" dir="ltr">switchMap</code> يلغي الطلب السابق فور وصول جديد (حاسم كي لا يختلط الترتيب).
        </p>
        <input
          aria-label="ابحث عن فيلم"
          type="text"
          [ngModel]="searchInputValue()"
          (ngModelChange)="onSearchInput($event)"
          placeholder="اكتب اسم فيلم... جرّب الكتابة بسرعة"
          class="mt-4 w-full rounded-xl border border-stone-700 bg-stone-900 px-4 py-2.5 text-stone-100 placeholder:text-stone-500 focus:border-gold-400 focus:outline-none"
        />
        <div class="mt-4 grid gap-3 sm:grid-cols-2">
          <div class="rounded-xl bg-stone-900 p-4">
            <p class="text-xs text-stone-400">عدد «استدعاءات API» التي أُجريت</p>
            <strong class="text-2xl text-gold-300">{{ apiCallCount() }}</strong>
            <p class="mt-1 text-xs text-stone-500">لاحظ أنه لا ينمو مع كل ضغطة — بفضل debounce</p>
          </div>
          <div class="rounded-xl bg-stone-900 p-4">
            <p class="text-xs text-stone-400">آخر نتيجة وصلت (ليست قديمة أبدًا)</p>
            <strong class="text-lg text-emerald-300">{{ searchResult() || '—' }}</strong>
          </div>
        </div>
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
export class RxjsArComponent extends RxjsComponent {
  protected readonly ui = UI;
  /** Finite stream so Arabic content gates can finish whenStable (interval never settles). */
  override readonly asyncDemo$ = of('tick #1');
  protected readonly marbleBlurbs = MARBLE_BLURBS;
  protected readonly flattenBlurbs = FLATTEN_BLURBS;
  protected readonly flattenStatus = FLATTEN_STATUS;
  protected readonly radioBlurbs = RADIO_BLURBS;

  protected override readonly signalOrObservable = SIGNAL_OR_OBSERVABLE_AR;
  protected override readonly recapObservables = [
    'الـ Observable تيار قيم مع الوقت؛ لا شيء يعمل حتى تشترك.',
    'subscribe() يبدأه ويعيد Subscription يمكنك إلغاؤه.',
    'RxJS مبني للأحداث والبيانات التي تصل أكثر من مرة.',
  ];
  protected override readonly recapOperators = [
    'مشغّلات مثل map وfilter تعيد تشكيل التيار داخل pipe().',
    'مشغّلات التسطيح تختلف في ما تفعله عند قيمة جديدة.',
    'لا تشترك داخل اشتراك؛ استخدم مشغّل تسطيح.',
  ];
  protected override readonly recapAsync = [
    'الـ async pipe يشترك في الـ template ويلغي الاشتراك وحده.',
    'يزيل الحاجة لتخزين النتيجة في حقل.',
    'في الكود الجديد، toSignal() يؤدي دورًا مشابهًا.',
  ];
  protected override readonly recapSubjects = [
    'الـ Subject يتيح لك دفع قيم إلى التيار بنفسك.',
    'BehaviorSubject يتذكّر أحدث قيمة للمشتركين المتأخرين.',
    'في الكود الجديد غالبًا يستبدل signal الـ BehaviorSubject للحالة.',
  ];
  protected override readonly recapLeaks = [
    'اشتراك لا ينتهي يستمر بعد اختفاء المكوّن.',
    'takeUntilDestroyed() يغلقه تلقائيًا.',
    'الـ async pipe وtoSignal() ينظّفان نيابة عنك.',
  ];
  protected override readonly recapTry = [
    'debounceTime ينتظر توقف المستخدم عن الكتابة.',
    'distinctUntilChanged يتجاهل قيمة مكررة.',
    'switchMap يلغي الطلب القديم عند بحث جديد.',
  ];

  override readonly leakChallenge: PredictChallenge = {
    question: 'مكوّن يشغّل interval(1000).subscribe(() => console.log("tick")) ويُدمَّر بعد 3 ثوانٍ. ماذا يحدث بعد ذلك؟',
    options: [
      { id: 'stops', text: 'تتوقف الدقات لأن المكوّن اختفى' },
      { id: 'goes', text: 'يستمر التسجيل كل ثانية إلى الأبد' },
      { id: 'error', text: 'Angular يرمي خطأ عند الإطلاق' },
    ],
    correct: 'goes',
    explanation:
      'المؤقّت يعيش وحده. تدمير المكوّن لا يلغي الاشتراك، فيستمر الاستدعاء ويبقي المكوّن حيًا في الذاكرة. takeUntilDestroyed() في نهاية الـ pipe كان سيوقفه.',
  };

  override readonly leakSteps = [
    'يُنشأ المكوّن ويستدعي subscribe() على interval(1000)',
    'يبدأ الـ interval يدقّ ويستدعي الـ callback',
    'المستخدم يغادر ويُدمَّر المكوّن',
    'الـ interval يستمر، ممسكًا بالمكوّن في الذاكرة',
  ];

  override readonly behaviorChallenge: PredictChallenge = {
    question: 'ماذا يطبع هذا؟',
    code: 'const s = new BehaviorSubject(0);\ns.next(1);\ns.subscribe(v => console.log(v));\ns.next(2);',
    options: [
      { id: 'b', text: '0, 1, 2' },
      { id: 'c', text: '2' },
      { id: 'a', text: '1, 2' },
      { id: 'd', text: '0, 2' },
    ],
    correct: 'a',
    explanation:
      'BehaviorSubject يحتفظ بأحدث قيمة فقط. next(1) استبدل 0 قبل أن يشترك أحد، فيحصل المشترك على 1 فورًا ثم 2.',
  };

  protected readonly cheatSheetAr = [
    { op: 'map', desc: 'تحويل كل قيمة إلى قيمة جديدة', use: 'map(x => x * 2)' },
    { op: 'filter', desc: 'إبقاء القيم التي تمرّ بشرط فقط', use: 'filter(x => x > 0)' },
    { op: 'tap', desc: 'أثر جانبي (مثل console.log) بلا تغيير القيمة', use: 'tap(x => console.log(x))' },
    { op: 'debounceTime', desc: 'انتظار فترة صمت قبل إصدار القيمة', use: 'debounceTime(400)' },
    { op: 'distinctUntilChanged', desc: 'تخطّي قيمة تكرر السابقة', use: 'distinctUntilChanged()' },
    { op: 'switchMap', desc: 'التبديل إلى Observable جديد وإلغاء القديم فورًا (مثالي للبحث)', use: 'switchMap(q => api.search(q))' },
    { op: 'mergeMap', desc: 'تشغيل كل الطلبات بالتوازي بلا إلغاء', use: 'mergeMap(id => api.get(id))' },
    { op: 'concatMap', desc: 'تشغيل الطلبات واحدًا تلو الآخر بالترتيب', use: 'concatMap(job => run(job))' },
    { op: 'combineLatest', desc: 'دمج أحدث قيمة من عدة Observables', use: 'combineLatest([a$, b$])' },
    { op: 'take(n)', desc: 'أخذ أول n قيم ثم إكمال التيار', use: 'take(3)' },
    { op: 'takeUntil', desc: 'إغلاق التيار عندما يُصدر Observable آخر (ممتاز في ngOnDestroy)', use: 'takeUntil(this.destroy$)' },
    { op: 'catchError', desc: 'التقاط خطأ التيار وإرجاع بديل بدل انهيار كل شيء', use: 'catchError(() => of([]))' },
  ];

  override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'لماذا يلغي switchMap الطلب السابق بدل تركه يكتمل؟',
      answer: 'حتى لا يصل ردّ قديم (من ضغطة أقدم) بعد أحدث ويكتب بيانات عتيقة فوقه.',
    },
    {
      question: 'ما المشكلة التي يحلّها debounceTime(400) في صندوق بحث؟',
      answer: 'ينتظر توقف الكتابة قبل إرسال طلب، بدل طلب API لكل ضغطة مفتاح.',
    },
    {
      question: 'لماذا تفضّل async pipe على استدعاء .subscribe() يدويًا في ngOnInit؟',
      answer: 'Angular يشترك ويلغي الاشتراك تلقائيًا مع ظهور العنصر واختفائه — فيستحيل تقريبًا تسرّب الذاكرة.',
    },
  ];
}
