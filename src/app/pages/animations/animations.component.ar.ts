import { ChangeDetectionStrategy, Component } from '@angular/core';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CodeOutputComponent } from '../../shared/code-output.component';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { PredictChallenge, PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import { AnimationsComponent } from './animations.component';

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
  code: 'الكود',
  sees: 'ما يراه المستخدم',
  addRow: 'أضف صفًا',
  clearAll: 'امسح الكل',
  noRows: 'لا صفوف. أضف واحدًا.',
  toggleCard: 'بدّل البطاقة',
  fadeText: 'أتلاشى وأنزل حين تكون الفئة مفعّلة.',
  removeAria: 'أزل ',
} as const;

/**
 * Arabic body for Animations. Logic and demos come from the English component; only copy and the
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
    PageHeaderComponent,
    PredictOutputComponent,
    RecapComponent,
  ],
  styles: `
    .row-enter { animation: row-in 320ms var(--ease-out); }
    .row-leave { animation: row-out 200ms var(--ease-out) forwards; }
    .fade { transition: opacity 400ms var(--ease-out), transform 400ms var(--ease-out); }
    .fade-off { opacity: 0.25; transform: translateY(6px); }
    @keyframes row-in { from { opacity: 0; transform: translateX(16px); } to { opacity: 1; transform: none; } }
    @keyframes row-out { from { opacity: 1; transform: none; } to { opacity: 0; transform: translateX(-16px); } }
    /* Less motion, same feedback: rows still fade in and out, the card still dims; nothing slides. */
    @media (prefers-reduced-motion: reduce) {
      .row-enter { animation: row-fade-in 200ms var(--ease-out); }
      .row-leave { animation: row-fade-out 150ms var(--ease-out) forwards; }
      .fade { transition: opacity 200ms var(--ease-out); }
      .fade-off { transform: none; }
    }
    @keyframes row-fade-in { from { opacity: 0; } }
    @keyframes row-fade-out { to { opacity: 0; } }
  `,
  template: `
    <app-lesson-player [topicId]="'animations'" [section]="section()">
      <ng-template appLessonSection="why">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="الحركات" illustration="animations">
            الحركة الجيدة تشرح ما حدث للتو: «أُضيف هذا»، «ذهب ذاك»، «انظر هنا». السيئة مجرد زينة تبطئ الناس.
            Angular يتيح لك تحريك العناصر عند دخولها وخروجها من الصفحة بـ CSS عادي وسمتين صغيرتين.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="عناصر تظهر وتختفي بلا إشارة">
            <p class="mt-2 text-sm text-stone-400">
              حين يُضاف عنصر لقائمة يظهر فجأة وتقفز بقية القائمة. وحين يُزال يختفي وقد لا يلاحظ المستخدم ما تغيّر.
              حركة قصيرة تجعل التغيير مرئيًا وتشعر بالهدوء أكثر.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="2 · النموذج الذهني" heading="دخول وخروج على خشبة مسرح">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">الدخول:</strong> حين يضيف Angular العنصر، يضيف فئة CSS الخاصة بك لتشغيل دخولها.</li>
              <li><strong class="text-stone-100">الخروج:</strong> قبل الإزالة يضيف فئة و<em>ينتظر</em> انتهاء الخروج ثم يزيل العنصر.</li>
              <li><strong class="text-stone-100">بينهما:</strong> لا شيء يتحرك. أبقِ الحركات قصيرة، 150 إلى 400 ميلي ثانية.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="3 · متى تحرّك" heading="حرّك للشرح، لا للاستعراض">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>جيد: عناصر تُضاف أو تُزال، لوحة تُفتح، رسالة تظهر.</li>
              <li>بحذر: أي شيء يدور أو يومض أو يتحرك كثيرًا. قد يسبب انزعاجًا أو يصعّب قراءة النص.</li>
              <li>دائمًا: امنح من يطلب حركة أقل نسخة أهدأ.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="متى يُزال العنصر؟">
            <app-predict-output
              [challenge]="leaveChallenge"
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

      <ng-template appLessonSection="enter-leave">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="جرّب" heading="أضف صفوفًا وأزلها">
            <p class="mt-2 text-sm text-stone-400">
              كل صف عليه
              <code class="text-gold-300" dir="ltr">animate.enter="row-enter"</code>
              و
              <code class="text-gold-300" dir="ltr">animate.leave="row-leave"</code>.
              أزل صفًا وشاهده ينزلق بعيدًا <em>قبل</em> أن يغادر الصفحة.
            </p>
            <div class="mt-3 flex flex-wrap gap-2">
              <button type="button" (click)="addRow()" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">{{ ui.addRow }}</button>
              <button type="button" (click)="rows.set([])" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">{{ ui.clearAll }}</button>
            </div>
            <app-code-output class="mt-4 block" [code]="enterLeaveCode" caption="بلا مكتبة حركة وبلا وحدة إضافية: سمتان وCSS خاص بك." [codeLabel]="ui.code" [seesLabel]="ui.sees">
              <ul class="min-h-24 space-y-2" aria-live="polite">
                @for (row of rows(); track row.id) {
                  <li animate.enter="row-enter" animate.leave="row-leave" data-motion-safe class="flex items-center justify-between rounded-xl bg-stone-800 px-3 py-2 text-sm text-stone-100" data-testid="row">
                    {{ row.title }}
                    <button type="button" (click)="removeRow(row.id)" [attr.aria-label]="ui.removeAria + row.title" class="grid h-11 w-11 place-items-center rounded-lg text-stone-300 hover:bg-stone-700">✕</button>
                  </li>
                } @empty {
                  <li class="text-sm text-stone-500">{{ ui.noRows }}</li>
                }
              </ul>
            </app-code-output>
          </app-lesson-card>

          <app-common-mistake class="mt-5" title="استخدام display: none في فئة الخروج" [wrong]="mistakeLeaveWrong" [right]="mistakeLeaveRight" [eyebrow]="ui.mistakeEyebrow" [avoidLabel]="ui.avoid" [doThisLabel]="ui.doThis" [ariaPrefix]="ui.mistakeAria">
            Angular ينتظر انتهاء حركة الخروج. إن أخفت الفئة العنصر فورًا، لا شيء يُرى. حرّك الشفافية أو الموضع، ودع Angular يزيل العنصر في النهاية.
          </app-common-mistake>

          <app-lesson-card class="mt-5" label="ما ينتظره Angular" heading="متى بالضبط يخرج العنصر؟">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>عند الإدراج يضيف Angular فئة الدخول، ويزيلها عند انتهاء الحركة.</li>
              <li>وعند الإزالة يضيف فئة الخروج وينتظر <em>أطول</em> حركة على العنصر. أما انتهاء حركة أقصر منها فيُتجاهل.</li>
              <li>وعندما لا يجد ما ينتظره يزيل العنصر في الإطار التالي: فئة لا تحرّك شيئًا (مثل <code class="text-gold-300" dir="ltr">display: none</code>)، أو حركة تتكرر إلى ما لا نهاية.</li>
              <li>والأبناء يُحسبون أيضًا. العنصر داخل الجزء المُزال الذي عليه <code class="text-gold-300" dir="ltr">animate.leave</code> يُبقي الجزء كله في الصفحة حتى تنتهي حركته.</li>
              <li>وعلى الـ server لا يفعل الـ attributes شيئًا: لا تُضاف فئة، ويخرج العنصر المُزال فورًا. ولا حاجة إلى فحص المنصة.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="كودك أنت" heading="دالة عندما لا تكفي الفئة">
            <p class="mt-2 text-sm text-stone-400">
              مع الأقواس يستدعي
              <code class="text-gold-300" dir="ltr">(animate.leave)</code>
              دالتك بحدث فيه العنصر
              <code class="text-gold-300" dir="ltr">target</code>
              ودالة
              <code class="text-gold-300" dir="ltr">animationComplete()</code>.
              يزيل Angular العنصر عندما تستدعيها، أو بعد أربع ثوانٍ إن لم تفعل. ولا يُطلق الاستدعاء
              <code class="text-gold-300" dir="ltr">element.animate()</code>
              الحدث
              <code class="text-gold-300" dir="ltr">animationend</code>،
              فاستدعِها من الـ promise المسمى
              <code class="text-gold-300" dir="ltr">finished</code>.
            </p>
            <pre class="mt-3" [appCode]="leaveFunctionCode"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="القائمة" heading="تتبّع الصفوف بشيء يخص الصف نفسه">
            <p class="mt-2 text-sm text-stone-400">
              <code class="text-gold-300" dir="ltr">track row.id</code>
              يربط كل عنصر بصفه، فيكون عنصر الصف المحذوف هو الذي يخرج. أما مع
              <code class="text-gold-300" dir="ltr">track $index</code>
              فتُربط العناصر بالمواضع: احذف الصف الأول فينزلق العنصر <em>الأخير</em> بعيدًا، بينما يتغيّر نص الأول فقط.
            </p>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapEnter" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="css">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="أداتان" heading="انتقالات من أ إلى ب، وإطارات مفتاحية لمسار">
            <div class="mt-3 grid gap-4 sm:grid-cols-2">
              <div class="rounded-xl bg-stone-800 p-4">
                <p class="font-mono text-sm font-bold text-gold-300" dir="ltr">transition</p>
                <p class="mt-1 text-sm text-stone-300">يتغيّر بسلاسة بين حالتين، مثل إضافة فئة. جيد للتمرير فوق والتبديل.</p>
              </div>
              <div class="rounded-xl bg-stone-800 p-4">
                <p class="font-mono text-sm font-bold text-gold-300" dir="ltr">&#64;keyframes</p>
                <p class="mt-1 text-sm text-stone-300">يصف خطوات على الطريق، حتى من لا شيء. جيد للدخول والخروج لأن العنصر بلا «قبل».</p>
              </div>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="شاهده" heading="انتقال بين حالتين">
            <div class="mt-3">
              <button type="button" [attr.aria-pressed]="dimmed()" (click)="dimmed.update(v => !v)" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">{{ ui.toggleCard }}</button>
            </div>
            <app-code-output class="mt-4 block" [code]="transitionCode" caption="إضافة فئة واحدة وإزالتها يكفيان. المتصفح يملأ الخطوات." [codeLabel]="ui.code" [seesLabel]="ui.sees">
              <div data-motion-safe class="fade rounded-xl bg-stone-800 p-4 text-sm text-stone-100" [class.fade-off]="dimmed()">{{ ui.fadeText }}</div>
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="خصائص جيدة" heading="حرّك opacity وtransform">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              <code class="text-gold-300" dir="ltr">opacity</code>
              و
              <code class="text-gold-300" dir="ltr">transform</code>
              رخيصان للمتصفح. تحريك
              <code class="text-gold-300" dir="ltr">height</code>
              أو
              <code class="text-gold-300" dir="ltr">width</code>
              أو
              <code class="text-gold-300" dir="ltr">top</code>
              يجبره على إعادة تخطيط الصفحة في كل إطار وقد يبدو متقطّعًا على الهواتف.
            </p>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapCss" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="motion">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الإعداد" heading="بعض الناس يطلبون من نظامهم حركة أقل">
            <p class="mt-2 text-sm text-stone-400">
              المحتوى المتحرك قد يدوّخ البعض أو يمرضهم. أنظمة التشغيل فيها إعداد «تقليل الحركة»، والمتصفح يخبر CSS عبر
              <code class="text-gold-300" dir="ltr">prefers-reduced-motion</code>.
              احترمه.
            </p>
            <pre class="mt-3" [appCode]="motionCode" dir="ltr"></pre>
            <p class="mt-3 text-sm text-stone-300">نظامك يطلب حركة مخفّضة: <strong class="text-gold-300" data-testid="reduced">{{ reduced ? 'نعم' : 'لا' }}</strong></p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="كيف" heading="أبقِ التغيير، أسقط الحركة">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>لا تزل التغذية الراجعة. يجب أن يظهر الصف ويختفي، دون انزلاق فقط.</li>
              <li>استبدل الانزلاق بتلاشٍ قصير (تتغيّر <code class="text-gold-300" dir="ltr">opacity</code> فقط)، فيبقى التغيير مرئيًا. ولإلغاء الخروج تمامًا استخدم <code class="text-gold-300" dir="ltr">animation: none</code>: وعندما لا يجد Angular ما ينتظره يزيل العنصر فورًا.</li>
              <li>حركات هذا الدرس تتبع الإعداد. فعّل «تقليل الحركة» في نظامك لترى الصفوف تتغيّر دون انزلاق.</li>
            </ul>
          </app-lesson-card>

          <app-common-mistake class="mt-5" title="حركة تتكرر بلا نهاية" [wrong]="mistakeLoopWrong" [right]="mistakeLoopRight" [eyebrow]="ui.mistakeEyebrow" [avoidLabel]="ui.avoid" [doThisLabel]="ui.doThis" [ariaPrefix]="ui.mistakeAria">
            أي شيء يتحرك للأبد يسرق الانتباه ولا يمكن إيقافه. شغّله مرة، أو امنح المستخدم تحكم إيقاف مؤقت.
          </app-common-mistake>

          <app-recap class="mt-5" [items]="recapMotion" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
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
export class AnimationsArComponent extends AnimationsComponent {
  protected readonly ui = UI;

  constructor() {
    super();
    this.rows.set([{ id: 1, title: 'تعلّم Angular' }]);
  }

  protected override addRow(): void {
    this.rows.update((list) => [...list, { id: this.nextId, title: `مهمة رقم ${this.nextId++}` }]);
  }

  protected override readonly leaveChallenge: PredictChallenge = {
    question: 'عنصر عليه animate.leave="slide-out" وتزيله بـ @if. متى يخرجه Angular من الصفحة؟',
    options: [
      { id: 'a', text: 'فورًا' },
      { id: 'b', text: 'بعد انتهاء حركة slide-out' },
      { id: 'c', text: 'أبدًا' },
      { id: 'd', text: 'فقط بعد إعادة تحميل الصفحة' },
    ],
    correct: 'b',
    explanation: 'Angular يضيف فئة الخروج وينتظر انتهاء الحركة، فيرى المستخدم الخروج، ثم يزيل العنصر.',
  };

  protected override readonly recapWhy = [
    'حرّك لشرح تغيّر، لا للزينة.',
    'animate.enter يعمل عند إضافة عنصر؛ animate.leave قبل إزالته.',
    'أبقِ الحركات قصيرة وهادئة.',
  ];
  protected override readonly recapEnter = [
    'ضع animate.enter وanimate.leave على العنصر بأسماء فئات CSS.',
    'Angular ينتظر انتهاء حركة الخروج قبل إزالة العنصر.',
    'لا حاجة لوحدة أو مكتبة إضافية.',
    'ينتظر أطول حركة، ويزيل العنصر فورًا عندما لا توجد حركة أو توجد حركة لا نهائية فقط.',
  ];
  protected override readonly recapCss = [
    'استخدم transition من أ إلى ب، وkeyframes للدخول والخروج.',
    'حرّك opacity وtransform، لا height أو width.',
    'بدّل فئة واحدة ودع المتصفح يملأ الخطوات.',
  ];
  protected override readonly recapMotion = [
    'prefers-reduced-motion يخبرك أن أحدًا يريد حركة أقل.',
    'قصّر الحركة أو أوقفها؛ فالتغيير نفسه يبقى ظاهرًا.',
    'تجنّب الحلقات اللانهائية.',
  ];

  protected override readonly checkItems: KnowledgeCheckItem[] = [
    { question: 'ماذا يفعل animate.leave؟', answer: 'يضيف فئتك لعنصر على وشك الإزالة، وينتظر Angular انتهاء تلك الحركة قبل إخراجه من الصفحة.' },
    { question: 'لماذا تحرّك opacity وtransform؟', answer: 'المتصفح ينفّذهما برخص دون إعادة تخطيط الصفحة، فيبقيان سلسين حتى على الهواتف.' },
    { question: 'كيف تحترم من يريد حركة أقل؟', answer: 'استخدم استعلام prefers-reduced-motion لتقصير الحركة أو إزالتها، مع إبقاء التغيير نفسه مرئيًا.' },
  ];
}
