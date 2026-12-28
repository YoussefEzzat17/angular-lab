import { ChangeDetectionStrategy, Component } from '@angular/core';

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
import { ErrorHandlingComponent } from './error-handling.component';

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
  strategyAria: 'الاستراتيجية',
  loadData: 'حمّل البيانات',
  attempts: 'المحاولات:',
  breakSomething: 'اكسر شيئًا',
  anotherError: 'خطأ آخر',
  clear: 'امسح',
  noErrors: 'لا أخطاء بعد.',
  errorsAria: 'أخطاء استلمها الـ handler',
  serverDown: 'الخادم متوقف',
  loadList: 'حمّل القائمة',
  loadingList: 'جارٍ تحميل قائمتك…',
  couldNotLoad: 'تعذّر تحميل قائمتك.',
  nothingLost: 'لم يُفقد شيء.',
  retry: 'أعد المحاولة',
  pressLoad: 'اضغط «حمّل القائمة».',
} as const;

/**
 * Arabic body for Error Handling. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CodeBlockDirective,
    CodeOutputComponent,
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
    <app-lesson-player [topicId]="'error-handling'" [section]="section()">
      <ng-template appLessonSection="why">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="معالجة الأخطاء" illustration="error-handling">
            تحدث أخطاء: تنقطع الشبكة، يقول الخادم لا، قيمة ناقصة. لا تستطيع منع الأخطاء، لكنك تقرّر ماذا يحدث بعدها:
            يرى المستخدم رسالة واضحة، وتعلم أنت بالمشكلة، وبقية التطبيق يستمر.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="خطأ بلا معالجة صامت للمستخدم وصاخب في الطرفية فقط">
            <p class="mt-2 text-sm text-stone-400">
              حين يفشل طلب ولا يعالجه أحد، قد يدور مؤشر التحميل للأبد، أو تبقى الصفحة فارغة. لا يعرف المستخدم إن كان ينتظر أو يعيد أو يغادر،
              ولا تعلم أنت إلا إن بلّغ أحد.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="2 · النموذج الذهني" heading="ثلاث شبكات أمان، من القريب إلى البعيد">
            <ol class="mt-3 list-decimal space-y-2 ps-5 text-sm text-stone-300">
              <li>
                <strong class="text-stone-100">قريب:</strong>
                التقط الخطأ حيث يحدث (
                <code class="text-gold-300" dir="ltr">try/catch</code>،
                <code class="text-gold-300" dir="ltr">catchError</code>
                ) واستعد.
              </li>
              <li><strong class="text-stone-100">وسط:</strong> أظهر للمستخدم حالة واضحة مع طريقة للمحاولة مرة أخرى.</li>
              <li><strong class="text-stone-100">بعيد:</strong> معالج عام واحد يسجّل كل ما مرّ.</li>
            </ol>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="ماذا يحدث بعدها؟">
            <app-predict-output
              [challenge]="swallowChallenge"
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

      <ng-template appLessonSection="local">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="كود عادي" heading="try/catch لكود يعمل الآن">
            <pre class="mt-3" [appCode]="tryCatchCodeAr"></pre>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              <code class="text-gold-300" dir="ltr">try/catch</code>
              يعمل للكود العادي و
              <code class="text-gold-300" dir="ltr">await</code>.
              لا يلتقط خطأ داخل Observable لم يعمل بعد، ولذلك لـ RxJS أداته الخاصة.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="ثلاث طرق لمواجهة طلب فاشل">
            <p class="mt-2 text-sm text-stone-400">الخادم الوهمي متوقف. اختر استراتيجية واضغط تحميل. «أعد المحاولة» يحاول مرتين إضافيتين، بفاصل ثانية.</p>
            <div class="mt-3 flex flex-wrap gap-2" role="group" [attr.aria-label]="ui.strategyAria">
              @for (s of strategiesAr; track s.id) {
                <button type="button" [attr.aria-pressed]="strategy() === s.id" (click)="strategy.set(s.id); loadState.set('idle')"
                        class="min-h-11 rounded-xl border px-4 text-sm font-semibold transition"
                        [class]="strategy() === s.id ? 'border-gold-400 bg-gold-500/15 text-gold-200' : 'border-stone-700 text-stone-300 hover:bg-stone-800'">{{ s.label }}</button>
              }
              <button type="button" (click)="load()" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">{{ ui.loadData }}</button>
            </div>
            <app-code-output
              class="mt-4 block"
              [code]="strategyCode()"
              caption="نفس الطلب الفاشل، ثلاث نتائج مختلفة للمستخدم."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
            >
              <p class="text-sm" aria-live="polite" [class]="loadState() === 'error' ? 'text-rose-300' : loadState() === 'data' ? 'text-emerald-300' : 'text-stone-300'" data-testid="outcome">{{ outcomeAr() }}</p>
              <p class="mt-1 text-xs text-stone-500">{{ ui.attempts }} {{ attempts() }}</p>
            </app-code-output>
          </app-lesson-card>

          <app-common-mistake
            class="mt-5"
            title="التقاط خطأ وفعل لا شيء"
            [wrong]="mistakeSwallowWrong"
            [right]="mistakeSwallowRightAr"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            <code class="text-gold-300" dir="ltr">catch</code>
            فارغ يخفي المشكلة عنك وعن المستخدم. افعل دائمًا شيئًا: استعد، أظهر رسالة، أو مرّر الخطأ للمعالج العام.
          </app-common-mistake>


          <app-lesson-card class="mt-5" label="الترتيب وtoSignal" heading="أين يقع التعافي في الأنبوب">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><code class="text-gold-300" dir="ltr">catchError</code> قبل <code class="text-gold-300" dir="ltr">retry</code> تحوّل الفشل إلى قيمة، فلا ترى <code class="text-gold-300" dir="ltr">retry</code> خطأً. ضع <code class="text-gold-300" dir="ltr">retry</code> أولًا حين تريد محاولات أكثر.</li>
              <li><code class="text-gold-300" dir="ltr">retry({{ '{' }} count: 2, delay: 1000 {{ '}' }})</code> تنتظر بين المحاولات. و<code class="text-gold-300" dir="ltr">retry(1000)</code> تعني ألف إعادة، لا تأخيرًا.</li>
              <li><code class="text-gold-300" dir="ltr">toSignal()</code> تخزّن خطأ التيار وتعيد رميه كلما قُرئت الـ signal. تعافَ بـ <code class="text-gold-300" dir="ltr">catchError</code> في الأنبوب قبل <code class="text-gold-300" dir="ltr">toSignal()</code>؛ و<code class="text-gold-300" dir="ltr">initialValue</code> تغطي فقط ما قبل أول انبعاث.</li>
            </ul>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapLocal" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="global">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الشبكة الأخيرة" heading="ErrorHandler: مكان واحد لكل ما مرّ">
            <p class="mt-2 text-sm text-stone-400">
              Angular يعطي كل خطأ غير ملتقط لخدمة اسمها
              <code class="text-gold-300" dir="ltr">ErrorHandler</code>.
              افتراضيًا تطبع للطرفية فقط.
              يمكنك استبدالها بصنفك، لإرسال الأخطاء لخدمة سجل، أو إظهار toast، أو الاثنين.
              هذا التطبيق يفعّل أيضًا
              <code class="text-gold-300" dir="ltr">provideBrowserGlobalErrorListeners()</code>،
              فيرسل الأخطاء خارج Angular إلى المكان نفسه.
            </p>
            <pre class="mt-3" [appCode]="handlerCodeAr"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="شاهده" heading="أطعم الـ handler بعض الأخطاء">
            <p class="mt-2 text-sm text-stone-400">
              هذه الصفحة تستخدم معالجًا صغيرًا خاصًا بها (فلا يُسجَّل شيء حقًا). كل زر يرمي خطأ ويمرّره، كما يفعل Angular مع خطأ غير ملتقط.
            </p>
            <div class="mt-3 flex flex-wrap gap-2">
              <button type="button" (click)="boom('Cannot read the user name')" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-100 hover:bg-stone-800">{{ ui.breakSomething }}</button>
              <button type="button" (click)="boom('Payment failed: card declined')" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-100 hover:bg-stone-800">{{ ui.anotherError }}</button>
              <button type="button" (click)="handler.log.set([])" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-100 hover:bg-stone-800">{{ ui.clear }}</button>
            </div>
            <ol class="mt-3 min-h-16 space-y-1 rounded-xl bg-stone-950 p-3 font-mono text-xs text-stone-300" aria-live="polite" [attr.aria-label]="ui.errorsAria" dir="ltr">
              @for (line of handler.log(); track $index) { <li>{{ line }}</li> } @empty { <li class="text-stone-500">{{ ui.noErrors }}</li> }
            </ol>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="رتّب الخطوات" heading="خطأ غير ملتقط في معالج نقر">
            <app-order-steps
              [steps]="globalSteps"
              explanation="لا شيء يلتقط الخطأ قرب النقر، فيلتقطه Angular، ويعطيه لـ ErrorHandler، وتستمر بقية الصفحة."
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


          <app-lesson-card class="mt-5" label="التسجيل" heading="استبدل ErrorHandler تحت رمزه">
            <p class="mt-2 text-sm text-stone-400">
              يطلب Angular رمز
              <code class="text-gold-300" dir="ltr">ErrorHandler</code>،
              فسجّل صنفك بـ
              <code class="text-gold-300" dir="ltr">{{ '{' }} provide: ErrorHandler, useClass: MyHandler {{ '}' }}</code>.
              وإدراج الصنف وحده تحت
              <code class="text-gold-300" dir="ltr">providers</code>
              يترك معالج Angular نفسه في مكانه.
            </p>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapGlobal" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="ui">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="جرّب" heading="تحميل، خطأ مع إعادة محاولة، ثم بيانات">
            <p class="mt-2 text-sm text-stone-400">أوقف الخادم، اضغط تحميل، ثم شغّله واضغط «أعد المحاولة».</p>
            <div class="mt-3 flex flex-wrap items-center gap-3">
              <label class="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-stone-200">
                <input type="checkbox" [checked]="serverDown()" (change)="serverDown.set($any($event.target).checked)" class="h-4 w-4 accent-[rgb(var(--gold-400))]" />
                {{ ui.serverDown }}
              </label>
              <button type="button" (click)="fetchList()" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">{{ ui.loadList }}</button>
            </div>
            <div class="mt-4 min-h-24 rounded-xl border border-stone-700 bg-stone-900 p-4" aria-live="polite">
              @switch (listState()) {
                @case ('loading') { <p class="text-sm text-stone-300">{{ ui.loadingList }}</p> }
                @case ('error') {
                  <div role="alert">
                    <p class="font-semibold text-rose-200">{{ ui.couldNotLoad }}</p>
                    <p class="mt-1 text-sm text-stone-400">تحقّق من اتصالك. {{ ui.nothingLost }}</p>
                    <button type="button" (click)="fetchList()" class="mt-3 min-h-11 rounded-xl border border-rose-400/60 px-4 text-sm font-semibold text-rose-200 hover:bg-stone-800">{{ ui.retry }}</button>
                  </div>
                }
                @case ('data') {
                  <ul class="list-disc space-y-1 ps-5 text-sm text-stone-200">
                    <li><bdi lang="en">Spirited Away</bdi></li>
                    <li><bdi lang="en">My Neighbor Totoro</bdi></li>
                    <li><bdi lang="en">Castle in the Sky</bdi></li>
                  </ul>
                }
                @default { <p class="text-sm text-stone-500">{{ ui.pressLoad }}</p> }
              }
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="رسالة خطأ جيدة" heading="قل ماذا حدث، ماذا يعني، ماذا تفعل">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">ماذا:</strong> «تعذّر تحميل قائمتك.»</li>
              <li><strong class="text-stone-100">اطمئن:</strong> «لم يُفقد شيء.»</li>
              <li><strong class="text-stone-100">ماذا بعد:</strong> زر إعادة محاولة، أو رابط للرجوع.</li>
              <li>
                لا تعرض نصًا تقنيًا خامًا، وأعلنه لقارئات الشاشة بـ
                <code class="text-gold-300" dir="ltr">role="alert"</code>.
              </li>
            </ul>
          </app-lesson-card>

          <app-common-mistake
            class="mt-5"
            title="عرض الخطأ الخام للمستخدم"
            [wrong]="mistakeRawWrong"
            [right]="mistakeRawRightAr"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            نص تقني مثل «HttpErrorResponse 0 Unknown Error» لا يعني شيئًا للمستخدم وقد يسرّب تفاصيل. سجّل الخطأ التقني، وأظهر رسالة ودّية.
          </app-common-mistake>


          <app-lesson-card class="mt-5" label="أخطاء resource" heading="افحص status قبل قراءة value()">
            <p class="mt-2 text-sm text-stone-400">
              حين يفشل محمّل
              <code class="text-gold-300" dir="ltr">resource</code>،
              تكون
              <code class="text-gold-300" dir="ltr">status()</code>
              هي
              <code class="text-gold-300" dir="ltr">'error'</code>
              وترمى
              <code class="text-gold-300" dir="ltr">value()</code>،
              حتى لو نجح تحميل سابق.
              افحص
              <code class="text-gold-300" dir="ltr">status()</code>
              أو
              <code class="text-gold-300" dir="ltr">hasValue()</code>
              أو
              <code class="text-gold-300" dir="ltr">error()</code>
              أولًا.
              و<code class="text-gold-300" dir="ltr">HttpErrorResponse</code>
              بحالة
              <code class="text-gold-300" dir="ltr">0</code>
              تعني أن المتصفح لم يحصل على جواب HTTP (انقطاع شبكة، أو CORS محظور)، لا رد 200 فارغ.
            </p>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapUi" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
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
export class ErrorHandlingArComponent extends ErrorHandlingComponent {
  protected readonly ui = UI;

  protected readonly strategiesAr: { id: 'none' | 'fallback' | 'retry'; label: string }[] = [
    { id: 'none', label: 'بلا معالجة' },
    { id: 'fallback', label: 'catchError مع بديل' },
    { id: 'retry', label: 'أعد المحاولة، ثم أظهر خطأ' },
  ];

  /** Avoid i18n-namespace false positives (`user.*`, `toast.*`, …) in visible code. */
  protected readonly tryCatchCodeAr = `try {
  const data = await this.api.loadProfile(id);
  this.profile.set(data);
} catch (error) {
  this.notice.set('تعذّر تحميل ذلك الملف الشخصي.');   // recover or tell the user
  this.errors.report(error);                           // and let someone know
}`;

  protected readonly handlerCodeAr = `@Injectable()
export class AppErrorHandler implements ErrorHandler {
  handleError(error: unknown) {
    this.logger.send(error);                 // keep a record
    this.notify.show('Something went wrong.'); // and tell the user
  }
}

// app.config.ts
providers: [
  provideBrowserGlobalErrorListeners(),
  { provide: ErrorHandler, useClass: AppErrorHandler },
]`;

  protected readonly mistakeSwallowRightAr = `try { this.save(); } catch (error) {
  this.notice.set('تعذّر الحفظ. حاول مرة أخرى.');
  this.errors.report(error);
}`;

  protected readonly mistakeRawRightAr = `<p role="alert">تعذّر تحميل قائمتك. حاول مرة أخرى.</p>`;

  protected outcomeAr(): string {
    switch (this.loadState()) {
      case 'loading':
        return 'جارٍ التحميل…';
      case 'data':
        return 'عرض بيانات محفوظة من الزيارة الأخيرة. تعذّر الوصول إلى الخادم.';
      case 'error':
        return this.strategy() === 'none'
          ? 'خطأ غير ملتقط. الصفحة تبقى على «جارٍ التحميل…» للأبد في تطبيق حقيقي.'
          : 'تعذّر الوصول إلى الخادم بعد 3 محاولات. حاول لاحقًا.';
      default:
        return 'اضغط «حمّل البيانات».';
    }
  }

  protected override readonly swallowChallenge: PredictChallenge = {
    question: 'يفشل طلب والكود هو this.http.get(url).subscribe(data => show(data)). ماذا يرى المستخدم؟',
    options: [
      { id: 'a', text: 'رسالة خطأ واضحة' },
      { id: 'b', text: 'لا شيء يتغيّر، وقد تبدو الصفحة عالقة' },
      { id: 'c', text: 'Angular يعيد المحاولة' },
      { id: 'd', text: 'التطبيق يعيد التشغيل' },
    ],
    correct: 'b',
    explanation: 'بلا معالج خطأ على الاشتراك، لا يعرف Angular ماذا يعرض. حالة التحميل لا تنتهي، والفشل يصل للطرفية فقط.',
  };

  protected override readonly globalSteps = [
    'المستخدم ينقر زرًا',
    'المعالج يرمي خطأ',
    'لا شيء قرب النقر يلتقطه',
    'Angular يمرّر الخطأ إلى ErrorHandler',
    'الصفحة تستمر والمعالج يسجّله',
  ];

  protected override readonly recapWhy = [
    'لا تستطيع منع الأخطاء، لكنك تقرّر ماذا يحدث بعدها.',
    'التقط قرب السبب، أظهر حالة واضحة، وأبقِ شبكة عامة.',
    'لا تترك المستخدم يخمن.',
  ];
  protected override readonly recapLocal = [
    'try/catch يغطي كودًا يعمل الآن، بما فيه await.',
    'ضع retry قبل catchError حين تريد محاولات أكثر؛ وtoSignal تعيد الرمي حتى يتعافى الأنبوب.',
    'لا تلتقط خطأ وتفعل لا شيء.',
  ];
  protected override readonly recapGlobal = [
    'ErrorHandler يستلم كل خطأ غير ملتقط.',
    'سجّل بـ { provide: ErrorHandler, useClass } ليجد Angular صنفك.',
    'provideBrowserGlobalErrorListeners() يرسل أخطاء خارج Angular إلى المكان نفسه.',
  ];
  protected override readonly recapUi = [
    'أظهر حالات التحميل والخطأ والبيانات لكل طلب.',
    'لـ resource فاشل افحص status() قبل value()؛ والحالة 0 تعني بلا جواب HTTP.',
    'استخدم role="alert" حتى تعلن قارئات الشاشة الخطأ.',
    'الرسالة الجيدة تقول ماذا حدث، تطمئن، وتعرض خطوة تالية.',
  ];

  protected override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'أين تلتقط خطأ من Observable؟',
      answer: 'داخل الـ pipe بـ catchError، قرب الطلب، حتى تستطيع الاستعادة أو تحويله إلى حالة ودّية.',
    },
    {
      question: 'ماذا يفعل ErrorHandler؟',
      answer: 'يستلم كل خطأ لم يلتقطه شيء آخر. افتراضيًا يسجّل للطرفية؛ يمكنك استبداله للتسجيل عن بُعد وإشعار المستخدم.',
    },
    {
      question: 'لماذا كتلة catch فارغة خطأ؟',
      answer: 'تخفي الفشل عن المستخدم وعنك، فتبقى المشاكل مجهولة وغير مصلحة.',
    },
  ];
}
