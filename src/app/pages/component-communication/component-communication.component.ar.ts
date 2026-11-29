import { ChangeDetectionStrategy, Component } from '@angular/core';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CodeOutputComponent } from '../../shared/code-output.component';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { FlowArrowComponent } from '../../shared/flow-arrow.component';
import { FlowDiagramComponent } from '../../shared/flow-diagram.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { OrderStepsComponent } from '../../shared/order-steps.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { PredictChallenge, PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import { TitlePreviewComponent } from '../../shared/title-preview.component';
import { ComponentCommunicationComponent } from './component-communication.component';
import { StarRatingComponent } from './star-rating-demo.component';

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
  childEyebrow: 'مكوّن الابن',
  childBlurbBefore: 'وصل هذا العنوان من الأب عبر ',
  childBlurbAfter: '.',
  childAction: 'أضف إلى قائمة المشاهدة',
} as const;

/**
 * Arabic body for Component Communication. Logic and demos come from the English component; only copy and the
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
    TitlePreviewComponent,
    StarRatingComponent,
    FlowArrowComponent,
    FlowDiagramComponent,
    KnowledgeCheckComponent,
    OrderStepsComponent,
    PageHeaderComponent,
    PredictOutputComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
  ],
  template: `
    <app-lesson-player [topicId]="'communication'" [section]="section()">
      <ng-template appLessonSection="input">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="التواصل بين الـ Components" illustration="communication">
            الـ components صغيرة ومستقلّة، فتحتاج طريقة واضحة للتحدّث فيما بينها. الأب يمرّر بيانات للابن بـ
            <code class="text-gold-300">input()</code>. والابن يخبر الأب أن شيئًا حدث بـ
            <code class="text-gold-300">output()</code>.
            هذان يغطيان معظم ما تحتاج الـ components أن تقوله.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="الابن لا يرى بيانات أبيه">
            <p class="mt-2 text-sm text-stone-400">
              لكل component حقوله الخاصة. بطاقة منتج لا تعرف أي منتج تعرض، والصفحة لا تعرف متى ضُغط زر البطاقة.
              Angular يعطيهما قناتين صريحتين باتجاه واحد بدل أن يصل كلّ منهما إلى داخل الآخر.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="2 · النموذج الذهني" heading="مدير وعضو فريق" tone="amber">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">input()</strong> هو الموجز الذي يسلّمه المدير. العضو يقرؤه ولا يعيد كتابته.</li>
              <li><strong class="text-stone-100">output()</strong> هو التقرير الذي يرسله العضو: «أنهيت هذا.» والمدير يقرّر ماذا يفعل.</li>
              <li>البيانات تنزل <strong class="text-stone-100">للأسفل</strong> عبر الـ inputs. والأحداث تصعد <strong class="text-stone-100">للأعلى</strong> عبر الـ outputs. هذا الاتجاه الواحد يسهّل تتبّع الأخطاء.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="3 · input()" heading="مرّر البيانات للأسفل كخاصية">
            <p class="mt-2 text-sm text-stone-400">
              الابن يعلن <code class="text-gold-300">input()</code>. وهو signal، فتقرؤه بأقواس. الأب يربطه كأي خاصية أخرى، ويتحدّث الابن كلما تغيّرت قيمة الأب.
            </p>
            <app-code-output
              class="mt-4 block"
              [code]="inputCode"
              caption="اكتب في الصندوق: تتغيّر قيمة الأب، والابن يعرضها."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              <label class="text-xs text-stone-400" for="input-demo-ar">الأب: selectedTitle</label>
              <input id="input-demo-ar" [value]="demoTitle()" (input)="demoTitle.set($any($event.target).value)"
                     class="mt-1 mb-3 w-full rounded-xl border border-stone-600 bg-stone-800 px-3 py-2 text-stone-100 focus:border-gold-400 focus:outline-none" />
              <app-title-preview
                [title]="demoTitle()"
                [eyebrow]="ui.childEyebrow"
                [blurbBefore]="ui.childBlurbBefore"
                [blurbAfter]="ui.childBlurbAfter"
                [actionLabel]="ui.childAction"
              />
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="4 · الأنواع" heading="مطلوب، افتراضي، ومحوَّل">
            <pre class="mt-3 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ flavoursCode }}</pre>
            <p class="mt-3 text-sm text-stone-400">
              <code class="text-gold-300">input.required()</code> يجعل البناء يفشل إن نسي الأب تعيينه. فيُكتشف الخطأ قبل أن يفتح أحد الصفحة.
            </p>
          </app-lesson-card>
        <app-recap class="mt-5" [items]="recapInput" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="output">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="5 · output()" heading="أصدر حدثًا، ودع الأب يقرّر">
            <p class="mt-2 text-sm text-stone-400">
              الابن يرفع حدثًا بـ <code class="text-gold-300">output()</code> و<code class="text-gold-300">emit()</code>. الأب يستمع بـ
              <code class="text-gold-300">(eventName)</code> ويعالجه في إحدى دواله. الابن لا يحتاج أن يعرف من يستمع.
            </p>
            <app-code-output
              class="mt-4 block"
              [code]="outputCode"
              caption="اضغط الزر داخل الابن. الأب يشغّل دالته الخاصة."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              <app-title-preview
                [title]="'My Neighbor Totoro'"
                (addToWatchlist)="heard.set($event)"
                [eyebrow]="ui.childEyebrow"
                [blurbBefore]="ui.childBlurbBefore"
                [blurbAfter]="ui.childBlurbAfter"
                [actionLabel]="ui.childAction"
              />
              <p class="mt-3 text-sm text-stone-400">الأب سمع: <strong class="text-stone-100"><bdi>{{ heard() || '—' }}</bdi></strong></p>
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="6 · التسمية" heading="سمّ الـ outputs بما حدث">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>استخدم اسم حدث في الماضي أو اسمًا عاديًا: <code class="text-gold-300">added</code>، <code class="text-gold-300">saved</code>، <code class="text-gold-300">selected</code>.</li>
              <li>لا تبدأه بـ <code class="text-gold-300">on</code>. المعالج في الأب هو الذي يُسمّى <code class="text-gold-300">onAdded</code>.</li>
              <li>لا تُعد استخدام اسم حدث متصفّح مثل <code class="text-gold-300">click</code> أو <code class="text-gold-300">change</code>. سيُطلق الـ output والحدث الأصلي معًا.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="الطريقة الأقدم" heading="ستظل ترى الـ decorators">
            <p class="mt-2 text-sm text-stone-400">
              الكود القديم يستخدم <code class="text-gold-300">&#64;Input()</code> و<code class="text-gold-300">&#64;Output()</code> مع
              <code class="text-gold-300">EventEmitter</code>. يعملان بالطريقة نفسها من جهة الأب. الكود الجديد ينبغي أن يستخدم
              <code class="text-gold-300">input()</code> و<code class="text-gold-300">output()</code> لأنهما أدقّ نوعًا ويعملان مع الـ signals.
            </p>
            <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ decoratorsCode }}</pre>
          </app-lesson-card>
        <app-recap class="mt-5" [items]="recapOutput" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="model">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="7 · model()" heading="عندما يعدّل الأب والابن القيمة نفسها">
            <p class="mt-2 text-sm text-stone-400">
              بعض الأبناء يعدّلون قيمة يملكها الأب: تقييم، مفتاح تبديل، صندوق بحث.
              <code class="text-gold-300">model()</code> هو
              <code class="text-gold-300">input()</code> و<code class="text-gold-300">output()</code> في واحد. الأب يستخدم صيغة «الموز في الصندوق»
              <code class="text-gold-300">[(rating)]</code>، فيبقي الطرفان متزامنين في الاتجاهين.
            </p>
            <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ modelCode }}</pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="8 · جرّب" heading="انقر نجمة، ثم صفّر من الأب">
            <ol class="mt-2 list-decimal space-y-1 ps-5 text-sm text-stone-400">
              <li>انقر نجمة في الابن. يتغيّر رقم الأب.</li>
              <li>اضغط «إعادة تعيين» في الأب. تتبع نجوم الابن.</li>
            </ol>
            <div class="mt-4 grid gap-3 md:grid-cols-2">
              <div class="rounded-xl bg-stone-950 p-4">
                <p class="text-xs font-bold tracking-wider text-stone-500">الابن</p>
                <app-star-rating class="mt-2 block" [(rating)]="myRating" />
              </div>
              <div class="rounded-xl bg-stone-950 p-4">
                <p class="text-xs font-bold tracking-wider text-stone-500">الأب</p>
                <p class="mt-2 text-sm text-stone-300">الأب يحتفظ بـ: <strong class="text-gold-300" data-testid="parent-rating">{{ myRating() }}</strong> نجوم</p>
                <button
                  type="button"
                  data-testid="parent-reset"
                  (click)="myRating.set(0)"
                  class="mt-3 min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-100 hover:bg-stone-800"
                >
                  إعادة تعيين من الأب
                </button>
              </div>
            </div>
          </app-lesson-card>
        <app-recap class="mt-5" [items]="recapModel" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="when-service">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="9 · أي أداة؟" heading="طابق المهمة بالأداة">
            <div class="mt-4 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr>
                    <th class="px-4 py-2 font-semibold">الأداة</th>
                    <th class="px-4 py-2 font-semibold">استخدمها عندما</th>
                    <th class="px-4 py-2 font-semibold">شكلها</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of tools; track row.tool) {
                    <tr>
                      <td class="whitespace-nowrap px-4 py-2 font-mono text-gold-300" dir="ltr">{{ row.tool }}</td>
                      <td class="px-4 py-2">{{ row.when }}</td>
                      <td class="whitespace-nowrap px-4 py-2 font-mono text-xs" dir="ltr">{{ row.looks }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </app-lesson-card>

          <div class="mt-5 rounded-2xl border border-gold-400/20 bg-gold-950/30 p-6">
            <h2 class="font-bold text-gold-200">لماذا لا نشارك service فقط؟</h2>
            <p class="mt-2 text-sm text-stone-300">
              يمكنك ذلك. الـ services ممتازة للحالة المشتركة بين components كثيرة غير مرتبطة. لكن عندما تحتاج البيانات أن تنتقل فقط بين أب مباشر وابنه،
              <code class="text-gold-300">input()</code> و<code class="text-gold-300">output()</code> تُبقي العلاقة ظاهرة في الـ template، فمن يقرأ
              <code class="text-gold-300" dir="ltr">&lt;app-title-preview [title] (addToWatchlist)&gt;</code>
              يرى بالضبط ما يدخل وما يخرج. لا حاجة للبحث داخل service عمّن يستمع أيضًا.
            </p>
          </div>

          <app-lesson-card class="mt-5" variant="highlight" label="اختر" heading="أي أداة تناسب هذه المهمة؟">
            <app-predict-output
              [challenge]="cardChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="اختر مرة أخرى" heading="وهذه؟">
            <app-predict-output
              [challenge]="badgeChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-common-mistake
            class="mt-5"
            title="تعديل كائن مرّره الأب"
            [wrong]="mistakeMutateWrong"
            [right]="mistakeMutateRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            تعديل الـ input يكسر تدفق البيانات باتجاه واحد، فتتغيّر بيانات الأب من خلف ظهره وتصعب تتبّع الأخطاء. أصدر حدثًا ودع المالك يغيّر بياناته.
          </app-common-mistake>

          <app-common-mistake
            class="mt-5"
            title="نسيان الأقواس عند قراءة signal input"
            [wrong]="mistakeCallWrong"
            [right]="mistakeCallRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            الـ <code class="text-gold-300">input()</code> هو signal، والـ signal يُقرأ باستدعائه. بلا الأقواس تطبع الـ signal نفسه لا قيمته.
          </app-common-mistake>

          <app-lesson-card class="mt-5" variant="danger" label="اثنان إضافيان" heading="أين يخطئ تواصل الأب والابن">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">تمرير البيانات عبر أربع أو خمس طبقات.</strong> إن كانت الـ components الوسطى تمرّر قيمة فقط، فهذه إشارة لاستخدام service مشتركة.</li>
              <li><strong class="text-stone-100">حقن الأب لاستدعاء دواله.</strong> يعمل، لكن الابن يصبح قادرًا على العيش داخل ذلك الأب فقط. الـ output يبقيه قابلاً لإعادة الاستخدام.</li>
            </ul>
          </app-lesson-card>
        <app-recap class="mt-5" [items]="recapTools" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="try-it">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <div class="mt-8 flex flex-col gap-3 rounded-2xl border border-stone-800 bg-stone-900 p-5 sm:flex-row sm:items-center sm:justify-center sm:gap-8">
            <app-flow-diagram from="الأب" to="title = input()" direction="right" />
            <app-flow-diagram from="addToWatchlist = output()" to="الأب" direction="right" />
          </div>

          <div class="mt-6 grid gap-3 md:grid-cols-[1fr_auto_1fr] md:gap-x-5">
            <app-lesson-card label="مكوّن الأب" tone="emerald">
              <label class="mt-4 block text-sm font-medium" for="parent-title-ar">عنوان فيلم أو مسلسل</label>
              <input
                id="parent-title-ar"
                [value]="selectedTitle()"
                (input)="onTitleInput($event)"
                class="mt-2 w-full rounded-xl border border-stone-600 bg-stone-800 px-3 py-2.5 text-stone-100 focus:border-gold-400 focus:outline-none"
                placeholder="اكتب عنوانًا"
              />
              <p class="mt-5 text-sm text-stone-400">الأب يرسل هذه القيمة بـ:</p>
              <code class="mt-2 block rounded-lg bg-stone-950 p-3 text-sm text-gold-300" dir="ltr">[title]="selectedTitle()"</code>
            </app-lesson-card>

            <app-flow-arrow
              class="justify-self-center md:self-center"
              direction="down"
              turn
              label="title = input()"
              caption="أب → ابن"
              [active]="titleFlowing()"
            />

            <div class="flex min-w-0 flex-col gap-3">
              <app-title-preview
                [title]="selectedTitle()"
                (addToWatchlist)="receiveTitle($event)"
                [eyebrow]="ui.childEyebrow"
                [blurbBefore]="ui.childBlurbBefore"
                [blurbAfter]="ui.childBlurbAfter"
                [actionLabel]="ui.childAction"
              />
              <app-flow-arrow
                class="justify-center"
                tone="burgundy"
                label="addToWatchlist = output()"
                caption="ابن → أب"
                [active]="messageFlowing()"
              />
            </div>
          </div>

          <div class="mt-6 rounded-2xl border border-[rgb(var(--panel-danger-heading))]/30 bg-[rgb(var(--panel-danger-bg))] p-5">
            <p class="font-semibold text-[rgb(var(--panel-danger-heading))]">رسالة استلمها الأب</p>
            <p class="mt-2 text-stone-300" data-testid="received-message">{{ receivedMessage() || 'انقر «أضف إلى قائمة المشاهدة» في مكوّن الابن.' }}</p>
            <code class="mt-3 block text-sm text-[rgb(var(--panel-danger-heading))]" dir="ltr">(addToWatchlist)="receiveTitle($event)"</code>
          </div>

          <app-lesson-card class="mt-5" label="ما تدفّق" heading="آخر ما انتقل بينهما">
            <ul class="mt-3 space-y-1 text-sm" data-testid="flow-log" aria-live="polite">
              @for (line of log(); track $index) {
                <li [class]="line.startsWith('↓') ? 'text-emerald-300' : 'text-rose-300'">{{ line }}</li>
              } @empty {
                <li class="text-stone-500">اكتب عنوانًا أو اضغط زر الابن لترى الأحداث هنا.</li>
              }
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="رتّبها" heading="ماذا يحدث عند ضغط زر الابن؟">
            <app-order-steps
              [steps]="flowSteps"
              explanation="الابن يُصدر فقط. معالج الأب يعمل بالقيمة كـ $event، فيغيّر بيانات الأب، ويعرض الـ template الرسالة الجديدة. الابن لم يلمس الأب أبدًا."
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
export class ComponentCommunicationArComponent extends ComponentCommunicationComponent {
  protected readonly ui = UI;

  override onTitleInput(event: Event): void {
    const title = (event.target as HTMLInputElement).value;
    this.selectedTitle.set(title);
    this.log.update((lines) => [...lines, `↓ input: أرسل الأب «${title}» إلى الابن`].slice(-5));
    this.titleFlowing.set(true);
    setTimeout(() => this.titleFlowing.set(false), 1400);
  }

  override receiveTitle(title: string): void {
    this.receivedMessage.set(`استلم الأب: ${title}`);
    this.log.update((lines) => [...lines, `↑ output: أصدر الابن «${title}» إلى الأب`].slice(-5));
    this.messageFlowing.set(true);
    setTimeout(() => this.messageFlowing.set(false), 1400);
  }

  protected override readonly recapInput = [
    'input() يجلب البيانات من الأب إلى الأسفل؛ الابن يقرأها فقط.',
    'هو signal، فتقرؤه بأقواس: title().',
    'input.required() يجعل البناء يفشل إن نسيه الأب.',
  ];
  protected override readonly recapOutput = [
    'output() يرسل حدثًا للأعلى؛ الابن لا يعرف من يستمع.',
    'الأب يستمع بـ (eventName) ويعالجه في دالته.',
    'سمّ الـ outputs بما حدث، بلا بادئة on.',
  ];
  protected override readonly recapModel = [
    'model() هو input وoutput في واحد.',
    'الأب يستخدم [(value)] لإبقاء الطرفين متزامنين.',
    'استخدمه لما يعدّله الابن: تقييم، مفاتيح، صناديق بحث.',
  ];
  protected override readonly recapTools = [
    'أب وابن مباشران: input() وoutput().',
    'components كثيرة غير مرتبطة: service مشتركة.',
    'إن مُرّرت قيمة عبر طبقات فقط، انتقل إلى service.',
  ];
  protected override readonly recapTry = [
    'البيانات تنزل عبر الـ inputs، والأحداث تصعد عبر الـ outputs.',
    'الابن يُصدر فقط؛ الأب يقرّر ماذا يفعل.',
    'الوجهة التالية: content projection.',
  ];

  protected override readonly tools = [
    { tool: 'input()', when: 'الأب يعطي بيانات لابنه.', looks: '[title]="t"' },
    { tool: 'output()', when: 'الابن يخبر أباه أن شيئًا حدث.', looks: '(added)="onAdded($event)"' },
    { tool: 'model()', when: 'الأب والابن يعدّلان القيمة نفسها.', looks: '[(rating)]="r"' },
    { tool: 'a service', when: 'components غير مرتبطة تشارك حالة.', looks: 'inject(CartService)' },
    { tool: 'ng-content', when: 'الأب يوفّر markup لا قيمة فقط.', looks: '<app-card>…</app-card>' },
  ];

  protected override readonly cardChallenge: PredictChallenge = {
    question: 'بطاقة منتج يجب أن تخبر الصفحة أن زر «اشترِ» ضُغط. أي أداة تناسب؟',
    options: [
      { id: 'input', text: 'input()' },
      { id: 'output', text: 'output()' },
      { id: 'model', text: 'model()' },
      { id: 'service', text: 'service مشتركة' },
    ],
    correct: 'output',
    explanation: 'ابن يخبر أباه المباشر أن شيئًا حدث هو بالضبط ما وُجد من أجله output(). الصفحة تقرّر ماذا تفعل.',
  };

  protected override readonly badgeChallenge: PredictChallenge = {
    question: 'شارة سلّة في الترويسة وصفحة منتج، بعيدتان في الشجرة، يجب أن تعرضا السلّة نفسها. أي أداة تناسب؟',
    options: [
      { id: 'service', text: 'service مشتركة' },
      { id: 'input', text: 'input() عبر كل component بينهما' },
      { id: 'output', text: 'output() عبر كل component بينهما' },
      { id: 'content', text: 'ng-content' },
    ],
    correct: 'service',
    explanation: 'الاثنان ليسا أبًا وابنًا. الـ service مكان مشترك يقرآن منه بدل تمرير السلّة عبر كل ما بينهما.',
  };

  protected override readonly flowSteps = [
    'المستخدم يضغط الزر في الابن',
    'الابن يستدعي addToWatchlist.emit(title())',
    'Angular يشغّل معالج (addToWatchlist) في الأب بالقيمة كـ $event',
    'الأب يحدّث رسالته الخاصة',
    'الـ template يعرض الرسالة الجديدة',
  ];

  protected override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'كيف يرسل الأب بيانات إلى الابن؟',
      answer: 'الابن يعلن input() (أو input.required())، والأب يربطها بـ [prop]="value" في الـ template. الابن يقرأها بـ prop().',
    },
    {
      question: 'كيف يُعلم الابن أباه؟',
      answer: 'الابن يعلن output() ويستدعي emit(). الأب يستمع بـ (eventName)="handler($event)".',
    },
    {
      question: 'لماذا لا ينبغي للابن أن يغيّر قيمة الـ input مباشرة؟',
      answer: 'البيانات تسير باتجاه واحد، من الأب إلى الابن. الأب يملك القيمة، فتغييرها داخل الابن يكسر المصدر الواحد للحقيقة. أرسل حدثًا للأعلى، أو استخدم model() عندما يُفترض أن يعدّل الابن القيمة.',
    },
    {
      question: 'متى تستخدم model() بدل input() وoutput()؟',
      answer: 'عندما يعدّل الابن قيمة يملكها الأب، مثل تقييم أو مفتاح تبديل. model() الاثنان في واحد، والأب يستخدم [(value)].',
    },
  ];
}
