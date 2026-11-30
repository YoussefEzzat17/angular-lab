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
import { ContentProjectionComponent } from './content-projection.component';
import {
  CounterDemoComponent,
  FancyCardComponent,
  SlotCardComponent,
  TabPanelComponent,
  TabsComponent,
} from './content-projection-demos';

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
  frame: 'النتيجة في المتصفح',
  cardContentAria: 'المحتوى داخل البطاقة',
  counterLabel: 'عدّاد الابن:',
  namePlaceholder: 'اكتب هنا',
  nameAria: 'حقل تجريبي',
} as const;

/**
 * Arabic body for Content Projection & Queries. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CodeOutputComponent,
    CommonMistakeComponent,
    RecapComponent,
    CodeBlockDirective,
    CounterDemoComponent,
    FancyCardComponent,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    PageHeaderComponent,
    PredictOutputComponent,
    SlotCardComponent,
    TabPanelComponent,
    TabsComponent,
  ],
  template: `
    <app-lesson-player [topicId]="'content-projection'" [section]="section()">
      <ng-template appLessonSection="ng-content">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="Content Projection والاستعلامات" illustration="projection">
            يمكن لـ <code class="text-gold-300">input()</code> أن يمرّر سلسلة أو كائنًا إلى component، لكن ليس قطعة HTML.
            عندما تريد غلافًا قابلًا لإعادة الاستخدام — بطاقة أو حوارًا أو لوحة — يعرض
            <em>ما يكتبه الأب داخله</em>، تستخدم
            <strong class="text-stone-200">content projection</strong>.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · الفكرة" heading="الـ component يترك فراغًا، والأب يملؤه">
            <p class="mt-2 text-sm text-stone-400">
              داخل template الغلاف تكتب <code class="text-gold-300">&lt;ng-content /&gt;</code>.
              أي شيء يضعه الأب بين وسمي الغلاف يُنقل إلى ذلك الموضع.
            </p>
            <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ wrapperCode }}</pre>
            <app-code-output
              class="mt-4 block"
              [code]="parentCode"
              caption="كُتب الـ h3 والـ p في الأب. يظهران داخل فراغ البطاقة."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              <app-fancy-card>
                <h3 class="font-bold text-stone-100">مرحبًا</h3>
                <p class="text-sm text-stone-300">يمكن وضع أي شيء هنا.</p>
              </app-fancy-card>
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="2 · جرّب" heading="البطاقة نفسها، محتوى مختلف">
            <p class="mt-2 text-sm text-stone-400">اختر ما يدخل داخلها. component البطاقة لا يتغيّر أبدًا.</p>
            <div class="mt-3 flex flex-wrap gap-2" role="group" [attr.aria-label]="ui.cardContentAria">
              @for (option of cardOptions; track option.id) {
                <button
                  type="button"
                  [attr.data-testid]="'card-option-' + option.id"
                  [attr.aria-pressed]="cardContent() === option.id"
                  (click)="cardContent.set(option.id)"
                  class="min-h-11 rounded-xl border px-4 text-sm font-semibold transition"
                  [class]="cardContent() === option.id ? 'border-gold-400 bg-gold-500/15 text-gold-300' : 'border-stone-700 text-stone-300 hover:bg-stone-800'"
                >
                  {{ option.label }}
                </button>
              }
            </div>
            <div class="mt-4">
              <app-fancy-card>
                @switch (cardContent()) {
                  @case ('text') {
                    <p class="text-sm text-stone-200">جملة نصّية فقط.</p>
                  }
                  @case ('list') {
                    <ul class="list-disc space-y-1 ps-5 text-sm text-stone-200">
                      <li>قائمة</li>
                      <li>من ثلاثة</li>
                      <li>عناصر</li>
                    </ul>
                  }
                  @default {
                    <button type="button" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white">زر حقيقي</button>
                  }
                }
              </app-fancy-card>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="danger" label="انتبه" heading="المحتوى المُسقَط يُنشأ حتى لو كان مخفيًا">
            <p class="mt-2 text-sm text-stone-300">
              الأب ينشئ كل ما بين الوسمين فورًا. إن وضع الغلاف <code class="text-gold-300">&lt;ng-content /&gt;</code> داخل
              <code class="text-gold-300">&#64;if</code> قيمته false، فلن يظهر المحتوى، لكن components الخاصة به بُنيت فعلًا.
              للمحتوى الذي يجب أن يُنشأ فقط عند الظهور، مرّر template بدلًا من ذلك.
            </p>
          </app-lesson-card>
          <app-recap class="mt-5" [items]="recapIdea" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="slots">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="3 · فتحات مسمّاة" heading="استخدم select لإرسال المحتوى إلى مواضع مختلفة">
            <p class="mt-2 text-sm text-stone-400">
              أعطِ <code class="text-gold-300">&lt;ng-content&gt;</code> خاصية <code class="text-gold-300">select</code> فيذهب إليها المحتوى المطابق فقط.
              تقبل محدّد CSS: خاصية أو class أو اسم عنصر. كل ما لا يطابق فتحة يذهب إلى
              <code class="text-gold-300">&lt;ng-content /&gt;</code> العادي.
            </p>
            <app-code-output
              class="mt-4 block"
              [code]="slotsCode"
              caption="ترتيب الوسوم في الأب لا يهم: card-title يصل دائمًا إلى الترويسة وcard-footer إلى التذييل."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              <app-slot-card>
                <span card-title>طلب #1042</span>
                <p>عنصران في الطريق. ستصلك رسالة عند وصولهما.</p>
                <span card-footer>طُلب اليوم</span>
              </app-slot-card>
            </app-code-output>
          </app-lesson-card>

          <app-common-mistake
            class="mt-5"
            title="نسيان الأقواس في select"
            [wrong]="mistakeSelectWrong"
            [right]="mistakeSelectRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            <code class="text-gold-300">select</code> يقبل محدّد CSS. بلا أقواس يبحث عن عنصر اسمه
            <code class="text-gold-300">card-title</code>، فلا يجد شيئًا، ويسقط المحتوى في الفتحة الافتراضية.
          </app-common-mistake>

          <app-lesson-card class="mt-5" label="مفيد أن تعرف" heading="قاعدتان صغيرتان">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>المحتوى الذي لا يطابق فتحة، ولا يوجد <code class="text-gold-300">&lt;ng-content /&gt;</code> عادي، لا يظهر ببساطة. لا يُرفع خطأ.</li>
              <li>يمكنك نقل محتوى إلى فتحة لا يطابقها يدويًا بـ <code class="text-gold-300">ngProjectAs</code>، مثلًا على <code class="text-gold-300">&lt;ng-container&gt;</code>.</li>
            </ul>
          </app-lesson-card>
          <app-recap class="mt-5" [items]="recapSlots" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="queries">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="5 · الاستعلامات" heading="الوصول إلى ما بداخل: view أو content">
            <p class="mt-2 text-sm text-stone-400">الاستعلام يعطي الـ component إشارة (signal) تشير إلى شيء داخله. هناك موضعان للبحث:</p>
            <div class="mt-3 grid gap-3 sm:grid-cols-2">
              <div class="rounded-xl bg-stone-950 p-4">
                <p class="font-mono text-sm font-bold text-gold-300" dir="ltr">viewChild / viewChildren</p>
                <p class="mt-1 text-sm text-stone-300">أشياء في <strong class="text-stone-100">template الخاص بي</strong>: أبنائي، عناصري ذات <code class="text-gold-300">#ref</code>.</p>
              </div>
              <div class="rounded-xl bg-stone-950 p-4">
                <p class="font-mono text-sm font-bold text-gold-300" dir="ltr">contentChild / contentChildren</p>
                <p class="mt-1 text-sm text-stone-300">أشياء <strong class="text-stone-100">وضعها الأب داخلي</strong> عبر الإسقاط.</p>
              </div>
            </div>
            <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ queriesCode }}</pre>
            <p class="mt-3 text-sm text-stone-400">
              كل استعلام هو signal. يحمل <code class="text-gold-300">undefined</code> حتى يوجد الشيء؛ استخدم
              <code class="text-gold-300">viewChild.required</code> إن كان يجب أن يكون موجودًا دائمًا.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="6 · viewChild" heading="استدعِ دالة على ابن، وركّز على عنصر">
            <app-counter-demo class="mt-3 block" [label]="ui.counterLabel" />
            <div class="mt-3 flex flex-wrap items-center gap-3">
              <button type="button" data-testid="reset-child" (click)="resetCounter()" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">
                صفّر الابن من الأب
              </button>
            </div>
            <div class="mt-4 flex flex-wrap items-center gap-3">
              <input
                #nameInput
                type="text"
                [placeholder]="ui.namePlaceholder"
                [attr.aria-label]="ui.nameAria"
                class="min-h-11 rounded-xl border border-stone-700 bg-stone-900 px-3 text-sm text-stone-100 focus:border-gold-400 focus:outline-none"
              />
              <button type="button" data-testid="focus-input" (click)="focusInput()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-100 hover:bg-stone-800">
                ركّز على الحقل
              </button>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="7 · contentChildren" heading="تبويبات تبني نفسها من أبنائها">
            <p class="mt-2 text-sm text-stone-400">
              component التبويبات لا يسرد تبويباته. يطلب كل <code class="text-gold-300">app-tab-panel</code> وُضع داخله ويرسم زرًا لكل واحد.
              أضف لوحة أو احذفها فتتبعها الأزرار.
            </p>
            <div class="mt-3">
              <button type="button" data-testid="toggle-reviews" (click)="showReviews.set(!showReviews())" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-100 hover:bg-stone-800">
                {{ showReviews() ? 'احذف تبويب المراجعات' : 'أضف تبويب مراجعات' }}
              </button>
            </div>
            <div class="mt-4 rounded-2xl border border-stone-800 bg-stone-900 p-4">
              <app-tabs>
                <app-tab-panel title="التفاصيل"><p>حقيبة ظهر متينة بجيبين.</p></app-tab-panel>
                <app-tab-panel title="الشحن"><p>يُشحن خلال يومين.</p></app-tab-panel>
                @if (showReviews()) {
                  <app-tab-panel title="المراجعات"><p>4.8 من 5 من 212 مراجعة.</p></app-tab-panel>
                }
              </app-tabs>
            </div>
          </app-lesson-card>
          <app-common-mistake
            class="mt-5"
            title="استخدام استعلام قبل أن يوجد"
            [wrong]="mistakeQueryWrong"
            [right]="mistakeQueryRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            الاستعلام يحمل <code class="text-gold-300">undefined</code> حتى يُنشأ الشيء، مثلًا في الـ constructor أو قبل أول رسم.
            استخدم <code class="text-gold-300">?.</code>، أو انتظر <code class="text-gold-300">afterNextRender()</code>.
          </app-common-mistake>

          <app-recap class="mt-5" [items]="recapQueries" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="try-it">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="توقّع" heading="أين تذهب الفقرة؟">
            <app-predict-output
              [challenge]="projectionChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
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
export class ContentProjectionArComponent extends ContentProjectionComponent {
  protected readonly ui = UI;

  protected override readonly cardOptions = [
    { id: 'text' as const, label: 'نص' },
    { id: 'list' as const, label: 'قائمة' },
    { id: 'button' as const, label: 'زر' },
  ];

  protected override readonly recapIdea = [
    '<ng-content /> فراغ؛ الأب يملؤه بأي شيء.',
    'استخدمه للأغلفة مثل البطاقات والحوارات واللوحات.',
    'استخدم input() للقيم، وcontent projection للـ markup.',
  ];
  protected override readonly recapSlots = [
    'select يرسل المحتوى المطابق إلى فتحة مسمّاة.',
    'المحدّد يمكن أن يكون خاصية أو class أو اسم عنصر.',
    'المحتوى الذي لا يطابق فتحة يُترك بهدوء دون عرض.',
  ];
  protected override readonly recapQueries = [
    'viewChild يبحث في template الخاص بي؛ contentChild يبحث فيما أُسقط داخلي.',
    'كل استعلام signal قد يكون undefined في البداية.',
    'contentChildren يبني أشياء مثل التبويبات مما يوفّره الأب.',
  ];
  protected override readonly recapTry = [
    'بلا ng-content لا مكان للمحتوى المُسقَط، ولا خطأ.',
    'تعرف الآن اللبنات الأربع للـ components القابلة لإعادة الاستخدام.',
    'الوجهة التالية: النماذج والتنقّل.',
  ];

  protected override readonly projectionChallenge: PredictChallenge = {
    question: 'component البطاقة ليس فيه <ng-content> في template الخاص به. ماذا يحدث للفقرة؟',
    code: '<!-- app-card template: <div class="card"></div> -->\n<app-card>\n  <p>Hello</p>\n</app-card>',
    options: [
      { id: 'inside', text: 'تظهر Hello داخل البطاقة' },
      { id: 'error', text: 'يفشل البناء بخطأ' },
      { id: 'nothing', text: 'لا شيء: الفقرة بلا مكان تذهب إليه' },
      { id: 'after', text: 'تظهر Hello بعد البطاقة' },
    ],
    correct: 'nothing',
    explanation:
      'المحتوى المُسقَط يظهر فقط حيث يوجد ng-content. بلا ng-content يترك Angular المحتوى بهدوء دون عرض. لا يُرفع خطأ.',
  };

  protected override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'متى تلجأ إلى content projection بدل input()؟',
      answer:
        'عندما يوفّر الأب markup لا قيمة فقط: بطاقة أو حوار أو لوحة تلفّ ما يكتبه الأب داخلها.',
    },
    {
      question: 'ما الفرق بين viewChild وcontentChild؟',
      answer:
        'viewChild يبحث في template الـ component نفسه. contentChild يبحث فيما أسقطه الأب بين وسمي الـ component.',
    },
    {
      question: 'لماذا يكون الاستعلام signal؟',
      answer:
        'الشيء قد لا يوجد بعد، أو قد يظهر ويختفي. كـ signal يحمل undefined حتى يُعثر عليه، وتتحدّث الـ effects أو القيم المحسوبة عند تغيّره.',
    },
  ];
}
