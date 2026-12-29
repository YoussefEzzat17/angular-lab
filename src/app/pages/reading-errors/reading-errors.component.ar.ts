import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';

import { isolateLatin } from '../../core/i18n/bidi';
import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { PredictChallenge, PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import { Candidate, DECODED, Decoded, ErrorPart, FIX_CASES, FixCase, HttpCase, ReadingErrorsComponent } from './reading-errors.component';

/** Keeps code such as NG0304 or inject() in its own order inside Arabic text. Ids, answers and code are left alone. */
const SKIP = new Set(['id', 'correct', 'answer', 'text_en', 'code', 'error', 'message', 'fix', 'title', 'status', 'statusText']);
function iso<T>(value: T): T {
  if (typeof value === 'string') return isolateLatin(value) as T;
  if (Array.isArray(value)) return value.map((v) => iso(v)) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, SKIP.has(k) ? v : iso(v)])) as T;
  }
  return value;
}

const FIX_COPY: Record<string, { options: string[]; why: string }> = {
  ts2551: {
    options: ['أضف خاصية اسمها nmae إلى الواجهة User', 'صحّح الإملاء إلى name', 'أضف // @ts-ignore فوق السطر'],
    why: 'النوع صحيح والخطأ إملائي في الكود. وإضافة الخطأ إلى النوع، أو إخفاء الرسالة، يُبقي الـ bug.',
  },
  ng8001: {
    options: ['أضف OrderCard إلى مصفوفة imports في المكوّن الذي يستخدمه', 'غيّر الـ selector إلى order-card', 'أضف CUSTOM_ELEMENTS_SCHEMA إلى المكوّن'],
    why: 'مكوّن standalone لا يعرف إلا المكوّنات الموجودة في imports الخاصة به. أما الـ schema فيُسكت الخطأ ويترك وسمًا فارغًا في الصفحة.',
  },
  ng8004: {
    options: ['اكتب pipe عملة خاصًا بك', 'احذف الـ pipe ونسّق الرقم بيدك', 'استورد CurrencyPipe من @angular/common في المكوّن'],
    why: 'الـ pipe موجود، والمكوّن فقط لم يستورده. وتُستورد الـ pipes كما تُستورد المكوّنات.',
  },
  ts2322: {
    options: ['غيّر القيمة إلى الرقم 0', 'غيّر النوع إلى any', 'أعد تشغيل ng serve'],
    why: 'القيمة لا تطابق النوع الذي أعلنته. أصلح القيمة (أو النوع إن كان هو الخطأ). أما any فيخفي المشكلة فقط.',
  },
};

const DECODED_COPY: Record<string, { means: string; look: string }> = {
  injector: {
    means: 'طلب شيءٌ BookApi، بـ inject() أو عبر constructor، ولا شيء يوفّره.',
    look: 'decorator ‏@Injectable في BookApi، وفي providers التطبيق أو المكوّن. وتقول الرسالة أي injector بحث.',
  },
  undefined: {
    means: 'قرأ الكود .name من شيء قيمته undefined، وغالبًا بيانات لم تصل بعد.',
    look: 'الملف والسطر في أول سطر يبدأ بـ "at": هنا قالب UserCard.',
  },
  changed: {
    means: 'تغيّرت قيمة معروضة في القالب بينما كان Angular ما زال يفحصها، مثلًا ضُبطت في ngAfterViewInit. ولا يُبلَّغ عنها إلا في وضع التطوير.',
    look: 'الكود الذي يضبط تلك القيمة بعد إنشاء العرض: الـ lifecycle hooks والمكوّنات الأبناء.',
  },
  route: {
    means: 'انتقل التطبيق إلى عنوان لا يطابقه أي route.',
    look: 'الرابط أو استدعاء navigate() الذي ذهب إلى هناك، والمسارات في app.routes.ts.',
  },
  element: {
    means: 'المشكلة نفسها التي يعطيها NG8001، لكن اكتُشفت في المتصفح لا أثناء البناء. وتعرض الصفحة وسمًا فارغًا مكان البطاقة.',
    look: 'مصفوفة imports في المكوّن المذكور في الرسالة: OrderPage.',
  },
};

/** The text of each part stays as the terminal prints it. */
const PARTS_TEXT: Record<string, string> = {
  source: '[ERROR] … [plugin angular-compiler]',
  code: 'TS2551',
  message: "Property 'titel' does not exist on type 'Order'.",
  hint: "Did you mean 'title'?",
  location: 'src/app/order-card.ts:14:22',
  frame: '14 │     return this.order.titel;\n   ╵                       ~~~~~',
};

/** Words used by the demos and by the shared lesson widgets in this Arabic lesson. */
const UI = {
  right: '✓ نعم.',
  wrong: '✕ ليس هذا.',
  startAgain: 'ابدأ من جديد',
  means: 'ماذا يعني',
  look: 'أين تبحث',
  fix: 'إصلاح معتاد',
  checkReview: 'تحقّق من مراجعتي',
  foundSuffix: 'مشكلة حقيقية وُجدت',
  falseAlarms: 'إنذار كاذب',
  problem: 'مشكلة:',
  fine: 'سليم:',
  errorsLink: 'كل صفحات الأخطاء',
  errorsPath: '/ar/errors',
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
} as const;

/**
 * Arabic body for Reading Error Messages. Logic and demos come from the English component; only copy and the template
 * are overridden. The errors themselves stay in English, because that is what the terminal and the console print.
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
    PageHeaderComponent,
    PredictOutputComponent,
    RecapComponent,
    RouterLink,
  ],
  template: `
    <app-lesson-player [topicId]="'reading-errors'" [section]="section()">
      <!-- ── تشريح الخطأ ── -->
      <ng-template appLessonSection="anatomy">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="قراءة رسائل الأخطاء" illustration="reading-errors">
            يرى كل مطوّر نصًا أحمر مرات كثيرة في اليوم. ورسالة الخطأ ليست حكمًا عليك، بل ملاحظة من الـ compiler أو المتصفح تخبرك <em>ماذا</em> حدث و<em>أين</em>. يعلّمك هذا الدرس كيف تقرؤها.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · الفكرة" heading="الخطأ مجموعة أدلة">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              لأغلب الأخطاء الأجزاء نفسها: من يشتكي، وكود تبحث عنه، وجملة عن المشكلة، والملف والسطر حيث وُجدت. اقرأها بهذا الترتيب، وكثيرًا ما تجد الإصلاح داخل الرسالة نفسها.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="فكّك خطأً">
            <p class="mt-2 text-sm text-stone-400">هذا ما يطبعه ng serve بسبب خطأ إملائي. اختر كل جزء لترى ماذا يخبرك. (تبقى رسالة الخطأ بالإنجليزية، لأن هذا ما تطبعه الطرفية فعلًا.)</p>
            <pre class="mt-3" [appCode]="sample" data-lang="shell" data-file="Terminal" dir="ltr"></pre>
            <div class="mt-3 flex flex-wrap gap-2" role="group" aria-label="الأجزاء">
              @for (part of parts; track part.id) {
                <button type="button" (click)="partId.set(part.id)" [attr.aria-pressed]="partId() === part.id" [attr.data-part]="part.id"
                  class="min-h-11 rounded-xl border px-3 text-sm font-semibold hover:bg-stone-800"
                  [class]="partId() === part.id ? 'border-gold-400 text-gold-300' : 'border-stone-600 text-stone-200'">{{ part.label }}</button>
              }
            </div>
            <div class="mt-4 rounded-xl border border-stone-700 p-3" aria-live="polite" data-testid="part-explain">
              <code class="block whitespace-pre-wrap break-words font-mono text-xs text-gold-300" lang="en" dir="ltr" data-testid="part-text">{{ part().text }}</code>
              <p class="mt-2 text-sm text-stone-300">{{ part().explain }}</p>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="القاعدة" heading="اقرأ الخطأ الأول أولًا">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              خطأ واحد يسبب أخطاء كثيرة غالبًا: import ناقص يكسر كل سطر يستخدمه. اصعد إلى الخطأ الأول، وأصلحه، واحفظ. وعادة يختفي نصف الباقي معه.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="اثنا عشر سطرًا أحمر">
            <app-predict-output
              [challenge]="firstChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapAnatomy" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <!-- ── أخطاء البناء ── -->
      <ng-template appLessonSection="compile">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="قبل أن يعمل" heading="أخطاء البناء تمنع التطبيق من البدء">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              يفحص ng serve وng build كودك قبل أن يعمل أي شيء. وتظهر أخطاؤهما في الطرفية، ويعرضها ng serve أيضًا فوق الصفحة. والكود الذي يبدأ بـ
              <code class="text-gold-300" dir="ltr">TS</code>
              يأتي من TypeScript، والذي يبدأ بـ
              <code class="text-gold-300" dir="ltr">NG8</code>
              يأتي من الـ template compiler في Angular.
            </p>
            <div class="mt-3 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">الكود</th><th class="px-4 py-2 font-semibold">ماذا يقول</th><th class="px-4 py-2 font-semibold">الإصلاح المعتاد</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of buildCodes; track row.code) {
                    <tr>
                      <td class="whitespace-nowrap px-4 py-2 font-semibold text-gold-300" lang="en" dir="ltr">{{ row.code }}</td>
                      <td class="px-4 py-2">{{ row.says }}</td>
                      <td class="px-4 py-2">{{ row.fix }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="المشكلة نفسها بكود آخر" heading="NG8 في البناء، و NG03 في المتصفح">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              حين تُترجم القوالب داخل المتصفح، كما في محرر هذا الموقع، لا يوجد template compiler يوقف البناء. فتظهر المشكلات نفسها في الـ console بأكواد أخرى:
              <code class="text-gold-300" dir="ltr">NG0304</code>
              لعنصر غير معروف، و
              <code class="text-gold-300" dir="ltr">NG0303</code>
              لخاصية غير معروفة، و
              <code class="text-gold-300" dir="ltr">NG0302</code>
              لـ pipe ناقص. والكلمات واحدة، فالإصلاح واحد أيضًا.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="اقرأه ثم أصلحه">
            <p class="mt-2 text-sm text-stone-400">لكل خطأ إصلاح جيد واحد. أما الباقي فيُخفي الخطأ أو يتجاوزه ويُبقي الـ bug.</p>
            <ul class="mt-4 space-y-4">
              @for (c of fixCases; track c.id) {
                <li class="rounded-xl border border-stone-800 p-3" [attr.data-case]="c.id">
                  <pre [appCode]="c.error" data-lang="shell" data-file="Terminal" dir="ltr"></pre>
                  <div class="mt-2 flex flex-col gap-2" role="group" [attr.aria-label]="c.id">
                    @for (o of c.options; track o.id) {
                      <button type="button" (click)="pickFix(c.id, o.id)" [attr.aria-pressed]="fixPicks()[c.id] === o.id" [attr.data-option]="o.id"
                        class="min-h-11 rounded-xl border px-3 py-2 text-start text-sm font-semibold hover:bg-stone-800"
                        [class]="fixPicks()[c.id] === o.id ? 'border-gold-400 text-gold-300' : 'border-stone-600 text-stone-200'">{{ o.text }}</button>
                    }
                  </div>
                  <p class="mt-2 text-sm" aria-live="polite" [attr.data-result]="fixResult(c)">
                    @if (fixPicks()[c.id]; as chosen) {
                      @if (chosen === c.answer) {
                        <span class="font-semibold text-emerald-400">{{ ui.right }}</span>
                      } @else {
                        <span class="font-semibold text-rose-300">{{ ui.wrong }}</span>
                      }
                      <span class="text-stone-400"> {{ c.why }}</span>
                    }
                  </p>
                </li>
              }
            </ul>
            <div class="mt-4 flex flex-wrap items-center gap-3">
              <span class="text-sm text-stone-300" data-testid="fix-score">{{ fixScoreText() }}</span>
              <button type="button" (click)="fixPicks.set({})" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">{{ ui.startAgain }}</button>
            </div>
          </app-lesson-card>

          <app-common-mistake class="mt-5" title="إسكات الخطأ بدل إصلاحه" [wrong]="silenceWrong" [right]="silenceRight" [eyebrow]="ui.mistakeEyebrow" [avoidLabel]="ui.avoid" [doThisLabel]="ui.doThis" [ariaPrefix]="ui.mistakeAria">
            <code class="text-gold-300" dir="ltr">any</code>
            و
            <code class="text-gold-300" dir="ltr">// &#64;ts-ignore</code>
            و
            <code class="text-gold-300" dir="ltr">CUSTOM_ELEMENTS_SCHEMA</code>
            تُخفي النص الأحمر، ويبقى الـ bug. وكانت رسالة الخطأ أرخص لحظة لاكتشافه.
          </app-common-mistake>

          <app-recap class="mt-5" [items]="recapBuild" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <!-- ── أخطاء التشغيل ── -->
      <ng-template appLessonSection="runtime">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="أثناء التشغيل" heading="أخطاء التشغيل تعيش في الـ console">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              بعض الأخطاء لا تظهر إلا حين يعمل الكود: بيانات لم تصل بعد، أو خدمة لا يوفّرها أحد، أو route غير موجود. افتح أدوات المطوّر في المتصفح (F12، أو Cmd+Option+I على Mac) وانظر في تبويب Console. ويطبعها Angular وأمامها
              <code class="text-gold-300" dir="ltr">ERROR</code>.
            </p>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              لكل خطأ في Angular له كود صفحته الخاصة على
              <code class="text-gold-300" dir="ltr">angular.dev/errors</code>،
              مثل
              <code class="text-gold-300" dir="ltr">angular.dev/errors/NG0100</code>،
              وفيها الأسباب الشائعة والإصلاحات.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="مفكّك الأخطاء">
            <p class="mt-2 text-sm text-stone-400">اختر خطأً ستقابله. ويخبرك المفكّك ماذا يعني، وأين تبحث، وإصلاحًا معتادًا.</p>
            <div class="mt-3 flex flex-wrap gap-2" role="group" aria-label="الأخطاء">
              @for (d of decoded; track d.id) {
                <button type="button" (click)="decodedId.set(d.id)" [attr.aria-pressed]="decodedId() === d.id" [attr.data-error]="d.id"
                  class="min-h-11 rounded-xl border px-3 text-sm font-semibold hover:bg-stone-800"
                  [class]="decodedId() === d.id ? 'border-gold-400 text-gold-300' : 'border-stone-600 text-stone-200'"><span lang="en" dir="ltr">{{ d.title }}</span></button>
              }
            </div>
            <pre class="mt-4" [appCode]="current().message" data-lang="shell" data-file="Console" data-testid="decoder-message" dir="ltr"></pre>
            <div class="mt-3 grid gap-3 md:grid-cols-2" aria-live="polite">
              <div class="rounded-xl border border-stone-700 p-3">
                <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ ui.means }}</p>
                <p class="mt-2 text-sm text-stone-300" data-testid="decoder-means">{{ current().means }}</p>
                <p class="mt-3 text-xs font-bold uppercase tracking-widest text-gold-400">{{ ui.look }}</p>
                <p class="mt-2 text-sm text-stone-300">{{ current().look }}</p>
              </div>
              <div>
                <p class="text-xs font-bold uppercase tracking-widest text-emerald-400">{{ ui.fix }}</p>
                <pre class="mt-2" [appCode]="current().fix" data-file="fix.ts" data-testid="decoder-fix" dir="ltr"></pre>
              </div>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="الـ stack" heading="اقرأ الـ stack من الأعلى، وابحث عن ملفاتك">
            <pre class="mt-3" [appCode]="stackSample" data-lang="shell" data-file="Console" dir="ltr"></pre>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              الأسطر تحت الرسالة هي الـ <em>stack</em>: سلسلة الاستدعاءات التي أدت إلى الخطأ، الأحدث أولًا. تجاوز أسطر Angular والمكتبات الأخرى، وتوقف عند أول سطر يذكر ملفًا من ملفاتك. هناك تبحث.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="اختفى في الإنتاج؟">
            <app-predict-output
              [challenge]="devModeChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapRuntime" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <!-- ── أخطاء HTTP ── -->
      <ng-template appLessonSection="http">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الرد" heading="خطأ HTTP يحمل status">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              حين يفشل طلب يعطيك HttpClient كائن
              <code class="text-gold-300" dir="ltr">HttpErrorResponse</code>.
              وأهم حقل فيه
              <code class="text-gold-300" dir="ltr">status</code>:
              يخبرك هل المشكلة عندك، أم عند الخادم، أم بينكما.
            </p>
            <pre class="mt-3" [appCode]="httpFields" data-file="HttpErrorResponse" dir="ltr"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="ماذا يقول الـ status؟">
            <p class="mt-2 text-sm text-stone-400">اختر status. وترى الرسالة التي يطبعها Angular، وما تعنيه، ومن يصلحها عادة.</p>
            <div class="mt-3 flex flex-wrap gap-2" role="group" aria-label="الحالات">
              @for (h of httpCases; track h.status) {
                <button type="button" (click)="status.set(h.status)" [attr.aria-pressed]="status() === h.status" [attr.data-status]="h.status"
                  class="min-h-11 min-w-14 rounded-xl border px-3 text-sm font-semibold hover:bg-stone-800"
                  [class]="status() === h.status ? 'border-gold-400 text-gold-300' : 'border-stone-600 text-stone-200'">{{ h.status }}</button>
              }
            </div>
            <pre class="mt-4" [appCode]="httpLog()" data-lang="shell" data-file="Console" data-testid="http-message" dir="ltr"></pre>
            <div class="mt-3 rounded-xl border border-stone-700 p-3" aria-live="polite">
              <p class="text-sm text-stone-300" data-testid="http-means">{{ httpCase().means }}</p>
              <p class="mt-2 text-sm font-semibold text-gold-300" data-testid="http-side">{{ httpCase().side }}</p>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="تبويب Network" heading="شاهد الطلب نفسه">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              في أدوات المطوّر يعرض تبويب Network كل طلب. اضغط الطلب الأحمر لترى العنوان الذي ذهب إليه، وما أُرسل، وبماذا أجاب الخادم. وكثيرًا ما يشرح رد الخادم خطأ 400 أو 500 بكلمات واضحة.
            </p>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              الرسالة التي تذكر
              <code class="text-gold-300" dir="ltr">CORS</code>
              تأتي من المتصفح لا من Angular: لم يسمح الخادم بعنوان موقعك. وتُصلح على الخادم، ويظهر الطلب في كودك بـ status يساوي 0.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="status يساوي 0">
            <app-predict-output
              [challenge]="zeroChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapHttp" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <!-- ── الطريقة ── -->
      <ng-template appLessonSection="method">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الروتين" heading="الخطوات نفسها لأي خطأ">
            <ol class="mt-3 list-decimal space-y-2 ps-5 text-sm text-stone-300">
              @for (step of steps; track step) {
                <li>{{ step }}</li>
              }
            </ol>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="طلب المساعدة" heading="سؤال يجد إجابة جيدة">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              @for (tip of helpTips; track tip) {
                <li>{{ tip }}</li>
              }
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="مراجعة" heading="جد المشكلات في هذه الطريقة">
            <p class="mt-2 text-sm text-stone-400">زميل عالق أمام خطأ. علّم العادات التي هي مشكلة حقيقية. وبعضها سليم.</p>
            <ul class="mt-3 space-y-2">
              @for (c of candidates; track c.id) {
                <li>
                  <label class="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-stone-800 p-3 text-sm text-stone-300 hover:bg-stone-800">
                    <input type="checkbox" class="mt-1" [checked]="ticked().has(c.id)" (change)="toggle(c.id)" [attr.data-candidate]="c.id" />
                    <span>{{ c.text }}</span>
                  </label>
                </li>
              }
            </ul>
            <div class="mt-3 flex flex-wrap gap-3">
              <button type="button" (click)="checked.set(true)" data-testid="check-review" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">{{ ui.checkReview }}</button>
              <button type="button" (click)="reset()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">{{ ui.startAgain }}</button>
            </div>
            @if (checked()) {
              <div class="mt-4 space-y-2 text-sm" aria-live="polite" data-testid="review-result">
                <p class="font-semibold text-stone-100">{{ score().found }} / {{ score().total }} {{ ui.foundSuffix }}@if (score().falseAlarms) { · {{ score().falseAlarms }} {{ ui.falseAlarms }} }</p>
                @for (c of candidates; track c.id) {
                  <p class="text-stone-400">
                    <strong [class]="c.real ? 'text-rose-300' : 'text-emerald-400'">{{ c.real ? ui.problem : ui.fine }}</strong> {{ c.text }} {{ c.why }}
                  </p>
                }
              </div>
            }
          </app-lesson-card>

          <a [routerLink]="ui.errorsPath" class="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-gold-300 hover:underline" data-testid="all-error-pages">{{ ui.errorsLink }}</a>

          <app-recap class="mt-5" [items]="recapMethod" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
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
export class ReadingErrorsArComponent extends ReadingErrorsComponent {
  protected override readonly ui = UI;

  protected override readonly parts: ErrorPart[] = iso([
    { id: 'source', label: 'من يشتكي', text: '[ERROR] … [plugin angular-compiler]', explain: 'وجده البناء قبل أن يعمل التطبيق. وتعني angular-compiler أنه جاء من ترجمة كود TypeScript والقوالب.' },
    { id: 'code', label: 'الكود', text: 'TS2551', explain: 'تعني TS أنه من TypeScript. ابحث عن الكود، أو افتح angular.dev/errors لأكواد NG، لترى الأسباب المعتادة.' },
    { id: 'message', label: 'الرسالة', text: "Property 'titel' does not exist on type 'Order'.", explain: 'المشكلة في جملة واحدة: طلبت من Order الخاصية titel، ولا يملك Order خاصية بهذا الاسم.' },
    { id: 'hint', label: 'التلميح', text: "Did you mean 'title'?", explain: 'كثير من الأخطاء يقترح الإصلاح. وهنا هو خطأ إملائي، والاسم الصحيح مكتوب أمامك.' },
    { id: 'location', label: 'المكان', text: 'src/app/order-card.ts:14:22', explain: 'الملف، والسطر 14، والعمود 22. وفي أغلب المحررات تستطيع الضغط عليه، أو ضغط Cmd+P (أو Ctrl+P) ولصقه.' },
    { id: 'frame', label: 'إطار الكود', text: '14 │     return this.order.titel;\n   ╵                       ~~~~~', explain: 'السطر نفسه، وتحت الكلمة المقصودة خط.' },
  ]).map((p) => ({ ...p, text: PARTS_TEXT[p.id] ?? p.text }));

  protected override readonly buildCodes = iso([
    { code: 'TS2551', says: 'الخاصية x غير موجودة على النوع Y. هل تقصد z؟', fix: 'خطأ إملائي: استخدم الاسم الذي يقترحه.' },
    { code: 'TS2339', says: 'الخاصية x غير موجودة على النوع Y', fix: 'خاصية لا يملكها النوع، ولا اسم قريبًا منها.' },
    { code: 'TS2322', says: 'لا يمكن إسناد النوع A إلى النوع B', fix: 'القيمة والنوع المعلن مختلفان. أصلح الخاطئ منهما.' },
    { code: 'TS2304', says: 'لا يجد الاسم x', fix: 'import ناقص، أو خطأ إملائي في الاسم.' },
    { code: 'TS2345', says: 'معامل من النوع A لا يناسب parameter من النوع B', fix: 'تمرّر إلى دالة قيمة من نوع خاطئ.' },
    { code: 'NG8001', says: 'x ليس عنصرًا معروفًا', fix: 'أضف المكوّن إلى imports هذا المكوّن.' },
    { code: 'NG8002', says: 'لا يمكن الربط بـ x لأنها ليست خاصية معروفة لـ y', fix: 'خطأ إملائي في اسم الـ input، أو المكوّن (أو الـ directive) غير مستورد.' },
    { code: 'NG8004', says: 'لا يوجد pipe بالاسم x', fix: 'استورد الـ pipe في imports المكوّن.' },
  ]);

  protected override readonly fixCases: FixCase[] = FIX_CASES.map((c) => ({
    ...c,
    options: c.options.map((o, i) => ({ ...o, text: isolateLatin(FIX_COPY[c.id]?.options[i] ?? o.text) })),
    why: isolateLatin(FIX_COPY[c.id]?.why ?? c.why),
  }));
  protected override readonly fixScoreText = computed(() => `${this.fixRight()} / ${this.fixCases.length} صحيحة`);

  protected override readonly decoded: Decoded[] = DECODED.map((d) => ({ ...d, ...iso(DECODED_COPY[d.id]) }));

  protected override readonly httpCases: HttpCase[] = iso([
    { status: 0, statusText: 'Unknown Error', means: 'لم يصل أي رد: الخادم متوقف، أو العنوان خاطئ، أو أنت غير متصل، أو حجبه المتصفح (CORS).', side: 'افحص الخادم والعنوان أولًا. وCORS يُصلح على الخادم.' },
    { status: 400, statusText: 'Bad Request', means: 'لم يقبل الخادم ما أرسلته: حقل ناقص، أو صيغة خاطئة.', side: 'عادة كودك: قارن ما ترسله بما يتوقعه الـ API.' },
    { status: 401, statusText: 'Unauthorized', means: 'لا يعرف الخادم من أنت: لم تسجّل الدخول، أو انتهت الجلسة.', side: 'سجّل الدخول من جديد. وفي الكود: أرسل الـ token أو الـ cookie.' },
    { status: 403, statusText: 'Forbidden', means: 'يعرف الخادم من أنت، وغير مسموح لك بهذا.', side: 'الصلاحيات على الخادم، أو الحساب الخطأ.' },
    { status: 404, statusText: 'Not Found', means: 'لا شيء على هذا العنوان: خطأ إملائي في الـ URL، أو العنصر غير موجود.', side: 'افحص الـ URL في تبويب Network أولًا.' },
    { status: 500, statusText: 'Internal Server Error', means: 'فشل الخادم أثناء معالجة الطلب.', side: 'جهة الخادم: سجلاته تقول السبب.' },
  ]);

  protected override readonly steps = iso([
    'اقرأ الخطأ الأول كله، ببطء، ومعه التلميح.',
    'اذهب إلى الملف والسطر المذكورين. ولخطأ التشغيل: أول سطر في الـ stack من ملفاتك.',
    'اجعله يحدث مرة أخرى عمدًا، لتعرف متى يُصلح.',
    'غيّر شيئًا واحدًا كل مرة، وتحقق بعد كل تغيير.',
    'إن كان الكود جديدًا عليك فابحث عنه: angular.dev/errors لأكواد NG، وكود TS لـ TypeScript.',
    'ما زلت عالقًا بعد مدة؟ اطلب المساعدة، بالتفاصيل التالية.',
  ]);

  protected override readonly helpTips = iso([
    'الصق الخطأ كاملًا كنص، لا صورة للشاشة.',
    'قل ماذا فعلت، وماذا توقعت، وماذا حدث بدلًا من ذلك.',
    'شارك أصغر جزء من الكود ما زال يُظهر الخطأ.',
    'قل ما الذي جربته من قبل.',
  ]);

  protected override readonly candidates: Candidate[] = iso([
    { id: 'last', real: true, text: 'يبدأ بآخر خطأ في الطرفية، لأنه الأحدث.', why: 'الخطأ الأول كثيرًا ما يكون سبب الباقي. أصلحه أولًا.' },
    { id: 'many', real: true, text: 'يغيّر خمسة أشياء معًا ثم يعيد التحميل.', why: 'إن نجح فلن يعرف أي تغيير أصلحه. وإن لم ينجح فلن يعرف أيها كسر أكثر.' },
    { id: 'ignore', real: true, text: 'يضيف // @ts-ignore لينجح البناء.', why: 'يختفي الخطأ ويبقى الـ bug، ولا شيء يحذّره بعد الآن.' },
    { id: 'photo', real: true, text: 'يرسل صورة للشاشة من هاتفه ليطلب المساعدة.', why: 'لا أحد يستطيع نسخها أو البحث فيها أو قراءتها جيدًا. الصق الخطأ كنص.' },
    { id: 'docs', real: false, text: 'يفتح angular.dev/errors/NG0201 لخطأ NG0201.', why: 'تعرض تلك الصفحة الأسباب والإصلاحات المعتادة.' },
    { id: 'repeat', real: false, text: 'يجعل الخطأ يحدث مرة أخرى قبل أن يغيّر شيئًا.', why: 'فيعرف متى يُصلح فعلًا.' },
    { id: 'network', real: false, text: 'يفتح تبويب Network لطلب فشل.', why: 'يُظهر العنوان والـ status ورد الخادم.' },
  ]);

  protected override readonly firstChallenge: PredictChallenge = iso({
    question: 'يطبع ng serve اثني عشر خطأ، وأولها يقول إن الاسم OrderCard غير موجود. من أين تبدأ؟',
    options: [
      { id: 'a', text: 'من الأخير، لأنه الأحدث' },
      { id: 'b', text: 'من الأول: import ناقص قد يسبب كثيرًا من الباقي' },
      { id: 'c', text: 'من الأقصر' },
      { id: 'd', text: 'أعد تشغيل ng serve وتمنَّ الخير' },
    ],
    correct: 'b',
    explanation: 'تأتي الأخطاء في سلاسل غالبًا. كل سطر يستخدم OrderCard يفشل لأن الاسم ناقص، فقد يمسح import واحد أغلب القائمة.',
  });

  protected override readonly devModeChallenge: PredictChallenge = iso({
    question: 'يظهر NG0100 ExpressionChangedAfterItHasBeenCheckedError أثناء ng serve، ولا يظهر في بناء الإنتاج. ماذا يعني هذا؟',
    options: [
      { id: 'a', text: 'اختفى الـ bug في الإنتاج' },
      { id: 'b', text: 'الفحص يعمل في وضع التطوير فقط. وما زالت القيمة تتغير متأخرة في الإنتاج، فقد تعرض الشاشة قيمة قديمة' },
      { id: 'c', text: 'بناء الإنتاج يصلح الكود' },
      { id: 'd', text: 'كان إنذارًا كاذبًا' },
    ],
    correct: 'b',
    explanation: 'يشغّل Angular فحصًا إضافيًا في وضع التطوير ليمسك القيم التي تتغير أثناء الفحص. والإنتاج يتخطى الفحص، لا المشكلة.',
  });

  protected override readonly zeroChallenge: PredictChallenge = iso({
    question: 'فشل طلب بـ status يساوي 0 وstatusText قيمته Unknown Error. ما السبب الأرجح؟',
    options: [
      { id: 'a', text: 'العنصر غير موجود' },
      { id: 'b', text: 'لم تسجّل الدخول' },
      { id: 'c', text: 'لم يصل أي رد إلى التطبيق: الخادم متوقف، أو العنوان خاطئ، أو حجبه CORS' },
      { id: 'd', text: 'تعطّل الخادم أثناء الرد' },
    ],
    correct: 'c',
    explanation: 'الـ status صفر يعني أنه لم يصل أي رد HTTP أصلًا. أما 404 و401 و500 فهي ردود. انظر في تبويب Network وفي الـ console بحثًا عن رسالة CORS.',
  });

  protected override readonly recapAnatomy = iso([
    'للخطأ أجزاء: من يشتكي، وكود، والرسالة، وتلميح غالبًا، والملف والسطر.',
    'اقرأ الخطأ الأول أولًا. فخطأ واحد قد يسبب أخطاء كثيرة.',
    'التلميح والكلمة التي تحتها خط كثيرًا ما يخبرانك بالإصلاح.',
  ]);
  protected override readonly recapBuild = iso([
    'أكواد TS تأتي من TypeScript، وأكواد NG8 من الـ template compiler. وكلاهما يوقف البناء.',
    'في المتصفح تظهر مشكلات القوالب نفسها كـ NG0304 و NG0303 و NG0302.',
    'أصلح السبب. أما any و @ts-ignore والـ schemas فتُخفي الخطأ فقط.',
  ]);
  protected override readonly recapRuntime = iso([
    'تظهر أخطاء التشغيل في تبويب Console من أدوات المطوّر.',
    'يشرح angular.dev/errors كل كود NG.',
    'في الـ stack تجاوز أسطر المكتبات، وتوقف عند أول سطر من ملفاتك.',
  ]);
  protected override readonly recapHttp = iso([
    'يخبرك HttpErrorResponse.status أين المشكلة.',
    '0 يعني لا رد، و4xx عادة طلبك، و5xx الخادم.',
    'يُظهر تبويب Network الطلب والـ status ورسالة الخادم نفسها.',
  ]);
  protected override readonly recapMethod = iso([
    'اقرأ، واذهب إلى السطر، وكرّر الخطأ، وغيّر شيئًا واحدًا، وتحقق.',
    'اطلب المساعدة بالخطأ كاملًا كنص، وبما توقعته، وبمثال صغير.',
  ]);

  protected override readonly checkItems: KnowledgeCheckItem[] = iso([
    { question: 'لماذا تصلح الخطأ الأول قبل الباقي؟', answer: 'كثيرًا ما تنتج الأخطاء اللاحقة عن الأول، مثل كل استخدام لاسم فشل استيراده. فإصلاحه قد يمسح كثيرًا منها مرة واحدة.' },
    { question: 'ماذا يعني عادة الخطأ NG8001 الذي يقول إن app-x ليس عنصرًا معروفًا؟', answer: 'المكوّن صاحب هذا الـ selector غير موجود في imports المكوّن الذي يستخدمه قالبه. أضفه إلى imports ذلك المكوّن.' },
    { question: 'فشل طلب بـ status يساوي 401. ماذا يخبرك هذا؟', answer: 'لا يعرف الخادم من أنت: لم تسجّل الدخول، أو الجلسة أو الـ token ناقص أو منتهٍ.' },
    { question: 'أين تجد معنى كود NG؟', answer: 'على angular.dev/errors متبوعًا بالكود، مثل angular.dev/errors/NG0100.' },
  ]);
}
