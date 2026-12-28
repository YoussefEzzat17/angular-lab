import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { FlowDiagramComponent } from '../../shared/flow-diagram.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { OrderStepsComponent } from '../../shared/order-steps.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import type { PredictChallenge } from '../../shared/predict-output.component';
import { PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import {
  DESTINATIONS,
  GateMessages,
  GateVisitor,
  GuardGateDemoComponent,
} from './guard-gate-demo.component';
import { GuardsComponent } from './guards.component';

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
  whoHeading: 'من يزور؟',
  whereHeading: 'إلى أين يذهب؟',
  ranHeading: 'الـ guard الذي عمل',
  visitorAria: 'الزائر',
  destinationAria: 'الوجهة',
  returnedPrefix: 'أرجع:',
  allowLabel: '✓ مسموح',
  redirectLabel: '↪ أُعيد التوجيه',
  cancelLabel: '✕ أُلغي',
} as const;

const AR_VISITORS: GateVisitor[] = [
  { id: 'guest', label: 'زائر', blurb: 'غير مسجّل الدخول' },
  { id: 'member', label: 'عضو', blurb: 'مسجّل الدخول' },
  { id: 'admin', label: 'مسؤول', blurb: 'مسجّل، ودوره admin' },
];

const AR_GATE_MESSAGES: GateMessages = {
  match: (path) => `الـ router يطابق ${path}`,
  noGuardStep: 'المسار بلا guard',
  noGuardReturned: 'لا يوجد guard ليعمل',
  pageOpens: 'تُفتح الصفحة.',
  runs: (guard) => `الـ router يشغّل ${guard}()`,
  askLoggedIn: (yes) => `الـ guard يسأل: هل الزائر مسجّل الدخول؟ ${yes ? 'نعم' : 'لا'}`,
  askAdmin: (yes) => `الـ guard يسأل: هل الدور admin؟ ${yes ? 'نعم' : 'لا'}`,
  redirectMessage: 'الـ router يرسل الزائر إلى /login بدلًا من ذلك.',
  cancelMessage: 'أُلغيت عملية التنقّل. يبقى الزائر في صفحته ولا يبدو أن شيئًا حدث.',
};

/**
 * Arabic body for Route Guards. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CodeBlockDirective,
    CommonMistakeComponent,
    FlowDiagramComponent,
    GuardGateDemoComponent,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    OrderStepsComponent,
    PageHeaderComponent,
    PredictOutputComponent,
    RecapComponent,
    RouterLink,
  ],
  template: `
    <app-lesson-player [topicId]="'guards'" [section]="section()">

      <ng-template appLessonSection="why">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="حُرّاس المسارات (Route Guards)" illustration="guards">
            التوجيه يقرّر
            <em>أي</em>
            صفحة تُعرض؛ الـ guard يقرّر
            <em>هل يجوز للمستخدم رؤيتها أصلًا</em>.
            الـ guard دالة صغيرة يشغّلها الـ router قبل تفعيل المسار. أرجع
            <code class="text-gold-300" dir="ltr">true</code>
            ليُسمح بالدخول، أو أعد توجيهًا لإرساله إلى مكان آخر.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="أي شخص يستطيع كتابة URL">
            <p class="mt-2 text-sm text-stone-400">
              في تطبيق الصفحة الواحدة يعيش الـ router داخل المتصفح. إن كتب زائر
              <code class="text-gold-300" dir="ltr">/admin</code>
              في شريط العنوان، يفتح الـ router صفحة الإدارة لأن أحدًا لم يمنعه. الـ guard هو ما يمنعه.
            </p>
            <app-flow-diagram class="mt-4 block" from="/admin" to="guard؟" direction="right" />
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="2 · النموذج الذهني" heading="حارس عند الباب" tone="amber">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">المسار</strong> غرفة. <strong class="text-stone-100">الـ guard</strong> الحارس الذي يفحصك قبل الدخول.</li>
              <li><strong class="text-stone-100">«ادخل»</strong> هو <code class="text-gold-300" dir="ltr">true</code>. تُفتح الصفحة.</li>
              <li><strong class="text-stone-100">«اذهب للباب الآخر»</strong> هو <code class="text-gold-300" dir="ltr">UrlTree</code>. يرسلك الـ router إلى مكان آخر، مثل صفحة الدخول.</li>
              <li><strong class="text-stone-100">«ليس الليلة»</strong> هو <code class="text-gold-300" dir="ltr">false</code>. تبقى حيث كنت، ولا يحدث شيء.</li>
            </ul>
          </app-lesson-card>
          <app-recap class="mt-5" [items]="recapWhy" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="can-activate">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="3 · CANACTIVATE" heading="دالة تجيب بنعم أو لا">
            <p class="mt-2 text-sm text-stone-400">
              اربط guardًا بمسار عبر
              <code class="text-gold-300" dir="ltr">canActivate</code>.
              قبل تحميل الصفحة يستدعيه الـ router.
            </p>
            <app-flow-diagram class="mt-4 block" from="/guards/members" to="membersGuard()" direction="right" />
            <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ guardCode }}</pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="4 · ما يمكن أن يرجعه الـ guard" heading="ثلاث إجابات، في أربعة أغلفة">
            <div class="mt-4 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">القيمة المُرجَعة</th><th class="px-4 py-2 font-semibold">ماذا يفعل الـ router</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of returnTypes; track row.value) {
                    <tr>
                      <td class="whitespace-nowrap px-4 py-2 font-mono text-gold-300" dir="ltr">{{ row.value }}</td>
                      <td class="px-4 py-2">{{ row.effect }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            <p class="mt-3 text-sm text-stone-400">
              قد يُرجع الـ guard أيضًا
              <code class="text-gold-300" dir="ltr">Observable</code>
              أو
              <code class="text-gold-300" dir="ltr">Promise</code>
              من تلك الإجابات، وهكذا ينتظر فحصًا من الخادم.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="5 · الطريقة الحديثة" heading="دالة عادية تستخدم inject()">
            <p class="mt-2 text-sm text-stone-400">
              الـ guards الآن دوال. تستخدم
              <code class="text-gold-300" dir="ltr">inject()</code>
              لتحصل على ما تحتاجه. الـ guards القائمة على class ما زالت موجودة لكنها deprecated.
              دالة تُرجع guardًا تتيح إعادة استخدام فحص واحد بإعدادات مختلفة.
            </p>
            <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ factoryCode }}</pre>
          </app-lesson-card>
          <app-recap class="mt-5" [items]="recapCan" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="simulator">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="6 · شاهد" heading="أرسل زوّارًا إلى ثلاث صفحات وراقب قرار الـ guard">
            <ol class="mt-2 list-decimal space-y-1 ps-5 text-sm text-stone-400">
              <li><strong class="text-stone-200">زائر</strong> يفتح <strong class="text-stone-200" dir="ltr">/members</strong>: الـ guard يعيد التوجيه.</li>
              <li><strong class="text-stone-200">عضو</strong> يفتح <strong class="text-stone-200" dir="ltr">/admin</strong>: الـ guard يُرجع false، فلا يحدث شيء.</li>
              <li><strong class="text-stone-200">مسؤول</strong> يفتح <strong class="text-stone-200" dir="ltr">/admin</strong>: الـ guard يُرجع true.</li>
            </ol>
            <app-guard-gate-demo
              [visitors]="arVisitors"
              [destinations]="arDestinations"
              [messages]="arMessages"
              [whoHeading]="ui.whoHeading"
              [whereHeading]="ui.whereHeading"
              [ranHeading]="ui.ranHeading"
              [visitorAria]="ui.visitorAria"
              [destinationAria]="ui.destinationAria"
              [returnedPrefix]="ui.returnedPrefix"
              [allowLabel]="ui.allowLabel"
              [redirectLabel]="ui.redirectLabel"
              [cancelLabel]="ui.cancelLabel"
            />
          </app-lesson-card>
          <app-recap class="mt-5" [items]="recapSim" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="try-it">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <div class="grid gap-5 md:grid-cols-2">
            <app-lesson-card variant="highlight" label="7 · جرّب فعليًا" heading="سجّل الدخول ثم افتح صفحة الأعضاء">
              <p class="mt-2 text-sm text-stone-400">
                هذا يستخدم router التطبيق وguardه الحقيقيين. «الدخول» مفتاح فقط (بلا حساب حقيقي). وهو مطفأ، يحجب الـ guard الصفحة ويعيدك إلى هنا.
              </p>

              <div class="mt-5 flex items-center justify-between gap-3 rounded-xl bg-stone-800 p-4">
                <span class="text-sm text-stone-300">
                  الحالة:
                  <strong [class]="auth.loggedIn() ? 'text-emerald-400' : 'text-[rgb(var(--panel-danger-heading))]'">
                    {{ auth.loggedIn() ? 'مسجّل الدخول' : 'غير مسجّل' }}
                  </strong>
                </span>
                <button
                  type="button"
                  role="switch"
                  [attr.aria-checked]="auth.loggedIn()"
                  (click)="auth.toggle()"
                  class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold hover:bg-stone-700"
                >
                  {{ auth.loggedIn() ? 'سجّل الخروج' : 'سجّل الدخول' }}
                </button>
              </div>

              <a routerLink="/guards/members" class="mt-4 inline-block rounded-xl bg-gold-solid px-4 py-2.5 font-semibold text-white hover:bg-gold-solid-hover">
                افتح صفحة الأعضاء ←
              </a>

              @if (denied()) {
                <p role="alert" class="mt-4 rounded-xl border border-[rgb(var(--panel-danger-heading))]/30 bg-[rgb(var(--panel-danger-bg))] p-4 text-sm text-stone-200">
                  <strong class="text-[rgb(var(--panel-danger-heading))]">محجوب.</strong>
                  الـ guard أرجع إعادة توجيه إلى
                  <code class="text-gold-300" dir="ltr">/learn/guards/try-it?denied=1</code>
                  لأنك غير مسجّل. سجّل الدخول وحاول مرة أخرى.
                </p>
              }
            </app-lesson-card>
          </div>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="ماذا يرى الزائر؟">
            <app-predict-output
              [challenge]="falseChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>
          <app-recap class="mt-5" [items]="recapTry" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="five-kinds">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="8 · الأنواع الخمسة" heading="اختر الـ guard الذي يطابق السؤال">
            <div class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              @for (kind of kinds; track kind.name) {
                <div class="rounded-xl bg-stone-800 p-4">
                  <p class="font-mono text-sm font-semibold text-gold-300" dir="ltr">{{ kind.name }}</p>
                  <p class="mt-1 text-sm text-stone-400">{{ kind.when }}</p>
                </div>
              }
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="رتّبها" heading="ماذا يفعل الـ router مع الـ guard">
            <p class="mt-2 text-sm text-stone-400">رتّب هذه الخطوات الأربع كما تحدث عندما يتنقّل أحد إلى صفحة محمية.</p>
            <app-order-steps
              [steps]="routerSteps"
              explanation="الـ router يجد أولًا المسار المطابق للـ URL، ثم يسأل guards الـ canActivate. الـ resolvers تعمل فقط بعد موافقة كل guard، ويُنشأ الـ component أخيرًا. الصفحة المرفوضة لا تُبنى أبدًا."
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

          <app-lesson-card class="mt-5" variant="highlight" label="حارس الخروج" heading="canDeactivate يسأل قبل المغادرة">
            <p class="mt-2 text-sm text-stone-400">
              <code class="text-gold-300" dir="ltr">canActivate</code>
              يحرس باب الدخول.
              <code class="text-gold-300" dir="ltr">canDeactivate</code>
              يحرس باب الخروج، غالبًا لحماية عمل غير محفوظ. اكتب شيئًا ثم حاول المغادرة.
            </p>
            <label class="mt-3 block text-xs text-stone-400" for="draft-note">مسودة ملاحظة</label>
            <textarea id="draft-note" rows="2" [value]="draft()" (input)="draft.set($any($event.target).value); leaveAsked.set(false); left.set(false)"
                      class="mt-1 w-full rounded-xl border border-stone-600 bg-stone-800 px-3 py-2 text-sm text-stone-100 focus:border-gold-400 focus:outline-none"></textarea>
            <div class="mt-3 flex flex-wrap gap-2">
              <button type="button" (click)="tryLeave()" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">غادر هذه الصفحة</button>
              @if (leaveAsked()) {
                <button type="button" (click)="confirmLeave()" class="min-h-11 rounded-xl border border-rose-400/60 px-4 text-sm font-semibold text-rose-200 hover:bg-stone-800">تجاهل واخرج</button>
                <button type="button" (click)="leaveAsked.set(false)" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">ابقَ</button>
              }
            </div>
            <p class="mt-3 text-sm" aria-live="polite" [class]="left() ? 'text-emerald-300' : leaveAsked() ? 'text-amber-300' : 'text-stone-400'">
              {{ left() ? 'غادرت الصفحة.' : leaveAsked() ? 'الـ guard أرجع false ويسأل: تغادر وتخسر الملاحظة؟' : 'أنت في الصفحة.' }}
            </p>
            <pre class="mt-3" [appCode]="deactivateCode"></pre>
          </app-lesson-card>

          <app-common-mistake
            class="mt-5"
            title="معاملة الـ guard كحماية أمنية"
            [wrong]="mistakeSecurityWrong"
            [right]="mistakeSecurityRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            الـ guard يتحكّم بالمتصفح فقط. أي شخص يستطيع استدعاء الـ API مباشرة، فيجب أن يفحص الخادم الصلاحيات مرة أخرى.
          </app-common-mistake>

          <app-common-mistake
            class="mt-5"
            title="استدعاء router.navigate() داخل الـ guard"
            [wrong]="mistakeNavigateWrong"
            [right]="mistakeNavigateRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            أرجع
            <code class="text-gold-300" dir="ltr">UrlTree</code>
            حتى تكون إعادة التوجيه جزءًا من نفس عملية التنقّل، بلا مسار نصف مكتمل بينهما.
          </app-common-mistake>

          <app-lesson-card class="mt-5" variant="danger" label="اثنان آخران" heading="أخطاء أخرى في الـ guards تجنّبها">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">إرجاع false وترك المستخدم عالقًا.</strong> <code class="text-gold-300" dir="ltr">false</code> يلغي التنقّل فقط. أرجع <code class="text-gold-300" dir="ltr">UrlTree</code> لإرسال الزائر إلى مكان مفيد، مثل صفحة الدخول.</li>
              <li><strong class="text-stone-100">الفحص داخل الـ component بدلًا من ذلك.</strong> عندها يكون الـ component قد أُنشئ، فيومض المحتوى المحمي على الشاشة أولًا.</li>
            </ul>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapFive" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />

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
export class GuardsArComponent extends GuardsComponent {
  protected readonly ui = UI;
  protected readonly arVisitors = AR_VISITORS;
  protected readonly arDestinations = DESTINATIONS;
  protected readonly arMessages = AR_GATE_MESSAGES;

  override readonly returnTypes = [
    { value: 'true', effect: 'يتابع التنقّل وتُفتح الصفحة.' },
    { value: 'false', effect: 'يُلغى التنقّل. يبقى المستخدم حيث كان.' },
    { value: 'UrlTree', effect: 'يُلغى التنقّل ويذهب الـ router إلى ذلك الـ URL بدلًا منه.' },
    { value: 'Observable | Promise', effect: 'ينتظر الـ router النتيجة، ثم يعاملها كواحدة مما سبق.' },
  ];

  override readonly kinds = [
    { name: 'canActivate', when: 'هل يجوز لهذا المستخدم فتح هذا المسار؟' },
    { name: 'canActivateChild', when: 'نفس السؤال، لكل مسار فرعي تحت أب.' },
    { name: 'canDeactivate', when: 'هل يجوز للمستخدم المغادرة؟ (مثل تغييرات غير محفوظة)' },
    { name: 'canMatch', when: 'هل يجب أن يوجد هذا المسار أصلًا لهذا المستخدم؟ (أعلام الميزات، الأدوار)' },
    { name: 'resolve', when: 'ليس نعم/لا — حمّل البيانات التي تحتاجها الصفحة قبل عرضها.' },
  ];

  override readonly falseChallenge: PredictChallenge = {
    question: 'guard يُرجع false لـ /admin. ماذا يرى الزائر؟',
    code: 'export const adminGuard: CanActivateFn = () => {\n  return false;\n};',
    options: [
      { id: 'login', text: 'يُرسل إلى صفحة الدخول' },
      { id: 'error', text: 'تظهر صفحة خطأ' },
      { id: 'stay', text: 'لا شيء: يبقى في الصفحة التي كان فيها' },
      { id: 'open', text: 'تُفتح صفحة الإدارة على أي حال' },
    ],
    correct: 'stay',
    explanation: 'false يلغي التنقّل فقط. إن أردت أن يصل الزائر إلى مكان مفيد، أرجع UrlTree مثل صفحة الدخول.',
  };

  override readonly routerSteps = [
    'الـ router يجد المسار المطابق للـ URL',
    'الـ router يشغّل guards الـ canActivate لذلك المسار',
    'الـ router يشغّل الـ resolvers، إن وُجدت',
    'يُنشأ الـ component ويُعرض',
  ];

  protected override readonly recapWhy = [
    'أي شخص يستطيع كتابة URL، لذا تحتاج بعض المسارات فحصًا أولًا.',
    'الـ guard دالة يشغّلها الـ router قبل فتح المسار.',
    'يجيب بنعم، أو لا، أو «اذهب إلى هناك بدلًا من ذلك».',
  ];
  protected override readonly recapCan = [
    'canActivate يُرجع true أو false أو UrlTree.',
    'اكتب الـ guards كدوال عادية تستخدم inject().',
    'أرجع UrlTree لإعادة التوجيه، مثلًا إلى صفحة الدخول.',
  ];
  protected override readonly recapSim = [
    'نفس الـ guard يعطي إجابات مختلفة لزوّار مختلفين.',
    'false يلغي؛ UrlTree يعيد التوجيه.',
    'الزائر لا يرى أبدًا صفحة رفضها الـ guard.',
  ];
  protected override readonly recapTry = [
    'الـ guard يستطيع قراءة حالة دخولك قبل إنشاء الصفحة.',
    'صفحة الأعضاء تُفتح فقط بعد تسجيل الدخول.',
    'يجب أن يفحص الخادم الصلاحيات أيضًا.',
  ];
  protected override readonly recapFive = [
    'canActivate وcanActivateChild وcanDeactivate وcanMatch وcanLoad تسأل أسئلة مختلفة.',
    'canDeactivate يحمي العمل غير المحفوظ عند مغادرة الصفحة.',
    'الـ guard لتجربة المستخدم؛ الخادم للأمان.',
  ];

  override readonly recapItems: KnowledgeCheckItem[] = [
    {
      question: 'ماذا يمكن أن يُرجع canActivate، وماذا يفعل كل ناتج؟',
      answer:
        'true يترك التنقّل يتابع؛ false يلغيها ويبقى المستخدم حيث كان؛ UrlTree يلغيها ويعيد التوجيه إلى ذلك الـ URL.',
    },
    {
      question: 'لماذا تُرجع UrlTree بدل استدعاء router.navigate() داخل الـ guard؟',
      answer:
        'الـ UrlTree يتيح للـ router معالجة إعادة التوجيه ضمن نفس عملية التنقّل، فتبقى السجل نظيفًا ولا يحدث سباق بين navigate() والعملية الأصلية.',
    },
    {
      question: 'هل يجعل الـ guard الصفحة آمنة؟',
      answer:
        'لا. الـ guards تتحكّم فقط بما يعرضه المتصفح — أي شخص يستطيع تعديل كود العميل. الحماية الحقيقية يجب أن تحدث أيضًا على الخادم، مثل فحص الـ token في كل استدعاء API.',
    },
  ];
}
