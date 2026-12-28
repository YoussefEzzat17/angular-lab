import { ChangeDetectionStrategy, Component } from '@angular/core';

import { CodeBlockDirective } from '../../shared/code-block.directive';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { OrderStepsComponent } from '../../shared/order-steps.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import type { PredictChallenge } from '../../shared/predict-output.component';
import { PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import {
  ChainDemoCopy,
  InterceptorChainDemoComponent,
} from './interceptor-chain-demo.component';
import { InterceptorComponent } from './interceptor.component';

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
  send: '▶ أرسل GET /api/users',
  simulate: 'حاكِ رمزًا منتهيًا (الخادم يرد 401)',
  builds: 'يبني الطلب',
  cloneToken: 'نسخ + إضافة الرمز',
  receives: 'يستلم الطلب',
  handlesError: 'يعالج الخطأ',
  passesThrough: 'يمرّره كما هو',
  console: 'الطرفية',
} as const;

const CHAIN_COPY: ChainDemoCopy = {
  orderAria: 'ترتيب التسجيل',
  serverAria: 'ماذا يفعل الخادم',
  traceAria: 'ما حدث، بالترتيب',
  serverOk: 'الخادم يرد 200',
  serverError: 'الخادم يرد 500',
  authClone: '→ auth: ينسخ الطلب ويضيف Authorization',
  authResponse: '← auth: الرد يعود',
  authError: '← auth: الخطأ يعود',
  logRequest: '→ log: {{method}} {{url}}، رُئي Authorization: {{auth}}',
  logStatus: '← log: الحالة {{status}}',
  errorsPass: '→ errors: يمرّر الطلب',
  errorsCatch: '← errors: يلتقط الفشل ويعيد صياغته',
  friendlyError: 'حدث خطأ، حاول مرة أخرى.',
  serverLine: 'الخادم: يستلمه، Authorization موجود: {{auth}}',
  outcomeOk: 'المكوّن يستلم: {{users}}',
  outcomeError: 'المكوّن يستلم خطأ: "{{message}}"',
};

/**
 * Arabic body for HttpInterceptor. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CodeBlockDirective,
    InterceptorChainDemoComponent,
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
    <app-lesson-player [topicId]="'interceptor'" [section]="section()">
      <ng-template appLessonSection="basics">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-page-header title="HttpInterceptor" illustration="interceptor">
        الـ
        <code class="text-gold-300" dir="ltr">HttpInterceptor</code>
        هو
        <strong class="text-gold-300">دالة واحدة تقف في الوسط</strong>
        — كل طلب يرسله تطبيقك يمر بها في الطريق للخارج، وكل رد يمر بها في الطريق للعودة، قبل أن يراه المكوّن.
      </app-page-header>

      <app-lesson-card class="mt-8" variant="danger" label="المشكلة" heading="نفس الترويسة، منسوخة في كل نداء">
        <p class="mt-2 text-sm text-stone-400">
          بلا interceptor، كل خدمة تتحدث مع الـ API يجب أن تتذكر إضافة الرمز، ومعالجة 401، وتسجيل الفشل.
          انسَ ذلك في مكان واحد من أربعين فينكسر ذلك النداء أو يسرب. الـ interceptor يضع القاعدة في
          <strong class="text-stone-200">مكان واحد</strong>
          يمر به كل طلب.
        </p>
      </app-lesson-card>

      <app-lesson-card class="mt-10" label="1 · ما هو الـ interceptor؟" heading="دالة واحدة تقف في الوسط">
        <div class="mt-4 grid gap-4 sm:grid-cols-2">
          <div class="rounded-xl bg-stone-800 p-4">
            <p class="text-xs font-bold text-gold-300">الطلب — في الطريق للخارج</p>
            <div class="mt-3 flex flex-col items-center gap-1 text-center text-sm">
              <span class="rounded-lg bg-stone-950 px-3 py-1.5 text-stone-200">تطبيق Angular</span>
              <span class="text-gold-400">↓</span>
              <span class="rounded-lg border border-gold-400/50 bg-gold-500/10 px-3 py-1.5 font-semibold text-gold-300">Interceptor</span>
              <span class="text-gold-400">↓</span>
              <span class="rounded-lg bg-stone-950 px-3 py-1.5 text-stone-200">الخادم</span>
            </div>
            <p class="mt-3 text-xs text-stone-500">يمر الطلب عبر الـ interceptor قبل أن يصل إلى الخادم.</p>
          </div>
          <div class="rounded-xl bg-stone-800 p-4">
            <p class="text-xs font-bold text-emerald-300">الرد — في الطريق للعودة</p>
            <div class="mt-3 flex flex-col items-center gap-1 text-center text-sm">
              <span class="rounded-lg bg-stone-950 px-3 py-1.5 text-stone-200">الخادم</span>
              <span class="text-emerald-400">↓</span>
              <span class="rounded-lg border border-emerald-400/50 bg-emerald-500/10 px-3 py-1.5 font-semibold text-emerald-300">Interceptor</span>
              <span class="text-emerald-400">↓</span>
              <span class="rounded-lg bg-stone-950 px-3 py-1.5 text-stone-200">تطبيق Angular</span>
            </div>
            <p class="mt-3 text-xs text-stone-500">الرد — أو الخطأ — يمر بها مرة أخرى في العودة.</p>
          </div>
        </div>
      </app-lesson-card>

      <app-lesson-card class="mt-5" label="2 · تشبيه بسيط" heading="حارس أمن عند الباب">
        <p class="mt-2 text-sm text-stone-400">
          تخيّل أنك تدخل مبنى شركة. قبل أن تصل إلى مكتبك، هناك
          <strong class="text-stone-200">حارس أمن</strong>
          عند الباب.
        </p>
        <div class="mt-4 flex flex-wrap items-center justify-center gap-3 rounded-xl bg-stone-800 p-5 text-center text-sm">
          <span class="rounded-lg bg-stone-950 px-4 py-2 text-stone-200">🚪 الباب</span>
          <span class="text-gold-400">→</span>
          <span class="rounded-lg border border-gold-400/50 bg-gold-500/10 px-4 py-2 font-semibold text-gold-300">💂 الأمن</span>
          <span class="text-gold-400">→</span>
          <span class="rounded-lg bg-stone-950 px-4 py-2 text-stone-200">🏢 الشركة</span>
        </div>
        <p class="mt-4 text-sm text-stone-400">قد يقول الحارس:</p>
        <ul class="mt-2 space-y-1.5 text-sm text-stone-300">
          <li>💬 «أرني بطاقتك.»</li>
          <li>💬 «علّق شارتك.»</li>
          <li>🚫 «لا يمكنك الدخول.»</li>
        </ul>
        <p class="mt-3 text-sm text-stone-400">
          الـ interceptor هو ذلك الحارس تمامًا — يفحص كل طلب HTTP قبل أن يُسمح له بالوصول إلى الخادم.
        </p>
      </app-lesson-card>
        <app-recap class="mt-5" [items]="recapBasics" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="auth-header">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-lesson-card class="mt-5" label="4 · الكود" heading="authInterceptor — سطرًا بسطر">
        <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">export const authInterceptor: HttpInterceptorFn = (req, next) =&gt; &#123;

  const token = localStorage.getItem('token');

  const clonedRequest = req.clone(&#123;
    setHeaders: &#123; Authorization: &#96;Bearer $&#123;token&#125;&#96; &#125;
  &#125;);

  return next(clonedRequest);
&#125;;</pre>
        <div class="mt-4 grid gap-3 sm:grid-cols-2">
          <div class="rounded-xl bg-stone-800 p-4">
            <p class="text-xs font-bold text-gold-300"><code dir="ltr">req</code></p>
            <p class="mt-1 text-xs text-stone-400">طلب HTTP الحالي — مثلًا <code class="text-gold-300" dir="ltr">GET /api/users</code>. للقراءة فقط.</p>
          </div>
          <div class="rounded-xl bg-stone-800 p-4">
            <p class="text-xs font-bold text-gold-300"><code dir="ltr">next</code></p>
            <p class="mt-1 text-xs text-stone-400">تعني «تابع الطلب عبر الأنبوب» — استدعِها مرة بعد أن تنتهي من الفحص أو التعديل.</p>
          </div>
        </div>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="ماذا يصل إلى الخادم؟">
        <app-predict-output
          [challenge]="nextChallenge"
          [checkLabel]="ui.checkAnswer"
          [retryLabel]="ui.tryAgain"
          [correctLabel]="ui.correct"
          [notQuiteLabel]="ui.notQuite"
          [pickFirst]="ui.pickFirst"
        />
      </app-lesson-card>

      <app-lesson-card class="mt-5" label="5 · لماذا clone()؟" heading="كائنات HttpRequest غير قابلة للتعديل">
        <p class="mt-2 text-sm text-stone-400">
          سؤال شائع: «لماذا لا أعدّل
          <code class="text-gold-300" dir="ltr">req</code>
          مباشرة؟» — لأن في Angular لا يمكن تغيير
          <code class="text-gold-300" dir="ltr">HttpRequest</code>
          في مكانه. بدل ذلك تنشئ
          <em>نسخة</em>
          معدَّلة:
        </p>
        <div class="mt-4 flex flex-wrap items-center justify-center gap-3 rounded-xl bg-stone-800 p-5 text-center text-sm">
          <span class="rounded-lg bg-stone-950 px-4 py-2 text-stone-200">الطلب الأصلي</span>
          <span class="text-gold-400">→</span>
          <span class="rounded-lg border border-gold-400/50 bg-gold-500/10 px-4 py-2 font-semibold text-gold-300" dir="ltr">req.clone(&#123; ... &#125;)</span>
          <span class="text-gold-400">→</span>
          <span class="rounded-lg bg-stone-950 px-4 py-2 text-stone-200">الطلب المعدَّل</span>
        </div>
        <div class="mt-4 grid gap-3 sm:grid-cols-2">
          <div class="rounded-xl bg-gold-950/30 p-4">
            <p class="text-xs font-bold text-emerald-300" dir="ltr">✅ return next(clonedRequest)</p>
            <p class="mt-1 text-xs text-stone-400">«انتهيت من التعديل — أرسل النسخة المعدَّلة.»</p>
          </div>
          <div class="rounded-xl bg-stone-800 p-4">
            <p class="text-xs font-bold text-rose-300" dir="ltr">❌ return next(req)</p>
            <p class="mt-1 text-xs text-stone-400">يرسل الطلب الأصلي بلا تعديل — فلا يُرفق الرمز أبدًا.</p>
          </div>
        </div>
      </app-lesson-card>
        <app-recap class="mt-5" [items]="recapAuthHeader" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="error-handling">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-lesson-card class="mt-5" label="6 · معالجة الرد أيضًا" heading="ليس الطلبات فقط — الرد يمر عبره كذلك">
        <p class="mt-2 text-sm text-stone-400">
          تخيّل أن الخادم يرد بـ
          <code class="text-rose-300" dir="ltr">401 Unauthorized</code>
          — عادة يعني أن الرمز غير صالح أو منتهٍ.
          يرى الـ interceptor تلك الحالة في العودة ويتصرّف، قبل أن يصل الخطأ إلى مكوّنك:
        </p>
        <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">return next(clonedRequest).pipe(
  catchError((error: HttpErrorResponse) =&gt; &#123;
    if (error.status === 401) &#123;
      localStorage.removeItem('token');
      router.navigate(['/login']);
    &#125;
    return throwError(() =&gt; error);
  &#125;)
);</pre>
        <p class="mt-3 text-sm text-stone-400">
          بحسب معمارية التطبيق، قد يكون ذلك تجديد رمز، أو تسجيل خروج إجباري، أو إعادة توجيه إلى
          <code class="text-gold-300" dir="ltr">/login</code>،
          أو رسالة خطأ مشتركة — تُقرَّر في
          <strong class="text-stone-200">مكان واحد</strong>،
          بدل كل مكوّن يستدعي الـ API.
        </p>
      </app-lesson-card>
        <app-recap class="mt-5" [items]="recapErrorHandling" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="chaining">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-lesson-card
        class="mt-5"
        label="7 · ليس للمصادقة فقط"
        heading="نفس فكرة «نقطة تفتيش واحدة»، لأمور أخرى"
      >
        <div class="mt-4 overflow-x-auto rounded-xl border border-stone-800">
          <table class="w-full text-start text-sm">
            <thead class="bg-stone-800 text-stone-300">
              <tr>
                <th class="px-4 py-2 font-semibold">الاستخدام</th>
                <th class="px-4 py-2 font-semibold">ماذا يفعل</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-stone-800 text-stone-400">
              @for (row of useCases; track row.title) {
                <tr>
                  <td class="whitespace-nowrap px-4 py-2 font-semibold text-gold-300">{{ row.title }}</td>
                  <td class="px-4 py-2">{{ row.description }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="danger" label="أخطاء شائعة" heading="أخطاء الـ interceptor التي يجب تجنّبها">
        <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
          <li><strong class="text-stone-100">تعديل الطلب مباشرة.</strong> الـ <code class="text-gold-300" dir="ltr">HttpRequest</code> غير قابل للتعديل. استخدم <code class="text-gold-300" dir="ltr">req.clone(...)</code> ومرّر النسخة.</li>
          <li><strong class="text-stone-100">نسيان استدعاء next().</strong> إن لم تستدعِ <code class="text-gold-300" dir="ltr">next(req)</code>، لا يُرسل الطلب ويبقى النداء معلّقًا.</li>
          <li><strong class="text-stone-100">إرسال رمزك لكل URL.</strong> افحص العنوان أولًا، وإلا يستلم API طرف ثالث رمز وصول مستخدميك.</li>
          <li><strong class="text-stone-100">تجاهل الترتيب.</strong> تعمل الـ interceptors بترتيب تسجيلها للطلب، وبالعكس للرد.</li>
        </ul>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="أعد ترتيب السلسلة واقرأ الأثر" headingSize="lg">
        <p class="mt-2 text-sm text-stone-400">
          هذه ثلاثة interceptors حقيقية على
          <code class="text-gold-300" dir="ltr">HttpClient</code>
          حقيقي مع خادم وهمي. انظر ماذا يرى المسجّل في كل ترتيب،
          وترتيب الأسهم في العودة. ثم اجعل الخادم يفشل.
        </p>
        <app-interceptor-chain-demo [copy]="chainCopy" />
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="رتّب الخطوات" heading="اتبع طلبًا واحدًا عبر اثنين">
        <p class="mt-2 text-sm text-stone-400">التطبيق يسجّل interceptor المصادقة أولًا والتسجيل ثانيًا. رتّب هذه السبع كما تحدث.</p>
        <app-order-steps
          [steps]="chainSteps"
          explanation="الـ interceptors تشكّل سلسلة. يمر الطلب بها بترتيب التسجيل، ويعود الرد بالعكس."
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
        <app-recap class="mt-5" [items]="recapChaining" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="try-it">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-lesson-card
        class="mt-5"
        variant="highlight"
        label="3 · جرّب — أرفق رمزًا تلقائيًا"
        heading="شاهد الـ interceptor يضيف ترويسة Authorization، بلا أن يعرف أي مكوّن كيف"
      >

        <div class="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            (click)="sendRequest()"
            [disabled]="stage() !== 'idle' && stage() !== 'handled'"
            class="rounded-lg bg-gold-solid px-4 py-2 font-semibold text-white hover:bg-gold-solid-hover disabled:cursor-not-allowed disabled:opacity-40"
          >
            {{ ui.send }}
          </button>
          <label class="flex items-center gap-2 text-sm text-stone-400">
            <input type="checkbox" [checked]="simulateExpired()" (change)="simulateExpired.set(!simulateExpired())" class="h-4 w-4 accent-rose-500" />
            {{ ui.simulate }}
          </label>
        </div>

        <div class="mt-5 grid gap-4 sm:grid-cols-2">
          <div class="min-w-0 rounded-xl bg-stone-900 p-4" [class.opacity-40]="stage() === 'idle'">
            <p class="text-xs font-bold text-rose-300">① الطلب الأصلي — بناه المكوّن</p>
            <pre class="mt-2 overflow-x-auto rounded-lg bg-stone-950 p-3 text-[11px] text-stone-300" dir="ltr">GET /api/users
Host: api.example.com</pre>
            <p class="mt-2 text-xs text-stone-500">لا ترويسة <code class="text-gold-300" dir="ltr">Authorization</code> — المكوّن لا يحتاج التفكير في الرمز.</p>
          </div>
          <div class="min-w-0 rounded-xl bg-gold-950/30 p-4" [class.opacity-40]="stage() === 'idle' || stage() === 'built'">
            <p class="text-xs font-bold text-emerald-300">② الطلب المنسوخ — بعد الـ interceptor</p>
            <pre class="mt-2 overflow-x-auto rounded-lg bg-stone-950 p-3 text-[11px] text-gold-100" dir="ltr">GET /api/users
Host: api.example.com
Authorization: Bearer {{ tokenPreview() }}</pre>
            <p class="mt-2 text-xs text-stone-500"><code class="text-gold-300" dir="ltr">req.clone(&#123; setHeaders: ... &#125;)</code> — كائن طلب جديد، الرمز مرفق.</p>
          </div>
        </div>

        <div class="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-5">
          <div class="rounded-xl border p-3 text-center transition" [class]="nodeClass('built')">
            <p class="text-xs font-bold">المكوّن</p>
            <p class="mt-1 text-[11px] text-stone-500">{{ ui.builds }}</p>
          </div>
          <div class="rounded-xl border p-3 text-center transition" [class]="nodeClass('cloned')">
            <p class="text-xs font-bold">Interceptor</p>
            <p class="mt-1 text-[11px] text-stone-500">{{ ui.cloneToken }}</p>
          </div>
          <div class="rounded-xl border p-3 text-center transition" [class]="nodeClass('sent')">
            <p class="text-xs font-bold">الخادم</p>
            <p class="mt-1 text-[11px] text-stone-500">{{ ui.receives }}</p>
          </div>
          <div class="rounded-xl border p-3 text-center transition" [class]="nodeClass('response')">
            <p class="text-xs font-bold">الخادم</p>
            <p class="mt-1 text-[11px] text-stone-500" dir="ltr">{{ stage() === 'response' && simulateExpired() ? '401 Unauthorized' : '200 OK' }}</p>
          </div>
          <div class="rounded-xl border p-3 text-center transition" [class]="nodeClass('handled')">
            <p class="text-xs font-bold">Interceptor</p>
            <p class="mt-1 text-[11px] text-stone-500">{{ simulateExpired() ? ui.handlesError : ui.passesThrough }}</p>
          </div>
        </div>

        @if (log().length) {
          <div class="mt-5 rounded-xl bg-stone-900 p-4">
            <p class="text-xs text-stone-400">{{ ui.console }}</p>
            <ul class="mt-2 space-y-1 text-xs">
              @for (line of log(); track $index) {
                <li [class.text-rose-300]="line.startsWith('✗')" [class.text-emerald-300]="line.startsWith('✓')" [class.text-stone-300]="!line.startsWith('✗') && !line.startsWith('✓')">
                  {{ line }}
                </li>
              }
            </ul>
          </div>
        }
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
export class InterceptorArComponent extends InterceptorComponent {
  protected readonly ui = UI;
  protected readonly chainCopy = CHAIN_COPY;

  protected override readonly recapBasics = [
    'الـ interceptor نقطة تفتيش واحدة يمر بها كل طلب وكل رد.',
    'استخدمه لأمور كنت ستكررها في كل نداء.',
    'سجّل الـ interceptors بـ withInterceptors() داخل provideHttpClient().',
  ];

  protected override readonly recapAuthHeader = [
    'الطلبات غير قابلة للتعديل، فاستخدم req.clone() لتغيير واحد.',
    'أضف الرمز في مكان واحد بدل كل نداء.',
    'أرسل الرمز إلى واجهتك فقط.',
  ];

  protected override readonly recapErrorHandling = [
    'يمكن للـ interceptor التقاط أخطاء كل الطلبات دفعة واحدة.',
    'استخدم catchError وأعد الرمي، ليعرف المستدعون أنه فشل.',
    'عالج 401 في مكان واحد، مثلًا بإعادة التوجيه لتسجيل الدخول.',
  ];

  protected override readonly recapChaining = [
    'تعمل بالترتيب الذي تدرجها به، وتعود الردود بالعكس.',
    'الترتيب مهم: ضع التسجيل أولًا وخطوة إعادة المحاولة أو الخطأ لاحقًا.',
    'يجب أن يستدعي كل واحد next(req) لتمرير الطلب.',
  ];

  protected override readonly recapTryIt = [
    'أعَدت ترتيب interceptors حقيقية وقرأت الأثر.',
    'الـ interceptors الصغيرة ذات الغرض الواحد أسهل للفهم.',
    'الوجهة التالية: نمط الواجهة (facade).',
  ];

  override readonly nextChallenge: PredictChallenge = {
    question: 'يبني interceptor المصادقة نسخة بترويسة Authorization، لكن سطره الأخير return next(req). هل يستلم الخادم الترويسة؟',
    code: 'const cloned = req.clone({ setHeaders: { Authorization: token } });\nreturn next(req);',
    options: [
      { id: 'yes', text: 'نعم، النسخة تعدّل req في مكانه' },
      { id: 'no', text: 'لا، يُرسل الطلب الأصلي بلا ترويسة' },
      { id: 'error', text: 'يرمي لأن req غير قابل للتعديل' },
    ],
    correct: 'no',
    explanation: 'clone() تعيد طلبًا جديدًا وتترك req كما هو. next(req) تمرّر الأصلي، فتُرمى النسخة ولا يرى الخادم الترويسة. مرّر النسخة: return next(cloned).',
  };

  override readonly chainSteps = [
    "المكوّن يستدعي http.get('/api/users')",
    'Interceptor المصادقة يضيف الرمز إلى الطلب',
    'Interceptor التسجيل يكتب الطلب في الطرفية',
    'يصل الطلب إلى الخادم',
    'Interceptor التسجيل يرى الرد أولًا',
    'Interceptor المصادقة يرى الرد أخيرًا',
    'المكوّن يستلم البيانات',
  ];

  override readonly useCases = [
    { title: 'المصادقة', description: 'إرفاق ترويسة Authorization بكل طلب تلقائيًا.' },
    { title: 'التسجيل', description: 'تسجيل عنوان كل طلب وحالة رده للتشخيص.' },
    { title: 'معالجة الأخطاء', description: 'التقاط 401 / 403 / 500 في مكان واحد بدل كل مكوّن.' },
    { title: 'مؤشر التحميل', description: 'إظهار دوّارة عند بدء الطلب وإخفاؤها عند انتهائه.' },
    { title: 'ترويسات مشتركة', description: 'إضافة Content-Type أو Accept-Language أو Correlation-ID لكل نداء.' },
  ];

  override sendRequest(): void {
    this.log.set([]);
    this.stage.set('built');
    this.pushLog("→ المكوّن: httpClient.get('/api/users')");

    this.after(500, () => {
      this.stage.set('cloned');
      this.pushLog('→ Interceptor: req.clone({ setHeaders: { Authorization } })');
    });

    this.after(1000, () => {
      this.stage.set('sent');
      this.pushLog('→ Interceptor: next(clonedRequest) — أُرسل إلى الخادم');
    });

    this.after(1600, () => {
      this.stage.set('response');
      this.pushLog(this.simulateExpired() ? '→ الخادم: يرد 401 Unauthorized' : '→ الخادم: يرد 200 OK');
    });

    this.after(2200, () => {
      this.stage.set('handled');
      if (this.simulateExpired()) {
        this.pushLog("✗ Interceptor: catchError يرى 401 → يمسح الرمز → router.navigate(['/login'])");
      } else {
        this.pushLog('✓ Interceptor: الرد يمر بلا تعديل → المكوّن يحصل على المستخدمين');
      }
    });
  }

  override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'لماذا يستدعي الـ interceptor req.clone() بدل تعديل req مباشرة؟',
      answer: 'كائنات HttpRequest غير قابلة للتعديل في Angular — لا تعدّل في مكانها، بل تنشئ نسخة معدَّلة.',
    },
    {
      question: 'ماذا يفعل استدعاء next(clonedRequest) فعليًا؟',
      answer: 'يتابع الطلب عبر الأنبوب بنسختك المعدَّلة — نسيان تمرير النسخة (باستخدام next(req) بدلًا منها) يرسل الطلب بلا تعديل.',
    },
    {
      question: 'بجانب إرفاق رموز المصادقة، اذكر أمرين شائعين تُستخدم لأجلهما الـ interceptors.',
      answer: 'تسجيل كل طلب/رد، أو معالجة أخطاء مركزية — مثل التقاط 401 وإعادة التوجيه إلى /login.',
    },
  ];
}
