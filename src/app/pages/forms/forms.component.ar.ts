import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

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
import { ControlStateDemoComponent } from './control-state-demo.component';
import { FormsComponent } from './forms.component';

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
  stateField: 'البريد (مطلوب، بريد صالح، بلا مسافات)',
  stateRequired: 'هذا الحقل مطلوب.',
  stateEmail: 'أدخل عنوان بريد صالحًا.',
  stateNoSpaces: 'المسافات غير مسموحة.',
  stateFallback: 'هذه القيمة غير صالحة.',
  stateErrorsPrefix: 'errors: ',
  stateTouch: 'markAsTouched()',
  stateReset: 'reset()',
} as const;

/**
 * Arabic body for Forms. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CodeBlockDirective,
    CodeOutputComponent,
    CommonMistakeComponent,
    ControlStateDemoComponent,
    FlowDiagramComponent,
    FormsModule,
    JsonPipe,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    NumbersOnlyDirective,
    OrderStepsComponent,
    PageHeaderComponent,
    PredictOutputComponent,
    ReactiveFormsModule,
    RecapComponent,
    RouterLink,
  ],
  styles: `
    .field {
      width: 100%;
      border-radius: 0.75rem;
      border: 1px solid rgb(var(--card-ring-strong));
      background: rgb(var(--card-surface));
      padding: 0.875rem 1rem;
      color: rgb(var(--stone-100));
      outline: none;
    }
    .field::placeholder {
      color: rgb(var(--stone-500));
    }
    .field.invalid {
      border-color: rgb(var(--status-rose-strong));
    }
    .error {
      display: block;
      margin-top: 0.5rem;
      font-size: 0.875rem;
      color: rgb(var(--status-rose-strong));
    }
  `,
  template: `
    <app-lesson-player [topicId]="'forms'" [section]="section()">
      <ng-template appLessonSection="template-driven">
        <section class="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="نماذج Angular" illustration="forms">
            Angular يعطيك طريقتين لبناء نموذج، والفرق هو
            <strong class="text-stone-200">أين تعيش الحقيقة المصدرية</strong>.
            الـ reactive forms تعرّف كل حقل وكل قاعدة validation في TypeScript أولًا، ثم الـ template يربط بها فقط —
            الأنسب للنماذج المعقّدة أو الديناميكية أو المختبَرة بكثافة.
            أما الـ template-driven forms فتترك الـ HTML و
            <code class="text-gold-300" dir="ltr">ngModel</code>
            يقودان كل شيء، وAngular يبني النموذج خلف الكواليس —
            الأنسب لنموذج قصير بسيط مثل صندوق اتّصال.
          </app-page-header>

          <app-lesson-card class="mt-8" variant="danger" label="1 · المشكلة" heading="النموذج أكثر من حقول إدخال">
            <p class="mt-2 text-sm text-stone-400">
              خلف كل نموذج توجد حالة يجب تتبّعها: ما كُتب، وأي الحقول صالحة، وأيها زارها المستخدم، وهل يمكن الإرسال.
              فعل ذلك يدويًا بعشرات معالجات
              <code class="text-gold-300" dir="ltr">(input)</code>
              يصبح فوضويًا بسرعة.
              نماذج Angular تعطي كل حقل كائن control يتتبّع ذلك كله نيابة عنك.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="2 · النموذج الذهني" heading="ورقة واستمارة وكاتب">
            <p class="mt-2 text-sm text-stone-400">
              تخيّل ورقة استمارة بيد كاتب.
              في نموذج
              <strong class="text-stone-200">template-driven</strong>
              تحمل الورقة نفسها القواعد («مطلوب»، «بريد») والكاتب يبني السجل منها.
              في نموذج
              <strong class="text-stone-200">reactive</strong>
              يحمل الكاتب السجل الكامل والقواعد مسبقًا في ملف (TypeScript)، والورقة مجرد عرض له.
            </p>
          </app-lesson-card>

          <div class="mt-8 flex flex-col gap-8 lg:flex-row">
            <div class="min-w-0 flex-1">
              <form
                #contactForm="ngForm"
                (ngSubmit)="submitContact(contactForm)"
                class="rounded-3xl border border-stone-800 bg-stone-900 p-6 shadow-card sm:p-8"
              >
                <div class="flex items-center gap-2">
                  <span class="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-bold tracking-wider text-emerald-300">TEMPLATE-DRIVEN</span>
                </div>
                <h2 class="mt-3 text-2xl font-bold text-stone-100">تواصل معنا</h2>
                <p class="mt-1 text-sm text-stone-400">
                  الـ template-driven forms تستخدم directives مثل
                  <code dir="ltr">ngModel</code>
                  في الـ HTML.
                </p>
                <app-flow-diagram class="mt-4 block" from="[(ngModel)] (HTML)" to="NgForm model" direction="right" />
                <p class="mt-2 text-xs text-stone-500">
                  النموذج يُبنى هنا من الـ template — Angular يستنتجه من
                  <span dir="ltr">ngModel</span>
                  و
                  <span dir="ltr">#ngForm</span>.
                </p>

                <div class="mt-6">
                  <label for="contactName" class="mb-2 block text-sm font-medium text-stone-200">الاسم</label>
                  <input
                    id="contactName"
                    name="name"
                    [(ngModel)]="contact.name"
                    required
                    minlength="2"
                    #name="ngModel"
                    class="field"
                    [class.invalid]="name.invalid && name.touched"
                  />
                  @if (name.invalid && name.touched) {
                    <small class="error">
                      @if (name.errors?.['required']) { الاسم مطلوب. }
                      @if (name.errors?.['minlength']) { حرفان على الأقل. }
                    </small>
                  }
                </div>

                <div class="mt-6">
                  <label for="contactEmail" class="mb-2 block text-sm font-medium text-stone-200">البريد</label>
                  <input
                    id="contactEmail"
                    name="email"
                    type="email"
                    [(ngModel)]="contact.email"
                    required
                    email
                    #email="ngModel"
                    class="field"
                    [class.invalid]="email.invalid && email.touched"
                  />
                  @if (email.invalid && email.touched) {
                    <small class="error">
                      @if (email.errors?.['required']) { البريد مطلوب. }
                      @if (email.errors?.['email']) { البريد غير صالح. }
                    </small>
                  }
                </div>

                <div class="mt-6">
                  <label for="contactMessage" class="mb-2 block text-sm font-medium text-stone-200">الرسالة</label>
                  <textarea
                    id="contactMessage"
                    name="message"
                    rows="3"
                    [(ngModel)]="contact.message"
                    required
                    minlength="10"
                    #message="ngModel"
                    class="field"
                    [class.invalid]="message.invalid && message.touched"
                  ></textarea>
                  @if (message.invalid && message.touched) {
                    <small class="error">
                      @if (message.errors?.['required']) { الرسالة مطلوبة. }
                      @if (message.errors?.['minlength']) { عشرة أحرف على الأقل. }
                    </small>
                  }
                </div>

                <button type="submit" class="mt-8 w-full rounded-xl bg-emerald-500 px-4 py-3.5 font-semibold text-white hover:bg-emerald-400 sm:w-auto">
                  أرسل الرسالة
                </button>

                @if (contactSuccess) {
                  <p class="mt-5 text-sm font-medium text-emerald-300">أُرسلت الرسالة!</p>
                }
              </form>
            </div>
          </div>
          <app-recap class="mt-5" [items]="recapTemplate" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="reactive">
        <section class="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
          <div class="mt-10 flex flex-col gap-8 lg:flex-row">
            <div class="min-w-0 flex-1">
              <form
                [formGroup]="signupForm"
                (ngSubmit)="submit()"
                class="rounded-3xl border border-stone-800 bg-stone-900 p-6 shadow-card sm:p-8"
              >
                <div class="flex items-center gap-2">
                  <span class="rounded-full bg-amber-400/10 px-3 py-1 text-xs font-bold tracking-wider text-amber-300">REACTIVE</span>
                </div>
                <h2 class="mt-3 text-2xl font-bold text-stone-100">أنشئ ملف مشاهدة</h2>
                <p class="mt-1 text-sm text-stone-400">أخبرنا قليلًا عنك لنقترح اختيارات مناسبة.</p>
                <app-flow-diagram class="mt-4 block" from="FormGroup (TS)" to="formControlName" direction="right" />
                <p class="mt-2 text-xs text-stone-500">النموذج معرَّف هنا في الـ class — الـ template يعكسه فقط.</p>

                <p class="mt-8 border-b border-stone-800 pb-2 text-xs font-bold tracking-wider text-stone-500">الحساب</p>

                <div class="mt-6 grid gap-6 sm:grid-cols-2">
                  <div>
                    <label for="displayName" class="mb-2 block text-sm font-medium text-stone-200">اسم العرض</label>
                    <input
                      id="displayName"
                      formControlName="displayName"
                      placeholder="مثلًا: أحمد علي"
                      class="field"
                      [class.invalid]="signupForm.get('displayName')?.invalid && signupForm.get('displayName')?.touched"
                    />
                    @if (signupForm.get('displayName')?.invalid && signupForm.get('displayName')?.touched) {
                      <small class="error">
                        @if (signupForm.get('displayName')?.errors?.['required']) { الاسم مطلوب. }
                        @if (signupForm.get('displayName')?.errors?.['minlength']) { ثلاثة أحرف على الأقل. }
                      </small>
                    }
                  </div>

                  <div>
                    <label for="email" class="mb-2 block text-sm font-medium text-stone-200">البريد</label>
                    <input
                      id="email"
                      type="email"
                      formControlName="email"
                      placeholder="you@example.com"
                      class="field"
                      [class.invalid]="signupForm.get('email')?.invalid && signupForm.get('email')?.touched"
                    />
                    @if (signupForm.get('email')?.invalid && signupForm.get('email')?.touched) {
                      <small class="error">
                        @if (signupForm.get('email')?.errors?.['required']) { البريد مطلوب. }
                        @if (signupForm.get('email')?.errors?.['email']) { البريد غير صالح. }
                      </small>
                    }
                  </div>

                  <div>
                    <label for="password" class="mb-2 block text-sm font-medium text-stone-200">كلمة المرور</label>
                    <input
                      id="password"
                      type="password"
                      formControlName="password"
                      placeholder="ثمانية أحرف على الأقل"
                      class="field"
                      [class.invalid]="signupForm.get('password')?.invalid && signupForm.get('password')?.touched"
                    />
                    @if (signupForm.get('password')?.invalid && signupForm.get('password')?.touched) {
                      <small class="error">
                        @if (signupForm.get('password')?.errors?.['required']) { كلمة المرور مطلوبة. }
                        @if (signupForm.get('password')?.errors?.['minlength']) { ثمانية أحرف على الأقل. }
                      </small>
                    }
                  </div>

                  <div>
                    <label for="confirmPassword" class="mb-2 block text-sm font-medium text-stone-200">تأكيد كلمة المرور</label>
                    <input
                      id="confirmPassword"
                      type="password"
                      formControlName="confirmPassword"
                      placeholder="أعد كلمة المرور"
                      class="field"
                      [class.invalid]="signupForm.get('confirmPassword')?.invalid && signupForm.get('confirmPassword')?.touched"
                    />
                    @if (signupForm.get('confirmPassword')?.invalid && signupForm.get('confirmPassword')?.touched) {
                      <small class="error">
                        @if (signupForm.get('confirmPassword')?.errors?.['required']) { تأكيد كلمة المرور مطلوب. }
                      </small>
                    }
                    @if (signupForm.get('confirmPassword')?.touched && signupForm.get('confirmPassword')?.value && signupForm.get('password')?.value !== signupForm.get('confirmPassword')?.value) {
                      <small class="error">كلمتا المرور غير متطابقتين.</small>
                    }
                  </div>
                </div>

                <p class="mt-10 border-b border-stone-800 pb-2 text-xs font-bold tracking-wider text-stone-500">التفضيلات</p>

                <div class="mt-6 grid gap-6 sm:grid-cols-2">
                  <div>
                    <label for="genre" class="mb-2 block text-sm font-medium text-stone-200">النوع المفضّل</label>
                    <select
                      id="genre"
                      formControlName="genre"
                      class="field p-4"
                      [class.invalid]="signupForm.get('genre')?.invalid && signupForm.get('genre')?.touched"
                    >
                      <option value="" disabled>اختر نوعًا</option>
                      <option>دراما</option>
                      <option>كوميديا</option>
                      <option>خيال علمي</option>
                      <option>وثائقي</option>
                      <option>إثارة</option>
                    </select>
                    @if (signupForm.get('genre')?.invalid && signupForm.get('genre')?.touched) {
                      <small class="error">
                        @if (signupForm.get('genre')?.errors?.['required']) { النوع مطلوب. }
                      </small>
                    }
                  </div>

                  <div>
                    <label for="country" class="mb-2 block text-sm font-medium text-stone-200">البلد</label>
                    <select
                      id="country"
                      formControlName="country"
                      class="field"
                      [class.invalid]="signupForm.get('country')?.invalid && signupForm.get('country')?.touched"
                    >
                      <option value="" disabled>اختر بلدك</option>
                      <option>مصر</option>
                      <option>ألمانيا</option>
                      <option>اليابان</option>
                      <option>المملكة المتحدة</option>
                      <option>الولايات المتحدة</option>
                    </select>
                    @if (signupForm.get('country')?.invalid && signupForm.get('country')?.touched) {
                      <small class="error">
                        @if (signupForm.get('country')?.errors?.['required']) { البلد مطلوب. }
                      </small>
                    }
                  </div>

                  <div>
                    <label for="age" class="mb-2 block text-sm font-medium text-stone-200">العمر</label>
                    <input
                      id="age"
                      type="text"
                      inputmode="numeric"
                      appNumbersOnly
                      formControlName="age"
                      placeholder="18"
                      class="field"
                      [class.invalid]="signupForm.get('age')?.invalid && signupForm.get('age')?.touched"
                    />
                    @if (signupForm.get('age')?.invalid && signupForm.get('age')?.touched) {
                      <small class="error">
                        @if (signupForm.get('age')?.errors?.['required']) { العمر مطلوب. }
                        @if (signupForm.get('age')?.errors?.['min']) { يجب أن يكون 13 أو أكثر. }
                        @if (signupForm.get('age')?.errors?.['max']) { يجب أن يكون 120 أو أقل. }
                      </small>
                    }
                  </div>

                  <div>
                    <label for="phone" class="mb-2 block text-sm font-medium text-stone-200">الهاتف</label>
                    <input
                      id="phone"
                      appNumbersOnly
                      type="tel"
                      formControlName="phone"
                      placeholder="01012345678"
                      class="field"
                      [class.invalid]="signupForm.get('phone')?.invalid && signupForm.get('phone')?.touched"
                    />
                    @if (signupForm.get('phone')?.invalid && signupForm.get('phone')?.touched) {
                      <small class="error">
                        @if (signupForm.get('phone')?.errors?.['required']) { الهاتف مطلوب. }
                        @if (signupForm.get('phone')?.errors?.['pattern']) { استخدم من 10 إلى 15 رقمًا. }
                      </small>
                    }
                  </div>
                </div>

                <div class="mt-6">
                  <label for="bio" class="mb-2 block text-sm font-medium text-stone-200">نبذة قصيرة</label>
                  <textarea
                    id="bio"
                    rows="3"
                    formControlName="bio"
                    placeholder="ماذا تحب أن تشاهد في ليلة ممطرة؟"
                    class="field"
                    [class.invalid]="signupForm.get('bio')?.invalid && signupForm.get('bio')?.touched"
                  ></textarea>
                  @if (signupForm.get('bio')?.invalid && signupForm.get('bio')?.touched) {
                    <small class="error">
                      @if (signupForm.get('bio')?.errors?.['required']) { النبذة مطلوبة. }
                      @if (signupForm.get('bio')?.errors?.['minlength']) { عشرة أحرف على الأقل. }
                      @if (signupForm.get('bio')?.errors?.['maxlength']) { ١٦٠ حرفًا كحد أقصى. }
                    </small>
                  }
                </div>

                <label class="mt-6 flex cursor-pointer items-start gap-3 rounded-xl border border-stone-700 bg-stone-800/60 p-4 text-sm">
                  <input formControlName="terms" type="checkbox" class="mt-0.5 h-5 w-5" />
                  <span class="text-stone-300">أوافق على قواعد قائمة المشاهدة وإرشادات المجتمع.</span>
                </label>
                @if (signupForm.get('terms')?.invalid && signupForm.get('terms')?.touched) {
                  <small class="error">
                    @if (signupForm.get('terms')?.errors?.['required']) { يجب الموافقة على الشروط. }
                  </small>
                }

                <div class="mt-8 flex flex-col gap-3 sm:flex-row">
                  <button type="submit" class="w-full rounded-xl bg-gold-solid px-4 py-3.5 font-semibold text-white hover:bg-gold-solid-hover sm:flex-1">
                    أنشئ الملف
                  </button>
                  <button type="button" (click)="reset()" class="w-full rounded-xl border border-stone-700 px-4 py-3.5 font-semibold text-stone-300 sm:w-auto">
                    إعادة تعيين
                  </button>
                </div>

                @if (success) {
                  <p class="mt-5 text-sm font-medium text-emerald-300">أُنشئ الملف بنجاح.</p>
                }
              </form>
            </div>
          </div>
          <div class="mt-8">
            <app-lesson-card variant="highlight" label="قوائم ديناميكية" heading="FormArray: قائمة يمكن للمستخدم توسيعها">
              <p class="mt-2 text-sm text-stone-400">
                عندما لا تعرف عدد الحقول مسبقًا، استخدم
                <code class="text-gold-300" dir="ltr">FormArray</code>.
                يحمل قائمة controls تضيف إليها وتحذف منها في الكود.
              </p>
              <div class="mt-3 flex flex-wrap gap-2">
                <button type="button" (click)="addGenre()" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">أضف نوعًا</button>
              </div>
              <app-code-output
                class="mt-4 block"
                [code]="formArrayCode"
                caption="كل control صف واحد. قيمة المصفوفة دائمًا قائمة عادية."
                [codeLabel]="ui.code"
                [seesLabel]="ui.sees"
              >
                <div class="space-y-2">
                  @for (control of genres.controls; track control; let i = $index) {
                    <div class="flex items-center gap-2">
                      <label class="sr-only" [for]="'genre-' + i">النوع {{ i + 1 }}</label>
                      <input [id]="'genre-' + i" [formControl]="control" class="w-full rounded-xl border border-stone-600 bg-stone-800 px-3 py-2 text-sm text-stone-100 focus:border-gold-400 focus:outline-none" />
                      <button type="button" (click)="removeGenre(i)" [attr.aria-label]="'احذف النوع ' + (i + 1)" class="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-stone-600 text-stone-200 hover:bg-stone-800">✕</button>
                    </div>
                  }
                  <div class="overflow-x-auto whitespace-pre rounded-lg bg-stone-950 p-3 font-mono text-xs text-gold-200" data-testid="genres-json" dir="ltr">{{ genres.value | json }}</div>
                </div>
              </app-code-output>
            </app-lesson-card>
          </div>

          <app-recap class="mt-5" [items]="recapReactive" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="validation">
        <section class="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="Validation" heading="القواعد أولًا، والرسائل ثانيًا">
            <p class="mt-2 text-sm text-stone-400">
              الـ validators دوال عادية مربوطة بـ control. المدمجة تشمل
              <code class="text-gold-300" dir="ltr">Validators.required</code>
              و
              <code class="text-gold-300" dir="ltr">Validators.email</code>
              و
              <code class="text-gold-300" dir="ltr">Validators.minLength(n)</code>.
              كل قاعدة فاشلة تضيف مفتاحًا إلى كائن
              <code class="text-gold-300" dir="ltr">errors</code>
              للـ control، والـ template يقرأ ذلك المفتاح لعرض رسالة.
            </p>
            <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">mail = new FormControl('', [Validators.required, Validators.email]);

&lt;!-- template --&gt;
&#64;if (mail.touched &amp;&amp; mail.hasError('email')) &#123;
  &lt;p&gt;أدخل بريدًا صالحًا.&lt;/p&gt;
&#125;</pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="راقب تغيّر حالة الـ control" headingSize="lg">
            <p class="mt-2 text-sm text-stone-400">
              هذا
              <code class="text-gold-300" dir="ltr">FormControl</code>
              حقيقي واحد. انقر داخل الحقل وخارجه دون كتابة، ثم اكتب بريدًا خاطئًا، ثم بريدًا صالحًا.
              لاحظ أن الرسالة تنتظر حتى يصبح الحقل
              <span dir="ltr">touched</span>
              أو
              <span dir="ltr">dirty</span>.
            </p>
            <app-control-state-demo
              [fieldLabel]="ui.stateField"
              [requiredMsg]="ui.stateRequired"
              [emailMsg]="ui.stateEmail"
              [noSpacesMsg]="ui.stateNoSpaces"
              [fallbackMsg]="ui.stateFallback"
              [errorsPrefix]="ui.stateErrorsPrefix"
              [touchLabel]="ui.stateTouch"
              [resetLabel]="ui.stateReset"
            />
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="Validator مخصّص" heading="الـ validator مجرد دالة">
            <p class="mt-2 text-sm text-stone-400">
              عندما لا تكفي القواعد المدمجة، اكتب دالة تأخذ الـ control وتُرجع
              <code class="text-gold-300" dir="ltr">null</code>
              إن كان سليمًا، أو كائنًا مفتاحه يسمّي المشكلة.
              العرض أعلاه يستخدم هذا تمامًا لقاعدة «بلا مسافات».
            </p>
            <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ validatorCode }}</pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="touched أم dirty؟">
            <app-predict-output
              [challenge]="touchedChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-common-mistake
            class="mt-5"
            title="إظهار الأخطاء قبل أن يكتب المستخدم"
            [wrong]="mistakeEarlyWrong"
            [right]="mistakeEarlyRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            النموذج الجديد فارغ دائمًا، فكل حقل مطلوب «غير صالح» من البداية. انتظر
            <code class="text-gold-300" dir="ltr">touched</code>
            أو
            <code class="text-gold-300" dir="ltr">dirty</code>
            قبل عرض رسالة.
          </app-common-mistake>

          <app-lesson-card class="mt-5" variant="danger" label="اثنان آخران" heading="أخطاء validation أخرى تجنّبها">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>
                <strong class="text-stone-100">لا
                <span dir="ltr">name</span>
                على
                <span dir="ltr">ngModel</span>
                داخل نموذج.</strong>
                Angular يحتاج
                <code class="text-gold-300" dir="ltr">name="email"</code>
                على كل
                <code class="text-gold-300" dir="ltr">ngModel</code>
                داخل نموذج ليسجّل الـ control.
              </li>
              <li>
                <strong class="text-stone-100">الثقة بـ validation من جهة العميل وحدها.</strong>
                أي شخص يمكنه تجاوز المتصفح، فيجب أن يعيد الخادم التحقق.
              </li>
            </ul>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapValidation" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="comparison">
        <section class="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="مقارنة" heading="Template-driven أم reactive؟">
            <div class="mt-4 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr>
                    <th class="px-4 py-2 font-semibold">السؤال</th>
                    <th class="px-4 py-2 font-semibold">Template-driven</th>
                    <th class="px-4 py-2 font-semibold">Reactive</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  <tr>
                    <td class="px-4 py-2">أين يعيش نموذج النموذج؟</td>
                    <td class="px-4 py-2">في الـ template (<span dir="ltr">ngModel</span>)</td>
                    <td class="px-4 py-2">في الـ class (<span dir="ltr">FormGroup</span>)</td>
                  </tr>
                  <tr>
                    <td class="px-4 py-2">كيف تختبره؟</td>
                    <td class="px-4 py-2">يحتاج الـ template وfixture</td>
                    <td class="px-4 py-2">اختبر الـ class مباشرة كوحدة</td>
                  </tr>
                  <tr>
                    <td class="px-4 py-2">كيف تُكتب قواعد validation؟</td>
                    <td class="px-4 py-2">directives مثل <span dir="ltr">required</span> و<span dir="ltr">email</span></td>
                    <td class="px-4 py-2">دوال validator تُمرَّر إلى الـ control</td>
                  </tr>
                  <tr>
                    <td class="px-4 py-2">الأنسب لـ</td>
                    <td class="px-4 py-2">نماذج صغيرة بسيطة</td>
                    <td class="px-4 py-2">نماذج معقّدة أو ديناميكية أو كبيرة</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </app-lesson-card>
          <app-lesson-card class="mt-5" variant="highlight" label="الخيار الجديد" heading="Signal Forms خيار ثالث">
            <p class="mt-2 text-sm text-stone-400">
              أضاف Angular 22
              <strong class="text-stone-200">Signal Forms</strong>،
              التي تبقي بياناتك في signal وتجمع القواعد في مكان واحد.
              الـ reactive والـ template-driven لن تختفيا.
              تعلّم هذا الدرس أولًا، ثم انظر النهج الجديد في
              <a routerLink="/learn/signal-forms" class="font-semibold text-gold-300 underline-offset-4 hover:underline">Signal Forms</a>.
            </p>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapCompare" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="try-it">
        <section class="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="جرّب" heading="اكسر النموذجين عمدًا">
            <p class="mt-2 text-sm text-stone-400">
              أرسل كلا النموذجين أعلاه بحقول فارغة أو غير صالحة وراقب أي الأخطاء تظهر.
              ثم أضف حقلًا جديدًا إلى النموذج الـ reactive، وأعطه validatorًا، واعرض رسالة خطئه.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="رتّبها" heading="ماذا يحدث عندما يضغط المستخدم إرسال">
            <p class="mt-2 text-sm text-stone-400">رتّب خطوات الإرسال الآمن.</p>
            <app-order-steps
              [steps]="submitSteps"
              [explanation]="submitExplanation"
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
export class FormsArComponent extends FormsComponent {
  protected readonly ui = UI;

  /** Renamed off `email.*` so the raw-key gate does not treat demo code as a leaked i18n key. */
  override readonly mistakeEarlyWrong: string = `@if (mail.invalid) {
  <small>أدخل بريدًا صالحًا.</small>      <!-- يظهر على نموذج جديد -->
}`;
  override readonly mistakeEarlyRight: string = `@if (mail.invalid && (mail.touched || mail.dirty)) {
  <small>أدخل بريدًا صالحًا.</small>
}`;

  override readonly validatorCode: string = `export const noSpaces: ValidatorFn = (control) =>
  /\\s/.test(control.value ?? '') ? { noSpaces: true } : null;

mail = new FormControl('', [Validators.required, Validators.email, noSpaces]);`;

  protected override readonly recapTemplate = [
    'الـ template-driven forms تبقي النموذج في الـ template مع ngModel.',
    'كل ngModel داخل نموذج يحتاج سمة name.',
    'مناسبة للنماذج الصغيرة البسيطة.',
  ];
  protected override readonly recapReactive = [
    'الـ reactive forms تبني النموذج في الـ class بـ FormGroup وFormControl.',
    'الـ template يعكس النموذج فقط بـ formGroup وformControlName.',
    'FormArray يحمل قائمة تضيف إليها وتحذف منها في الكود.',
  ];
  protected override readonly recapValidation = [
    'الـ validator دالة؛ والـ control صالح عندما لا تُرجع أي منها خطأً.',
    'اعرض الرسائل فقط بعد touched أو dirty.',
    'أعد التحقق دائمًا على الخادم.',
  ];
  protected override readonly recapCompare = [
    'Template-driven: بسيط. Reactive: قابل للاختبار ومرن.',
    'Signal Forms أحدث خيار، مبني على signals.',
    'الثلاثة تعمل في Angular 22.',
  ];
  protected override readonly recapTry = [
    'markAllAsTouched() يظهر كل خطأ مخفي عند الإرسال.',
    'النموذج الصالح وحده يجب أن يرسل البيانات.',
    'الوجهة التالية: الـ routing، التنقّل بين الصفحات.',
  ];

  protected override readonly touchedChallenge: PredictChallenge = {
    question: 'المستخدم ينقر حقلًا مطلوبًا فارغًا ثم ينقر خارجه دون كتابة. أي الأعلام تصبح صحيحة؟',
    options: [
      { id: 'touched', text: 'touched صحيح، dirty خطأ' },
      { id: 'dirty', text: 'dirty صحيح، touched خطأ' },
      { id: 'both', text: 'كلاهما صحيح' },
      { id: 'none', text: 'كلاهما خطأ' },
    ],
    correct: 'touched',
    explanation:
      'touched يعني أن المستخدم زار الحقل (فقد التركيز). dirty يعني أن القيمة تغيّرت بيد المستخدم. المغادرة دون كتابة لا تغيّر شيئًا، فيبقى touched وحده صحيحًا. لذلك رسائل الخطأ تفحص عادة touched أو dirty.',
  };

  protected override readonly submitSteps = [
    'المستخدم يضغط إرسال',
    'markAllAsTouched() يظهر كل خطأ مخفي',
    'الكود يفحص form.valid',
    'إن كان صالحًا، تُرسل القيمة إلى الخادم الذي يعيد التحقق',
  ];

  protected override readonly submitExplanation: string =
    'وضع كل شيء touched أولًا يظهر كل خطأ مخفي، فيرى المستخدم ما الخطأ. النموذج الصالح وحده يُرسل، والخادم يتحقق مرة أخرى لأن المتصفح لا يُوثق به.';

  protected override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'في الـ Template-Driven forms، ماذا يعطيك #nameField="ngModel"؟',
      answer:
        'حالة validation للـ control (valid وinvalid وtouched وdirty) مباشرة في الـ template، من دون لمس class الـ component.',
    },
    {
      question: 'لماذا تفحص control.invalid && control.touched بدل control.invalid وحده؟',
      answer: 'حتى لا تظهر الرسالة فور تحميل النموذج — فقط بعد أن يتفاعل المستخدم فعليًا مع ذلك الحقل.',
    },
    {
      question: 'ما السبب الرئيسي لاختيار Reactive بدل Template-Driven لنموذج معقّد؟',
      answer: 'النموذج كله كائن عادي في class الـ TypeScript، فيسهل اختباره كوحدة وتغيير قواعد validation ديناميكيًا.',
    },
  ];
}
