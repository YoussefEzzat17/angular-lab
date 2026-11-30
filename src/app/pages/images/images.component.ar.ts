import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';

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
import { ImagesComponent } from './images.component';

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
  pressAttrs: 'اضغط الزر.',
  normalPress: 'عادي: اضغط الزر.',
  priorityPress: 'مع priority: اضغط الزر.',
  readAttrs: 'اقرأ السمات',
  compareAttrs: 'قارن سماتهما',
  normalCap: 'عادي',
  priorityCap: 'مع priority',
} as const;

/**
 * Arabic body for Optimized Images. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CodeBlockDirective,
    CodeOutputComponent,
    CommonMistakeComponent,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    NgOptimizedImage,
    PageHeaderComponent,
    PredictOutputComponent,
    RecapComponent,
  ],
  template: `
    <app-lesson-player [topicId]="'images'" [section]="section()">
      <ng-template appLessonSection="why">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="الصور المحسّنة" illustration="images">
            الصور عادة أثقل جزء في الصفحة.
            <code class="text-gold-300" dir="ltr">NgOptimizedImage</code>
            توجيه يطبّق أفضل الممارسات نيابة عنك: الصورة الرئيسية تُحمَّل أولًا، والباقية تنتظر، والصفحة لا تقفز أثناء وصول الصور.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="الصور تبطئ الصفحة وتدفع النص">
            <p class="mt-2 text-sm text-stone-400">
              صورة كبيرة أعلى الصفحة تؤخّر لحظة جاهزية الصفحة. وإن لم يعرف المتصفح حجم الصورة قبل تنزيلها، يترك مساحة صفرًا أولًا ثم يفتح مساحة فجأة، فيقفز النص الذي كان المستخدم يقرأه.
              تلك القفزة اسمها
              <strong class="text-stone-200">layout shift</strong>.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="2 · النموذج الذهني" heading="احجز المقعد، وقدّم ضيف الشرف أولًا">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">احجز المقعد:</strong> أعطِ كل صورة عرضًا وارتفاعًا، فيحتفظ المتصفح بالمساحة قبل وصولها.</li>
              <li>
                <strong class="text-stone-100">ضيف الشرف أولًا:</strong>
                أكبر صورة يراها الناس أولًا تُوسَم بـ
                <code class="text-gold-300" dir="ltr">priority</code>
                وتُحمَّل فورًا.
              </li>
              <li><strong class="text-stone-100">الباقية تنتظر:</strong> الصور أسفل الطية تُحمَّل فقط حين يقترب التمرير منها.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="ماذا يفعل المتصفح؟">
            <app-predict-output
              [challenge]="shiftChallenge"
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

      <ng-template appLessonSection="ngsrc">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="التغيير" heading="استخدم ngSrc بدل src، وأعطِ عرضًا وارتفاعًا">
            <pre class="mt-3" [appCode]="basicCode"></pre>
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>
                استورد
                <code class="text-gold-300" dir="ltr">NgOptimizedImage</code>
                في الـ component.
              </li>
              <li>
                <code class="text-gold-300" dir="ltr">width</code>
                و
                <code class="text-gold-300" dir="ltr">height</code>
                هما الحجم الحقيقي بالبكسل. يُستخدمان لحفظ الشكل لا لتغيير الحجم. غيّر الحجم الظاهر بـ CSS.
              </li>
              <li>
                Angular يضبط
                <code class="text-gold-300" dir="ltr">loading="lazy"</code>
                نيابة عنك، فالصور خارج الشاشة لا تبطئ البداية.
              </li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="شاهده" heading="اقرأ ما وضعه Angular على الوسم">
            <p class="mt-2 text-sm text-stone-400">
              الصورة أدناه
              <code class="text-gold-300" dir="ltr">&lt;img ngSrc&gt;</code>
              عادية. اضغط الزر لتقرأ سماتها الحقيقية من الصفحة.
            </p>
            <div class="mt-3">
              <button type="button" (click)="readBasic()" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">{{ ui.readAttrs }}</button>
            </div>
            <app-code-output
              class="mt-4 block"
              [code]="basicCode"
              caption="كتبت ngSrc وwidth وheight. Angular أضاف الباقي."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
            >
              <img #basic ngSrc="/icon-192.png" width="192" height="192" alt="شعار Angular Lab" class="h-24 w-24 rounded-xl" />
              <div class="mt-3 overflow-x-auto whitespace-pre rounded-lg bg-stone-950 p-3 font-mono text-xs text-gold-200" data-testid="basic-attrs" dir="ltr">{{ basicAttrs() || ui.pressAttrs }}</div>
            </app-code-output>
          </app-lesson-card>

          <app-common-mistake
            class="mt-5"
            title="ترك العرض والارتفاع"
            [wrong]="mistakeSizeWrong"
            [right]="mistakeSizeRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            بلا أحجام لا يستطيع Angular حجز المساحة، فيبلّغ عن خطأ في التطوير. الإصلاح جهد لمرة واحدة: اكتب العرض والارتفاع الحقيقيين للصورة.
          </app-common-mistake>

          <app-recap class="mt-5" [items]="recapNgsrc" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="priority">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الصورة الرئيسية" heading="priority: حمّل هذه أولًا">
            <p class="mt-2 text-sm text-stone-400">
              وَسِم الصورة التي يراها الناس أولًا (غالبًا الكبيرة في الأعلى) بـ
              <code class="text-gold-300" dir="ltr">priority</code>.
              عندها Angular يحمّلها فورًا، ويخبر المتصفح أنها مهمة، ويضيف تلميحًا للاتصال بخادمها مبكرًا. استخدمها على تلك الصورة وحدها.
            </p>
            <pre class="mt-3" [appCode]="priorityCode"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="الخيارات" heading="التي ستقابلها">
            <div class="mt-3 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">الخيار</th><th class="px-4 py-2 font-semibold">استخدمه عندما</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of optionsAr; track row.name) {
                    <tr>
                      <td class="whitespace-nowrap px-4 py-2 font-mono text-gold-300" dir="ltr">{{ row.name }}</td>
                      <td class="px-4 py-2">{{ row.when }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="FILL" heading="عندما يأتي الحجم من التخطيط">
            <p class="mt-2 text-sm text-stone-400">
              لصورة يجب أن تغطي صندوقًا يحدّد حجمه CSS، استخدم
              <code class="text-gold-300" dir="ltr">fill</code>
              بدل العرض والارتفاع. الأب يحتاج
              <code class="text-gold-300" dir="ltr">position: relative</code>
              وحجمًا، وتقرّر كيف تجلس الصورة بـ
              <code class="text-gold-300" dir="ltr">object-fit</code>.
            </p>
            <pre class="mt-3" [appCode]="fillCode"></pre>
          </app-lesson-card>

          <app-common-mistake
            class="mt-5"
            title="وسم كل الصور بـ priority"
            [wrong]="mistakeAllWrong"
            [right]="mistakeAllRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            إن كان كل شيء عاجلًا، فلا شيء عاجل. المتصفح ينزّلها كلها معًا فتتباطأ الصورة المهمة. اختر واحدة.
          </app-common-mistake>

          <app-recap class="mt-5" [items]="recapPriority" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="try-it">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="جرّب" heading="فعّل priority وأوقفه">
            <p class="mt-2 text-sm text-stone-400">نفس الصورة تُرسم بطريقتين. اقرأ السمات وقارنهما.</p>
            <div class="mt-3 flex flex-wrap gap-4">
              <figure class="m-0 w-40 text-center">
                <img #normal ngSrc="/icon-192.png" width="192" height="192" alt="شعار، تحميل عادي" class="h-24 w-24 rounded-xl" />
                <figcaption class="mt-1 text-xs text-stone-400">{{ ui.normalCap }}</figcaption>
              </figure>
              <figure class="m-0 w-40 text-center">
                <img #main ngSrc="/icon-192.png" width="192" height="192" priority alt="شعار، أولوية عالية" class="h-24 w-24 rounded-xl" />
                <figcaption class="mt-1 text-xs text-stone-400">{{ ui.priorityCap }}</figcaption>
              </figure>
            </div>
            <div class="mt-3">
              <button type="button" (click)="readBothAr()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">{{ ui.compareAttrs }}</button>
            </div>
            <div class="mt-3 grid gap-3 sm:grid-cols-2">
              <div class="overflow-x-auto whitespace-pre rounded-lg bg-stone-950 p-3 font-mono text-xs text-gold-200" data-testid="normal-attrs" dir="ltr">{{ normalAttrs() || ui.normalPress }}</div>
              <div class="overflow-x-auto whitespace-pre rounded-lg bg-stone-950 p-3 font-mono text-xs text-gold-200" data-testid="main-attrs" dir="ltr">{{ mainAttrs() || ui.priorityPress }}</div>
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
export class ImagesArComponent extends ImagesComponent {
  protected readonly ui = UI;

  protected readBothAr(): void {
    this.normalAttrs.set('عادي\n' + this.describe(this.normal()?.nativeElement));
    this.mainAttrs.set('مع priority\n' + this.describe(this.main()?.nativeElement));
  }

  protected override readonly priorityCode = `<!-- the big picture at the top -->
<img ngSrc="/banner.jpg" width="1200" height="600" priority alt="…">

<!-- everything else: no priority, loaded lazily -->
<img ngSrc="/card.jpg" width="400" height="300" alt="…">`;

  protected readonly optionsAr = [
    { name: 'ngSrc', when: 'دائمًا، بدل src.' },
    { name: 'width, height', when: 'دائمًا، إلا إن استخدمت fill. استخدم الحجم الحقيقي بالبكسل.' },
    { name: 'priority', when: 'الصورة التي يراها الناس أولًا، مثل صورة البطل.' },
    { name: 'fill', when: 'الحجم يأتي من CSS لصندوق الأب.' },
    { name: 'ngSrcset, sizes', when: 'تريد أحجام ملفات مختلفة لشاشات مختلفة.' },
    { name: 'placeholder', when: 'تريد بديلًا ضبابيًا بينما تُحمَّل الصورة الحقيقية.' },
  ];

  protected override readonly shiftChallenge: PredictChallenge = {
    question: 'صورة بلا عرض ولا ارتفاع. ماذا يحدث حين ينتهي تنزيلها؟',
    options: [
      { id: 'a', text: 'لا شيء، الصفحة تبقى ثابتة' },
      { id: 'b', text: 'النص حولها يقفز ليفتح مساحة' },
      { id: 'c', text: 'المتصفح يحذف الصورة' },
      { id: 'd', text: 'تُعاد أبعاد الصورة لتناسب الصفحة' },
    ],
    correct: 'b',
    explanation: 'بلا حجم لا يستطيع المتصفح حجز المساحة مسبقًا. حين تصل الصورة تحتاج مكانًا، فيتحرّك المحتوى تحتها.',
  };

  protected override readonly recapWhy = [
    'الصور أثقل جزء في معظم الصفحات.',
    'بلا حجم، الصورة تجعل الصفحة تقفز عند وصولها.',
    'NgOptimizedImage يحجز المساحة ويحمّل الصور الصحيحة أولًا.',
  ];
  protected override readonly recapNgsrc = [
    'استخدم ngSrc بدل src، واستورد NgOptimizedImage.',
    'أعطِ width وheight كالحجم الحقيقي بالبكسل؛ حجم العرض بـ CSS.',
    'Angular يجعل الصور خارج الشاشة كسولة بنفسه.',
  ];
  protected override readonly recapPriority = [
    'وَسِم الصورة الرئيسية وحدها بـ priority.',
    'استخدم fill عندما يتحكم صندوق الأب بالحجم.',
    'ngSrcset وsizes وplaceholder تساعد على شاشات مختلفة وشبكات بطيئة.',
  ];
  protected override readonly recapTry = [
    'priority يبدّل loading إلى eager وfetchpriority إلى high.',
    'الصورة العادية تُحمَّل كسولًا، فلا تؤخّر البداية أبدًا.',
    'اكتب دائمًا نص alt ذي معنى.',
  ];

  protected override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'لماذا يجب أن يكون للصورة عرض وارتفاع؟',
      answer: 'حتى يحجز المتصفح مساحتها قبل التحميل، فيتوقف قفز الصفحة.',
    },
    {
      question: 'متى تستخدم priority؟',
      answer: 'على الصورة التي يراها المستخدمون أولًا، فتُحمَّل فورًا. لا على كل صورة.',
    },
    {
      question: 'ماذا يفعل NgOptimizedImage افتراضيًا لصورة عادية؟',
      answer: 'يحمّلها كسولًا، فتُجلب الصور البعيدة في الصفحة فقط حين يقترب التمرير منها.',
    },
  ];
}
