import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { HighlightDirective } from '../../directives/highlight.directive';
import { NumbersOnlyDirective } from '../../directives/numbers-only.directive';
import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CodeOutputComponent } from '../../shared/code-output.component';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { FlowDiagramComponent } from '../../shared/flow-diagram.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { OrderStepsComponent } from '../../shared/order-steps.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { PredictChallenge, PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import { DirectivesComponent } from './directives.component';
import { TrackDemoComponent } from './track-demo.component';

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
  rightOrder: 'هذا هو الترتيب الصحيح.',
  partialOrder: '{{right}} من {{total}} خطوات في مكانها الصحيح.',
  partialHint: 'الخضراء صحيحة. حرّك الباقي وتحقّق مرة أخرى.',
  moveUp: 'حرّك لأعلى: ',
  moveDown: 'حرّك لأسفل: ',
  code: 'الكود',
  sees: 'ما يراه المستخدم',
  frame: 'النتيجة في المتصفح',
  trackModeAria: 'بما تُتتبَّع القائمة',
  trackListAria: 'أفلام',
  trackNoteAria: 'ملاحظة للموضع',
  trackNotePlaceholder: 'اكتب ملاحظة',
  trackRemove: 'احذف أول فيلم',
  trackReload: 'أعد التحميل (نفس الأفلام، كائنات جديدة)',
  trackReset: 'إعادة تعيين',
  trackBuilt: 'صفوف بُنيت:',
  trackDestroyed: 'صفوف أُهملت:',
} as const;

/**
 * Arabic body for Directives. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CodeBlockDirective,
    CodeOutputComponent,
    CommonMistakeComponent,
    FlowDiagramComponent,
    FormsModule,
    HighlightDirective,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    NumbersOnlyDirective,
    OrderStepsComponent,
    PageHeaderComponent,
    PredictOutputComponent,
    RecapComponent,
    TrackDemoComponent,
  ],
  template: `
    <app-lesson-player [topicId]="'directives'" [section]="section()">
      <ng-template appLessonSection="structural">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="التوجيهات" illustration="directives">
            التوجيهة (directive) تعليمات Angular تُلصَق على عنصر — من غير تكلفة كتابة
            <strong class="text-stone-200">component</strong> كامل لسلوك تريد إعادة استخدامه.
            هناك نوعان:
            توجيهات <strong class="text-stone-200">هيكلية</strong>
            (تبدأ بـ <code class="text-gold-300" dir="ltr">*</code>) تضيف عناصر إلى الـ DOM أو تحذفها بالكامل؛
            وتوجيهات <strong class="text-stone-200">سمة</strong>
            تغيّر مظهر عنصر موجود أو سلوكه من غير المساس بشجرة الـ DOM.
          </app-page-header>

          <app-lesson-card class="mt-8" variant="danger" label="1 · المشكلة" heading="HTML العادي لا يقرّر شيئًا">
            <p class="mt-2 text-sm text-stone-400">
              HTML يعرض دائمًا ما كتبته. لا يستطيع أن يقول «اعرض هذا فقط عندما يكون المستخدم مسجّل الدخول»،
              أو «اصنع بطاقة لكل فيلم»، أو «اجعل الحدود ذهبية عندما يمرّ الماوس فوقي».
              التوجيهات هي الطريقة التي يحصل بها الـ template على هذه القرارات.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="2 · النموذج الذهني" heading="التوجيهة ملصق لاصق على العنصر">
            <p class="mt-2 text-sm text-stone-400">
              تخيّل طاقم مسرح يقرأ ملصقات لاصقة. ملصق يقول
              <em>«فقط إن قالت قائمة الضيوف ذلك»</em>
              يقرّر هل يصعد الممثّل إلى المسرح أصلًا: هذه توجيهة
              <strong class="text-stone-200">هيكلية</strong>.
              وملصق يقول
              <em>«البس قبعة ذهبية عندما يضربك الضوء»</em>
              يغيّر الممثّل الموجود أصلًا: هذه توجيهة
              <strong class="text-stone-200">سمة</strong>.
            </p>
          </app-lesson-card>

          <div class="mt-5 grid gap-5 md:grid-cols-2">
            <app-lesson-card label="هيكلي · &#64;if" heading="يضيف العنصر أو يحذفه" headingSize="lg">
              <p class="mt-2 text-sm text-stone-400">
                بخلاف <code class="text-gold-300" dir="ltr">display:none</code>، قيمة
                <span dir="ltr">&#64;if</span> الكاذبة تُخرج العنصر من الـ DOM بالكامل.
              </p>
              <button type="button" data-testid="toggle-tips" (click)="toggleTips()" class="mt-4 min-h-11 rounded-xl bg-gold-solid px-4 py-2 font-semibold text-white hover:bg-gold-solid-hover">
                تبديل النصائح
              </button>

              <div class="mt-4 flex items-center gap-3 rounded-xl bg-stone-950 p-3 text-xs font-mono" dir="ltr">
                <span class="text-stone-500">DOM:</span>
                <span class="rounded-lg border px-2 py-1" [class.border-gold-400]="showTips()" [class.text-gold-300]="showTips()" [class.border-stone-700]="!showTips()" [class.text-stone-600]="!showTips()" [class.opacity-40]="!showTips()">
                  &lt;div&gt; tips &lt;/div&gt;
                </span>
                <span class="text-stone-600">{{ showTips() ? '— present' : '— removed' }}</span>
              </div>

              @if (showTips()) {
                <div class="mt-4 rounded-xl bg-stone-800 p-4 text-sm text-stone-300" data-testid="tips-block">
                  <span dir="ltr">&#64;if</span> يضيف هذه الكتلة إلى الصفحة أو يحذفها.
                </div>
              } @else {
                <div class="mt-4 rounded-xl border border-dashed border-stone-700 p-4 text-sm text-stone-500" data-testid="tips-else">
                  <span dir="ltr">&#64;else</span> يعرض هذا بدلًا منها، فلا تحتاج فحصًا معاكسًا ثانيًا.
                </div>
              }
              <p class="mt-4 text-xs text-stone-500" dir="ltr"><code>&#64;if (showTips()) &#123; ... &#125; &#64;else &#123; ... &#125;</code></p>
            </app-lesson-card>

            <app-lesson-card label="هيكلي · &#64;for" heading="يكرّر قالبًا واحدًا مرات كثيرة" headingSize="lg">
              <p class="mt-2 text-sm text-stone-400">
                Angular يرسم العنصر مرة لكل عنصر في المصفوفة. اكتب القالب مرة، واحصل على N عناصر.
              </p>

              <div class="mt-4 flex items-center gap-2 rounded-xl bg-stone-950 p-3 text-xs font-mono" dir="ltr">
                <span class="rounded-lg border border-gold-400/40 px-2 py-1 text-gold-300">&lt;li&gt; template</span>
                <span class="text-stone-600">×{{ tips.length }} →</span>
                @for (tip of tips; track tip) {
                  <span class="h-2 w-2 rounded-full bg-gold-400"></span>
                }
              </div>

              <ul class="mt-4 space-y-2 text-sm text-stone-300">
                @for (tip of tips; track tip) {
                  <li class="rounded-lg bg-stone-800 px-3 py-2">{{ tip }}</li>
                } @empty {
                  <li class="rounded-lg bg-stone-800 px-3 py-2 text-stone-500">لا شيء للعرض</li>
                }
              </ul>
              <p class="mt-4 text-xs text-stone-500" dir="ltr"><code>&#64;for (tip of tips; track tip) &#123; ... &#125; &#64;empty &#123; ... &#125;</code></p>
            </app-lesson-card>
          </div>

          <app-lesson-card class="mt-5" label="هيكلي · &#64;switch" heading="واحد من عدة خيارات حسب قيمة">
            <p class="mt-2 text-sm text-stone-400">
              عندما تختار قيمة واحدة بين أكثر من خيارين، يكون
              <code class="text-gold-300" dir="ltr">&#64;switch</code>
              أوضح من كومة من كتل
              <code class="text-gold-300" dir="ltr">&#64;if</code>.
              يُضاف إلى الصفحة فقط
              <code class="text-gold-300" dir="ltr">&#64;case</code>
              المطابق. اختر خطة:
            </p>
            <div class="mt-3 flex flex-wrap gap-2" role="group" aria-label="الخطة">
              @for (p of plans; track p) {
                <button type="button" (click)="plan.set(p)" [attr.aria-pressed]="plan() === p"
                        class="min-h-11 rounded-xl border px-4 text-sm font-semibold transition"
                        [class]="plan() === p ? 'border-gold-400 bg-gold-500/15 text-gold-200' : 'border-stone-700 text-stone-300 hover:bg-stone-800'"
                        dir="ltr">{{ p }}</button>
              }
            </div>
            <app-code-output
              class="mt-4 block"
              [code]="switchCodeAr"
              caption="غيّر الخطة: حالة واحدة فقط تكون في الـ DOM في أي لحظة."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              @switch (plan()) {
                @case ('free') { <p>مجاني: 3 دروس في الأسبوع.</p> }
                @case ('pro') { <p>احترافي: كل درس وكل اختبار.</p> }
                @default { <p>فريق: الاحترافي، إضافةً إلى لوحة مشتركة.</p> }
              }
            </app-code-output>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapStructural" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="track">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card variant="danger" label="1 · المشكلة" heading="عندما تتغيّر القائمة، أي صف هو أيّ؟">
            <p class="mt-2 text-sm text-stone-400">
              عندما تتغيّر المصفوفة، يجب أن يقرّر Angular أي صفوف موجودة يُبقيها، وأيها يرميها، وأيها يبنيها.
              تعبير <code class="text-gold-300" dir="ltr">track</code> هو كيف تخبره من هو من.
              إن اخترت تعبيرًا خاطئًا فإما يعيد بناء صفوف بلا حاجة، أو يعيد استخدام صف لعنصر خاطئ،
              فيظهر ما كتبته على فيلم مختلف.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="2 · النموذج الذهني" heading="بطاقات أسماء في مؤتمر">
            <p class="mt-2 text-sm text-stone-400">
              <code class="text-gold-300" dir="ltr">track item.id</code>
              يعطي كل شخص بطاقة اسم، فعندما يُعاد ترتيب القاعة يجد الجميع كرسيه.
              <code class="text-gold-300" dir="ltr">track $index</code>
              يقول فقط «الكرسي رقم 2»، فعندما يغادر أحدهم يرث من يجلس الآن على الكرسي 2 متعلقات الشخص السابق.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="اكتب ملاحظة، ثم احذف أول فيلم" headingSize="lg">
            <p class="mt-2 text-sm text-stone-400">
              اكتب ملاحظة على <strong class="text-stone-200" dir="ltr">Totoro</strong>، ثم اضغط «احذف أول فيلم».
              جرّب كل زرّ وراقب أين تذهب الملاحظة.
              ثم اضغط «إعادة تحميل» لترى ماذا يحدث عندما تصل الأفلام نفسها ككائنات جديدة.
            </p>
            <app-track-demo
              [modeAria]="ui.trackModeAria"
              [listAria]="ui.trackListAria"
              [noteAria]="ui.trackNoteAria"
              [notePlaceholder]="ui.trackNotePlaceholder"
              [removeLabel]="ui.trackRemove"
              [reloadLabel]="ui.trackReload"
              [resetLabel]="ui.trackReset"
              [builtLabel]="ui.trackBuilt"
              [destroyedLabel]="ui.trackDestroyed"
            />
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="قاعدة عملية" heading="أيّهما أستخدم؟">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>
                العناصر لها معرّف ثابت (من خادم أو قاعدة بيانات)؟
                <code class="text-gold-300" dir="ltr">track item.id</code>.
                هذا الاختيار الافتراضي.
              </li>
              <li>
                قائمة ثابتة من قيم بسيطة لا تُعاد ترتيبها؟
                <code class="text-gold-300" dir="ltr">track $index</code>
                أو
                <code class="text-gold-300" dir="ltr">track item</code>
                مناسبان.
              </li>
              <li>لا تتتبّع أبدًا بشيء يتغيّر أثناء عمل المستخدم، مثل اسم يمكنه تعديله.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="قبل أن تشغّله">
            <app-predict-output
              [challenge]="trackChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>
          <app-recap class="mt-5" [items]="recapTrack" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="attribute">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <div class="mt-8 grid gap-5 md:grid-cols-2">
            <app-lesson-card
              class="md:col-span-2"
              label="سمة · توجيهتك الخاصة"
              heading="appHighlight — العنصر نفسه، سلوك جديد"
              tone="amber"
              headingSize="lg"
            >
              <p class="mt-2 text-sm text-stone-400">
                تستخدم التوجيهة
                <code class="text-gold-300" dir="ltr">@HostListener</code>
                للاستماع لأحداث الماوس على العنصر المطبَّقة عليه، و
                <code class="text-gold-300" dir="ltr">@HostBinding</code>
                لتحديث تنسيق العنصر نفسه — بلا إضافة عنصر جديد أو حذفه.
              </p>
              <app-flow-diagram class="mt-4 block" from="(mouseenter)/(mouseleave)" to="@HostBinding style" direction="right" />
              <app-code-output
                class="mt-4 block"
                [code]="highlightCode"
                caption="حرّك الماوس فوق السطر. التوجيهة تستمع للعنصر وتغيّر تنسيقه."
                [codeLabel]="ui.code"
                [seesLabel]="ui.sees"
                [frameLabel]="ui.frame"
              >
                <p class="cursor-pointer rounded-xl border border-gold-400/30 p-4 text-stone-200" appHighlight>
                  مرّر فوقي. <code dir="ltr">appHighlight</code> يغيّر خلفيتي.
                </p>
              </app-code-output>
            </app-lesson-card>
          </div>
          <app-recap class="mt-5" [items]="recapAttribute" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="built-in">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <div class="mt-8 grid gap-5 md:grid-cols-2">
            <app-lesson-card label="مدمجة · مرجع" heading="توجيهات أخرى ستقابلها" headingSize="lg">
              <p class="mt-2 text-sm text-stone-400">
                يأتي Angular بتوجيهات تستخدمها من غير كتابة أي كود. القوالب الجديدة تفضّل
                <code class="text-gold-300" dir="ltr">&#64;if</code>
                و
                <code class="text-gold-300" dir="ltr">&#64;for</code>،
                لكنك ستظل تراها في المشاريع القائمة.
              </p>
              <ul class="mt-4 space-y-2 text-sm text-stone-300">
                <li><code class="text-gold-300" dir="ltr">[ngClass]</code> — يضيف أو يحذف فئات CSS من كائن أو سلسلة.</li>
                <li><code class="text-gold-300" dir="ltr">[ngStyle]</code> — يضبط تنسيقات مضمَّنة من كائن.</li>
                <li>
                  <code class="text-gold-300" dir="ltr">*ngSwitchCase</code>
                  /
                  <code class="text-gold-300" dir="ltr">*ngSwitchDefault</code>
                  — يعرض واحدًا من عدة قوالب.
                </li>
              </ul>
              <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">&lt;p [ngClass]="&#123; 'text-rose-400': isLate &#125;"&gt;Due today&lt;/p&gt;</pre>
            </app-lesson-card>
          </div>

          <app-common-mistake
            class="mt-5"
            title="فحصان متعاكسان بدل &#64;else واحد"
            [wrong]="mistakeElseWrong"
            [right]="mistakeElseRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            كتلتان منفصلتان تعكسان بعضهما يسهل أن تخرجان عن التزامن. واحد
            <code class="text-gold-300" dir="ltr">&#64;if</code>
            مع
            <code class="text-gold-300" dir="ltr">&#64;else</code>
            يغطي الحالتين دائمًا.
          </app-common-mistake>

          <app-common-mistake
            class="mt-5"
            title="نسيان استيراد التوجيهة"
            [wrong]="mistakeImportWrong"
            [right]="mistakeImportRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            سمة عادية مثل
            <code class="text-gold-300" dir="ltr">appHighlight</code>
            تُتجاهل بصمت عندما لا تكون التوجيهة في
            <code class="text-gold-300" dir="ltr">imports</code>
            الخاصة بالـ component. لا شيء يتعطل، ولا شيء يحدث.
          </app-common-mistake>

          <app-recap class="mt-5" [items]="recapBuiltIn" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="try-it">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <div class="mt-8 grid gap-5 md:grid-cols-2">
            <app-lesson-card
              class="md:col-span-2"
              variant="highlight"
              label="سمة · توجيهة مخصّصة ثانية"
              heading="appNumbersOnly — أوقف المفتاح الخاطئ قبل أن يصل"
              tone="amber"
              headingSize="lg"
            >
              <p class="mt-2 text-sm text-stone-400">
                بدل التحقق <em>بعد</em> أن يكتب المستخدم حرفًا، تستمع هذه التوجيهة على
                <code class="text-gold-300" dir="ltr">(keydown)</code>
                وتستدعي
                <code class="text-gold-300" dir="ltr">event.preventDefault()</code>
                قبل أن يصل أي حرف غير رقمي إلى الحقل —
                ومفاتيح الأسهم وBackspace ونسخ/لصق رقم صالح ما زالت تعمل.
                كما تنظّف النص الملصوق.
              </p>

              <div class="mt-5 grid gap-5 md:grid-cols-2">
                <div class="min-w-0">
                  <label class="text-xs text-stone-400">جرّب كتابة حروف أو رموز، أو الصق "abc123" — الأرقام فقط تمرّ</label>
                  <input
                    aria-label="رقم الهاتف"
                    type="text"
                    inputmode="numeric"
                    appNumbersOnly
                    (blocked)="onBlocked($event)"
                    [ngModel]="phoneValue()"
                    (ngModelChange)="phoneValue.set($event)"
                    placeholder="مثال: 0100 123 4567"
                    dir="ltr"
                    class="mt-2 w-full rounded-xl border border-stone-700 bg-stone-900 px-4 py-2.5 text-stone-100 placeholder:text-stone-500 focus:border-gold-400 focus:outline-none"
                  />
                  <div class="mt-3 flex items-center justify-between text-xs">
                    <span class="text-stone-500">
                      القيمة: <code class="text-gold-300" dir="ltr">{{ phoneValue() || '—' }}</code>
                    </span>
                    <span [class.text-rose-400]="blockedCount() > 0" [class.text-stone-600]="blockedCount() === 0">
                      محاولات محظورة: {{ blockedCount() }}
                    </span>
                  </div>
                  @if (lastBlocked()) {
                    <p class="mt-2 text-xs text-rose-300">✗ حُظر "{{ lastBlocked() }}" — ليس رقمًا.</p>
                  }
                </div>
                <div class="min-w-0">
                  <p class="text-xs text-stone-500">التوجيهة</p>
                  <pre class="mt-2 overflow-x-auto rounded-xl bg-stone-950 p-4 text-[11px] leading-relaxed text-gold-200" dir="ltr">&#64;Directive(&#123; selector: '[appNumbersOnly]' &#125;)
export class NumbersOnlyDirective &#123;
  readonly blocked = output&lt;string&gt;();

  &#64;HostListener('keydown', ['$event'])
  onKeyDown(e: KeyboardEvent) &#123;
    if (isNavigationKey(e) || e.ctrlKey) return;
    if (!/^[0-9]$/.test(e.key)) &#123;
      e.preventDefault();
      this.blocked.emit(e.key);
    &#125;
  &#125;
&#125;</pre>
                  <p class="mt-3 text-xs text-stone-500" dir="ltr"><code>&lt;input appNumbersOnly (blocked)="onBlocked($event)"&gt;</code></p>
                </div>
              </div>
            </app-lesson-card>
          </div>
          <app-lesson-card class="mt-5" variant="highlight" label="رتّبها" heading="ماذا يحدث عندما تضغط مفتاحًا في appNumbersOnly">
            <p class="mt-2 text-sm text-stone-400">رتّب هذه الخطوات كما يشغّلها Angular والمتصفح لمفتاح حرف واحد.</p>
            <app-order-steps
              [steps]="keydownSteps"
              explanation="المتصفح يطلق keydown أولًا. يعمل مستمع المضيف في التوجيهة، وللمفتاح غير الرقمي يستدعي preventDefault() ويُصدِر blocked. لأن الإجراء الافتراضي أُلغي، لا يصل الحرف إلى الحقل، فلا تتغيّر القيمة."
              [checkLabel]="ui.checkOrder"
              [resetLabel]="ui.startOver"
              [rightOrderLabel]="ui.rightOrder"
              [partialLabel]="ui.partialOrder"
              [partialHint]="ui.partialHint"
              [moveUpAria]="ui.moveUp"
              [moveDownAria]="ui.moveDown"
            />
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
export class DirectivesArComponent extends DirectivesComponent {
  protected readonly ui = UI;

  /** Arabic user-facing strings inside the switch sample; structure stays LTR English API. */
  protected readonly switchCodeAr = `@switch (plan()) {
  @case ('free') { <p>مجاني: 3 دروس في الأسبوع.</p> }
  @case ('pro') { <p>احترافي: كل درس وكل اختبار.</p> }
  @default { <p>فريق: الاحترافي، إضافةً إلى لوحة مشتركة.</p> }
}`;

  override tips = [
    '@if: اعرض شيئًا بشروط',
    '@for: كرّر قائمة',
    'appHighlight: سلوكنا المخصّص',
  ];

  protected override readonly recapStructural = [
    'التوجيهات الهيكلية تضيف عناصر أو تحذفها: @if و@for و@switch.',
    'قيمة @if الكاذبة تُخرج العنصر من الـ DOM؛ display:none يخفيه فقط.',
    '@for يكرّر قالبًا مرة لكل عنصر ويحتاج تعبير track.',
  ];
  protected override readonly recapTrack = [
    'track يخبر Angular أي صف هو أيّ عندما تتغيّر القائمة.',
    'فضّل معرّفًا ثابتًا: track item.id.',
    'لا تتتبّع أبدًا بقيمة يمكن للمستخدم تعديلها.',
  ];
  protected override readonly recapAttribute = [
    'توجيهة السمة تغيّر عنصرًا موجودًا أصلًا.',
    '@HostListener يستمع لأحداث على عنصر المضيف.',
    'استخدمها لمشاركة سلوك واحد عبر عناصر كثيرة.',
  ];
  protected override readonly recapBuiltIn = [
    'ngClass وngStyle ما زالا موجودين، لكن [class.x] و[style.x] يكفيان عادةً.',
    'استخدم @if واحدًا مع @else بدل فحصين متعاكسين.',
    'أدرج التوجيهة دائمًا في imports قبل استخدامها.',
  ];
  protected override readonly recapTry = [
    'التوجيهة يمكنها إيقاف ضغطة مفتاح قبل أن تصل إلى الحقل.',
    'preventDefault() يلغي الإجراء الافتراضي للمتصفح؛ وoutput() يخبر الأب.',
    'الوجهة التالية: التواصل بين الـ components.',
  ];

  override readonly trackChallenge: PredictChallenge = {
    question:
      'القائمة متتبَّعة بـ $index وكتبت ملاحظة على الصف 2 (Totoro). حذفت أول فيلم. أين الملاحظة الآن؟',
    options: [
      { id: 'moved', text: 'على Totoro، الذي أصبح الآن الصف 1' },
      { id: 'stayed', text: 'ما زالت على الصف 2، الذي أصبح الآن Spirited Away' },
      { id: 'gone', text: 'الملاحظة حُذفت' },
    ],
    correct: 'stayed',
    explanation:
      'مع track $index، الصف 2 هو «الصف نفسه» قبل وبعد. Angular يعيد استخدامه ويحدّث عنوانه فقط، فتبقى الملاحظة على الصف 2 الذي صار لفيلم مختلف. track item.id كان سينقل الصف كله مع Totoro.',
  };

  override readonly keydownSteps = [
    'المستخدم يضغط مفتاح حرف',
    'المتصفح يطلق keydown على الحقل',
    'يعمل مستمع المضيف في التوجيهة ويستدعي preventDefault()',
    'الحرف لا يُدرَج أبدًا ويُصدَر blocked',
  ];

  override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'ما الفرق الجوهري بين توجيهة هيكلية وتوجيهة سمة؟',
      answer:
        'التوجيهات الهيكلية (*ngIf و*ngFor و@if و@for) تضيف عناصر إلى الـ DOM أو تحذفها؛ وتوجيهات السمة (ngClass وappHighlight) تغيّر عنصرًا موجودًا من غير إضافته أو حذفه.',
    },
    {
      question: 'لماذا تحتاج appNumbersOnly معالجة حدث اللصق بشكل منفصل عن keydown؟',
      answer:
        'لصق النص لا يطلق حدث keydown واحدًا لكل حرف، فـ keydown وحده لن يلتقط الأحرف غير الرقمية القادمة من اللصق.',
    },
    {
      question: 'متى تكتب توجيهة مخصّصة بدل تكرار المنطق في كل component؟',
      answer:
        'عندما تحتاج السلوك الصغير نفسه على الـ DOM (تمييز عند المرور، تصفية إدخال) على عناصر متعددة غير مرتبطة.',
    },
  ];
}
