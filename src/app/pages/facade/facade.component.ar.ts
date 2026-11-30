import { ChangeDetectionStrategy, Component } from '@angular/core';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { RecapComponent } from '../../shared/recap.component';
import { TermComponent } from '../../shared/term.component';
import { LogLine } from './checkout-demo';
import { FacadeComponent } from './facade.component';

/** Shared chrome labels for widgets inside this Arabic lesson. */
const UI = {
  remember: 'تذكّر',
  recapAria: 'ملخص',
  knowledgeEyebrow: 'تحقق من فهمك',
  knowledgeHeading: 'أسئلة سريعة',
  knowledgeLead: 'فكّر في كل إجابة قبل أن تكشفها.',
  qPrefix: 'س: ',
  aPrefix: 'ج:',
  modeAria: 'أي نسخة تشغّل',
  without: 'بلا facade',
  with: 'مع facade',
  decline: 'ارفض البطاقة',
  componentHolds: 'ما يحويه المكوّن',
  servicesKnown: 'الخدمات التي يعرفها:',
  handlerLines: 'أسطر المعالج:',
  whatHappens: 'ماذا يحدث',
  pressStart: 'اضغط «قدّم الطلب» للبدء.',
  working: 'يعمل…',
  placeOrder: 'قدّم الطلب',
  reset: 'إعادة تعيين',
} as const;

/**
 * Arabic body for Facade Pattern. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CodeBlockDirective,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    PageHeaderComponent,
    RecapComponent,
    TermComponent,
  ],
  template: `
    <app-lesson-player [topicId]="'facade'" [section]="section()">
      <ng-template appLessonSection="problem">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-page-header title="نمط الواجهة (Facade)" illustration="facade">
        الـ
        <strong class="text-stone-200">facade</strong>
        باب أمامي بسيط أمام مجموعة معقّدة من
        <app-term term="service">services</app-term>.
        بدل أن يتعلّم كل مكوّن كيف تتلاءم سلة التسوّق والمخزون والدفع والبريد، يسألون صنفًا واحدًا —
        <code class="text-gold-300" dir="ltr">CheckoutFacade</code>
        — أن «يقدّم الطلب». الـ facade يعرف الخطوات والترتيب وما يُلغى عند الفشل. جرّب النسختين أدناه وقارن ماذا يجب أن يعرف المكوّن.
      </app-page-header>

      <div class="mt-10 grid gap-5 md:grid-cols-2">
        <app-lesson-card label="1 · المشكلة" heading="مكوّن مضطر أن يكون مدير مشروع">
          <p class="mt-2 text-sm text-stone-400">
            تقديم طلب يحتاج
            <b class="text-stone-200">أربع خدمات</b>،
            تُستدعى
            <b class="text-stone-200">بالترتيب الصحيح</b>،
            مع
            <b class="text-stone-200">تراجع</b>
            إن فشل الدفع. إن فعل المكوّن ذلك كله:
          </p>
          <ul class="mt-3 space-y-1.5 text-sm text-stone-400">
            <li>• يحقن أربع خدمات لا ينبغي أن يهتم بها؛</li>
            <li>• تُنسخ نفس الخطوات في كل مكوّن يدفع؛</li>
            <li>• إصلاح الترتيب أو التراجع يعني تعديل كل نسخة؛</li>
            <li>• اختبار المكوّن يعني تزييف أربع خدمات.</li>
          </ul>
        </app-lesson-card>
      </div>
        <app-recap class="mt-5" [items]="recapProblem" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="services-overview">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div class="mt-10 grid gap-5 md:grid-cols-2">
        <app-lesson-card label="2 · الفكرة" heading="اطلب من النادل، لا من المطبخ">
          <p class="mt-2 text-sm text-stone-400">
            في مطعم لا تدخل المطبخ لتأمر الطاهي والباريستا وأمين الصندوق. تقول للـ
            <b class="text-stone-200">نادل</b>
            «أريد القائمة الثابتة» وهو ينسّق الجميع. نمط Facade
            (من أنماط تصميم
            <span dir="ltr">Gang of Four</span>)
            هو النادل:
          </p>
          <p class="mt-3 rounded-xl bg-stone-800 p-3 text-sm text-stone-300">
            <b class="text-gold-300">Facade</b>
            = صنف يعطي
            <b>واجهة موحّدة بسيطة</b>
            لنظام فرعي معقّد.
          </p>
        </app-lesson-card>
        <app-lesson-card class="md:col-span-2" label="3 · قبل وبعد" heading="نفس الخدمات الأربع، مكوّن مختلف جدًا">
          <div class="mt-4 grid gap-4 md:grid-cols-2">
            <figure class="rounded-xl bg-stone-800 p-4">
              <figcaption class="text-xs font-bold uppercase tracking-wider text-[rgb(var(--panel-danger-heading))]">بلا facade</figcaption>
              <svg viewBox="0 0 270 190" class="mt-2 h-auto w-full" role="img" aria-label="مكوّن متصل مباشرة بأربع خدمات" fill="none">
                <rect class="box" x="8" y="68" width="74" height="54" rx="10" />
                <text class="t" x="45" y="99" text-anchor="middle">Component</text>
                @for (s of services; track s; let i = $index) {
                  <rect class="box" x="168" [attr.y]="8 + i * 48" width="94" height="30" rx="8" />
                  <text class="t small" x="215" [attr.y]="28 + i * 48" text-anchor="middle">{{ s }}</text>
                  <path class="line bad" [attr.d]="'M82 95 L168 ' + (23 + i * 48)" />
                }
              </svg>
              <p class="mt-2 text-sm text-stone-400"><b class="text-stone-200">4</b> تبعيات · <b class="text-stone-200">4</b> نداءات بالترتيب الصحيح</p>
            </figure>
            <figure class="rounded-xl bg-stone-800 p-4">
              <figcaption class="text-xs font-bold uppercase tracking-wider text-emerald-400">مع facade</figcaption>
              <svg viewBox="0 0 270 190" class="mt-2 h-auto w-full" role="img" aria-label="مكوّن متصل بواجهة واحدة تنسّق أربع خدمات" fill="none">
                <rect class="box" x="4" y="68" width="62" height="54" rx="10" />
                <text class="t" x="35" y="99" text-anchor="middle">Component</text>
                <rect class="box gold" x="92" y="40" width="62" height="110" rx="10" />
                <text class="t gold-t" x="123" y="92" text-anchor="middle">Checkout</text>
                <text class="t gold-t" x="123" y="106" text-anchor="middle">Facade</text>
                <path class="line good" d="M66 95 L92 95" />
                @for (s of services; track s; let i = $index) {
                  <rect class="box" x="176" [attr.y]="8 + i * 48" width="86" height="30" rx="8" />
                  <text class="t small" x="219" [attr.y]="28 + i * 48" text-anchor="middle">{{ s }}</text>
                  <path class="line" [attr.d]="'M154 95 L176 ' + (23 + i * 48)" />
                }
              </svg>
              <p class="mt-2 text-sm text-stone-400"><b class="text-stone-200">1</b> تبعية · <b class="text-stone-200">1</b> نداء: <code class="text-gold-300" dir="ltr">placeOrder()</code></p>
            </figure>
          </div>
        </app-lesson-card>
      </div>
        <app-recap class="mt-5" [items]="recapServicesOverview" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="building">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div class="mt-10 grid gap-5 md:grid-cols-2">
        <app-lesson-card class="md:col-span-2" label="4 · ابنِ واحدًا" heading="خمس خطوات لواجهتك">
          <ol class="mt-4 grid gap-3 md:grid-cols-5">
            @for (step of buildSteps; track step.title; let i = $index) {
              <li class="rounded-xl bg-stone-800 p-4">
                <span class="grid h-7 w-7 place-items-center rounded-full bg-gold-500/20 text-sm font-bold text-gold-300">{{ i + 1 }}</span>
                <p class="mt-2 font-semibold text-stone-100">{{ step.title }}</p>
                <p class="mt-1 text-xs text-stone-400">{{ step.text }}</p>
              </li>
            }
          </ol>
          <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ facadeCode }}</pre>
        </app-lesson-card>
      </div>
        <app-recap class="mt-5" [items]="recapBuilding" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="wiring">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div class="mt-10 grid gap-5 md:grid-cols-2">
        <app-lesson-card label="5 · استخدامه" heading="المكوّن يصغر">
          <p class="mt-2 text-sm text-stone-400">
            المكوّنات تحقن الـ facade فقط وتقرأ signalsه. لا تستورد خدمات النظام الفرعي، فتتغيّر بحرية خلف الواجهة.
          </p>
          <pre class="mt-3 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ usageCode }}</pre>
        </app-lesson-card>

        <app-lesson-card label="6 · أين يعيش" heading="المجلد والتسمية">
          <pre class="mt-3 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ folderCode }}</pre>
          <ul class="mt-3 space-y-1.5 text-sm text-stone-400">
            <li>• واجهة واحدة لكل <b class="text-stone-200">ميزة</b> (الدفع، المنتجات، المصادقة) — لا واحدة للتطبيق كله.</li>
            <li>• سمِّها <code class="text-gold-300" dir="ltr">XxxFacade</code> ليُعرف دورها.</li>
            <li>• وفّرها بـ <code class="text-gold-300" dir="ltr">providedIn: 'root'</code>، أو في <code class="text-gold-300" dir="ltr">providers</code> لمسار الميزة.</li>
          </ul>
        </app-lesson-card>
      </div>
        <app-recap class="mt-5" [items]="recapWiring" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="try-it">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div class="mt-10 grid gap-5 md:grid-cols-2">
        <app-lesson-card variant="highlight" class="md:col-span-2" label="7 · جرّب" heading="قدّم نفس الطلب بالطريقتين">
          <p class="mt-2 text-sm text-stone-400">
            النسختان تؤديان
            <b class="text-stone-200">نفس العمل بالضبط</b>
            وتنتجان نفس السجل. الفرق أين تعيش المعرفة. فعّل «ارفض البطاقة» لترى التراجع.
          </p>

          <div class="mt-4 flex flex-wrap items-center gap-3">
            <div class="inline-flex rounded-xl border border-stone-700 p-1" role="radiogroup" [attr.aria-label]="ui.modeAria">
              <button type="button" role="radio" [attr.aria-checked]="mode() === 'without'" (click)="setMode('without')" class="min-h-11 rounded-lg px-4 text-sm font-semibold transition" [class]="mode() === 'without' ? 'bg-gold-solid text-white' : 'text-stone-300 hover:bg-stone-800'">{{ ui.without }}</button>
              <button type="button" role="radio" [attr.aria-checked]="mode() === 'with'" (click)="setMode('with')" class="min-h-11 rounded-lg px-4 text-sm font-semibold transition" [class]="mode() === 'with' ? 'bg-gold-solid text-white' : 'text-stone-300 hover:bg-stone-800'">{{ ui.with }}</button>
            </div>
            <label class="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-stone-300">
              <input type="checkbox" class="h-4 w-4 accent-[rgb(var(--gold-500))]" [checked]="settings.declineCard()" (change)="settings.declineCard.set(!settings.declineCard())" />
              {{ ui.decline }}
            </label>
          </div>

          <div class="mt-4 grid gap-4 lg:grid-cols-2">
            <div class="min-w-0">
              <p class="text-xs font-bold uppercase tracking-wider text-gold-300">{{ ui.componentHolds }}</p>
              @if (mode() === 'with') {
                <pre class="mt-2 max-h-80 overflow-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ withCode }}</pre>
              } @else {
                <pre class="mt-2 max-h-80 overflow-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ withoutCode }}</pre>
              }
              <div class="mt-3 flex flex-wrap gap-2 text-xs">
                <span class="rounded-full bg-stone-800 px-3 py-1 text-stone-300">{{ ui.servicesKnown }} <b class="text-gold-300">{{ mode() === 'with' ? 1 : 4 }}</b></span>
                <span class="rounded-full bg-stone-800 px-3 py-1 text-stone-300">{{ ui.handlerLines }} <b class="text-gold-300">{{ handlerLines() }}</b></span>
              </div>
            </div>

            <div class="min-w-0">
              <p class="text-xs font-bold uppercase tracking-wider text-gold-300">{{ ui.whatHappens }}</p>
              <div class="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-hidden="true">
                @for (s of services; track s) {
                  <span class="rounded-lg border px-2 py-1.5 text-center font-mono text-[11px] transition" [class]="chipClass(s)">{{ s }}</span>
                }
              </div>
              <ol class="mt-3 min-h-[8.5rem] space-y-1.5 rounded-xl bg-stone-950 p-3 text-sm" aria-live="polite">
                @for (line of log(); track $index) {
                  <li class="flex items-start gap-2">
                    <span [class]="line.status === 'ok' ? 'text-emerald-400' : line.status === 'fail' ? 'text-[rgb(var(--panel-danger-heading))]' : 'text-gold-300'">{{ line.status === 'ok' ? '✓' : line.status === 'fail' ? '✗' : '↩' }}</span>
                    <span class="text-stone-300"><b class="font-mono text-xs text-stone-400" dir="ltr">{{ line.service }}</b> {{ line.text }}</span>
                  </li>
                } @empty {
                  <li class="text-stone-500">{{ ui.pressStart }}</li>
                }
              </ol>
              @if (message()) {
                <p role="status" class="mt-3 rounded-xl p-3 text-sm font-semibold" [class]="status() === 'success' ? 'bg-[rgb(var(--panel-success-bg))] text-[rgb(var(--panel-success-heading))]' : 'bg-[rgb(var(--panel-danger-bg))] text-[rgb(var(--panel-danger-heading))]'">{{ message() }}</p>
              }
              <div class="mt-3 flex gap-3">
                <button type="button" (click)="place()" [disabled]="status() === 'working'" class="min-h-11 rounded-xl bg-gold-solid px-5 text-sm font-semibold text-white hover:bg-gold-solid-hover disabled:cursor-not-allowed disabled:opacity-60">{{ status() === 'working' ? ui.working : ui.placeOrder }}</button>
                <button type="button" (click)="reset()" [disabled]="status() === 'working'" class="min-h-11 rounded-xl border border-stone-700 px-4 text-sm font-semibold hover:bg-stone-800 disabled:opacity-60">{{ ui.reset }}</button>
              </div>
            </div>
          </div>
        </app-lesson-card>
      </div>
        <app-recap class="mt-5" [items]="recapTryIt" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="patterns">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div class="mt-10 grid gap-5 md:grid-cols-2">
        <app-lesson-card class="md:col-span-2" label="8 · نكهتان شائعتان" heading="أي نوع من الواجهة تحتاج؟">
          <div class="mt-3 overflow-x-auto">
            <table class="w-full min-w-[34rem] text-start text-sm">
              <thead>
                <tr class="text-xs uppercase tracking-wider text-gold-300">
                  <th class="py-2 pe-4">النكهة</th>
                  <th class="py-2 pe-4">ماذا تخفي</th>
                  <th class="py-2">مثال</th>
                </tr>
              </thead>
              <tbody class="text-stone-300">
                @for (row of flavours; track row.name) {
                  <tr class="border-t border-stone-800 align-top">
                    <td class="py-2 pe-4 font-semibold text-stone-100">{{ row.name }}</td>
                    <td class="py-2 pe-4 text-stone-400">{{ row.hides }}</td>
                    <td class="py-2 text-stone-400">{{ row.example }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </app-lesson-card>

        <app-lesson-card variant="success" label="9 · استخدمه عندما" heading="أسباب جيدة">
          <ul class="mt-3 space-y-1.5 text-sm text-stone-300">
            <li>✓ فعل واحد يحتاج <b>عدة خدمات</b> بترتيب ثابت.</li>
            <li>✓ نفس الخطوات تظهر في <b>أكثر من مكوّن</b>.</li>
            <li>✓ تريد مكوّنات <b>تعرض وتنقر فقط</b>.</li>
            <li>✓ تريد <b>تبديل أو تغيير</b> نظام فرعي دون لمس الواجهة.</li>
            <li>✓ ميزة يصعب اختبارها لكثرة تبعياتها.</li>
          </ul>
        </app-lesson-card>

        <app-lesson-card variant="danger" label="10 · تجنّبه عندما" heading="أسباب سيئة">
          <ul class="mt-3 space-y-1.5 text-sm text-stone-300">
            <li>✗ المكوّن يستخدم خدمة <b>واحدة</b> بنداء واحد — ستكون الواجهة مجرد تمرير.</li>
            <li>✗ ستصير <b>«صنف إله»</b> يفعل كل شيء للتطبيق كله.</li>
            <li>✗ تضع فيها <b>عمل واجهة</b> (templates، DOM) — ذلك للمكوّن.</li>
            <li>✗ تخفي نظامًا فرعيًا تحتاج المكوّنات التحكم الكامل فيه.</li>
          </ul>
        </app-lesson-card>

        <app-lesson-card class="md:col-span-2" label="11 · لا تخلطه مع" heading="الواجهة وأشباهها">
          <div class="mt-3 overflow-x-auto">
            <table class="w-full min-w-[34rem] text-start text-sm">
              <thead>
                <tr class="text-xs uppercase tracking-wider text-gold-300">
                  <th class="py-2 pe-4">النمط</th>
                  <th class="py-2 pe-4">الغرض</th>
                  <th class="py-2">في سطر</th>
                </tr>
              </thead>
              <tbody class="text-stone-300">
                @for (row of lookalikes; track row.name) {
                  <tr class="border-t border-stone-800 align-top">
                    <td class="py-2 pe-4 font-semibold text-stone-100">{{ row.name }}</td>
                    <td class="py-2 pe-4 text-stone-400">{{ row.purpose }}</td>
                    <td class="py-2 text-stone-400">{{ row.line }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </app-lesson-card>

        <app-lesson-card class="md:col-span-2" label="12 · الاختبار" heading="نوعان صغيران من الاختبار">
          <pre class="mt-3 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ testCode }}</pre>
        </app-lesson-card>
      </div>
        <app-recap class="mt-5" [items]="recapPatterns" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="knowledge-check">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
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
  styles: `
    .box {
      fill: rgb(var(--stone-900));
      stroke: rgb(var(--stone-700));
      stroke-width: 1.5;
    }
    .box.gold {
      stroke: rgb(var(--gold-400));
    }
    .t {
      font: 600 11px ui-monospace, SFMono-Regular, Menlo, monospace;
      fill: rgb(var(--stone-200));
    }
    .t.small {
      font-size: 10px;
    }
    .t.gold-t {
      fill: rgb(var(--gold-300));
    }
    .line {
      stroke: rgb(var(--stone-600));
      stroke-width: 1.5;
    }
    .line.bad {
      stroke: rgb(var(--panel-danger-heading));
      opacity: 0.7;
    }
    .line.good {
      stroke: rgb(var(--gold-400));
      stroke-width: 2.5;
    }
  `,
})
export class FacadeArComponent extends FacadeComponent {
  protected readonly ui = UI;

  protected override readonly recapProblem = [
    'مكوّن يتحدث مع خدمات كثيرة يعرف أكثر مما ينبغي.',
    'تغيّر في خدمة واحدة ينتشر إلى كل المكوّنات.',
    'الـ facade يعطي المكوّن بابًا أماميًا بسيطًا واحدًا.',
  ];

  protected override readonly recapServicesOverview = [
    'كل خدمة تحتها تؤدي مهمة واحدة.',
    'لا يحتاج المكوّن أن يعرف أي مهمة لأي خدمة.',
    'الـ facade يخفي ذلك التفصيل.',
  ];

  protected override readonly recapBuilding = [
    'الـ facade خدمة تحقن الأخريات.',
    'تعرض واجهة صغيرة بشكل المهام: ما يحتاجه المكوّن، لا كيف يُنفَّذ.',
    'أبقِها رقيقة؛ تنسّق ولا تحتفظ بقواعد العمل.',
  ];

  protected override readonly recapWiring = [
    'المكوّن يحقن الـ facade فقط.',
    'الاختبارات يمكنها استبدال الواجهة كلها بنسخة وهمية صغيرة.',
    'الـ template يقرأ signals من الـ facade.',
  ];

  protected override readonly recapTryIt = [
    'نداء واحد على الـ facade يمكنه تشغيل عدة خدمات بالترتيب.',
    'المكوّن يبقى صغيرًا وسهل القراءة.',
    'الوجهة التالية: الأنماط والمزالق.',
  ];

  protected override readonly recapPatterns = [
    'استخدم facade عندما تلمس ميزة عدة خدمات.',
    'تجاوزه لخدمة واحدة؛ سيكون غلافًا فقط.',
    'لا تدعه ينمو ليصير مكانًا لكل شيء.',
  ];

  override readonly buildSteps = [
    { title: 'اسرد الأنظمة الفرعية', text: 'أي خدمات يلمسها فعل مستخدم واحد؟ اكتبها بالترتيب.' },
    { title: 'أنشئ الصنف', text: '@Injectable() باسم XxxFacade، واحد لكل ميزة.' },
    { title: 'احقن الخدمات', text: 'استخدم inject() — الـ facade المكان الوحيد الذي يعرفها.' },
    { title: 'اعرض واجهة صغيرة', text: 'بضع طرائق بأسماء نوايا المستخدم، وsignals للحالة.' },
    { title: 'حوّل المكوّنات', text: 'تحقن الـ facade فقط وتحذف نداءات الخدمات القديمة.' },
  ];

  override readonly flavours = [
    { name: 'واجهة خدمات', hides: 'عدة خدمات يجب استدعاؤها بالترتيب', example: 'CheckoutFacade (هذا الدرس)' },
    { name: 'واجهة حالة', hides: 'مكتبة الحالة (NgRx store، selectors، actions)', example: 'ProductsFacade.products() و.load() بدل store.select / dispatch' },
    { name: 'واجهة API', hides: 'عدة نقاط HTTP خلف طريقة ودّية واحدة', example: 'ProfileFacade.load() يستدعي /user و/settings و/avatar معًا' },
  ];

  override readonly lookalikes = [
    { name: 'Facade', purpose: 'تبسيط نظام فرعي معقّد', line: 'باب أمامي سهل لعدة أصناف.' },
    { name: 'Adapter', purpose: 'جعل واجهة غير متوافقة تناسبك', line: 'يحوّل واجهة إلى التي تتوقعها.' },
    { name: 'Mediator', purpose: 'جعل المكوّنات تتحدث دون أن تعرف بعضها', line: 'متحكّم مرور بين أنداد؛ الـ facade يتحدث باتجاه واحد فقط (للأسفل).' },
    { name: 'خدمة عادية', purpose: 'تحمل قطعة منطق أو بيانات واحدة', line: 'عامل واحد؛ الـ facade ينسّق عدة عمال.' },
  ];

  protected override async placeManually(): Promise<void> {
    if (this.manualStatus() === 'working') return;
    this.manualLog.set([]);
    this.manualMessage.set('');
    this.manualStatus.set('working');
    const add = (service: LogLine['service'], text: string, status: LogLine['status']) =>
      this.manualLog.update((lines) => [...lines, { service, text, status }]);

    let reservationId: string | undefined;
    let step: LogLine['service'] = 'CartApi';
    try {
      const items = await this.cart.getItems();
      add('CartApi', `حُمِّلت ${items.length} عناصر`, 'ok');
      step = 'StockApi';
      reservationId = await this.stock.reserve(items);
      add('StockApi', `حُجز المخزون (${reservationId})`, 'ok');
      step = 'PaymentApi';
      const total = items.reduce((sum, item) => sum + item.price, 0);
      const ref = await this.payment.charge(total);
      add('PaymentApi', `خُصم $${total} (${ref})`, 'ok');
      step = 'ReceiptApi';
      await this.receipt.send(ref);
      add('ReceiptApi', 'أُرسل الإيصال بالبريد', 'ok');
      this.manualMessage.set('تم تقديم الطلب!');
      this.manualStatus.set('success');
    } catch (error) {
      add(step, (error as Error).message, 'fail');
      if (reservationId) {
        await this.stock.release(reservationId);
        add('StockApi', `أُطلق المخزون (${reservationId}) — تراجع`, 'undo');
      }
      this.manualMessage.set(step === 'PaymentApi' ? 'فشل الطلب — لم يُخصم شيء.' : 'فشل الطلب.');
      this.manualStatus.set('failed');
    }
  }

  override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'أي مشكلة يحلها الـ facade؟',
      answer: 'وإلا اضطر المكوّن لمعرفة عدة خدمات وترتيب استدعائها وكيفية التراجع عند الفشل. الـ facade يملك تلك المعرفة، فيطلب المكوّن فعلًا بسيطًا واحدًا.',
    },
    {
      question: 'هل يستبدل الـ facade خدمات النظام الفرعي؟',
      answer: 'لا. يجلس أمامها ويستدعيها. تبقى الخدمات صغيرة ومركّزة؛ الـ facade ينسّقها فقط.',
    },
    {
      question: 'كيف يختلف الـ facade عن الـ adapter؟',
      answer: 'الـ adapter يحوّل واجهة إلى أخرى موجودة. الـ facade ينشئ واجهة جديدة أبسط فوق أصناف كثيرة.',
    },
    {
      question: 'ما علامات تحذير أن الـ facade صار مشكلة؟',
      answer: 'أنه تمرير لنداء واحد، أو ينمو ليصير «صنف إله» للتطبيق كله، أو يحوي منطق واجهة/template يخص المكوّن.',
    },
  ];
}
