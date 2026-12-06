import { ChangeDetectionStrategy, Component } from '@angular/core';
import { email, form, FormField, minLength, required, validate } from '@angular/forms/signals';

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
import { SignalFormsComponent } from './signal-forms.component';

const INPUT =
  'mt-1 w-full rounded-xl border border-stone-600 bg-stone-800 px-3 py-2 text-sm text-stone-100 focus:border-gold-400 focus:outline-none';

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
  looksGood: '✓ يبدو سليمًا',
} as const;

/**
 * Arabic body for Signal Forms. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CodeBlockDirective,
    CodeOutputComponent,
    CommonMistakeComponent,
    FormField,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    PageHeaderComponent,
    PredictOutputComponent,
    RecapComponent,
  ],
  template: `
    <app-lesson-player [topicId]="'signal-forms'" [section]="section()">
      <ng-template appLessonSection="why">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="نماذج الـ Signals (Signal Forms)" illustration="signal-forms">
            Signal Forms أحدث طريقة لبناء النماذج في Angular. تحتفظ ببياناتك في
            <strong class="text-stone-200">signal</strong>،
            تلفّها بـ
            <code class="text-gold-300" dir="ltr">form()</code>،
            وتربط كل حقل بإدخال. صارت مستقرة في Angular 22.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="النموذج يعني إبقاء ثلاثة أشياء متزامنة">
            <p class="mt-2 text-sm text-stone-400">
              للنموذج البيانات التي كتبها المستخدم، والقواعد التي يجب أن تتبعها، وحالة كل حقل (touched، valid، تغيّر).
              الطرق الأقدم تُبقي هذه في كائنات منفصلة تربطها أنت. Signal Forms تُبقيها كلها في شجرة واحدة مبنية مباشرة من بياناتك، وكل شيء signal، فتتحدّث الصفحة وحدها.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="2 · النموذج الذهني" heading="بياناتك، وعليها معطف نموذج">
            <p class="mt-2 text-sm text-stone-400">
              لديك أصلًا كائن باسم وبريد.
              <code class="text-gold-300" dir="ltr">form()</code>
              يلفّه، فيضيف الفحوص وحالة الحقول. يبقى الكائن المصدر الوحيد للحقيقة: اكتب في إدخال فيتغيّر كائنك، غيّر كائنك فيتبعه الإدخال.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="3 · شاهد" heading="حقل واحد، منظران لنفس القيمة">
            <app-code-output
              class="mt-4 block"
              [code]="whyCode"
              caption="اكتب في المربع. النموذج وقيمة الحقل نفسه شيء واحد."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              <label class="block text-xs text-stone-400">الاسم
                <input type="text" [formField]="whyForm.name" class="${INPUT}" />
              </label>
              <p class="mt-3 text-sm text-stone-400" dir="ltr">whyModel().name = <strong class="text-gold-300">{{ whyModel().name || '—' }}</strong></p>
              <p class="text-sm text-stone-400" dir="ltr">whyForm.name().value() = <strong class="text-gold-300">{{ whyForm.name().value() || '—' }}</strong></p>
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="4 · قارن" heading="ثلاث طرق لبناء نموذج">
            <div class="mt-3 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">النوع</th><th class="px-4 py-2 font-semibold">البيانات تعيش في</th><th class="px-4 py-2 font-semibold">مناسب لـ</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of compareRows; track row.kind) {
                    <tr>
                      <td class="whitespace-nowrap px-4 py-2 text-stone-200">{{ row.kind }}</td>
                      <td class="px-4 py-2">{{ row.data }}</td>
                      <td class="px-4 py-2">{{ row.good }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              النماذج Reactive وtemplate-driven لن تختفي. Signal Forms الخيار الأفضل للتطبيقات الجديدة المبنية على الـ signals.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="أين الحقيقة؟">
            <app-predict-output
              [challenge]="truthChallenge"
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

      <ng-template appLessonSection="model">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الخطوات" heading="نموذج، form، ربط">
            <ol class="mt-3 list-decimal space-y-2 ps-5 text-sm text-stone-300">
              <li>اصنع <strong class="text-stone-100">signal</strong> يحمل شكل بياناتك.</li>
              <li>استدعِ <code class="text-gold-300" dir="ltr">form(model)</code>. تحصل على حقل لكل خاصية.</li>
              <li>استورد <code class="text-gold-300" dir="ltr">FormField</code> واربط كل إدخال بـ <code class="text-gold-300" dir="ltr">[formField]</code>.</li>
            </ol>
            <pre class="mt-4" [appCode]="modelSteps"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="شاهد" heading="غيّر النموذج من الكود">
            <p class="mt-2 text-sm text-stone-400">الأزرار تكتب في حقول النموذج. الإدخالات تتبع، لأن النموذج هو المصدر الوحيد للحقيقة.</p>
            <div class="mt-3 flex flex-wrap gap-2">
              <button type="button" (click)="fillProfile()" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">املأ النموذج</button>
              <button type="button" (click)="clearProfile()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">امسحه</button>
            </div>
            <app-code-output
              class="mt-4 block"
              [code]="profileCode"
              caption="الحقول قد تكون متداخلة أو نصًا أو خانة اختيار. النموذج يُظهر كل تغيير فورًا."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              <div class="grid gap-3 sm:grid-cols-2">
                <label class="block text-xs text-stone-400">الاسم الأول
                  <input type="text" [formField]="profileForm.first" class="${INPUT}" />
                </label>
                <label class="block text-xs text-stone-400">المدينة
                  <input type="text" [formField]="profileForm.address.city" class="${INPUT}" />
                </label>
              </div>
              <label class="mt-3 flex items-center gap-2 text-sm text-stone-200">
                <input type="checkbox" [formField]="profileForm.newsletter" class="h-4 w-4 accent-[rgb(var(--gold-400))]" />
                أرسل لي النشرة
              </label>
              <div class="mt-3 overflow-x-auto whitespace-pre rounded-lg bg-stone-950 p-3 font-mono text-xs text-gold-200" role="group" aria-label="النموذج" data-testid="model-json" dir="ltr">{{ profileJson() }}</div>
            </app-code-output>
          </app-lesson-card>

          <app-common-mistake
            class="mt-5"
            title="نسيان استيراد FormField"
            [wrong]="mistakeImportWrong"
            [right]="mistakeImportRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            سمة الـ template
            <code class="text-gold-300" dir="ltr">[formField]</code>
            تعمل فقط عندما تكون directive
            <code class="text-gold-300" dir="ltr">FormField</code>
            في
            <code class="text-gold-300" dir="ltr">imports</code>
            للـ component. بلاها يبلّغ Angular أنه لا يستطيع الربط إلى
            <code class="text-gold-300" dir="ltr">formField</code>.
          </app-common-mistake>

          <app-lesson-card class="mt-5" label="غيّره عبر الـ signal" heading="لا يرى النموذج كائنًا تغيّره في مكانه">
            <p class="mt-2 text-sm text-stone-400">
              يراقب النموذج الـ signal. كتابة قيمة في خاصية من الكائن تغيّر الكائن لكنها لا تُخبر الـ signal أبدًا، فيبقى النموذج والصفحة كما كانا.
              استبدل القيمة بـ
              <code class="text-gold-300" dir="ltr">set()</code>
              أو
              <code class="text-gold-300" dir="ltr">update()</code>،
              أو اكتب عبر الحقل.
            </p>
            <pre class="mt-3" [appCode]="modelChangeCode"></pre>
            <p class="mt-3 text-sm text-stone-400">
              استدعِ
              <code class="text-gold-300" dir="ltr">form()</code>
              حيث يستطيع Angular الحقن: في field initializer أو في الـ constructor. وفي معالج click يفشل بالخطأ
              <code class="text-gold-300" dir="ltr">NG0203</code>.
            </p>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapModel" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="validation">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="القواعد" heading="أعلن كل قاعدة في مكان واحد">
            <p class="mt-2 text-sm text-stone-400">
              الوسيط الثاني لـ
              <code class="text-gold-300" dir="ltr">form()</code>
              دالة. تستقبل
              <em>مسارات</em>
              حقولك، وتُرفق بها القواعد. كل قاعدة تأخذ رسالة اختيارية. وبدونها يبقى الخطأ موجودًا لكن قيمة
              <code class="text-gold-300" dir="ltr">message</code>
              فيه تكون
              <code class="text-gold-300" dir="ltr">undefined</code>،
              فتعرض القائمة التي تطبعها سطرًا فارغًا.
            </p>
            <div class="mt-4 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">القاعدة</th><th class="px-4 py-2 font-semibold">تعني</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of ruleRows; track row.rule) {
                    <tr>
                      <td class="whitespace-nowrap px-4 py-2 font-mono text-gold-300" dir="ltr">{{ row.rule }}</td>
                      <td class="px-4 py-2">{{ row.means }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="شاهد" heading="اكسر القواعد واقرأ الأخطاء">
            <app-code-output
              class="mt-4 block"
              [code]="validationCode"
              caption="كل قاعدة تضيف خطأً طالما هي مكسورة. أصلح القيمة فيختفي الخطأ."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              <label class="block text-xs text-stone-400">البريد
                <input type="text" [formField]="ruleForm.email" class="${INPUT}" />
              </label>
              <ul class="mt-2 space-y-1 text-sm" aria-live="polite">
                @for (error of ruleForm.email().errors(); track error.kind) {
                  <li class="text-rose-300">✕ {{ error.message }}</li>
                } @empty {
                  <li class="text-emerald-300">{{ ui.looksGood }}</li>
                }
              </ul>
              <label class="mt-3 block text-xs text-stone-400">كلمة المرور
                <input type="password" [formField]="ruleForm.password" class="${INPUT}" />
              </label>
              <ul class="mt-2 space-y-1 text-sm" aria-live="polite">
                @for (error of ruleForm.password().errors(); track error.kind) {
                  <li class="text-rose-300">✕ {{ error.message }}</li>
                } @empty {
                  <li class="text-emerald-300">{{ ui.looksGood }}</li>
                }
              </ul>
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="قاعدتك أنت" heading="validate() لأي شيء آخر">
            <p class="mt-2 text-sm text-stone-400">
              عندما لا تناسب قاعدة جاهزة،
              <code class="text-gold-300" dir="ltr">validate()</code>
              تأخذ دالة. أرجع كائن خطأ عندما تكون القيمة خاطئة، أو لا شيء عندما تكون سليمة.
            </p>
            <pre class="mt-3" [appCode]="customRuleCode"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="جدير بالمعرفة" heading="قواعد تصمت عندما تكون القيمة فارغة">
            <p class="mt-2 text-sm text-stone-400">
              <code class="text-gold-300" dir="ltr">email()</code>
              و
              <code class="text-gold-300" dir="ltr">minLength()</code>
              تحكمان فقط على قيمة موجودة. الحقل الفارغ يجتاز القاعدتين، فأضف
              <code class="text-gold-300" dir="ltr">required()</code>
              عندما يجب ملء الحقل.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="حالة الحقل تعلنها أنت" heading="disabled وreadonly وrequired قواعد، لا attributes">
            <p class="mt-2 text-sm text-stone-400">
              تكتب الـ directive
              <code class="text-gold-300" dir="ltr">[formField]</code>
              قيم
              <code class="text-gold-300" dir="ltr">value</code>
              و
              <code class="text-gold-300" dir="ltr">disabled</code>
              و
              <code class="text-gold-300" dir="ltr">readonly</code>
              و
              <code class="text-gold-300" dir="ltr">required</code>
              في الـ input من حالة الحقل. فلو ضبطتها بنفسك أيضًا لصار شيئان يقرران الخاصية نفسها، ولذلك يرفض الـ compiler ذلك: كل من
              <code class="text-gold-300" dir="ltr">[disabled]</code>
              و
              <code class="text-gold-300" dir="ltr">[readonly]</code>
              و
              <code class="text-gold-300" dir="ltr">[value]</code>
              و
              <code class="text-gold-300" dir="ltr">[attr.disabled]</code>
              والـ attributes العادية
              <code class="text-gold-300" dir="ltr">disabled</code>
              و
              <code class="text-gold-300" dir="ltr">required</code>
              يوقف البناء بالخطأ
              <code class="text-gold-300" dir="ltr">NG8022</code>
              على عنصر عليه
              <code class="text-gold-300" dir="ltr">[formField]</code>.
              أعلن الحالة كقاعدة بدلًا من ذلك، وتطبّقها الـ directive.
            </p>
            <pre class="mt-3" [appCode]="rulesOwnCode"></pre>
            <p class="mt-3 text-sm text-stone-400">
              الحقل الذي تعطّله قاعدة يُتخطّى في الـ validation: لا أخطاء له ولا يُحسب ضد النموذج. وعندما تتوقف القاعدة عن تعطيله تعود قواعده الأخرى للعمل.
            </p>
          </app-lesson-card>

          <app-common-mistake
            class="mt-5"
            title="تعطيل الـ input في الـ template"
            [wrong]="mistakeDisabledWrong"
            [right]="mistakeDisabledRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            الزر الواقع خارج الحقل يستطيع استخدام
            <code class="text-gold-300" dir="ltr">[disabled]</code>.
            أما الـ input الذي عليه
            <code class="text-gold-300" dir="ltr">[formField]</code>
            فلا يستطيع: ضع الشرط في قاعدة
            <code class="text-gold-300" dir="ltr">disabled()</code>.
          </app-common-mistake>

          <app-recap class="mt-5" [items]="recapValidation" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="submit">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="حالة الحقل" heading="كل حقل يخبرك كيف حاله">
            <ul class="mt-3 grid gap-2 text-sm text-stone-300 sm:grid-cols-2">
              <li><code class="text-gold-300" dir="ltr">touched()</code> دخل المستخدم الحقل وغادره</li>
              <li><code class="text-gold-300" dir="ltr">dirty()</code> غيّر المستخدم القيمة</li>
              <li><code class="text-gold-300" dir="ltr">valid()</code> و<code class="text-gold-300" dir="ltr">invalid()</code> هل تمرّ القواعد</li>
              <li><code class="text-gold-300" dir="ltr">errors()</code> قائمة القواعد المكسورة، مع الرسائل</li>
              <li><code class="text-gold-300" dir="ltr">submitting()</code> هل الإرسال جارٍ</li>
              <li><code class="text-gold-300" dir="ltr">disabled()</code> و<code class="text-gold-300" dir="ltr">required()</code> ما تقوله القواعد عن الحقل</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="شاهد" heading="أظهر الأخطاء بعد مغادرة الحقل">
            <p class="mt-2 text-sm text-stone-400">
              اترك المربع فارغًا، انقر داخله، ثم انقر خارجه. تتغيّر الحالة حيًا. إظهار الأخطاء فقط عندما
              <code class="text-gold-300" dir="ltr">touched()</code>
              صحيحة يبقي النموذج الجديد من الصراخ على المستخدم.
            </p>
            <app-code-output
              class="mt-4 block"
              [code]="stateCode"
              caption="touched() تصبح true بعد أول blur، فالرسالة تنتظر حتى ذلك الحين."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              <label class="block text-xs text-stone-400">البريد
                <input type="text" [formField]="stateForm.email" class="${INPUT}" />
              </label>
              <p class="mt-2 text-sm text-rose-300" aria-live="polite">
                @if (stateForm.email().touched() && stateForm.email().invalid()) {
                  {{ stateForm.email().errors()[0]?.message }}
                }
              </p>
              <p class="mt-2 font-mono text-xs text-stone-400" dir="ltr">
                touched: {{ stateForm.email().touched() }} · dirty: {{ stateForm.email().dirty() }} · valid: {{ stateForm.email().valid() }}
              </p>
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="الإرسال" heading="submit() يفحص أولًا، ثم يشغّل فعلك">
            <p class="mt-2 text-sm text-stone-400">
              <code class="text-gold-300" dir="ltr">submit(form, action)</code>
              يشغّل فعلك غير المتزامن فقط عندما يكون النموذج صالحًا، ويبقي
              <code class="text-gold-300" dir="ltr">submitting()</code>
              true أثناء العمل. أرجع لا شيء للنجاح، أو أخطاء لعرضها على الحقول.
            </p>
            <pre class="mt-3" [appCode]="submitCode"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="ماذا يفعل submit" heading="أربع قواعد في submit()">
            <ul class="mt-3 space-y-2 text-sm text-stone-300">
              <li>عند وجود قاعدة مكسورة لا يشغّل فعلك. يرجع <code class="text-gold-300" dir="ltr">false</code> ويعلّم كل الحقول touched لتظهر الأخطاء.</li>
              <li>لا تتداخل عمليات الإرسال. أثناء عمل واحدة يرجع أي استدعاء آخر <code class="text-gold-300" dir="ltr">false</code> فورًا ولا يعمل فعله أبدًا.</li>
              <li>كائن الخطأ الذي يرجعه فعلك يظهر على الحقل الذي يحدده <code class="text-gold-300" dir="ltr">fieldTree</code> فيه. وبدونه يذهب إلى النموذج لا إلى ما تحت الـ input.</li>
              <li>الخطأ المرمي (throw) يرفض الـ promise ولا يظهر في أي مكان. أرجع كائن خطأ بدلًا منه.</li>
            </ul>
            <pre class="mt-3" [appCode]="serverErrorCode"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="كود أقل" heading="formRoot يحل محل معالج الإرسال">
            <p class="mt-2 text-sm text-stone-400">
              على عنصر
              <code class="text-gold-300" dir="ltr">&lt;form&gt;</code>
              يضيف
              <code class="text-gold-300" dir="ltr">[formRoot]</code>
              الـ attribute
              <code class="text-gold-300" dir="ltr">novalidate</code>،
              ويمنع إعادة تحميل الصفحة عند الإرسال، ويشغّل فعل
              <code class="text-gold-300" dir="ltr">submission</code>
              الذي أعطيته لـ
              <code class="text-gold-300" dir="ltr">form()</code>
              عندما يكون النموذج صالحًا. استورد
              <code class="text-gold-300" dir="ltr">FormRoot</code>
              بجانب
              <code class="text-gold-300" dir="ltr">FormField</code>.
              وما زال كل input يحتاج
              <code class="text-gold-300" dir="ltr">[formField]</code>
              الخاص به.
            </p>
            <pre class="mt-3" [appCode]="formRootCode"></pre>
          </app-lesson-card>

          <app-common-mistake
            class="mt-5"
            title="قراءة القيمة قبل أن ينتهي المستخدم"
            [wrong]="mistakeSubmitWrong"
            [right]="mistakeSubmitRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            لا ترسل البيانات بفحص الحقول يدويًا.
            <code class="text-gold-300" dir="ltr">submit()</code>
            يرفض التشغيل أصلًا عندما تُكسر قاعدة، ففعلك لا يرى أبدًا إلا بيانات صالحة.
          </app-common-mistake>

          <app-recap class="mt-5" [items]="recapSubmit" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="try-it">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="جرّب" heading="نموذج تسجيل">
            <p class="mt-2 text-sm text-stone-400">اضغط «أنشئ حسابًا» والنموذج فارغ، ثم أصلح كل حقل. الخادم الوهمي يستغرق لحظة ليجيب.</p>
            <form class="mt-4 space-y-4" (submit)="onSignUp($event)" novalidate>
              <div>
                <label class="block text-xs text-stone-400" for="su-email">البريد</label>
                <input id="su-email" type="text" autocomplete="email" [formField]="signUp.email" class="${INPUT}" />
                @if (signUp.email().touched()) {
                  @for (error of signUp.email().errors(); track error.kind) {
                    <p class="mt-1 text-sm text-rose-300">{{ error.message }}</p>
                  }
                }
              </div>
              <div>
                <label class="block text-xs text-stone-400" for="su-password">كلمة المرور</label>
                <input id="su-password" type="password" autocomplete="new-password" [formField]="signUp.password" class="${INPUT}" />
                @if (signUp.password().touched()) {
                  @for (error of signUp.password().errors(); track error.kind) {
                    <p class="mt-1 text-sm text-rose-300">{{ error.message }}</p>
                  }
                }
              </div>
              <div>
                <label class="flex items-center gap-2 text-sm text-stone-200">
                  <input type="checkbox" [formField]="signUp.terms" class="h-4 w-4 accent-[rgb(var(--gold-400))]" />
                  أقبل الشروط
                </label>
                @if (signUp.terms().touched()) {
                  @for (error of signUp.terms().errors(); track error.kind) {
                    <p class="mt-1 text-sm text-rose-300">{{ error.message }}</p>
                  }
                }
              </div>
              <button type="submit" [disabled]="signUp().submitting()" class="min-h-11 rounded-xl bg-gold-solid px-5 text-sm font-semibold text-white hover:bg-gold-solid-hover disabled:cursor-not-allowed disabled:opacity-50">
                {{ signUp().submitting() ? 'جارٍ الإنشاء…' : 'أنشئ حسابًا' }}
              </button>
              <p class="text-sm" aria-live="polite" [class]="done() ? 'text-emerald-300' : 'text-stone-400'">
                {{ done() ? 'أُنشئ حساب لـ ' + signUp.email().value() + '.' : 'لم يُرسل شيء بعد.' }}
              </p>
            </form>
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
export class SignalFormsArComponent extends SignalFormsComponent {
  protected readonly ui = UI;

  protected override buildRuleForm() {
    return form(this.ruleModel, (path) => {
      required(path.email, { message: 'أدخل بريدك' });
      email(path.email, { message: 'هذا لا يبدو عنوان بريد' });
      required(path.password, { message: 'أدخل كلمة مرور' });
      minLength(path.password, 8, { message: 'استخدم 8 أحرف على الأقل' });
    });
  }

  protected override buildStateForm() {
    return form(this.stateModel, (path) => {
      required(path.email, { message: 'أدخل بريدك' });
      email(path.email, { message: 'هذا لا يبدو عنوان بريد' });
    });
  }

  protected override buildSignUpForm() {
    return form(this.signUpModel, (path) => {
      required(path.email, { message: 'أدخل بريدك' });
      email(path.email, { message: 'هذا لا يبدو عنوان بريد' });
      required(path.password, { message: 'أدخل كلمة مرور' });
      minLength(path.password, 8, { message: 'استخدم 8 أحرف على الأقل' });
      validate(path.terms, ({ value }) =>
        value() ? undefined : { kind: 'terms', message: 'يجب أن تقبل الشروط' },
      );
    });
  }

  protected override readonly compareRows = [
    { kind: 'Template-driven', data: 'حقول في الـ template، مربوطة بـ ngModel', good: 'نماذج صغيرة جدًا' },
    { kind: 'Reactive', data: 'كائنات FormGroup وFormControl', good: 'تطبيقات موجودة ونماذج معقّدة' },
    { kind: 'Signal Forms', data: 'signal خاص بك، ملفوف بـ form()', good: 'تطبيقات جديدة مبنية على الـ signals' },
  ];

  protected override readonly ruleRows = [
    { rule: 'required(path)', means: 'يجب ألا تكون القيمة فارغة.' },
    { rule: 'email(path)', means: 'يجب أن تبدو القيمة كعنوان بريد.' },
    { rule: 'minLength(path, n)', means: 'n أحرف على الأقل.' },
    { rule: 'maxLength(path, n)', means: 'n أحرف على الأكثر.' },
    { rule: 'min(path, n) / max(path, n)', means: 'رقم ضمن مدى.' },
    { rule: 'pattern(path, regex)', means: 'يجب أن تطابق القيمة النمط.' },
    { rule: 'validate(path, fn)', means: 'قاعدتك أنت.' },
  ];

  protected override readonly truthChallenge: PredictChallenge = {
    question: 'تستدعي form(model) ويكتب المستخدم «Ada» في إدخال مربوط. ماذا يتغيّر؟',
    options: [
      { id: 'a', text: 'الحقل فقط، لا النموذج' },
      { id: 'b', text: 'الحقل والنموذج، لأن النموذج مصدر الحقيقة' },
      { id: 'c', text: 'لا شيء حتى تضغط إرسال' },
      { id: 'd', text: 'عنصر الإدخال فقط' },
    ],
    correct: 'b',
    explanation: 'form() لا يحتفظ بنسخة خاصة. الكتابة تدخل في signal النموذج، وحالة الحقل مجرد منظر له.',
  };

  protected override readonly customRuleCode = `validate(path.terms, ({ value }) =>
  value() ? undefined : { kind: 'terms', message: 'يجب أن تقبل الشروط' });`;

  protected override readonly validationCode = `ruleForm = form(this.ruleModel, (path) => {
  required(path.email, { message: 'أدخل بريدك' });
  email(path.email, { message: 'هذا لا يبدو عنوان بريد' });
  required(path.password, { message: 'أدخل كلمة مرور' });
  minLength(path.password, 8, { message: 'استخدم 8 أحرف على الأقل' });
});

@for (error of ruleForm.email().errors(); track error.kind) {
  <li>{{ error.message }}</li>
}`;

  protected override readonly recapWhy = [
    'Signal Forms تُبقي بياناتك في signal وتلفّها بـ form().',
    'النموذج هو المصدر الوحيد للحقيقة للقيم.',
    'Reactive وtemplate-driven ما زالا يعملان؛ Signal Forms تناسب التطبيقات الجديدة.',
  ];
  protected override readonly recapModel = [
    'اصنع signal، استدعِ form(model)، اربط كل إدخال بـ [formField].',
    'الكائنات المتداخلة تصبح حقولًا متداخلة.',
    'استورد FormField، وإلا لن يعمل الربط.',
    'غيّر النموذج بـ set() أو update()، لا بالكتابة داخل الكائن.',
  ];
  protected override readonly recapValidation = [
    'القواعد في دالة تُمرَّر إلى form(): required وemail وminLength وغيرها.',
    'كل قاعدة يمكن أن تحمل رسالة للمستخدم.',
    'validate() تكتب أي قاعدة من عندك.',
    'disabled وreadonly وrequired قواعد: [disabled] بجانب [formField] يوقف البناء (NG8022).',
  ];
  protected override readonly recapSubmit = [
    'حالة الحقل signals: touched وdirty وvalid وerrors وsubmitting.',
    'أظهر الأخطاء بعد touched() حتى لا يضجّ النموذج الجديد.',
    'submit(form, action) يشغّل فعلك فقط عندما يكون النموذج صالحًا.',
    'formRoot على عنصر form يحل محل معالج الإرسال.',
  ];
  protected override readonly recapTry = [
    'نموذج واحد، قائمة قواعد واحدة، إرسال واحد.',
    'الصفحة تتبع الحالة تلقائيًا، فلا كود تحديث يدوي.',
    'الوجهة التالية: RxJS.',
  ];

  protected override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'أين تعيش قيم Signal Form؟',
      answer: 'في الـ signal الذي تمرّره إلى form(). الكتابة تدخل فيه، وتغييره يحدّث الإدخالات.',
    },
    {
      question: 'كيف تُرفق قاعدة مثل required؟',
      answer: 'في دالة تُمرَّر وسيطًا ثانيًا إلى form()، مثل required(path.email, { message: "أدخل بريدك" }).',
    },
    {
      question: 'لماذا تستخدم submit() بدل قراءة القيم فقط؟',
      answer: 'submit() يشغّل فعلك فقط عندما يكون النموذج صالحًا ويتتبّع submitting()، فلا ترسل أبدًا بيانات تكسر قاعدة.',
    },
  ];
}
