import { CurrencyPipe, DatePipe, DecimalPipe, NgPlural, NgPluralCase, PercentPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CodeOutputComponent } from '../../shared/code-output.component';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { OrderStepsComponent } from '../../shared/order-steps.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { PredictChallenge, PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import { I18nComponent } from './i18n.component';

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
  code: 'الكود',
  sees: 'ما يراه المستخدم',
  localeAria: 'اللغة المحلية',
  price: 'السعر',
  big: 'رقم كبير',
  share: 'الحصة',
  date: 'التاريخ',
  oneLess: 'أقل بواحد',
  oneMore: 'أكثر بواحد',
  dirAria: 'الاتجاه',
  ltr: 'من اليسار لليمين',
  rtl: 'من اليمين لليسار',
} as const;

/**
 * Arabic body for Internationalization. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CodeBlockDirective,
    CodeOutputComponent,
    CommonMistakeComponent,
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    NgPlural,
    NgPluralCase,
    OrderStepsComponent,
    PageHeaderComponent,
    PercentPipe,
    PredictOutputComponent,
    RecapComponent,
  ],
  template: `
    <app-lesson-player [topicId]="'i18n'" [section]="section()">
      <ng-template appLessonSection="why">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="التدويل" illustration="i18n">
            <strong class="text-stone-200">التدويل</strong>
            (غالبًا i18n، لأن بين الحرفين i وn ثمانية عشر حرفًا) يعني بناء تطبيق يستطيع مخاطبة القرّاء بلغات وأساليب كثيرة.
            <strong class="text-stone-200">التوطين</strong>
            هو عمل مكان واحد: الترجمة، أسلوب التاريخ، اتجاه النص.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="1,234.50 لا تُكتب بالطريقة نفسها في كل مكان">
            <p class="mt-2 text-sm text-stone-400">
              ألمانيا تكتب
              <code class="text-gold-300" dir="ltr">1.234,50</code>،
              وفرنسا
              <code class="text-gold-300" dir="ltr">1&nbsp;234,50</code>.
              التاريخ
              <code class="text-gold-300" dir="ltr">03/04/2026</code>
              هو 4 مارس في الولايات المتحدة و3 أبريل في معظم العالم. بعض اللغات تُقرأ من اليمين لليسار. إن تجاهل تطبيقك ذلك، يخطئ القرّاء في قراءة الأسعار والتواريخ.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="2 · النموذج الذهني" heading="اللغة المحلية دليل أسلوب لمكان واحد">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">لغة محلية</strong> رمز قصير مثل <code class="text-gold-300" dir="ltr">en-US</code> أو <code class="text-gold-300" dir="ltr">de</code> أو <code class="text-gold-300" dir="ltr">ar</code>: لغة، وأحيانًا بلد.</li>
              <li><strong class="text-stone-100">تقرّر</strong> أسلوب الأرقام والتواريخ، قواعد الجمع، رموز العملة واتجاه الكتابة.</li>
              <li><strong class="text-stone-100">قيمك تبقى كما هي.</strong> يتغيّر فقط كيف تُعرض.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="هل تتغيّر القيمة المخزّنة؟">
            <app-predict-output
              [challenge]="valueChallenge"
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

      <ng-template appLessonSection="formats">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="جرّب" heading="قيمة واحدة، أربعة أماكن">
            <div class="mt-3 flex flex-wrap gap-2" role="group" [attr.aria-label]="ui.localeAria">
              @for (l of locales; track l.id) {
                <button type="button" [attr.aria-pressed]="locale().id === l.id" (click)="locale.set(l)"
                        class="min-h-11 rounded-xl border px-4 text-sm font-semibold transition"
                        [class]="locale().id === l.id ? 'border-gold-400 bg-gold-500/15 text-gold-200' : 'border-stone-700 text-stone-300 hover:bg-stone-800'">{{ l.label }}</button>
              }
            </div>
            <app-code-output class="mt-4 block" [code]="formatCode" caption="الأرقام والتاريخ لا يتغيّران أبدًا. وحده وسيط اللغة المحلية يتغيّر." [codeLabel]="ui.code" [seesLabel]="ui.sees">
              <dl class="space-y-2 text-sm">
                <div class="flex justify-between gap-3"><dt class="text-stone-400">{{ ui.price }}</dt><dd class="font-semibold text-gold-300" data-testid="price" dir="ltr">{{ price | currency: locale().currency : 'symbol' : '1.2-2' : locale().id }}</dd></div>
                <div class="flex justify-between gap-3"><dt class="text-stone-400">{{ ui.big }}</dt><dd class="font-semibold text-gold-300" data-testid="big" dir="ltr">{{ big | number: '1.0-0' : locale().id }}</dd></div>
                <div class="flex justify-between gap-3"><dt class="text-stone-400">{{ ui.share }}</dt><dd class="font-semibold text-gold-300" dir="ltr">{{ share | percent: '1.0-1' : locale().id }}</dd></div>
                <div class="flex justify-between gap-3"><dt class="text-stone-400">{{ ui.date }}</dt><dd class="font-semibold text-gold-300" data-testid="date" dir="ltr">{{ day | date: 'fullDate' : undefined : locale().id }}</dd></div>
              </dl>
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="الإعداد" heading="سجّل لغة محلية قبل استخدامها">
            <p class="mt-2 text-sm text-stone-400">
              Angular يشحن الإنجليزية الأمريكية فقط. اللغات الأخرى ملفات منفصلة ليبقى تطبيقك صغيرًا. سجّل كل واحدة تستخدمها بـ
              <code class="text-gold-300" dir="ltr">registerLocaleData()</code>،
              ومرّر رمزها للأنبوب. رموز المناطق تعود إلى اللغة المسجّلة: مع تسجيل
              <code class="text-gold-300" dir="ltr">de</code>
              تستخدم
              <code class="text-gold-300" dir="ltr">de-DE</code>
              بيانات
              <code class="text-gold-300" dir="ltr">de</code>،
              ودوال المساعدة مثل
              <code class="text-gold-300" dir="ltr">formatNumber()</code>
              تقرأ من المخزن نفسه.
            </p>
            <p class="mt-2 text-sm text-stone-400">
              تسجيل لغة لا يغيّر الافتراضي: تبقى الأنابيب على
              <code class="text-gold-300" dir="ltr">en-US</code>
              ما لم تمرّر لغة أو توفّر
              <code class="text-gold-300" dir="ltr">LOCALE_ID</code>.
              توفير
              <code class="text-gold-300" dir="ltr">LOCALE_ID</code>
              يسمّي اللغة الافتراضية للأنابيب و
              <code class="text-gold-300" dir="ltr">ngPlural</code>؛
              ولا يحمّل بيانات اللغة (غيابها يرمي
              <code class="text-gold-300" dir="ltr">NG0701</code>)،
              ولا يترجم شيئًا، ولا يمسّ
              <code class="text-gold-300" dir="ltr">dir</code>.
            </p>
            <pre class="mt-3" [appCode]="registerCode" dir="ltr"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="ترتيب الوسائط" heading="أبقِ اللغة المحلية في خاناتها">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><code class="text-gold-300" dir="ltr">date</code> يأخذ <code class="text-gold-300" dir="ltr">format : timezone : locale</code>. تمرير <code class="text-gold-300" dir="ltr">'de'</code> ثانيًا يعامله كمنطقة زمنية ويتجاهله، فتخطَّ المنطقة الزمنية بـ <code class="text-gold-300" dir="ltr">undefined</code> (<code class="text-gold-300" dir="ltr">date: 'fullDate' : undefined : 'de'</code>).</li>
              <li><code class="text-gold-300" dir="ltr">currency</code> يأخذ <code class="text-gold-300" dir="ltr">code : display : digits : locale</code>: الوسيط الأول رمز العملة واللغة رابعًا (<code class="text-gold-300" dir="ltr">currency: 'EUR' : 'symbol' : '1.2-2' : 'de'</code>).</li>
            </ul>
          </app-lesson-card>

          <app-common-mistake class="mt-5" title="نسيان registerLocaleData" [wrong]="mistakeRegisterWrong" [right]="mistakeRegisterRight" [eyebrow]="ui.mistakeEyebrow" [avoidLabel]="ui.avoid" [doThisLabel]="ui.doThis" [ariaPrefix]="ui.mistakeAria">
            إن لم تُسجَّل اللغة المحلية، يرمي الأنبوب خطأ (<code class="text-gold-300" dir="ltr">NG0701</code>: "Missing locale data") بدل التخمين. سجّل اللغة أولًا.
          </app-common-mistake>

          <app-recap class="mt-5" [items]="recapFormats" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="plurals">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="المشكلة" heading="«1 messages» تبدو مهملة">
            <p class="mt-2 text-sm text-stone-400">
              الكلمات تتغيّر مع العدد: «لا رسائل»، «رسالة واحدة»، «5 رسائل». في الإنجليزية شكلان، لكن لغات أخرى أكثر: العربية ست فئات
              (صفر، واحد، اثنان، قليل، كثير، أخرى).
              <code class="text-gold-300" dir="ltr">ngPlural</code>
              يختار النص المناسب لعدد.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="غيّر العدد">
            <div class="mt-3 flex items-center gap-3">
              <button type="button" [attr.aria-label]="ui.oneLess" (click)="count.update(n => Math.max(0, n - 1))" class="grid h-11 w-11 place-items-center rounded-xl border border-stone-600 text-stone-100 hover:bg-stone-800">−</button>
              <strong class="min-w-8 text-center text-stone-100">{{ count() }}</strong>
              <button type="button" [attr.aria-label]="ui.oneMore" (click)="count.update(n => n + 1)" class="grid h-11 w-11 place-items-center rounded-xl border border-stone-600 text-stone-100 hover:bg-stone-800">+</button>
            </div>
            <app-code-output class="mt-4 block" [code]="pluralCodeAr" caption="=0 و=1 يطابقان عددًا دقيقًا. other يلتقط الباقي." [codeLabel]="ui.code" [seesLabel]="ui.sees">
              <p class="text-base text-stone-100" data-testid="plural" aria-live="polite">
                <span [ngPlural]="count()">
                  <ng-template ngPluralCase="=0">ليس لديك رسائل.</ng-template>
                  <ng-template ngPluralCase="=1">لديك رسالة واحدة.</ng-template>
                  <ng-template ngPluralCase="other">لديك {{ count() }} رسائل.</ng-template>
                </span>
              </p>
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="لغات أخرى" heading="الفئات تتغيّر مع اللغة">
            <p class="mt-2 text-sm text-stone-400">
              يفحص
              <code class="text-gold-300" dir="ltr">ngPlural</code>
              المطابقات الدقيقة (<code class="text-gold-300" dir="ltr">=0</code>، <code class="text-gold-300" dir="ltr">=1</code>) أولًا، ثم يسأل قواعد الجمع في
              <code class="text-gold-300" dir="ltr">LOCALE_ID</code>
              عن الفئة (<code class="text-gold-300" dir="ltr">zero</code>، <code class="text-gold-300" dir="ltr">one</code>، <code class="text-gold-300" dir="ltr">two</code>، <code class="text-gold-300" dir="ltr">few</code>، <code class="text-gold-300" dir="ltr">many</code>، <code class="text-gold-300" dir="ltr">other</code>).
              ففي العربية (<code class="text-gold-300" dir="ltr">0</code> هي <code class="text-gold-300" dir="ltr">zero</code>، و<code class="text-gold-300" dir="ltr">1</code> هي <code class="text-gold-300" dir="ltr">one</code>، و<code class="text-gold-300" dir="ltr">2</code> هي <code class="text-gold-300" dir="ltr">two</code>، و<code class="text-gold-300" dir="ltr">3</code>–<code class="text-gold-300" dir="ltr">10</code> هي <code class="text-gold-300" dir="ltr">few</code>، و<code class="text-gold-300" dir="ltr">11</code>–<code class="text-gold-300" dir="ltr">99</code> هي <code class="text-gold-300" dir="ltr">many</code>، و<code class="text-gold-300" dir="ltr">100</code> هي <code class="text-gold-300" dir="ltr">other</code>) يختار العدد
              <code class="text-gold-300" dir="ltr">5</code>
              الفئة
              <code class="text-gold-300" dir="ltr">few</code>
              بينما يختار في الإنجليزية
              <code class="text-gold-300" dir="ltr">other</code>.
            </p>
            <div class="mt-3 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">اللغة</th><th class="px-4 py-2 font-semibold">فئات الجمع</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of pluralRows; track row.language) {
                    <tr><td class="px-4 py-2 text-stone-200">{{ row.language }}</td><td class="px-4 py-2 font-mono text-xs" dir="ltr">{{ row.categories }}</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="الأنبوب" heading="i18nPlural لسطر واحد">
            <p class="mt-2 text-sm text-stone-400">
              للأعداد القصيرة داخل السطر، يقرأ أنبوب
              <code class="text-gold-300" dir="ltr">i18nPlural</code>
              كائن خريطة بدل كتل القالب.
            </p>
            <pre class="mt-3" [appCode]="i18nPluralCode" dir="ltr"></pre>
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>الأعداد الدقيقة في الخريطة يجب أن تبدأ بـ <code class="text-gold-300" dir="ltr">=</code> (<code class="text-gold-300" dir="ltr">'=0'</code>، <code class="text-gold-300" dir="ltr">'=1'</code>). أما <code class="text-gold-300" dir="ltr">'0'</code> أو <code class="text-gold-300" dir="ltr">'1'</code> العاديتان فلا تطابقان أبدًا وتسقطان إلى <code class="text-gold-300" dir="ltr">other</code>.</li>
              <li>مفتاح <code class="text-gold-300" dir="ltr">other</code> مطلوب: بدونه يرمي الأنبوب <code class="text-gold-300" dir="ltr">NG02308</code>.</li>
              <li>اكتب <code class="text-gold-300" dir="ltr">#</code> حيث يجب أن يظهر العدد؛ وصيغة الاستيفاء داخل نصوص الخريطة تُطبع حرفيًا ولا تُقيَّم.</li>
            </ul>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapPlurals" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="translate">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="طريقة وقت البناء" heading="علّم النص، استخرجه، ترجمه، وابنِ مرة لكل لغة">
            <p class="mt-2 text-sm text-stone-400">
              ترجمة Angular المضمّنة تعمل عند
              <em>البناء</em>:
              تعلّم النص، أداة تجمعه في ملف، المترجمون يملؤون الملف، والبناء ينتج نسخة من التطبيق لكل لغة.
              كل نسخة سريعة لأن النص مترجم مسبقًا.
            </p>
            <pre class="mt-3" [appCode]="markCode" dir="ltr"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="رتّبها" heading="من نص معلَّم إلى تطبيقات مترجمة">
            <app-order-steps
              [steps]="translateSteps"
              explanation="علّم النص أولًا. ثم استخرجه إلى ملف ترجمة، ترجم ذلك الملف، أسرد اللغات في angular.json، وابنِ. تحصل على مجلد لكل لغة."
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

          <app-lesson-card class="mt-5" label="في الكود" heading="$localize لنص ليس في قالب">
            <pre class="mt-3" [appCode]="localizeCode" dir="ltr"></pre>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              <code class="text-gold-300" dir="ltr">i18n</code>
              يعلّم نص القوالب؛
              <code class="text-gold-300" dir="ltr">$localize</code>
              يعلّم نص TypeScript. أضف
              <em>معنى</em>
              و
              <em>وصفًا</em>
              قصيرين ليعرف المترجمون السياق.
              الترجمات المضمّنة ثابتة لكل بناء:
              <code class="text-gold-300" dir="ltr">ng extract-i18n</code>
              يجمع النص فقط (ولا يترجم)، وتغيير
              <code class="text-gold-300" dir="ltr">LOCALE_ID</code>
              في وقت التشغيل يغيّر الأنابيب والجمع فقط، لا نص القالب المترجم.
              إن وجب تبديل اللغة بلا إعادة بناء، مكتبة وقت تشغيل مثل Transloco بديل شائع؛ الطريقة المضمّنة الأبسط والأسرع حين يكفي بناء لكل لغة.
            </p>
          </app-lesson-card>

          <app-common-mistake class="mt-5" title="لصق قطع مترجمة معًا" [wrong]="mistakeGlueWrong" [right]="mistakeGlueRight" [eyebrow]="ui.mistakeEyebrow" [avoidLabel]="ui.avoid" [doThisLabel]="ui.doThis" [ariaPrefix]="ui.mistakeAria">
            ترتيب الكلمات يختلف بين اللغات، فجملة مبنية من قطع لا تُترجم جيدًا. أبقِ الجملة كاملة في رسالة واحدة واستخدم عنصرًا نائبًا للجزء المتغيّر.
          </app-common-mistake>

          <app-recap class="mt-5" [items]="recapTranslate" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="direction">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="جرّب" heading="اقلب اتجاه بطاقة">
            <div class="mt-3 flex gap-2" role="group" [attr.aria-label]="ui.dirAria">
              <button type="button" [attr.aria-pressed]="dir() === 'ltr'" (click)="dir.set('ltr')"
                      class="min-h-11 rounded-xl border px-4 text-sm font-semibold transition"
                      [class]="dir() === 'ltr' ? 'border-gold-400 bg-gold-500/15 text-gold-200' : 'border-stone-700 text-stone-300 hover:bg-stone-800'">{{ ui.ltr }}</button>
              <button type="button" [attr.aria-pressed]="dir() === 'rtl'" (click)="dir.set('rtl')"
                      class="min-h-11 rounded-xl border px-4 text-sm font-semibold transition"
                      [class]="dir() === 'rtl' ? 'border-gold-400 bg-gold-500/15 text-gold-200' : 'border-stone-700 text-stone-300 hover:bg-stone-800'">{{ ui.rtl }}</button>
            </div>
            <app-code-output class="mt-4 block" [code]="dirCode" caption="تخطيط واحد، مكتوب بـ start وend بدل left وright، يعمل في الاتجاهين." [codeLabel]="ui.code" [seesLabel]="ui.sees">
              <div [attr.dir]="dir()" lang="ar" class="flex items-center gap-3 rounded-xl border border-stone-700 bg-stone-900 p-3" data-testid="card">
                <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold-400 text-lg font-bold text-stone-950" aria-hidden="true">A</span>
                <div class="min-w-0 flex-1 text-start">
                  <p class="font-bold text-stone-100">
                    @if (dir() === 'rtl') { مرحبًا بك في Angular Lab }
                    @else { <bdi lang="en">Welcome to Angular Lab</bdi> }
                  </p>
                  <p class="text-sm text-stone-400">
                    @if (dir() === 'rtl') { تعلّم خطوة بخطوة. }
                    @else { <bdi lang="en">Learn step by step.</bdi> }
                  </p>
                </div>
                <span class="ms-auto text-gold-300" aria-hidden="true">{{ dir() === 'rtl' ? '←' : '→' }}</span>
              </div>
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="قواعد" heading="فكّر start وend، لا left وright">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>اضبط <code class="text-gold-300" dir="ltr">dir="rtl"</code> و<code class="text-gold-300" dir="ltr">lang</code> على الصفحة (أو الجزء) الذي يحتاجه.</li>
              <li>استخدم <code class="text-gold-300" dir="ltr">getLocaleDirection(locale)</code> من <code class="text-gold-300" dir="ltr">&#64;angular/common</code> لقراءة <code class="text-gold-300" dir="ltr">'rtl'</code> أو <code class="text-gold-300" dir="ltr">'ltr'</code> من بيانات اللغة المسجّلة بدل فحص رموز اللغات يدويًا.</li>
              <li>استخدم CSS منطقيًا: <code class="text-gold-300" dir="ltr">margin-inline-start</code>، <code class="text-gold-300" dir="ltr">padding-inline-end</code>، <code class="text-gold-300" dir="ltr">text-align: start</code>. في Tailwind: <code class="text-gold-300" dir="ltr">ms-*</code>، <code class="text-gold-300" dir="ltr">pe-*</code>، <code class="text-gold-300" dir="ltr">text-start</code>.</li>
              <li>اقلب الأيقونات التي تُظهر اتجاهًا (أسهم)، لا التي لا تفعل (ساعة، شعار).</li>
              <li>الأرقام والكود يبقيان من اليسار لليمين داخل جملة عربية؛ المتصفح يتولّى ذلك.</li>
            </ul>
            <pre class="mt-3" [appCode]="localeDirCode" dir="ltr"></pre>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapDirection" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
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
export class I18nArComponent extends I18nComponent {
  protected readonly ui = UI;

  protected readonly pluralCodeAr = `<span [ngPlural]="count()">
  <ng-template ngPluralCase="=0">ليس لديك رسائل.</ng-template>
  <ng-template ngPluralCase="=1">لديك رسالة واحدة.</ng-template>
  <ng-template ngPluralCase="other">لديك {{ count() }} رسائل.</ng-template>
</span>`;

  protected override readonly valueChallenge: PredictChallenge = {
    question: 'تعرض سعرًا بأنبوب العملة بالألمانية ثم بالفرنسية. ماذا يحدث للرقم المخزَّن؟',
    options: [
      { id: 'a', text: 'يُحوَّل إلى رقم مختلف' },
      { id: 'b', text: 'نفس الرقم، مكتوب بشكل مختلف فقط' },
      { id: 'c', text: 'يصبح سلسلة نصية' },
      { id: 'd', text: 'يُحذف' },
    ],
    correct: 'b',
    explanation: 'الأنابيب تغيّر فقط كيف تُعرض القيمة. القيمة في مكوّنك لا تتغيّر، فحساباتك تبقى صحيحة.',
  };

  protected override readonly pluralRows = [
    { language: 'الإنجليزية', categories: 'one, other' },
    { language: 'الفرنسية', categories: 'one, many, other' },
    { language: 'العربية', categories: 'zero, one, two, few, many, other' },
    { language: 'اليابانية', categories: 'other' },
  ];

  protected override readonly translateSteps = [
    'علّم النص بسمة i18n',
    'شغّل ng extract-i18n لجمعه في ملف',
    'المترجمون يملؤون ملف الترجمة لكل لغة',
    'أسرد اللغات في angular.json',
    'شغّل ng build --localize لبناء تطبيق لكل لغة',
  ];

  protected override readonly recapWhy = [
    'اللغة المحلية رمز قصير مثل en-US أو de أو ar.',
    'تقرّر أسلوب الأرقام والتواريخ والجمع واتجاه النص.',
    'يتغيّر فقط كيف تُعرض القيمة، لا القيمة نفسها.',
  ];
  protected override readonly recapFormats = [
    'Angular يشحن الإنجليزية الأمريكية فقط؛ سجّل غيرها بـ registerLocaleData.',
    'الأنابيب تأخذ اللغة المحلية كآخر وسيط؛ وdate وcurrency لهما خانات قبله.',
    'LOCALE_ID يسمّي الافتراضي؛ ولا يحمّل بيانات ولا يترجم ولا يمسّ dir.',
  ];
  protected override readonly recapPlurals = [
    'ngPlural يعرض النص الذي يطابق عددًا؛ والحالات الدقيقة تفوز على الفئات.',
    'i18nPlural يحتاج مفاتيح مثل =0 و=1 مع other مطلوب؛ و# يقوم مقام العدد.',
    'اللغات لها فئات جمع مختلفة، فلا تلصق الجمل معًا.',
  ];
  protected override readonly recapTranslate = [
    'علّم النص بـ i18n في القوالب و$localize في الكود.',
    'ng extract-i18n يجمعه؛ ng build --localize يبني تطبيقًا لكل لغة.',
    'اللغة ثابتة لكل بناء؛ وLOCALE_ID في وقت التشغيل لا يبدّل النص المترجم.',
    'أبقِ الجمل كاملة في رسالة واحدة مع عناصر نائبة.',
  ];
  protected override readonly recapDirection = [
    'اضبط dir وlang للغات التي تُقرأ من اليمين لليسار.',
    'getLocaleDirection() تقرأ rtl أو ltr من بيانات اللغة المسجّلة.',
    'اكتب CSS بـ start وend، لا left وright.',
    'اقلب الأسهم، لا الشعارات أو الساعات.',
  ];

  protected override readonly checkItems: KnowledgeCheckItem[] = [
    { question: 'ما الفرق بين التدويل والتوطين؟', answer: 'التدويل يجهّز التطبيق لدعم أماكن كثيرة؛ التوطين يقوم بالعمل لمكان واحد: الترجمة والصيغ والاتجاه.' },
    { question: 'لماذا يجب استدعاء registerLocaleData؟', answer: 'Angular يتضمن الإنجليزية الأمريكية فقط. اللغات الأخرى ملفات منفصلة ليبقى التطبيق صغيرًا، والأنبوب يرمي إن كانت اللغة ناقصة.' },
    { question: 'لماذا تستخدم margin-inline-start بدل margin-left؟', answer: 'البداية تنقلب تلقائيًا في اللغات من اليمين لليسار، فتخطيط واحد يعمل في الاتجاهين.' },
  ];
}
