import { ChangeDetectionStrategy, Component } from '@angular/core';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { FlowDiagramComponent } from '../../shared/flow-diagram.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { OrderStepsComponent } from '../../shared/order-steps.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import type { PredictChallenge } from '../../shared/predict-output.component';
import { PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import { ColdObservableDemoComponent } from './cold-observable-demo.component';
import { HttpLabDemoComponent } from './http-lab-demo.component';
import { MoviesComponent } from './movies.component';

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
  labSendAria: 'طلب للإرسال',
  labRequest: 'الطلب',
  labResponse: 'الرد',
  labIdle: 'اضغط زرًا لإرسال طلب.',
  labWaiting: 'بانتظار الخادم…',
  labGets: 'كودك يحصل على:',
  labSuccess: 'حالة 2xx تعني نجاحًا: HttpClient يسلّم جسم JSON المحلَّل إلى next()، ولا يُرمى شيء.',
  labError: 'حالة خارج 2xx خطأ لدى HttpClient.',
  coldModeAria: 'كيف تعيد الخدمة البيانات',
  coldPlain: 'http.get() عادي',
  coldShared: 'مع shareReplay(1)',
  coldComponent: 'مكوّن',
  coldGotBefore: 'حصل على',
  coldGotAfter: 'أفلام',
  coldWaiting: 'بانتظار…',
  coldNothing: 'لا شيء بعد',
  coldCalls: 'نداءات الشبكة:',
  coldReset: 'إعادة تعيين',
  coldInitial: 'اضغط subscribe() في المكوّن A، ثم في B.',
  coldReused: 'المشترك الثاني أعاد استخدام الطلب الأول: ما زال نداء شبكة واحدًا.',
  coldSubscribed: 'المكوّن {{who}} اشترك. كل اشتراك يبدأ طلبه ما لم تُشارك النتيجة.',
} as const;

const SCENARIO_LABELS = {
  list: 'حمّل كل الأفلام',
  one: 'حمّل الفيلم 2',
  create: 'أضف فيلمًا',
  missing: 'حمّل الفيلم 99',
  crash: 'انهيار الخادم',
} as const;

/**
 * Arabic body for Fetch API & HTTP. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CodeBlockDirective,
    ColdObservableDemoComponent,
    FlowDiagramComponent,
    HttpLabDemoComponent,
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
    <app-lesson-player [topicId]="'http'" [section]="section()">
      <ng-template appLessonSection="httpclient">
      <section class="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <app-page-header title="Fetch API وHttpClient" illustration="http">
        التطبيقات الحقيقية تحصل على بياناتها من خادم، لا من مصفوفة ثابتة.
        <code class="text-gold-300" dir="ltr">HttpClient</code>
        في Angular — يُحقن في خدمة لا في المكوّن — ينفّذ ذلك الطلب ويعيد Observable.
        هذه الأفلام من API عام حقيقي. اكتب أدناه لترى ربط الخصائص والأحداث وsignal وcomputed معًا على بيانات حيّة.
      </app-page-header>

      <aside class="mt-10 rounded-2xl border border-gold-400/20 bg-gold-950/30 p-6 text-sm text-stone-300">
        <h2 class="font-bold text-gold-200">اتبع تدفق البيانات</h2>
        <p class="mt-2">هذا المكوّن لا يستدعي الـ API مباشرة — خدمة تفعل ذلك وتعيد Observable من القيم.</p>
        <div class="mt-4 flex flex-wrap items-center gap-x-3 gap-y-3">
          <app-flow-diagram from="MovieService" to="HttpClient.get()" direction="right" />
          <app-flow-diagram from="API عام" to="Observable" direction="right" />
          <app-flow-diagram from=".subscribe()" to="signal.set()" direction="right" />
        </div>
        <p class="mt-4 text-xs text-stone-400">
          <code class="text-gold-300" dir="ltr">signal.set()</code>
          يدفع
          <code class="text-gold-300" dir="ltr">computed()</code>
          لإعادة حساب
          <code class="text-gold-300" dir="ltr">filteredMovies()</code>،
          وAngular يعيد رسم البطاقات التي تغيّرت فقط.
        </p>
      </aside>

      <app-lesson-card class="mt-5" label="1 · المشكلة" heading="البيانات في مكان آخر، وتستغرق وقتًا">
        <p class="mt-2 text-sm text-stone-400">
          قائمة أفلام لا تعيش في تطبيقك. تعيش على خادم، وعلى تطبيقك أن
          <strong class="text-stone-200">يطلبها عبر HTTP</strong>
          وينتظر. أثناء الانتظار يجب أن تعرض الصفحة شيئًا. لذلك HTTP في Angular غير متزامن، ولذلك تحصل على Observable بدل البيانات نفسها.
        </p>
      </app-lesson-card>

      <app-lesson-card class="mt-5" label="2 · النموذج الذهني" heading="الطلب في مطعم" tone="amber">
        <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
          <li><strong class="text-stone-100">أنت</strong> المكوّن. تقرّر ماذا تريد، لكنك لا تدخل المطبخ.</li>
          <li><strong class="text-stone-100">النادل</strong> الخدمة. تعطيه الطلب، ويعرف كيف يكلّم المطبخ.</li>
          <li><strong class="text-stone-100">المطبخ</strong> الخادم. يستغرق وقتًا، وقد يقول «نفد» (خطأ).</li>
          <li><strong class="text-stone-100">ورقة الطلب</strong> الـ Observable. لا يُطبخ شيء حتى تُسلَّم الورقة: ذلك هو <code class="text-gold-300" dir="ltr">subscribe()</code>.</li>
        </ul>
      </app-lesson-card>

      <app-lesson-card class="mt-5" label="3 · الإعداد" heading="وفّر HttpClient مرة، واحقنه حيث تحتاج">
        <pre class="mt-3 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ setupCode }}</pre>
        <p class="mt-3 text-sm text-stone-400">
          <code class="text-gold-300" dir="ltr">provideHttpClient()</code>
          في إعداد التطبيق مرة واحدة. بعدها أي خدمة تطلب
          <code class="text-gold-300" dir="ltr">HttpClient</code>
          بـ
          <code class="text-gold-300" dir="ltr">inject()</code>.
          هنا أيضًا تُضاف الـ interceptors.
        </p>
      </app-lesson-card>
        <app-recap class="mt-5" [items]="recapHttpclient" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="request-anatomy">
      <section class="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <app-lesson-card class="mt-10" label="4 · التشريح" heading="طلب يخرج، ورمز حالة يعود">
        <p class="mt-2 text-sm text-stone-400">
          كل طلب HTTP له طريقة (GET للقراءة، POST للإنشاء)، وURL وأحيانًا جسم.
          كل ردّ له <strong class="text-stone-200">رمز حالة</strong>:
          2xx نجح، 4xx طلبت شيئًا خاطئًا، 5xx فشل الخادم.
        </p>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="5 · جرّب" heading="أرسل طلبات إلى خادم وهمي">
        <ol class="mt-2 list-decimal space-y-1 ps-5 text-sm text-stone-400">
          <li>حمّل كل الأفلام وشاهد 200 وجسم JSON.</li>
          <li>حمّل الفيلم 99. الخادم يرد 404، وكودك يحصل على <strong class="text-stone-200">error()</strong> بدل <strong class="text-stone-200">next()</strong>.</li>
          <li>جرّب انهيار الخادم، ثم أضف فيلمًا (POST بجسم).</li>
        </ol>
        <app-http-lab-demo
          [sendAria]="ui.labSendAria"
          [requestTitle]="ui.labRequest"
          [responseTitle]="ui.labResponse"
          [idleLabel]="ui.labIdle"
          [waitingLabel]="ui.labWaiting"
          [getsLabel]="ui.labGets"
          [successExplain]="ui.labSuccess"
          [errorExplain]="ui.labError"
          [scenarioLabels]="scenarioLabels"
        />
      </app-lesson-card>

      <app-lesson-card class="mt-5" label="6 · رموز الحالة" heading="ماذا يفعل HttpClient مع كل منها">
        <div class="mt-4 overflow-x-auto rounded-xl border border-stone-800">
          <table class="w-full text-start text-sm">
            <thead class="bg-stone-800 text-stone-300">
              <tr>
                <th class="px-4 py-2 font-semibold">الحالة</th>
                <th class="px-4 py-2 font-semibold">المعنى</th>
                <th class="px-4 py-2 font-semibold">كودك يحصل على</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-stone-800 text-stone-400">
              @for (row of statusRowsAr; track row.status) {
                <tr>
                  <td class="whitespace-nowrap px-4 py-2 font-mono text-gold-300" dir="ltr">{{ row.status }}</td>
                  <td class="px-4 py-2">{{ row.meaning }}</td>
                  <td class="whitespace-nowrap px-4 py-2 font-mono text-xs" dir="ltr">{{ row.callback }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </app-lesson-card>
        <app-recap class="mt-5" [items]="recapRequestAnatomy" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="service-pattern">
      <section class="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <app-lesson-card class="mt-10" label="نمط الخدمة" heading="أبقِ HTTP في خدمة">
        <p class="mt-2 text-sm text-stone-400">
          المكوّن يطلب بيانات من خدمة ولا يبني الـ URL بنفسه. الخدمة تلفّ
          <code class="text-gold-300" dir="ltr">HttpClient</code>
          وتعيد Observable، فيُعاد استخدام نفس النداء ويُختبر وحده.
        </p>
        <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">getMovies(): Observable&lt;MoviesResponse&gt; &#123;
  return this.http.get&lt;MoviesResponse&gt;(this.apiUrl);
&#125;</pre>
      </app-lesson-card>

      <app-lesson-card class="mt-5" label="اكتب نوع الرد" heading="أخبر TypeScript بما يعود">
        <p class="mt-2 text-sm text-stone-400">
          الأقواس الزاوية في
          <code class="text-gold-300" dir="ltr">get&lt;Movie[]&gt;()</code>
          تخبر TypeScript بشكل الـ JSON. وعدٌ لا فحص: إن أرسل الخادم شيئًا آخر لا يوقفه وقت التشغيل. لذلك تهمّ حالات الخطأ والفراغ أدناه.
        </p>
        <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ typedCode }}</pre>
      </app-lesson-card>
        <app-recap class="mt-5" [items]="recapServicePattern" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="cold">
      <section class="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <app-lesson-card class="mt-10" label="Observables باردة" heading="كل مشترك يبدأ طلبه">
        <p class="mt-2 text-sm text-stone-400">
          Observable من
          <code class="text-gold-300" dir="ltr">HttpClient</code>
          <strong class="text-stone-200">وصفة</strong> لا نتيجة. كل مرة يشترك أحد، تُنفَّذ الوصفة من جديد.
          مكوّنان يشتركان يسببان <strong class="text-stone-200">نداءَي شبكة</strong> لنفس البيانات.
        </p>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="عُدّ نداءات الشبكة">
        <ol class="mt-2 list-decimal space-y-1 ps-5 text-sm text-stone-400">
          <li>مع الطلب العادي، اضغط subscribe() في المكوّن A ثم B. نداءان.</li>
          <li>بدّل إلى <strong class="text-stone-200">shareReplay(1)</strong> وكرّر. نداء واحد، وB ما زال يحصل على البيانات.</li>
        </ol>
        <app-cold-observable-demo
          [modeAria]="ui.coldModeAria"
          [plainLabel]="ui.coldPlain"
          [sharedLabel]="ui.coldShared"
          [componentPrefix]="ui.coldComponent"
          [gotBefore]="ui.coldGotBefore"
          [gotAfter]="ui.coldGotAfter"
          [waitingLabel]="ui.coldWaiting"
          [nothingLabel]="ui.coldNothing"
          [callsLabel]="ui.coldCalls"
          [resetLabel]="ui.coldReset"
          [initialNote]="ui.coldInitial"
          [reusedNote]="ui.coldReused"
          [subscribedNote]="ui.coldSubscribed"
        />
      </app-lesson-card>

      <app-lesson-card class="mt-5" label="الإصلاحات" heading="حمّل مرة، وشارك النتيجة">
        <pre class="mt-3 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ shareCode }}</pre>
        <p class="mt-3 text-sm text-stone-400">
          في تطبيق حديث أبسط إصلاح أن تشترك مرة، في مكان واحد، وتحتفظ بالنتيجة في signal يقرأه كل مكوّن.
          درس Resource API يذهب أبعد ويتولّى التحميل والخطأ والإلغاء نيابة عنك.
        </p>
      </app-lesson-card>
        <app-recap class="mt-5" [items]="recapCold" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="states">
      <section class="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <label class="mt-8 block max-w-xl" for="movie-search-ar">
        <span class="text-sm font-semibold text-stone-200">صفِّ الأفلام المحمَّلة</span>
        <input
          id="movie-search-ar"
          [value]="searchTerm()"
          (input)="updateSearch($event)"
          class="mt-2 w-full rounded-xl border border-stone-700 bg-stone-900 px-4 py-3 text-stone-100 outline-none placeholder:text-stone-500 focus:border-gold-400"
          placeholder="جرّب castle أو wind"
        />
      </label>

      @if (isLoading()) {
        <div class="mt-8 rounded-2xl border border-gold-400/20 bg-gold-950/30 p-6 text-gold-100">
          جارٍ تحميل الأفلام من الـ API…
        </div>
      } @else if (error()) {
        <div class="mt-8 rounded-2xl border border-[rgb(var(--panel-danger-heading))]/30 bg-[rgb(var(--panel-danger-bg))] p-6">
          <p class="font-bold text-[rgb(var(--panel-danger-heading))]">لم يكتمل طلب الأفلام.</p>
          <p class="mt-1 text-sm text-stone-300">{{ error() }}</p>
          <button (click)="loadMovies()" class="mt-4 rounded-xl bg-gold-solid px-4 py-2 font-semibold text-white hover:bg-gold-solid-hover">
            حاول مرة أخرى
          </button>
        </div>
      } @else if (movies().length === 0) {
        <div class="mt-8 rounded-2xl border border-stone-800 bg-stone-900 p-6 text-stone-300">
          لم تُحمَّل أفلام بعد.
        </div>
      } @else if (filteredMovies().length === 0) {
        <div class="mt-8 rounded-2xl border border-stone-800 bg-stone-900 p-6 text-stone-300">
          لا أفلام محمَّلة تطابق «{{ searchTerm() }}».
        </div>
      } @else {
        <p class="mt-8 text-sm text-stone-400">عرض {{ filteredMovies().length }} من {{ movies().length }} فيلمًا</p>
        <div class="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          @for (movie of filteredMovies(); track movie.id) {
            <article class="overflow-hidden rounded-2xl bg-stone-900 ring-1 ring-stone-800">
              <img [src]="movie.image" [alt]="movie.title + ' poster'" class="h-80 w-full object-cover" />
              <div class="p-5">
                <div class="flex items-start justify-between gap-3">
                  <h2 class="text-xl font-bold" dir="ltr">{{ movie.title }}</h2>
                  <span class="shrink-0 rounded-full bg-amber-400/15 px-2.5 py-1 text-xs font-bold text-amber-300" dir="ltr">★ {{ movie.rt_score }}</span>
                </div>
                <p class="mt-1 text-sm text-gold-300" dir="ltr">{{ movie.release_date }} · {{ movie.director }}</p>
                <p class="mt-4 text-sm leading-6 text-stone-400" dir="ltr">{{ movie.description }}</p>
              </div>
            </article>
          }
        </div>
      }

      <app-lesson-card class="mt-5" variant="danger" label="أخطاء شائعة" heading="أخطاء HTTP يجب تجنّبها">
        <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
          <li><strong class="text-stone-100">استدعاء http.get() بلا اشتراك.</strong> الـ Observable كسول — بلا اشتراك، بلا طلب.</li>
          <li><strong class="text-stone-100">معالجة النجاح فقط.</strong> المستخدمون الحقيقيون يرون التحميل والفراغ والخطأ أيضًا. بلاها تبدو الصفحة مكسورة.</li>
          <li><strong class="text-stone-100">الاشتراك مرتين بالخطأ.</strong> استخدام نفس Observable في <code class="text-gold-300" dir="ltr">async</code> pipe وفي <code class="text-gold-300" dir="ltr">subscribe()</code> يدوي يرسل الطلب مرتين.</li>
          <li><strong class="text-stone-100">عناوين ثابتة في المكوّنات.</strong> أبقِها في الخدمة ليكون مكان تغيير واحد.</li>
        </ul>
      </app-lesson-card>
        <app-recap class="mt-5" [items]="recapStates" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="try-it">
      <section class="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <app-lesson-card class="mt-10" variant="highlight" label="جرّب" heading="أضف مرشّح تقييم">
        <p class="mt-2 text-sm text-stone-400">
          أضف signal باسم <code class="text-gold-300" dir="ltr">minRating</code> ووسّع
          <code class="text-gold-300" dir="ltr">filteredMovies</code>
          ليسقط أيضًا الأفلام التي
          <code class="text-gold-300" dir="ltr">rt_score</code>
          فيها أقل منه. حوّل
          <code class="text-gold-300" dir="ltr">rt_score</code>
          إلى رقم قبل المقارنة.
        </p>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="كم طلبًا يُرسل؟">
        <app-predict-output
          [challenge]="neverSubscribeChallenge"
          [checkLabel]="ui.checkAnswer"
          [retryLabel]="ui.tryAgain"
          [correctLabel]="ui.correct"
          [notQuiteLabel]="ui.notQuite"
          [pickFirst]="ui.pickFirst"
        />
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="رتّب الخطوات" heading="من النقرة إلى الشاشة">
        <p class="mt-2 text-sm text-stone-400">رتّب هذه الخطوات الخمس كما تحدث عندما تحمّل هذه الصفحة الأفلام.</p>
        <app-order-steps
          [steps]="flowSteps"
          explanation="الخدمة تبني الوصفة فقط. لا شيء يعبر الشبكة حتى subscribe(). عندما يرد الخادم، يعمل next()، يتغيّر الـ signal ويحدّث Angular ما يعتمد عليه فقط."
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
export class MoviesArComponent extends MoviesComponent {
  protected readonly ui = UI;
  protected readonly scenarioLabels = SCENARIO_LABELS;

  protected override readonly recapHttpclient = [
    'HttpClient أداة Angular للحديث مع خادم.',
    'كل نداء يعيد Observable؛ لا يُرسل شيء حتى تشترك.',
    'وفّره مرة بـ provideHttpClient() في إعداد التطبيق.',
  ];
  protected override readonly recapRequestAnatomy = [
    'للطلب طريقة وURL وترويسات وأحيانًا جسم.',
    'رمز الحالة يقول كيف سار الأمر: 2xx نجح، 4xx خطأ الطالب، 5xx خطأ الخادم.',
    'المختبر يعرض طلبات حقيقية وردودها.',
  ];
  protected override readonly recapServicePattern = [
    'ضع نداءات HTTP في خدمة لا في المكوّنات.',
    'المكوّنات تطلب البيانات من الخدمة ولا تعرف عن العناوين.',
    'ذلك يسهّل الاختبار والتغيير.',
  ];
  protected override readonly recapCold = [
    'HTTP Observable بارد: كل اشتراك يرسل طلبًا جديدًا.',
    'شارك النتيجة عندما تحتاجها أماكن عدة.',
    'إلغاء الاشتراك يلغي طلبًا ما زال في الطريق.',
  ];
  protected override readonly recapStates = [
    'لكل طلب ثلاث حالات: تحميل وخطأ وبيانات.',
    'اعرض دائمًا شيئًا لكل منها.',
    'عالج الأخطاء حتى لا تبقى الصفحة فارغة صامتة.',
  ];
  protected override readonly recapTryIt = [
    'الآن تجلب بيانات حقيقية عبر خدمة وتعالج كل حالة.',
    'الوجهة التالية: Resource API التي تلفّ هذه الحالات في signals.',
    'تذكّر: يجب أن يتحقق الخادم من كل شيء أيضًا.',
  ];

  protected readonly statusRowsAr = [
    { status: '200 OK', meaning: 'نجح الطلب.', callback: 'next(body)' },
    { status: '201 Created', meaning: 'POST أنشأ شيئًا جديدًا.', callback: 'next(body)' },
    { status: '400 Bad Request', meaning: 'الخادم لم يفهم ما أرسلت.', callback: 'error(...)' },
    { status: '401 / 403', meaning: 'غير مسجّل، أو غير مسموح.', callback: 'error(...)' },
    { status: '404 Not Found', meaning: 'لا شيء في ذلك الـ URL.', callback: 'error(...)' },
    { status: '500', meaning: 'الخادم نفسه فشل.', callback: 'error(...)' },
    { status: '0', meaning: 'الطلب لم يحصل على رد، مثل انقطاع الشبكة.', callback: 'error(...)' },
  ];

  override readonly neverSubscribeChallenge: PredictChallenge = {
    question: 'الخدمة تبني الطلب لكن لا أحد يشترك أبدًا. كم طلبًا يعبر الشبكة؟',
    code: "getMovies() {\n  return this.http.get<Movie[]>('/api/films');\n}\n\n// somewhere else:\nconst films$ = this.movieService.getMovies();",
    options: [
      { id: 'one', text: 'واحد' },
      { id: 'two', text: 'اثنان' },
      { id: 'zero', text: 'لا شيء' },
      { id: 'cache', text: 'واحد، والنتيجة مخزَّنة' },
    ],
    correct: 'zero',
    explanation: 'الـ Observable وصفة فقط. HttpClient لا يرسل شيئًا حتى يستدعي أحد subscribe()، أو يفعل ذلك async pipe نيابة عنك.',
  };

  override readonly flowSteps = [
    'المكوّن يستدعي movieService.getMovies()',
    'HttpClient يعيد Observable باردًا ولا يرسل شيئًا بعد',
    'المكوّن يستدعي subscribe() ويخرج الطلب',
    'الخادم يرد 200 مع JSON',
    'يعمل next()، يتغيّر الـ signal ويتحدّث الـ template',
  ];

  override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'لماذا تعيد طريقة الخدمة عادةً الـ Observable من http.get() بدل الاشتراك بنفسها؟',
      answer: 'حتى يتحكم المستدعي بموعد تشغيل الطلب فعليًا ويستطيع إلغاءه — الخدمة تسلّم «الوصفة» فقط.',
    },
    {
      question: "ماذا يعطيك providedIn: 'root'؟",
      answer: 'نسخة وحيدة — تُنشأ الخدمة مرة وتتشاركها كل المكوّنات التي تحقنها.',
    },
    {
      question: 'لماذا تستخدم interceptor بدل إضافة ترويسة المصادقة يدويًا في كل طريقة خدمة؟',
      answer: 'مكان واحد يعالجها لكل طلب تلقائيًا، بدل تكرار (ونسيان) نفس الكود في كل مكان.',
    },
  ];
}
