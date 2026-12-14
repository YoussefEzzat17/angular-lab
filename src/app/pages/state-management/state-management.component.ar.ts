import { ChangeDetectionStrategy, Component, computed } from '@angular/core';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { PredictChallenge, PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import { Candidate, DemoProduct, Scenario, StateManagementComponent } from './state-management.component';

/** Words used by the demos and by the shared lesson widgets in this Arabic lesson. */
const UI = {
  right: '✓ نعم.',
  notThere: '✕ ليس هنا.',
  startAgain: 'ابدأ من جديد',
  add: 'أضف',
  byHand: 'غيّر المصفوفة في مكانها',
  holds: 'ما يحمله الـ store',
  worksOut: 'ما يُحسب منه',
  itemsLabel: 'العناصر',
  totalLabel: 'المجموع',
  stale: 'غير متزامن: في المصفوفة عناصر أكثر مما قيل للشاشة.',
  logTitle: 'ما حدث',
  nothingYet: 'لا شيء بعد.',
  canUse: 'ما يستطيع المكوّن استخدامه',
  load: 'حمّل المنتجات',
  retry: 'حاول مرة أخرى',
  failNext: 'اجعل التحميل التالي يفشل',
  screenShows: 'ما تعرضه الشاشة',
  idleText: 'لم يُحمَّل شيء بعد.',
  loadingText: 'جارٍ التحميل…',
  checkReview: 'تحقّق من مراجعتي',
  foundSuffix: 'مشكلة حقيقية وُجدت',
  falseAlarms: 'إنذار كاذب',
  problem: 'مشكلة:',
  fine: 'سليم:',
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
} as const;

/**
 * Arabic body for State Management. Logic and demos come from the English component; only copy and the template are
 * overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CodeBlockDirective,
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
    <app-lesson-player [topicId]="'state-management'" [section]="section()">
      <!-- ── لماذا ── -->
      <ng-template appLessonSection="why">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="إدارة الحالة" illustration="state-management">
            <em>الحالة (state)</em>
            هي البيانات التي يتذكرها تطبيقك: ما في السلة، وأي تبويب مفتوح، وهل ما زال طلب ما قيد التحميل. وإدارة الحالة تعني أن تقرر أين تعيش كل قطعة منها، ومن يحق له تغييرها.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="مكوّنان وإجابتان">
            <p class="mt-2 text-sm text-stone-400">
              يعرض الرأس عدد العناصر في السلة، وتعرضها صفحة السلة. فإن احتفظ كل منهما بنسخته أخطأ أحدهما قريبًا. والحل ليس مزامنة النسخ، بل الاحتفاظ بـ
              <strong class="text-stone-100">نسخة واحدة</strong>
              يقرؤها الجميع.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="2 · القاعدة" heading="مالك واحد لكل قطعة من الحالة">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">مالك واحد.</strong> تعيش القطعة في مكان واحد. والآخرون يقرؤونها ولا ينسخونها.</li>
              <li><strong class="text-stone-100">أقرب ما يمكن.</strong> أبقها في المكوّن الذي يحتاجها. وارفعها فقط عندما يحتاجها مكان ثانٍ.</li>
              <li><strong class="text-stone-100">تتغير بطريقة واحدة.</strong> يقدّم المالك بضع طرق، ولا يمدّ أحد يده إلى الداخل.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="3 · السلّم" heading="ابدأ من الأعلى، وانزل فقط عندما يؤلمك الكود">
            <div class="mt-3 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">نوع الحالة</th><th class="px-4 py-2 font-semibold">مثال</th><th class="px-4 py-2 font-semibold">أين تعيش</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of ladder; track row.kind) {
                    <tr>
                      <td class="whitespace-nowrap px-4 py-2 font-semibold text-stone-200">{{ row.kind }}</td>
                      <td class="px-4 py-2">{{ row.example }}</td>
                      <td class="px-4 py-2 text-gold-300">{{ row.where }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="أين تضعها؟">
            <p class="mt-2 text-sm text-stone-400">اختر المكان الذي يجب أن يملك كل قطعة من الحالة. وسترى السبب فورًا.</p>
            <ul class="mt-4 space-y-4" data-testid="scenarios">
              @for (scenario of scenarios; track scenario.id) {
                <li class="rounded-xl border border-stone-800 p-3" [attr.data-scenario]="scenario.id">
                  <p class="text-sm font-semibold text-stone-200">{{ scenario.text }}</p>
                  <div class="mt-2 flex flex-wrap gap-2" role="group" [attr.aria-label]="scenario.text">
                    @for (place of places; track place.id) {
                      <button type="button" (click)="pick(scenario.id, place.id)"
                        [attr.aria-pressed]="picks()[scenario.id] === place.id"
                        class="min-h-11 rounded-xl border px-3 text-sm font-semibold hover:bg-stone-800"
                        [class]="picks()[scenario.id] === place.id ? 'border-gold-400 text-gold-300' : 'border-stone-600 text-stone-200'">{{ place.label }}</button>
                    }
                  </div>
                  <p class="mt-2 text-sm" aria-live="polite" [attr.data-result]="result(scenario)">
                    @if (picks()[scenario.id]; as chosen) {
                      @if (chosen === scenario.answer) {
                        <span class="font-semibold text-emerald-400">{{ ui.right }}</span>
                      } @else {
                        <span class="font-semibold text-rose-300">{{ ui.notThere }}</span>
                      }
                      <span class="text-stone-400"> {{ scenario.why }}</span>
                    }
                  </p>
                </li>
              }
            </ul>
            <div class="mt-4 flex flex-wrap items-center gap-3">
              <span class="text-sm text-stone-300" data-testid="scenario-score">{{ scoreText() }}</span>
              <button type="button" (click)="resetPicks()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">{{ ui.startAgain }}</button>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="مكوّنان وعدّاد واحد">
            <app-predict-output
              [challenge]="separateChallenge"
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

      <!-- ── store يُبنى يدويًا ── -->
      <ng-template appLessonSection="service">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الفكرة" heading="الـ store صنف يملك الحالة">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              الـ
              <em>store</em>
              خدمة عادية لها ثلاث مهام: أن تحمل الحالة، وأن تقدّم عروضًا للقراءة فقط منها، وأن تقدّم الطرق الوحيدة التي تغيّرها. وأنت تعرف كل قطعة فيه، فهي مجرد signals.
            </p>
            <pre class="mt-3" [appCode]="storeByHandCode" data-file="cart.store.ts" dir="ltr"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="ثلاث قواعد" heading="ما الذي يجعله store جيدًا">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">الـ signal خاص ويحمل كائنًا واحدًا.</strong> لا تستطيع المكوّنات استدعاء <code class="text-gold-300" dir="ltr">set()</code> عليه.</li>
              <li><strong class="text-stone-100">تقرأ المكوّنات قيم computed.</strong> الـ <code class="text-gold-300" dir="ltr">computed()</code> للقراءة فقط، ويحسب المجاميع والأعداد من الحالة، فلا تنحرف عنها أبدًا.</li>
              <li><strong class="text-stone-100">كل تغيير يصنع كائنًا جديدًا.</strong> لا يُعلِم الـ signal العالم إلا عندما تكون قيمته كائنًا مختلفًا. أما تغيير مصفوفة في مكانها فلا يعني له شيئًا.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="استخدم الـ store ثم اكسره">
            <p class="mt-2 text-sm text-stone-400">
              أضف منتجات وراقب الأجزاء الثلاثة: ما يحمله الـ store، وما حُسب منه، وسجل ما حدث. ثم فعّل
              <strong class="text-stone-200">غيّر المصفوفة في مكانها</strong>
              وأضف مرة أخرى.
            </p>
            <div class="mt-3 flex flex-wrap gap-2" role="group" aria-label="المنتجات">
              @for (product of products; track product.id) {
                <button type="button" (click)="addToCart(product)" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800" [attr.data-add]="product.id">{{ ui.add }} {{ product.name }} (\${{ product.price }})</button>
              }
            </div>
            <div class="mt-3 flex flex-wrap items-center gap-3">
              <button type="button" (click)="byHand.set(!byHand())" [attr.aria-pressed]="byHand()" data-testid="by-hand"
                class="min-h-11 rounded-xl border px-4 text-sm font-semibold hover:bg-stone-800"
                [class]="byHand() ? 'border-rose-400 text-rose-300' : 'border-stone-600 text-stone-200'">{{ ui.byHand }}</button>
              <button type="button" (click)="resetCart()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">{{ ui.startAgain }}</button>
            </div>

            <div class="mt-4 grid gap-3 md:grid-cols-3">
              <div class="rounded-xl border border-stone-700 p-3">
                <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ ui.holds }}</p>
                <pre class="mt-2" [appCode]="cartJson()" data-lang="json" data-file="state" data-testid="cart-state" dir="ltr"></pre>
              </div>
              <div class="rounded-xl border p-3" [class]="inSync() ? 'border-stone-700' : 'border-rose-400'" aria-live="polite">
                <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ ui.worksOut }}</p>
                <p class="mt-2 text-sm text-stone-200">{{ ui.itemsLabel }}: <strong data-testid="cart-count">{{ cartCount() }}</strong></p>
                <p class="text-sm text-stone-200">{{ ui.totalLabel }}: <strong data-testid="cart-total">\${{ cartTotal() }}</strong></p>
                @if (!inSync()) {
                  <p class="mt-2 text-xs font-semibold text-rose-300" role="alert" data-testid="cart-stale">{{ ui.stale }}</p>
                }
              </div>
              <div class="rounded-xl border border-stone-700 p-3">
                <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ ui.logTitle }}</p>
                <ol class="mt-2 space-y-1 text-xs text-stone-400" data-testid="cart-log">
                  @for (entry of log(); track $index) {
                    <li>{{ entry }}</li>
                  } @empty {
                    <li>{{ ui.nothingYet }}</li>
                  }
                </ol>
              </div>
            </div>
          </app-lesson-card>

          <app-common-mistake class="mt-5" title="تغيير المصفوفة في مكانها" [wrong]="mutateWrong" [right]="mutateRight" [eyebrow]="ui.mistakeEyebrow" [avoidLabel]="ui.avoid" [doThisLabel]="ui.doThis" [ariaPrefix]="ui.mistakeAria">
            ما زال الـ signal يحمل المصفوفة نفسها، فلا يرى تغييرًا: تبقى قيم computed كما كانت ولا تتحدث الشاشة. اصنع مصفوفة جديدة بعامل spread أو
            <code class="text-gold-300" dir="ltr">filter</code>
            أو
            <code class="text-gold-300" dir="ltr">map</code>،
            وأعطها لـ
            <code class="text-gold-300" dir="ltr">update()</code>.
          </app-common-mistake>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="كائن واحد، ولا خبر">
            <app-predict-output
              [challenge]="mutateChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapService" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <!-- ── SignalStore ── -->
      <ng-template appLessonSection="signalstore">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="المكتبة" heading="NgRx SignalStore يبني هذا الـ store من قطع">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              <code class="text-gold-300" dir="ltr">&#64;ngrx/signals</code>
              مكتبة صغيرة من فريق NgRx. لا تضيف شيئًا لا تقدر على كتابته بيدك. لكنها تعطي الـ store شكلًا ثابتًا، فيبدو كل store في المشروع بالشكل نفسه، ويقرؤه زميل جديد فورًا.
            </p>
            <pre class="mt-3" [appCode]="installCode" data-lang="shell" data-file="Terminal" dir="ltr"></pre>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              المحرر في هذا الموقع لا يعرف إلا Angular نفسه، ولذلك تبني مهمة «ابنِه» الـ store اليدوي. وهنا تتعلم قراءة نسخة المكتبة، وهي مبنية على الفكرة نفسها.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="السلة نفسها" heading="أربع لبنات">
            <pre class="mt-3" [appCode]="signalStoreCode" data-file="cart.store.ts" dir="ltr"></pre>
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><code class="text-gold-300" dir="ltr">signalStore(...)</code> يأخذ إعدادًا اختياريًا مثل <code class="text-gold-300" dir="ltr">providedIn: 'root'</code>، ثم الميزات بالترتيب. ويعيد صنفًا تحقنه.</li>
              <li><code class="text-gold-300" dir="ltr">withState</code> يعلن الحالة. وكل خاصية في المستوى الأعلى تصبح signal على الـ store، فتقرأ <code class="text-gold-300" dir="ltr">store.items()</code>.</li>
              <li><code class="text-gold-300" dir="ltr">withComputed</code> يضيف قيمًا مشتقة. وهو يستلم الـ store كما بُني حتى الآن، فيقرأ <code class="text-gold-300" dir="ltr">items</code>.</li>
              <li><code class="text-gold-300" dir="ltr">withMethods</code> يضيف الطرق. وداخلها يكون <code class="text-gold-300" dir="ltr">patchState</code> هو وسيلة تغيير الحالة.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="اليدوي مقابل SignalStore" heading="الفكرة نفسها جنبًا إلى جنب">
            <div class="mt-3 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">باليد</th><th class="px-4 py-2 font-semibold">SignalStore</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of mapping; track row.hand) {
                    <tr>
                      <td class="px-4 py-2 font-mono text-xs text-stone-300" lang="en" dir="ltr">{{ row.hand }}</td>
                      <td class="px-4 py-2 text-xs">
                        <code class="font-mono text-gold-300" lang="en" dir="ltr">{{ row.library }}</code>
                        @if (row.note) { <span class="text-stone-400"> {{ row.note }}</span> }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="ركّب store">
            <p class="mt-2 text-sm text-stone-400">شغّل الميزات وأطفئها. يتغير الكود، ويتغير معه ما يستطيع المكوّن استخدامه.</p>
            <div class="mt-3 flex flex-wrap gap-2" role="group" aria-label="الميزات">
              @for (feature of featureList; track feature.id) {
                <button type="button" (click)="toggleFeature(feature.id)" [attr.aria-pressed]="features().has(feature.id)" [attr.data-feature]="feature.id" dir="ltr"
                  class="min-h-11 rounded-xl border px-4 text-sm font-semibold hover:bg-stone-800"
                  [class]="features().has(feature.id) ? 'border-gold-400 text-gold-300' : 'border-stone-600 text-stone-200'">{{ feature.label }}</button>
              }
            </div>
            <div class="mt-4 grid gap-3 md:grid-cols-2">
              <pre [appCode]="storeCode()" data-lang="ts" data-file="cart.store.ts" data-testid="store-code" dir="ltr"></pre>
              <div class="rounded-xl border border-stone-700 p-3" aria-live="polite">
                <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ ui.canUse }}</p>
                <ul class="mt-2 space-y-2 text-sm" data-testid="store-members">
                  @for (member of members(); track member.name) {
                    <li class="flex flex-wrap items-baseline gap-2">
                      <code class="text-gold-300" lang="en" dir="ltr">{{ member.name }}</code>
                      <span class="text-xs text-stone-400">{{ member.note }}</span>
                    </li>
                  } @empty {
                    <li class="text-stone-400">{{ ui.nothingYet }}</li>
                  }
                </ul>
                @for (warning of warnings(); track warning) {
                  <p class="mt-3 text-xs font-semibold text-rose-300" role="alert" data-testid="store-warning">{{ warning }}</p>
                }
              </div>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="الترتيب مهم" heading="كل ميزة ترى ما جاء قبلها">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              <code class="text-gold-300" dir="ltr">withComputed</code>
              و
              <code class="text-gold-300" dir="ltr">withMethods</code>
              يستلمان الـ store كما بُني حتى الآن. ضع
              <code class="text-gold-300" dir="ltr">withState</code>
              أولًا، وإلا فلن يجدا ما يقرآنه. والأسماء التي تبدأ بشرطة سفلية تبقى خاصة بالـ store.
            </p>
            <pre class="mt-3" [appCode]="hooksCode" data-file="cart.store.ts" dir="ltr"></pre>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              <code class="text-gold-300" dir="ltr">withHooks</code>
              يشغّل كودًا عند إنشاء الـ store وعند تدميره، مثلًا لتحميل البيانات فور وجوده.
            </p>
          </app-lesson-card>

          <app-common-mistake class="mt-5" title="تغيير الحالة داخل patchState" [wrong]="patchWrong" [right]="patchRight" [eyebrow]="ui.mistakeEyebrow" [avoidLabel]="ui.avoid" [doThisLabel]="ui.doThis" [ariaPrefix]="ui.mistakeAria">
            <code class="text-gold-300" dir="ltr">patchState</code>
            تحتاج القيم الجديدة. فإن غيّرت الدالة المصفوفة القديمة وأعادتها عدت إلى مشكلة الكائن نفسه. أعد كائنًا جديدًا فيه ما تغيّر فقط.
          </app-common-mistake>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="أي لبنة تضيف count؟">
            <app-predict-output
              [challenge]="blockChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapStore" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <!-- ── البيانات غير المتزامنة ── -->
      <ng-template appLessonSection="async">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الحالة" heading="حقل status واحد، لا ثلاثة أعلام">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              البيانات القادمة من خادم لا تكون موجودة ببساطة. فهي تنتظر، ثم تصل، أو تفشل. احتفظ بذلك في الحالة كحقل
              <strong class="text-stone-100">واحد</strong>.
              أما أعلام منفصلة مثل
              <code class="text-gold-300" dir="ltr">isLoading</code>
              و
              <code class="text-gold-300" dir="ltr">hasError</code>
              فقد يكونان true معًا، وعندها تضطر الشاشة إلى التخمين.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="حمّل، افشل، حاول مرة أخرى">
            <p class="mt-2 text-sm text-stone-400">اضغط «حمّل». ينتقل الـ store بين الحالات، وتتبع الشاشة الحالة فقط.</p>
            <div class="mt-3 flex flex-wrap items-center gap-3">
              <button type="button" (click)="startLoad()" [disabled]="load().status === 'loading'" data-testid="load"
                class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover disabled:opacity-50">{{ load().status === 'error' ? ui.retry : ui.load }}</button>
              <button type="button" (click)="failNext.set(!failNext())" [attr.aria-pressed]="failNext()" data-testid="fail-next"
                class="min-h-11 rounded-xl border px-4 text-sm font-semibold hover:bg-stone-800"
                [class]="failNext() ? 'border-rose-400 text-rose-300' : 'border-stone-600 text-stone-200'">{{ ui.failNext }}</button>
              <button type="button" (click)="resetLoad()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">{{ ui.startAgain }}</button>
            </div>
            <div class="mt-4 grid gap-3 md:grid-cols-2">
              <div class="rounded-xl border border-stone-700 p-3">
                <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ ui.holds }}</p>
                <pre class="mt-2" [appCode]="loadJson()" data-lang="json" data-file="state" data-testid="load-state" dir="ltr"></pre>
                <p class="mt-2 text-xs text-stone-400" lang="en" dir="ltr" data-testid="load-history">{{ history().join(' → ') }}</p>
              </div>
              <div class="rounded-xl border border-stone-700 p-3" aria-live="polite" data-testid="load-view" [attr.data-status]="load().status">
                <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ ui.screenShows }}</p>
                @switch (load().status) {
                  @case ('idle') { <p class="mt-2 text-sm text-stone-400">{{ ui.idleText }}</p> }
                  @case ('loading') { <p class="mt-2 text-sm text-stone-300">{{ ui.loadingText }}</p> }
                  @case ('error') { <p class="mt-2 text-sm text-rose-300">{{ load().error }}</p> }
                  @default {
                    <ul class="mt-2 list-disc ps-5 text-sm text-stone-300">
                      @for (item of load().items; track item) { <li>{{ item }}</li> }
                    </ul>
                  }
                }
              </div>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="في SignalStore" heading="طريقة تحميل بأسلوبين">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">الأبسط طريقة async. تضبط الحالة ثم تنتظر ثم تضبط النتيجة.</p>
            <pre class="mt-3" [appCode]="asyncCode" data-file="products.store.ts" dir="ltr"></pre>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              وعندما تعمل مع RxJS، يحوّل
              <code class="text-gold-300" dir="ltr">rxMethod</code>
              (من
              <code class="text-gold-300" dir="ltr">&#64;ngrx/signals/rxjs-interop</code>)
              خط معالجة إلى طريقة. و
              <code class="text-gold-300" dir="ltr">switchMap</code>
              يلغي الطلب السابق عند بدء طلب جديد، وهذا يناسب مربع البحث.
            </p>
            <pre class="mt-3" [appCode]="rxMethodCode" data-file="products.store.ts" dir="ltr"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="القوائم" heading="withEntities يحفظ قوائم العناصر بترتيب">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              قائمة المهام أو المنتجات أو المستخدمين شائعة إلى حد أن للمكتبة ميزة لها هي
              <code class="text-gold-300" dir="ltr">withEntities</code>،
              من
              <code class="text-gold-300" dir="ltr">&#64;ngrx/signals/entities</code>.
              تحفظ العناصر حسب المعرّف، وتعطيك signal جاهزًا هو
              <code class="text-gold-300" dir="ltr">entities()</code>،
              مع دوال للإضافة والتعديل والحذف.
            </p>
            <pre class="mt-3" [appCode]="entitiesCode" data-file="todos.store.ts" dir="ltr"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="العلمان معًا">
            <app-predict-output
              [challenge]="statusChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapAsync" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <!-- ── الاختيار ── -->
      <ng-template appLessonSection="choose">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الاختيار" heading="أصغر أداة تُبقي مالكًا واحدًا">
            <div class="mt-3 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">الخيار</th><th class="px-4 py-2 font-semibold">يناسب</th><th class="px-4 py-2 font-semibold">الكلفة</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of options; track row.name) {
                    <tr>
                      <td class="whitespace-nowrap px-4 py-2 font-semibold text-stone-200">{{ row.name }}</td>
                      <td class="px-4 py-2">{{ row.goodFor }}</td>
                      <td class="px-4 py-2">{{ row.cost }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              SignalStore ليس إلزاميًا. يعيش تطبيق صغير بسعادة على signals في المكوّنات وخدمة أو اثنتين. وتلجأ إلى المكتبة عندما يكون عندك عدة stores، أو قوائم عناصر تحفظها، أو فريق يريد شكلًا واحدًا لها كلها.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="الاختبار" heading="الـ store سهل الاختبار">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">لا يوجد قالب لتعرضه. أنشئ الـ store، واستدعِ طرقه، واقرأ signals الخاصة به.</p>
            <pre class="mt-3" [appCode]="testCode" data-file="cart.store.spec.ts" dir="ltr"></pre>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              يحمي SignalStore حالته، فلكي تبدأ اختبارًا من حالة تختارها لُفّ الـ store بـ
              <code class="text-gold-300" dir="ltr">unprotected</code>
              من
              <code class="text-gold-300" dir="ltr">&#64;ngrx/signals/testing</code>.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="مراجعة" heading="جد المشكلات في هذا الـ store">
            <pre class="mt-3" [appCode]="reviewCode" data-file="shop.store.ts" dir="ltr"></pre>
            <p class="mt-3 text-sm text-stone-400">علّم العبارات التي تشير إلى مشكلة حقيقية. وبعضها سليم.</p>
            <ul class="mt-3 space-y-2">
              @for (c of candidates; track c.id) {
                <li>
                  <label class="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-stone-800 p-3 text-sm text-stone-300 hover:bg-stone-800">
                    <input type="checkbox" class="mt-1" [checked]="ticked().has(c.id)" (change)="toggle(c.id)" [attr.data-candidate]="c.id" />
                    <span>{{ c.text }}</span>
                  </label>
                </li>
              }
            </ul>
            <div class="mt-3 flex flex-wrap gap-3">
              <button type="button" (click)="checked.set(true)" data-testid="check-review" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">{{ ui.checkReview }}</button>
              <button type="button" (click)="reset()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">{{ ui.startAgain }}</button>
            </div>
            @if (checked()) {
              <div class="mt-4 space-y-2 text-sm" aria-live="polite" data-testid="review-result">
                <p class="font-semibold text-stone-100">{{ score().found }} / {{ score().total }} {{ ui.foundSuffix }}@if (score().falseAlarms) { · {{ score().falseAlarms }} {{ ui.falseAlarms }} }</p>
                @for (c of candidates; track c.id) {
                  <p class="text-stone-400">
                    <strong [class]="c.real ? 'text-rose-300' : 'text-emerald-400'">{{ c.real ? ui.problem : ui.fine }}</strong> {{ c.text }} {{ c.why }}
                  </p>
                }
              </div>
            }
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapChoose" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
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
export class StateManagementArComponent extends StateManagementComponent {
  protected override readonly ui = UI;

  protected override readonly ladder = [
    { kind: 'يستخدمها مكوّن واحد', example: 'هل القائمة مفتوحة؟', where: 'signal() داخل ذلك المكوّن' },
    { kind: 'يشترك فيها بضعة مكوّنات', example: 'المستخدم الذي سجّل الدخول', where: 'خدمة تحمل signals' },
    { kind: 'مشتركة، مع عدة إجراءات وقيم مشتقة', example: 'سلة التسوق', where: 'store: خدمة signals بشكل واضح، أو SignalStore' },
    { kind: 'جزء من العنوان', example: 'الصفحة 3 من النتائج، مرشِّح', where: 'عنوان الصفحة: معاملات المسار والاستعلام' },
    { kind: 'مكتوبة في نموذج', example: 'نموذج تسجيل قبل الضغط على إرسال', where: 'النموذج (FormGroup أو signal form)' },
    { kind: 'مجلوبة وتُعرض فقط', example: 'قائمة منتجات لصفحة واحدة', where: 'resource() أو httpResource() حيث تُعرض' },
  ];

  protected override readonly places: { id: 'component' | 'store' | 'url' | 'form'; label: string }[] = [
    { id: 'component', label: 'في المكوّن' },
    { id: 'store', label: 'في store مشترك' },
    { id: 'url', label: 'في عنوان الصفحة' },
    { id: 'form', label: 'في النموذج' },
  ];

  protected override readonly scenarios: Scenario[] = [
    { id: 'menu', text: 'هل قائمة الملف الشخصي مفتوحة', answer: 'component', why: 'لا يهتم بها إلا ذلك المكوّن. ولا يحتاج أحد غيره إلى معرفتها، فتبقى محلية.' },
    { id: 'cart', text: 'العناصر في السلة، وتظهر في الرأس وفي صفحة السلة', answer: 'store', why: 'يقرؤها مكانان وتغيّرها عدة إجراءات. ومالك مشترك واحد يبقيهما متفقين.' },
    { id: 'page', text: 'أي صفحة من النتائج أنت فيها، ليفتح الرابط المُشارَك الصفحة نفسها', answer: 'url', why: 'الحالة في العنوان تنجو من التحديث ويمكن مشاركتها كرابط.' },
    { id: 'draft', text: 'ما كتبه المستخدم حتى الآن في نموذج التسجيل', answer: 'form', why: 'النموذج يتتبع أصلًا القيم والأخطاء والحقول التي لُمست. ونسخها إلى مكان آخر يعطيك حقيقتين.' },
    { id: 'user', text: 'المستخدم الذي سجّل الدخول، وتحتاجه صفحات كثيرة', answer: 'store', why: 'تقرؤه صفحات كثيرة ولا يغيّره إلا كود الدخول والخروج: مالك مشترك مثالي.' },
    { id: 'tooltip', text: 'هل التلميح ظاهر', answer: 'component', why: 'تفصيل بصري بحت في مكوّن واحد.' },
  ];

  protected override readonly scoreText = computed(() => `${this.right()} / ${this.scenarios.length} صحيحة`);

  protected override readonly products: DemoProduct[] = [
    { id: 1, name: 'دفتر', price: 5 },
    { id: 2, name: 'قلم', price: 2 },
    { id: 3, name: 'حقيبة', price: 40 },
  ];

  protected override addedMessage(name: string): string {
    return `add(${name}): صنع كائنًا جديدًا. وأخبر الـ signal قرّاءه.`;
  }

  protected override mutatedMessage(name: string): string {
    return `add(${name}): غيّر المصفوفة في مكانها. فرأى الـ signal الكائن نفسه ولم يُخبر أحدًا.`;
  }

  protected override readonly mapping: { hand: string; library: string; note?: string }[] = [
    { hand: 'private state = signal({ items: [] })', library: 'withState({ items: [] })' },
    { hand: 'items = computed(() => this.state().items)', library: 'store.items()', note: 'هو signal أصلًا' },
    { hand: 'count = computed(...)', library: 'withComputed(({ items }) => ({ count: computed(...) }))' },
    { hand: 'add() { ... }', library: 'withMethods((store) => ({ add() { ... } }))' },
    { hand: 'this.state.update((s) => ({ ...s, ... }))', library: 'patchState(store, (s) => ({ ... }))' },
    { hand: 'private readonly state', library: 'protected state', note: 'لا يستطيع الكود الخارجي تغييرها مباشرة' },
  ];

  protected override readonly memberNotes = {
    state: 'signal فيه العناصر',
    computed: 'قيمة computed للقراءة فقط',
    methods: 'طريقة تغيّر الحالة',
    computedNeedsState: 'withComputed يقرأ items لكن لم يعلنها أحد. أضف withState أولًا.',
    methodsNeedState: 'withMethods يستدعي patchState على items لكن لم يعلنها أحد. أضف withState أولًا.',
  };

  protected override readonly loadedItems = ['دفتر', 'قلم', 'حقيبة'];
  protected override readonly loadError = 'لم يجب الخادم.';

  protected override readonly options = [
    { name: 'signals في المكوّن', goodFor: 'حالة يستخدمها مكوّن واحد', cost: 'لا شيء. ابدأ من هنا.' },
    { name: 'خدمة signals', goodFor: 'قليل من الحالة المشتركة، مثل المستخدم الحالي أو السمة', cost: 'تضع الاتفاقات بنفسك.' },
    { name: 'NgRx SignalStore', goodFor: 'عدة stores، أو قوائم عناصر، أو مسارات تحميل، أو فريق يريد شكلًا واحدًا', cost: 'اعتماد إضافي عليك تعلّمه ومتابعة تحديثه.' },
    { name: 'NgRx Store (actions وreducers وeffects)', goodFor: 'تطبيقات كبيرة تريد تدفقًا صارمًا باتجاه واحد وتصحيحًا بالرجوع في الزمن', cost: 'أكثر كود وطقوس بين الأربعة.' },
  ];

  protected override readonly candidates: Candidate[] = [
    { id: 'public', real: true, text: 'items هو signal عام يمكن الكتابة فيه.', why: 'يستطيع أي مكوّن استدعاء set() عليه وتجاوز الطرق. أبقِه خاصًا وأظهر computed.' },
    { id: 'push', real: true, text: 'add() تدفع العنصر داخل المصفوفة في مكانها.', why: 'يحمل الـ signal المصفوفة نفسها، فلا يُخبر أحدًا. اصنع مصفوفة جديدة.' },
    { id: 'total', real: true, text: 'total مخزَّن وحده.', why: 'قد ينحرف عن items. احسبه بـ computed() من العناصر.' },
    { id: 'flags', real: true, text: 'isLoading وhasError علمان منفصلان.', why: 'قد يكونان true معًا. أما حقل status واحد فلا يناقض نفسه.' },
    { id: 'root', real: false, text: "الصنف providedIn: 'root'.", why: 'الحالة المشتركة في التطبيق كله هي بالضبط ما وُجد له نسخة جذرية واحدة.' },
    { id: 'signal', real: false, text: 'يستخدم signal() بدل BehaviorSubject.', why: 'الـ signals هي الطريقة الحديثة لحمل الحالة في Angular. وهذا سليم.' },
    { id: 'ctor', real: false, text: 'الصنف بلا constructor.', why: 'لا يحتاج الـ store إلى واحد. تكفي قيم الحقول الابتدائية.' },
  ];

  protected override readonly separateChallenge: PredictChallenge = {
    question: 'لكل من مكوّنين count = signal(0) في صنفه. أضاف أحدهما 1. ماذا يعرض الآخر؟',
    options: [
      { id: 'a', text: '1، لأن الـ signals مشتركة' },
      { id: 'b', text: '0، لأن كل صنف صنع signal خاصًا به' },
      { id: 'c', text: 'خطأ' },
      { id: 'd', text: '1، بعد دورة change detection التالية' },
    ],
    correct: 'b',
    explanation: 'لكل نسخة مكوّن حقلها الخاص، فهناك signalان منفصلان. ولمشاركة قيمة واحدة يجب أن يقرأها الاثنان من مالك واحد، مثل خدمة.',
  };

  protected override readonly mutateChallenge: PredictChallenge = {
    question: 'ينفّذ store ما يلي:  const s = this.state(); s.items.push(item); this.state.set(s);  ماذا ترى المكوّنات التي تقرأ computed(() => this.state().items.length)؟',
    options: [
      { id: 'a', text: 'الطول الجديد' },
      { id: 'b', text: 'الطول القديم: ضُبط الـ signal على الكائن نفسه فلم يُخبر أحد' },
      { id: 'c', text: 'خطأ عن تغيير الحالة' },
      { id: 'd', text: 'صفر' },
    ],
    correct: 'b',
    explanation: 'يقارن الـ signal القيمة الجديدة بالقديمة. المصفوفة نفسها والكائن نفسه، فلا يرى تغييرًا، ولا تُحسب قيمة computed من جديد.',
  };

  protected override readonly blockChallenge: PredictChallenge = {
    question: 'تريد أن يُحسب store.count() من العناصر. أي لبنة تضيفه؟',
    options: [
      { id: 'a', text: 'withState' },
      { id: 'b', text: 'withComputed' },
      { id: 'c', text: 'withMethods' },
      { id: 'd', text: 'patchState' },
    ],
    correct: 'b',
    explanation: 'withComputed يضيف قيمًا مشتقة للقراءة فقط. أما withState فيحمل البيانات، وwithMethods يضيف طرق تغييرها، وpatchState هو الاستدعاء الذي يغيّرها فعلًا.',
  };

  protected override readonly statusChallenge: PredictChallenge = {
    question: 'في store علمان isLoading وhasError. فشل طلب بعد أن بدأت إعادة محاولة. ماذا قد تعرض الشاشة؟',
    options: [
      { id: 'a', text: 'الصحيح دائمًا، فالعلمان لا يتعارضان' },
      { id: 'b', text: 'مؤشر تحميل وخطأ معًا، إن كان العلمان true' },
      { id: 'c', text: 'لا شيء، فـ Angular يعيد ضبط العلمين' },
      { id: 'd', text: 'الخطأ فقط، لأن الأخطاء تفوز' },
    ],
    correct: 'b',
    explanation: 'علمان يسمحان بأربع تركيبات، وثلاث منها فقط منطقية. أما حقل status واحد (idle وloading وloaded وerror) فلا يسمح إلا بالحالات التي قصدتها.',
  };

  protected override readonly recapWhy = [
    'لكل قطعة من الحالة مالك واحد. والآخرون يقرؤونها بدل أن ينسخوها.',
    'أبقِ الحالة أقرب ما تستطيع إلى مكان استخدامها، وارفعها فقط عندما يحتاجها مكان ثانٍ.',
    'بعض الحالة مكانه في غير ذلك: شريط العنوان للروابط، والنموذج لما يُكتب، وresource() للبيانات المجلوبة.',
  ];
  protected override readonly recapService = [
    'الـ store خدمة: signal خاص يحمل كائنًا واحدًا، وقيم computed للقراءة، وطرق للتغيير.',
    'كل تغيير يصنع كائنًا جديدًا. وتغيير مصفوفة في مكانها غير مرئي للـ signal.',
    'القيم المشتقة مثل المجاميع مكانها computed()، لا الحالة.',
  ];
  protected override readonly recapStore = [
    'يبني SignalStore الـ store نفسه من ميزات: withState وwithComputed وwithMethods، وwithHooks للبدء والإيقاف.',
    'patchState هي الطريقة الوحيدة لتغيير الحالة، وتتوقع قيمًا جديدة لا تغييرات في المكان.',
    'الترتيب مهم: الميزة ترى ما جاء قبلها فقط.',
  ];
  protected override readonly recapAsync = [
    'أبقِ التحميل في الحالة كحقل status واحد: idle أو loading أو loaded أو error.',
    'تكفي طريقة async عادية. ويفيد rxMethod عندما تحتاج RxJS، مثل switchMap أو debounce.',
    'withEntities يحفظ القوائم حسب المعرّف ويعطيك دوال للإضافة والتعديل والحذف.',
  ];
  protected override readonly recapChoose = [
    'استخدم أصغر أداة تُبقي مالكًا واحدًا لكل قطعة حالة. SignalStore اختيار جيد لا قاعدة.',
    'يُختبر الـ store كأي صنف: أنشئه، واستدعِ طرقه، واقرأ signals الخاصة به.',
    'احذر من signals عامة قابلة للكتابة، والتغيير في المكان، والمجاميع المخزَّنة، والأعلام المنفصلة.',
  ];

  protected override readonly checkItems: KnowledgeCheckItem[] = [
    { question: 'لماذا نضع قيمة مشتقة مثل المجموع في computed() لا في الحالة؟', answer: 'تُحسب قيمة computed من الحالة كلما تغيّرت، فلا تختلف عنها أبدًا. أما المجموع المخزَّن فنسخة ثانية عليك أن تتذكر تحديثها.' },
    { question: 'لماذا لا يحدّث الدفع (push) داخل مصفوفة في signal الشاشة؟', answer: 'لا يُخطر الـ signal إلا عندما تكون قيمته كائنًا مختلفًا. والمصفوفة هي الكائن نفسه بعد الدفع، فلا يُخبَر القرّاء. اصنع مصفوفة جديدة بدلًا من ذلك.' },
    { question: 'متى يستحق SignalStore أن تضيفه؟', answer: 'عندما تجعل عدة stores أو قوائم عناصر أو مسارات تحميل أو فريق، الشكل المشترك مفيدًا. ولقليل من الحالة المشتركة تكفي خدمة signals.' },
    { question: 'أين يجب أن يعيش رقم صفحة قائمة؟', answer: 'في عنوان الصفحة، كـ query parameter. فيفتح التحديث والرابط المُشارَك الصفحة نفسها.' },
  ];
}
