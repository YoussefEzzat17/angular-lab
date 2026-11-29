import { CurrencyPipe, DatePipe, LowerCasePipe, PercentPipe, SlicePipe, UpperCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, Pipe, PipeTransform } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CodeOutputComponent } from '../../shared/code-output.component';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { KnowledgeCheckComponent } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { PredictChallenge, PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import { CallCounterDemoComponent } from './call-counter-demo.component';
import { PipeChainDemoComponent } from './pipe-chain-demo.component';
import { PipesComponent } from './pipes.component';

@Pipe({ name: 'truncate', standalone: true })
class TruncatePipe implements PipeTransform {
  transform(value: string, limit = 20): string {
    return value.length > limit ? value.slice(0, limit) + '...' : value;
  }
}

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
  chainValue: 'القيمة الخام في الـ component',
  chainOrder: 'انقر الـ pipes بالترتيب الذي تريدها أن تعمل به',
  chainPipesAria: 'Pipes لإضافتها إلى السلسلة',
  chainClear: 'مسح',
  chainStagesAria: 'القيمة بعد كل pipe',
  chainStartsAs: 'تبدأ كـ',
  chainEmpty: '(فارغ)',
  chainFootnote: 'النص في الـ component لا يتغيّر. ما يظهر في الصفحة فقط هو الذي يتغيّر.',
  counterMethodHeading: 'دالة في الـ template',
  counterPipeHeading: 'pipe نقي',
  counterRerenderedPrefix: 'أُعيد الرسم',
  counterRerenderedSuffix: ' مرة.',
  counterRerender: 'أعد رسم الصفحة',
  counterRename: 'غيّر الاسم',
  counterShow: 'أظهر العدادات',
  counterReset: 'إعادة تعيين',
  counterMethodBefore: 'مرات تشغيل الـ ',
  counterMethodWord: 'method',
  counterMethodAfter: ': ',
  counterPipeBefore: 'مرات تشغيل الـ ',
  counterPipeWord: 'pipe',
  counterPipeAfter: ': ',
  counterFootnote:
    'في وضع التطوير يفحص Angular كل ربط مرتين، فقد يبدو عداد الـ method مضاعفًا. الفجوة بين الرقمين هي المغزى.',
} as const;

/**
 * Arabic body for Pipes. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CallCounterDemoComponent,
    CodeBlockDirective,
    CodeOutputComponent,
    CommonMistakeComponent,
    CurrencyPipe,
    DatePipe,
    FormsModule,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    LowerCasePipe,
    PageHeaderComponent,
    PercentPipe,
    PipeChainDemoComponent,
    PredictOutputComponent,
    RecapComponent,
    SlicePipe,
    TruncatePipe,
    UpperCasePipe,
  ],
  template: `
    <app-lesson-player [topicId]="'pipes'" [section]="section()">
      <ng-template appLessonSection="builtin">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="الـ Pipes" illustration="pipes">
            الـ pipe يحوّل قيمة
            <strong class="text-gold-300">مباشرة داخل الـ template</strong>،
            برمز <code class="text-gold-300" dir="ltr">|</code>
            — من دون المساس بالقيمة المخزّنة في الـ component.
            نسّق التواريخ والأسعار والنص للبشر بكلمة واحدة.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="البيانات الخام لا تبدو دائمًا أنيقة">
            <div class="mt-4 grid gap-4 sm:grid-cols-2">
              <div class="min-w-0 rounded-xl bg-stone-800 p-4">
                <p class="text-xs font-bold text-rose-300">لدينا</p>
                <pre class="mt-2 text-sm text-stone-300" dir="ltr">price = 49.9;
&lt;p&gt;{{ '{{ price }}' }}&lt;/p&gt;</pre>
                <p class="mt-2 text-xs text-stone-500">يظهر كـ: <span class="text-stone-300" dir="ltr">49.9</span></p>
              </div>
              <div class="min-w-0 rounded-xl bg-gold-950/30 p-4">
                <p class="text-xs font-bold text-emerald-300">نريد</p>
                <pre class="mt-2 text-sm text-gold-100" dir="ltr">price = 49.9;
&lt;p&gt;{{ '{{ price | currency }}' }}&lt;/p&gt;</pre>
                <p class="mt-2 text-xs text-stone-500">يظهر كـ: <span class="text-emerald-300" dir="ltr">$49.90</span></p>
              </div>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="2 · النموذج الذهني" heading="حزام ناقل بمحطات" tone="amber">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>
                <strong class="text-stone-100">بياناتك</strong>
                تبقى في المخزن (الـ class) ولا تتغيّر أبدًا.
              </li>
              <li>
                <strong class="text-stone-100">نسخة</strong>
                تركب الحزام إلى الصفحة. كل
                <code class="text-gold-300" dir="ltr">|</code>
                محطة تغيّر شكل النسخة:
                <code class="text-gold-300" dir="ltr">uppercase</code>،
                <code class="text-gold-300" dir="ltr">currency</code>،
                <code class="text-gold-300" dir="ltr">date</code>.
              </li>
              <li>
                <strong class="text-stone-100">الصفحة</strong>
                تعرض ما يخرج من النهاية. الأصل لم يُمسّ، فنفس القيمة قد تبدو مختلفة في أماكن مختلفة.
              </li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="3 · الوسائط" heading="أعطِ الـ pipe خيارات بنقطتين">
            <p class="mt-2 text-sm text-stone-400">
              معظم الـ pipes تقبل إعدادات بعد الاسم، يفصل بينها نقطتان. الأول عادة الأهم (التنسيق، العملة، الطول).
            </p>
            <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ argsCode }}</pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="شاهد" heading="نفس القيم، منسّقة بـ pipes">
            <app-code-output
              class="mt-4 block"
              [code]="builtinCode"
              caption="القيم في الـ class لا تتغيّر. ما يتغيّر هو ما تعرضه الصفحة فقط."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
            >
              <p dir="ltr">{{ price | currency }}</p>
              <p dir="ltr">{{ today | date: 'longDate' }}</p>
              <p dir="ltr">{{ ratio | percent: '1.0-1' }}</p>
              <p dir="ltr">{{ title | slice: 0 : 6 }}</p>
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="4 · ورقة سريعة" heading="Pipes مدمجة تستخدمها كل يوم">
            <div class="mt-4 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr>
                    <th class="px-4 py-2 font-semibold">الـ Pipe</th>
                    <th class="px-4 py-2 font-semibold">مثال</th>
                    <th class="px-4 py-2 font-semibold">النتيجة</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of cheatSheet; track row.op) {
                    <tr>
                      <td class="whitespace-nowrap px-4 py-2 font-mono text-gold-300" dir="ltr">{{ row.op }}</td>
                      <td class="whitespace-nowrap px-4 py-2 font-mono text-xs text-stone-500" dir="ltr">{{ row.use }}</td>
                      <td class="px-4 py-2" dir="ltr">{{ row.result }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </app-lesson-card>
          <app-recap class="mt-5" [items]="recapBuiltin" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="chain">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="التسلسل" heading="يمكن تكديس الـ pipes، والترتيب مهم">
            <p class="mt-2 text-sm text-stone-400">
              ضع pipeًا بعد آخر: كل واحد يأخذ نتيجة الذي قبله.
              <code class="text-gold-300" dir="ltr">title | uppercase | slice:0:8</code>
              يحوّل النص إلى أحرف كبيرة أولًا، ثم يبقي أول ثمانية أحرف.
              بدّل اثنين وقد تحصل على نتيجة مختلفة.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="شاهد" heading="اقرأ من اليسار إلى اليمين">
            <app-code-output
              class="mt-4 block"
              [code]="chainCode"
              caption="uppercase يعمل أولًا، ثم slice يبقي أول ثمانية أحرف من تلك النتيجة."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
            >
              <p dir="ltr">{{ title }}</p>
              <p dir="ltr">{{ title | uppercase }}</p>
              <p dir="ltr">{{ title | uppercase | slice: 0 : 8 }}</p>
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="ابنِ سلسلة واقرأها محطة بمحطة">
            <ol class="mt-2 list-decimal space-y-1 ps-5 text-sm text-stone-400">
              <li>
                اضغط
                <strong class="text-stone-200" dir="ltr">uppercase</strong>،
                ثم
                <strong class="text-stone-200" dir="ltr">slice:0:8</strong>.
                راقب القيمة في كل خطوة.
              </li>
              <li>
                اضغط
                <strong class="text-stone-200" dir="ltr">uppercase</strong>
                و
                <strong class="text-stone-200" dir="ltr">lowercase</strong>
                بكلا الترتيبين. أيهما يفوز؟
              </li>
            </ol>
            <app-pipe-chain-demo
              [valueLabel]="ui.chainValue"
              [orderHint]="ui.chainOrder"
              [pipesAria]="ui.chainPipesAria"
              [clearLabel]="ui.chainClear"
              [stagesAria]="ui.chainStagesAria"
              [startsAsLabel]="ui.chainStartsAs"
              [emptyLabel]="ui.chainEmpty"
              [footnote]="ui.chainFootnote"
            />
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="ماذا تعرض هذه السلسلة؟">
            <app-predict-output
              [challenge]="chainChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>
          <app-recap class="mt-5" [items]="recapChain" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="custom">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-5" label="3 · Pipes مخصّصة" heading="عندما لا تكفي الـ pipes المدمجة">
            <p class="mt-2 text-sm text-stone-400">
              الـ pipe المخصّص class فيه دالة
              <code class="text-gold-300" dir="ltr">transform()</code>
              — قابل لإعادة الاستخدام في أي مكان في التطبيق.
              Pipe الـ truncate أعلاه حقيقي، معرَّف في هذه الصفحة:
            </p>
            <app-code-output
              class="mt-4 block"
              [code]="customCode"
              caption="الوسيط الأول بعد النقطتين هو الحد. الافتراضي 20."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
            >
              <p dir="ltr">{{ longTitle | truncate: 14 }}</p>
              <p dir="ltr">{{ longTitle | truncate }}</p>
            </app-code-output>
          </app-lesson-card>
          <app-common-mistake
            class="mt-5"
            title="نسيان استيراد الـ pipe"
            [wrong]="mistakeImportWrong"
            [right]="mistakeImportRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            في standalone component الـ pipe غير متاح حتى تضعه في
            <code class="text-gold-300" dir="ltr">imports</code>.
            رسالة الخطأ تقول إن الـ pipe غير موجود.
          </app-common-mistake>
          <app-recap class="mt-5" [items]="recapCustom" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="pure-impure">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-5" label="5 · Pure مقابل Impure" heading="Angular يعيد تشغيل الـ pipe فقط عندما يجب">
            <p class="mt-2 text-sm text-stone-400">
              الـ pipe
              <strong class="text-gold-300">pure</strong>
              (الافتراضي) يعمل فقط عندما يتغيّر مدخله أو وسائطه بالمرجع.
              الأنواع البسيطة مثل الأرقام والنصوص تُقارَن بالقيمة، فنص جديد يعيد تشغيل الـ pipe.
              للكائنات والمصفوفات، تعديل نفس المرجع
              <em>لا</em>
              يعيد تشغيله.
            </p>
            <p class="mt-3 text-sm text-stone-400">
              الـ pipe
              <strong class="text-gold-300">impure</strong>
              (<span dir="ltr">(<code class="text-gold-300">pure: false</code>)</span>
              يعمل في كل دورة change detection.
              يلتقط التعديلات في المكان، لكنه يكلّف أداءً، فاستخدمه فقط عندما تحتاجه حقًا.
            </p>
            <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">&#64;Pipe(&#123; name: 'filterDone', pure: false &#125;)</pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="لماذا ليس دالة؟" heading="الـ pipe الـ pure يُتخطّى إن لم يتغيّر شيء">
            <p class="mt-2 text-sm text-stone-400">
              يمكنك تنسيق قيمة بدالة في الـ template، مثل
              <code class="text-gold-300" dir="ltr">shout(name())</code>.
              لكن Angular يشغّل كل ربط في template الـ component كلما فحص ذلك الـ component.
              الـ pipe الـ pure يُستدعى مجددًا فقط عندما يتغيّر مدخله.
            </p>
            <ol class="mt-3 list-decimal space-y-1 ps-5 text-sm text-stone-400">
              <li>
                اضغط
                <strong class="text-stone-200">أعد رسم الصفحة</strong>
                خمس مرات، ثم
                <strong class="text-stone-200">أظهر العدادات</strong>.
              </li>
              <li>
                اضغط
                <strong class="text-stone-200">غيّر الاسم</strong>،
                واعرض العدادات مرة أخرى.
              </li>
            </ol>
            <app-call-counter-demo
              [methodHeading]="ui.counterMethodHeading"
              [pipeHeading]="ui.counterPipeHeading"
              [rerenderedPrefix]="ui.counterRerenderedPrefix"
              [rerenderedSuffix]="ui.counterRerenderedSuffix"
              [rerenderLabel]="ui.counterRerender"
              [renameLabel]="ui.counterRename"
              [showCountsLabel]="ui.counterShow"
              [resetLabel]="ui.counterReset"
              [methodCountBefore]="ui.counterMethodBefore"
              [methodWord]="ui.counterMethodWord"
              [methodCountAfter]="ui.counterMethodAfter"
              [pipeCountBefore]="ui.counterPipeBefore"
              [pipeWord]="ui.counterPipeWord"
              [pipeCountAfter]="ui.counterPipeAfter"
              [footnote]="ui.counterFootnote"
            />
          </app-lesson-card>

          <app-common-mistake
            class="mt-5"
            title="تعديل مصفوفة وتوقّع أن يتحدّث الـ pipe"
            [wrong]="mistakeMutateWrong"
            [right]="mistakeMutateRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            الـ pipe الـ pure يعيد التشغيل فقط عندما يتغيّر
            <em>مرجع</em>
            المدخل. مرّر مصفوفة جديدة.
            جعله impure يعمل أيضًا، لكنه يعمل عند كل فحص، فيبطئ على القوائم الكبيرة.
          </app-common-mistake>
          <app-recap class="mt-5" [items]="recapPure" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="try-it">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card
            class="mt-5"
            variant="highlight"
            label="2 · جرّب — اختر pipeًا وشاهده يحوّل مباشرة"
            heading="نفس القيمة الخام، خمسة pipes مختلفة"
          >
            <div class="mt-4 flex flex-wrap gap-2">
              @for (option of pipeOptions; track option.mode) {
                <button
                  type="button"
                  (click)="mode.set(option.mode)"
                  class="rounded-lg px-3 py-2 text-sm font-semibold transition"
                  [class.bg-gold-solid]="mode() === option.mode"
                  [class.text-white]="mode() === option.mode"
                  [class.bg-stone-800]="mode() !== option.mode"
                  [class.text-stone-300]="mode() !== option.mode"
                >
                  <bdi dir="ltr">{{ option.label }}</bdi>
                </button>
              }
            </div>

            <div class="mt-5 grid gap-4 sm:grid-cols-2">
              <div class="rounded-xl bg-stone-900 p-4">
                <p class="text-xs text-stone-400">القيمة الخام (عدّلها)</p>

                @if (mode() === 'currency' || mode() === 'percent') {
                  <input
                    aria-label="القيمة الرقمية"
                    type="number"
                    step="0.01"
                    [ngModel]="numberValue()"
                    (ngModelChange)="numberValue.set($event)"
                    class="mt-2 w-full rounded-lg border border-stone-700 bg-stone-800 px-3 py-2 text-stone-100 focus:border-gold-400 focus:outline-none"
                    dir="ltr"
                  />
                } @else if (mode() === 'date') {
                  <input
                    aria-label="التاريخ"
                    type="date"
                    [ngModel]="dateInputValue()"
                    (ngModelChange)="onDateChange($event)"
                    class="mt-2 w-full rounded-lg border border-stone-700 bg-stone-800 px-3 py-2 text-stone-100 focus:border-gold-400 focus:outline-none"
                    dir="ltr"
                  />
                } @else {
                  <input
                    aria-label="النص"
                    type="text"
                    [ngModel]="textValue()"
                    (ngModelChange)="textValue.set($event)"
                    class="mt-2 w-full rounded-lg border border-stone-700 bg-stone-800 px-3 py-2 text-stone-100 focus:border-gold-400 focus:outline-none"
                    dir="ltr"
                  />
                }

                @if (mode() === 'truncate') {
                  <label class="mt-3 block text-xs text-stone-400">
                    الحد: {{ truncateLimit() }} حرفًا
                    <input
                      type="range"
                      min="4"
                      max="40"
                      [ngModel]="truncateLimit()"
                      (ngModelChange)="truncateLimit.set($event)"
                      class="mt-1 w-full accent-gold-500"
                    />
                  </label>
                }

                <p class="mt-3 rounded-lg bg-stone-950 px-3 py-2 font-mono text-xs text-stone-500" dir="ltr">
                  {{ '{{ value | ' + pipeSyntax() + ' }}' }}
                </p>
              </div>

              <div class="rounded-xl bg-stone-900 p-4">
                <p class="text-xs text-stone-400">النتيجة المعروضة</p>
                <div
                  class="mt-2 flex h-[68px] items-center rounded-lg border border-gold-400/30 bg-gold-500/10 px-3 text-lg font-semibold text-gold-200"
                  dir="ltr"
                >
                  @switch (mode()) {
                    @case ('currency') {
                      {{ numberValue() | currency }}
                    }
                    @case ('percent') {
                      {{ (numberValue() / 100) | percent }}
                    }
                    @case ('date') {
                      {{ dateValue() | date: 'longDate' }}
                    }
                    @case ('uppercase') {
                      {{ textValue() | uppercase }}
                    }
                    @case ('lowercase') {
                      {{ textValue() | lowercase }}
                    }
                    @case ('truncate') {
                      {{ textValue() | truncate: truncateLimit() }}
                    }
                  }
                </div>
                <p class="mt-3 text-xs text-stone-500">هذه pipes Angular المدمجة الحقيقية تعمل مباشرة — وليست محاكاة.</p>
              </div>
            </div>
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
export class PipesArComponent extends PipesComponent {
  protected readonly ui = UI;

  protected override readonly recapBuiltin = [
    'الـ pipe يغيّر شكل القيمة على الصفحة، لا القيمة في الـ class.',
    "الإعدادات تأتي بعد نقطتين: currency:'EUR'.",
    'Angular يوفّر pipes كثيرة: currency وdate وpercent وslice وjson وasync وغيرها.',
  ];
  protected override readonly recapChain = [
    'الـ pipes تعمل من اليسار إلى اليمين، كل واحدة على نتيجة التي قبلها.',
    'بدّل اثنين وقد تتغيّر النتيجة.',
  ];
  protected override readonly recapCustom = [
    'الـ pipe المخصّص class فيه دالة transform().',
    'أعطه اسمًا في @Pipe وضَع الـ class في imports لاستخدامه.',
    'استخدم pipeًا عندما تحتاج نفس التحويل في عدة templates.',
  ];
  protected override readonly recapPure = [
    'الـ pipes الـ pure (الافتراضي) تعيد التشغيل فقط عندما يتغيّر مدخلها.',
    'مرّر مصفوفة أو كائنًا جديدًا بدل تعديل القديم.',
    'الـ pipes الـ impure تعمل عند كل فحص، فاستخدمها نادرًا.',
  ];
  protected override readonly recapTry = [
    'الـ pipes المدمجة التي تجرّبها هنا حقيقية.',
    'الـ pipes تجعل الـ templates أقصر وتجمع التنسيق في مكان واحد.',
    'الوجهة التالية: الـ directives، التي تغيّر سلوك العناصر.',
  ];

  override readonly chainChallenge: PredictChallenge = {
    question: 'ماذا تعرض الصفحة لهذا الـ template، عندما يكون title هو "Castle"؟',
    code: "<p>{{ title | uppercase | lowercase }}</p>",
    options: [
      { id: 'upper', text: 'CASTLE' },
      { id: 'mixed', text: 'CaStLe' },
      { id: 'lower', text: 'castle' },
      { id: 'orig', text: 'Castle' },
    ],
    correct: 'lower',
    explanation:
      'الـ pipes تعمل من اليسار إلى اليمين. uppercase يحوّله إلى CASTLE، ثم lowercase يأخذ تلك النتيجة ويحوّلها إلى castle. آخر pipe له القول الفصل.',
  };

  override readonly pipeOptions = [
    { mode: 'currency' as const, label: 'currency', syntax: 'currency' },
    { mode: 'percent' as const, label: 'percent', syntax: 'percent' },
    { mode: 'date' as const, label: 'date', syntax: "date:'longDate'" },
    { mode: 'uppercase' as const, label: 'uppercase', syntax: 'uppercase' },
    { mode: 'lowercase' as const, label: 'lowercase', syntax: 'lowercase' },
    { mode: 'truncate' as const, label: 'truncate (مخصّص)', syntax: 'truncate:N' },
  ];

  override readonly cheatSheet = [
    { op: 'currency', use: "{{ 49.9 | currency }}", result: '$49.90' },
    { op: 'percent', use: "{{ 0.256 | percent }}", result: '26%' },
    { op: 'date', use: "{{ today | date:'shortDate' }}", result: '8/24/26' },
    { op: 'uppercase', use: '{{ name | uppercase }}', result: 'AHMED' },
    { op: 'lowercase', use: '{{ email | lowercase }}', result: 'ahmed@site.com' },
    { op: 'json', use: '{{ obj | json }}', result: '{ "a": 1 } — مفيد للتصحيح' },
  ];

  override readonly checkItems = [
    {
      question: 'ماذا يغيّر الـ pipe — ناتج العرض في الـ template، أم القيمة المخزّنة في الـ component؟',
      answer: 'فقط ما يُعرض في الـ template — القيمة الأساسية في الـ component تبقى كما هي تمامًا.',
    },
    {
      question: 'متى تكتب pipeًا مخصّصًا بدل التنسيق داخل class الـ component؟',
      answer: 'عندما تحتاج نفس التحويل في عدة templates — الـ pipe يبقي المنطق قابلًا لإعادة الاستخدام وخارج كل component.',
    },
    {
      question: 'أي دالة يجب أن ينفّذها كل pipe مخصّص؟',
      answer: 'transform() — تستقبل القيمة المدخلة (وأي وسائط للـ pipe) وتُرجع النتيجة المنسّقة.',
    },
    {
      question: 'لماذا لا يعيد الـ pipe الـ pure التشغيل عندما تعدّل مصفوفة في مكانها؟',
      answer: 'الـ pipe الـ pure يعيد التشغيل فقط عندما يتغيّر مرجع المدخل. تعديل نفس المصفوفة يبقي المرجع، فاستخدم مصفوفة جديدة بدل ذلك.',
    },
  ];
}
