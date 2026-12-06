import { LiveAnnouncer } from '@angular/cdk/a11y';
import { AccordionContent, AccordionGroup, AccordionPanel, AccordionTrigger } from '@angular/aria/accordion';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CodeOutputComponent } from '../../shared/code-output.component';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import type { PredictChallenge } from '../../shared/predict-output.component';
import { PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import { AccessibilityComponent } from './accessibility.component';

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
  nothing: 'لا شيء',
  nothingYet: 'لا شيء بعد',
  focusOn: 'التركيز على:',
  announced: 'أُعلن:',
  saveNote: 'احفظ الملاحظة',
  save: 'حفظ',
  cancel: 'إلغاء',
  subscribe: 'اشترك',
  aLink: 'رابط',
  divBtn: 'div:',
  realBtn: 'زر:',
} as const;

/**
 * Arabic body for Accessibility. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    AccordionContent,
    AccordionGroup,
    AccordionPanel,
    AccordionTrigger,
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
  template: `
    <app-lesson-player [topicId]="'accessibility'" [section]="section()">
      <ng-template appLessonSection="why">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="إمكانية الوصول" illustration="accessibility">
            إمكانية الوصول تعني أن يستطيع الناس استخدام تطبيقك بأي طريقة يعملون بها: بلوحة المفاتيح بدل الفأرة، بقارئ شاشة، ببصر ضعيف، أو بيد واحدة على الهاتف.
            وهي أيضًا متطلب قانوني في أماكن كثيرة، وتجعل تطبيقك أفضل للجميع.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="الصفحة قد تبدو صحيحة وتظل غير قابلة للاستخدام">
            <p class="mt-2 text-sm text-stone-400">
              إن كان الزر
              <code class="text-gold-300" dir="ltr">&lt;div&gt;</code>
              مزيّنًا، مستخدم الفأرة يرى زرًا. مستخدم لوحة المفاتيح لا يصل إليه، وقارئ الشاشة لا يقول عنه شيئًا.
              الصفحة تبدو نفسها، لكنها مكسورة لهم.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="2 · النموذج الذهني" heading="جمهاران يقرآن صفحتك">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">العينان</strong> تقرآن البكسل: الألوان والحجم والتخطيط.</li>
              <li><strong class="text-stone-100">البرمجيات</strong> تقرأ البنية: أي عنصر زر، عنوان، قائمة، وما اسم كل منها. قارئات الشاشة ولوحة المفاتيح تعتمد عليها.</li>
              <li>HTML الجيد يخدم الاثنين معًا. معظم إمكانية الوصول هي ببساطة استخدام العنصر الصحيح.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="3 · الأساسيات" heading="خمس عادات تغطي معظمها">
            <ol class="mt-3 list-decimal space-y-1 ps-5 text-sm text-stone-300">
              <li>استخدم عنصر HTML الصحيح للمهمة.</li>
              <li>كل ما يُنقَر يجب أن يعمل بلوحة المفاتيح.</li>
              <li>كل صورة وزر وحقل يحتاج اسمًا.</li>
              <li>يجب أن يكون للنص تباين كافٍ مع خلفيته.</li>
              <li>أخبر المستخدم عندما يتغيّر شيء بلا إعادة تحميل الصفحة.</li>
            </ol>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapWhy" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="semantic">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="جرّب" heading="div يشبه زرًا، وزر حقيقي">
            <p class="mt-2 text-sm text-stone-400">
              انقر الاثنين بالفأرة: يعملان. الآن اضغط
              <kbd class="rounded border border-stone-600 px-1.5 text-xs" dir="ltr">Tab</kbd>
              حتى يُركَّز أحدهما واضغط
              <kbd class="rounded border border-stone-600 px-1.5 text-xs" dir="ltr">Enter</kbd>.
              واحد فقط يجيب.
            </p>
            <app-code-output
              class="mt-4 block"
              [code]="semanticCode"
              caption="الزر الحقيقي يحصل على التركيز وEnter وSpace ودورًا، بلا كود إضافي."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
            >
              <div class="flex flex-wrap items-center gap-4">
                <div (click)="fakeCount.update(n => n + 1)" class="cursor-pointer rounded-xl bg-stone-700 px-4 py-2 text-sm font-semibold text-stone-100">{{ ui.divBtn }} {{ fakeCount() }}</div>
                <button type="button" (click)="realCount.update(n => n + 1)" class="rounded-xl bg-gold-solid px-4 py-2 text-sm font-semibold text-white hover:bg-gold-solid-hover">{{ ui.realBtn }} {{ realCount() }}</button>
              </div>
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="اختر" heading="العنصر الصحيح للمهمة">
            <div class="mt-3 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">تريد</th><th class="px-4 py-2 font-semibold">استخدم</th><th class="px-4 py-2 font-semibold">لا</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of elementsAr; track row.want) {
                    <tr>
                      <td class="px-4 py-2 text-stone-200">{{ row.want }}</td>
                      <td class="whitespace-nowrap px-4 py-2 font-mono text-xs text-gold-300" dir="ltr">{{ row.use }}</td>
                      <td class="whitespace-nowrap px-4 py-2 font-mono text-xs" dir="ltr">{{ row.not }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="أيها قابل للوصول؟">
            <app-predict-output
              [challenge]="elementChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>


          <app-lesson-card class="mt-5" label="التسميات" heading="يجب ربط label بحقلها">
            <p class="mt-2 text-sm text-stone-400">
              يسمّي
              <code class="text-gold-300" dir="ltr">&lt;label&gt;</code>
              حقل إدخال عندما يطابق
              <code class="text-gold-300" dir="ltr">for</code>
              معرّف
              <code class="text-gold-300" dir="ltr">id</code>
              للحقل، أو عندما يغلّف الحقل.
              الجلوس بجواره، أو مشاركة
              <code class="text-gold-300" dir="ltr">name</code>،
              لا يربطهما.
            </p>
          </app-lesson-card>

          <app-common-mistake
            class="mt-5"
            title="صورة أو زر أيقونة بلا اسم"
            [wrong]="mistakeNameWrong"
            [right]="mistakeNameRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            قارئ الشاشة يقرأ الزر باسمه. أيقونة وحدها بلا اسم، فيقول فقط «زر». أضف نصًا أو
            <code class="text-gold-300" dir="ltr">aria-label</code>.
            الصور تحتاج نص
            <code class="text-gold-300" dir="ltr">alt</code>،
            والزخرفية فقط تحصل على
            <code class="text-gold-300" dir="ltr">alt=""</code>.
          </app-common-mistake>

          <app-recap class="mt-5" [items]="recapSemantic" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="keyboard">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="جرّب" heading="تنقّل في الصفحة بـ Tab">
            <p class="mt-2 text-sm text-stone-400">
              انقر مرة في الفراغ داخل الصندوق، ثم اضغط
              <kbd class="rounded border border-stone-600 px-1.5 text-xs" dir="ltr">Tab</kbd>
              و
              <kbd class="rounded border border-stone-600 px-1.5 text-xs" dir="ltr">Shift</kbd>+<kbd class="rounded border border-stone-600 px-1.5 text-xs" dir="ltr">Tab</kbd>.
              الصفحة تقول أين التركيز.
            </p>
            <div class="mt-4 rounded-xl border border-stone-700 p-4" (focusin)="onFocusAr($event)" (focusout)="focusName.set(ui.nothing)">
              <div class="flex flex-wrap gap-3">
                <button type="button" data-name="حفظ" class="rounded-xl bg-gold-solid px-4 py-2 text-sm font-semibold text-white">{{ ui.save }}</button>
                <button type="button" data-name="إلغاء" class="rounded-xl border border-stone-600 px-4 py-2 text-sm font-semibold text-stone-100">{{ ui.cancel }}</button>
                <label class="flex items-center gap-2 text-sm text-stone-200"><input type="checkbox" data-name="مربع اشترك" class="h-4 w-4" /> {{ ui.subscribe }}</label>
                <a href="#keyboard" data-name="رابط" (click)="$event.preventDefault()" class="text-sm font-semibold text-gold-300 underline">{{ ui.aLink }}</a>
              </div>
              <p class="mt-3 text-sm text-stone-400" aria-live="polite">{{ ui.focusOn }} <strong class="text-gold-300">{{ focusName() }}</strong></p>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="القواعد" heading="ما يحتاجه مستخدم لوحة المفاتيح">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>
                <strong class="text-stone-100">حلقة تركيز ظاهرة.</strong>
                لا تحذفها بـ
                <code class="text-gold-300" dir="ltr">outline: none</code>
                إلا إن رسمت أفضل منها.
              </li>
              <li>
                <strong class="text-stone-100">ترتيب منطقي.</strong>
                Tab يتبع ترتيب HTML. لا تقاومه بـ
                <code class="text-gold-300" dir="ltr">tabindex="5"</code>؛
                استخدم فقط
                <code class="text-gold-300" dir="ltr">0</code>
                أو
                <code class="text-gold-300" dir="ltr">-1</code>.
              </li>
              <li><strong class="text-stone-100">لا فخاخ.</strong> الحوار قد يحبس التركيز داخله، لكن Escape يجب أن يغلقه ويعيد التركيز إلى حيث كان المستخدم.</li>
              <li><strong class="text-stone-100">طريق للتخطّي.</strong> رابط «تخطَّ إلى المحتوى» أول الصفحة يوفّر ضغطات Tab كثيرة.</li>
            </ul>
          </app-lesson-card>

          <app-common-mistake
            class="mt-5"
            title="إزالة حدود التركيز"
            [wrong]="mistakeFocusWrong"
            [right]="mistakeFocusRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            بلا حلقة تركيز لا يعرف مستخدم لوحة المفاتيح أين هو. استبدل الافتراضي بحلقة واضحة من عندك، لا بلا شيء.
          </app-common-mistake>

          <app-recap class="mt-5" [items]="recapKeyboard" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="aria">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="أعلن" heading="أخبر قارئ الشاشة بتغيير">
            <p class="mt-2 text-sm text-stone-400">
              حين يتغيّر شيء بلا إعادة تحميل الصفحة، مثل «تم الحفظ»، لن يلاحظ قارئ الشاشة وحده. 
              <code class="text-gold-300" dir="ltr">LiveAnnouncer</code>
              من CDK ينطق الرسالة (الصندوق أدناه يعرض ما طُلب قوله).
            </p>
            <div class="mt-3 flex flex-wrap items-center gap-3">
              <button type="button" (click)="saveAr()" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">{{ ui.saveNote }}</button>
              <p class="text-sm text-stone-300" data-testid="announced">{{ ui.announced }} <strong class="text-gold-300">{{ announced() || ui.nothingYet }}</strong></p>
            </div>
            <pre class="mt-4" [appCode]="announceCodeAr"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="ANGULAR ARIA" heading="مكوّنات قابلة للوصول، جاهزة للتنسيق">
            <p class="mt-2 text-sm text-stone-400">
              <code class="text-gold-300" dir="ltr">&#64;angular/aria</code>
              (مستقرة في Angular 22) مجموعة توجيهات
              <em>headless</em>:
              تضيف سلوك لوحة المفاتيح والأدوار وسمات
              <code class="text-gold-300" dir="ltr">aria-*</code>
              لأنماط مثل accordion وtabs وmenu وlistbox وcombobox وtree وgrid. أنت تأتي بـ HTML وCSS.
              جرّب الـ accordion بالفأرة ومفاتيح الأسهم وHome وEnd وEnter.
            </p>
            <app-code-output
              class="mt-4 block"
              [code]="ariaCode"
              caption="افحص الأزرار: aria-expanded وaria-controls تُضاف نيابة عنك."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
            >
              <div ngAccordionGroup [multiExpandable]="false" class="divide-y divide-stone-700 rounded-xl border border-stone-700">
                @for (item of faqAr; track item.id; let i = $index) {
                  <div>
                    <h3>
                      <button ngAccordionTrigger [panel]="panel" type="button"
                              class="flex min-h-11 w-full items-center justify-between px-3 py-2 text-start text-sm font-semibold text-stone-100 hover:bg-stone-800">
                        {{ item.question }}
                      </button>
                    </h3>
                    <div ngAccordionPanel #panel="ngAccordionPanel">
                      <ng-template ngAccordionContent>
                        <p class="px-3 pb-3 text-sm text-stone-400">{{ item.answer }}</p>
                      </ng-template>
                    </div>
                  </div>
                }
              </div>
            </app-code-output>
          </app-lesson-card>


          <app-lesson-card class="mt-5" label="الربط" heading="كيف يكتب Angular السمات والخصائص">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><code class="text-gold-300" dir="ltr">role</code> ليست خاصية DOM، فـ <code class="text-gold-300" dir="ltr">[role]</code> تفشل بـ <code class="text-gold-300" dir="ltr">NG0303</code> ولا ترسم شيئًا. اكتب <code class="text-gold-300" dir="ltr">[attr.role]</code>، أو استخدم ربط خصائص <code class="text-gold-300" dir="ltr">aria-*</code> التي يقبلها Angular (مثل <code class="text-gold-300" dir="ltr">[aria-label]</code>).</li>
              <li><code class="text-gold-300" dir="ltr">[attr.x]="null"</code> (أو <code class="text-gold-300" dir="ltr">undefined</code>) تزيل السمة. القيمة المنطقية <code class="text-gold-300" dir="ltr">false</code> تُكتب نصًا <code class="text-gold-300" dir="ltr">"false"</code>، وهي قيمة حقيقية لـ <code class="text-gold-300" dir="ltr">aria-expanded</code> وما زالت تعطّل عنصر التحكم مع <code class="text-gold-300" dir="ltr">[attr.disabled]</code>.</li>
              <li><code class="text-gold-300" dir="ltr">[disabled]="false"</code> لا تضيف شيئًا. فضّل ربط الخاصية على <code class="text-gold-300" dir="ltr">[attr.disabled]</code>.</li>
              <li><code class="text-gold-300" dir="ltr">[alt]="null"</code> تضبط الخاصية، ويحوّلها المتصفح إلى النص <code class="text-gold-300" dir="ltr">"null"</code>. استخدم <code class="text-gold-300" dir="ltr">[attr.alt]</code> حين تريد إزالة السمة، أو مرّر نصًا حقيقيًا.</li>
            </ul>
            <pre class="mt-3" [appCode]="attrBindCode" dir="ltr"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="قاعدة ARIA" heading="بلا ARIA خير من ARIA سيئة">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              سمات ARIA تغيّر فقط ما يُقال للبرمجيات المساعدة، لا ما يفعله المتصفح. 
              <code class="text-gold-300" dir="ltr">role="button"</code>
              على div يقول إنه زر لكنه لا يجعله قابلًا للتركيز ولا يجيب Enter. استخدم العنصر الحقيقي أولًا، وARIA ثانيًا.
            </p>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapAria" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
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
export class AccessibilityArComponent extends AccessibilityComponent {
  protected readonly ui = UI;
  private readonly announcerAr = inject(LiveAnnouncer);

  constructor() {
    super();
    this.focusName.set(UI.nothing);
  }

  protected onFocusAr(event: FocusEvent): void {
    const name = (event.target as HTMLElement).dataset['name'];
    this.focusName.set(name ?? UI.nothing);
  }

  protected saveAr(): void {
    const message = 'تم حفظ الملاحظة';
    this.announced.set(message);
    void this.announcerAr.announce(message, 'polite');
  }

  protected readonly announceCodeAr = `private announcer = inject(LiveAnnouncer);

save() {
  this.notes.save();
  this.announcer.announce('تم حفظ الملاحظة', 'polite');   // يُقرأ بلا نقل التركيز
}`;

  protected readonly faqAr = [
    { id: 1, question: 'ما هو المكوّن headless؟', answer: 'يجلب السلوك وإمكانية الوصول، بلا أنماط. أنت تختار كيف يبدو.' },
    { id: 2, question: 'أي مفاتيح يدعم؟', answer: 'الأسهم تنتقل بين العناصر، Home وEnd تقفزان للأول والأخير، وEnter أو Space يفتح واحدًا.' },
    { id: 3, question: 'هل ما زلت بحاجة لاختباره؟', answer: 'نعم. افحص تسمياتك ومحتواك بلوحة مفاتيح وقارئ شاشة.' },
  ];

  protected readonly elementsAr = [
    { want: 'شيء للضغط', use: '<button>', not: '<div (click)>' },
    { want: 'رابط لصفحة أخرى', use: '<a href>', not: '<span (click)>' },
    { want: 'عنوان الصفحة والأقسام', use: '<h1> to <h3>', not: '<div class="big">' },
    { want: 'قائمة عناصر', use: '<ul> and <li>', not: 'several <div>' },
    { want: 'حقل نص باسم', use: '<label for> and <input>', not: 'placeholder only' },
  ];

  protected override readonly elementChallenge: PredictChallenge = {
    question: 'تحتاج عنصر تحكم يحذف ملفًا. أيها قابل للوصول افتراضيًا؟',
    options: [
      { id: 'a', text: '<div class="btn" (click)="remove()">Delete</div>' },
      { id: 'b', text: '<span role="button" (click)="remove()">Delete</span>' },
      { id: 'c', text: '<button type="button" (click)="remove()">Delete</button>' },
      { id: 'd', text: '<img src="trash.svg" (click)="remove()">' },
    ],
    correct: 'c',
    explanation: 'الزر الحقيقي قابل للتركيز، يجيب Enter وSpace، ويُعلن كزر. الباقي يحتاج عملًا إضافيًا، والصورة بلا اسم.',
  };

  protected override readonly recapWhy = [
    'إمكانية الوصول تتيح استخدام تطبيقك بلوحة مفاتيح أو قارئ شاشة أو بصر ضعيف.',
    'المتصفح والبرمجيات المساعدة تقرأ البنية، لا البكسل فقط.',
    'معظمها ببساطة استخدام العنصر الصحيح.',
  ];
  protected override readonly recapSemantic = [
    'استخدم button للإجراءات، وa للروابط، وh1 إلى h3 للعناوين، وul للقوائم.',
    'كل عنصر تحكم يحتاج اسمًا: نصًا أو label أو aria-label؛ والـ label تلفّ الحقل أو تطابق for مع id.',
    'الصور تحتاج نص alt؛ الزخرفية تحصل على alt="". فضّل [attr.alt] عند إزالته.',
  ];
  protected override readonly recapKeyboard = [
    'كل شيء يجب أن يعمل بـ Tab وShift+Tab وEnter وSpace وEscape.',
    'أبقِ حلقة تركيز واضحة؛ لا تحذفها أبدًا.',
    'استخدم tabindex فقط كـ 0 أو -1؛ وفضّل [disabled] على [attr.disabled].',
    'استخدم tabindex فقط كـ 0 أو -1، وأضف رابط تخطّي.',
  ];
  protected override readonly recapAria = [
    'LiveAnnouncer يخبر قارئ الشاشة بتغييرات بلا إعادة تحميل الصفحة.',
    '[role] تفشل (NG0303)؛ استخدم [attr.role] أو ربط خصائص aria-*. القيمة null تزيل السمة؛ وfalse تكتب "false".',
    'ARIA تغيّر ما يُعلن لا ما يفعله المتصفح: استخدم العناصر الحقيقية أولًا.',
    '@angular/aria يعطي سلوكًا قابلًا للوصول لـ accordion وtabs وmenu وغيرها، بلا أنماط.',
  ];

  protected override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'لماذا يكون div مزيّن زرًا سيئًا؟',
      answer: 'لا يمكن الوصول إليه بـ Tab، يتجاهل Enter وSpace، وقارئ الشاشة لا يعرف أنه زر.',
    },
    {
      question: 'متى تحتاج aria-label؟',
      answer: 'عندما لا يكون لعنصر التحكم نص ظاهر، مثل زر أيقونة فقط، حتى يبقى لقارئ الشاشة اسم يقرأه.',
    },
    {
      question: 'ماذا يفعل LiveAnnouncer؟',
      answer: 'يجعل قارئ الشاشة ينطق رسالة، مثل «تم حفظ الملاحظة»، حين يتغيّر شيء بلا إعادة تحميل الصفحة.',
    },
  ];
}
