import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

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
import { RouteMatcherDemoComponent } from './route-matcher-demo.component';
import { RoutingComponent } from './routing.component';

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
  matcherUrl: 'الـ URL في شريط العنوان',
  matcherExamplesAria: 'أمثلة على عناوين',
  matcherWildcardBefore: 'ضع مسار',
  matcherWildcardAfter: 'أولًا (الخطأ الكلاسيكي)',
  matcherRedirectsPrefix: '→ يعيد التوجيه إلى ',
  matcherMatched: '✓ يطابق، ويتوقف البحث',
  matcherSkipped: 'لا يطابق',
  matcherNever: 'لم يُفحص',
  matcherRedirectBefore: 'الـ router يعيد التوجيه إلى',
  matcherRedirectAfter: 'ثم يطابق من جديد.',
  matcherShows: 'يعرض',
  matcherNoMatch: 'لم يطابق أي مسار، ولا يوجد مسار **، لذا تفشل عملية التنقّل.',
  matcherRouteParams: 'معاملات المسار:',
  matcherQueryParams: 'معاملات الاستعلام:',
} as const;

/**
 * Arabic body for Routing. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CodeOutputComponent,
    CommonMistakeComponent,
    RecapComponent,
    RouteMatcherDemoComponent,
    PredictOutputComponent,
    FormsModule,
    CodeBlockDirective,
    KnowledgeCheckComponent,
    PageHeaderComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
  ],
  template: `
    <app-lesson-player [topicId]="'routing'" [section]="section()">
      <ng-template appLessonSection="basics">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-page-header title="التوجيه (Routing)" illustration="routing">
        تطبيق الصفحة الواحدة لا يعيد تحميل المتصفح فعليًا — مكوّن
        <strong class="text-gold-300">Router</strong>
        في Angular يبدّل الـ components حسب الـ URL، فيمنحك تنقّلًا حقيقيًا وروابط قابلة للإشارة المرجعية وزر رجوع يعمل.
      </app-page-header>

      <app-lesson-card class="mt-10" label="المشكلة" heading="صفحة واحدة، شاشات كثيرة">
        <p class="mt-2 text-sm text-stone-400">
          تطبيق Angular صفحة HTML واحدة. بلا router، ستعيش كل «شاشة» في تلك الصفحة ولن تستطيع الربط إليها أو حفظها أو استخدام زر الرجوع. الـ router يربط كل
          <strong class="text-stone-200">URL</strong>
          بـ
          <strong class="text-stone-200">component</strong>،
          فيبقى شريط العنوان يقول أين أنت.
        </p>
      </app-lesson-card>

      <app-lesson-card class="mt-5" label="النموذج الذهني" heading="موظف استقبال ومعه دليل" tone="amber">
        <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
          <li><strong class="text-stone-100">الـ URL</strong> اسم الغرفة التي تطلبها.</li>
          <li><strong class="text-stone-100">المسارات (routes)</strong> دليل الموظف: «products/:id هي الغرفة 4».</li>
          <li><strong class="text-stone-100">الـ router</strong> يقرأ الدليل من الأعلى للأسفل ويرسلك إلى أول غرفة تناسب.</li>
          <li><strong class="text-stone-100">&lt;router-outlet&gt;</strong> الغرفة نفسها: الموضع الوحيد في الصفحة حيث يظهر الـ component. بقية المبنى (شريط التنقّل) يبقى ثابتًا.</li>
        </ul>
      </app-lesson-card>

      <app-lesson-card class="mt-5" label="الإعداد" heading="أعطِ التطبيق مساراته ومخرجًا">
        <pre class="mt-3 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ setupCode }}</pre>
      </app-lesson-card>

      <app-lesson-card
        class="mt-10"
        label="1 · المسارات — ربط الـ URLs بالـ components"
        heading="المسار قاعدة: «عندما يبدو الـ URL هكذا، اعرض هذا الـ component»"
      >
        <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">export const routes: Routes = [
  &#123; path: 'dashboard', component: DashboardComponent &#125;,
  &#123; path: 'products',  component: ProductsComponent &#125;,
  &#123; path: 'login',     component: LoginComponent &#125;,
];</pre>
        <p class="mt-3 text-xs text-stone-500">Angular يفحص هذه القائمة من الأعلى للأسفل ويعرض أول component يطابق.</p>
      </app-lesson-card>

      <app-lesson-card
        class="mt-5"
        variant="highlight"
        label="2 · جرّب — محاكاة &lt;router-outlet&gt;"
        heading="انقر رابط تنقّل، وشاهد المخرج وحده يتبدّل"
      >
        <p class="mt-2 text-sm text-stone-400">
          هذه محاكاة (لن تغادر هذه الصفحة فعليًا) — لكنها تتصرف تمامًا مثل Angular Router الحقيقي: شريط التنقّل
          يبقى، ويتغيّر فقط المحتوى داخل
          <code class="text-gold-300" dir="ltr">&lt;router-outlet&gt;</code>.
        </p>

        <div class="mt-4 overflow-hidden rounded-xl border border-stone-800">
          <nav class="flex flex-wrap gap-1 border-b border-stone-800 bg-stone-900 p-2">
            @for (route of mockRoutes; track route.path) {
              <button
                type="button"
                (click)="navigateTo(route.path)"
                class="rounded-lg px-3 py-2 text-sm font-medium transition"
                [class.bg-gold-solid]="currentPath() === route.path"
                [class.text-white]="currentPath() === route.path"
                [class.text-stone-300]="currentPath() !== route.path"
                [class.hover:bg-stone-800]="currentPath() !== route.path"
              >
                {{ route.icon }} {{ route.label }}
              </button>
            }
          </nav>
          <div class="min-h-[120px] bg-stone-900 p-5">
            <p class="text-xs text-stone-500">الـ URL: <code class="text-gold-300" dir="ltr">/{{ currentPath() }}</code> · <code class="text-gold-300" dir="ltr">&lt;router-outlet&gt;</code> يعرض:</p>
            <div class="mt-3 rounded-lg border border-dashed border-gold-400/30 bg-gold-500/5 p-4">
              <p class="text-lg font-bold text-gold-200" dir="ltr">{{ currentRouteLabel() }}Component</p>
              <p class="mt-1 text-sm text-stone-400">{{ currentRouteDescription() }}</p>
            </div>
          </div>
        </div>
        <p class="mt-3 text-xs text-stone-500">عمليات التنقّل حتى الآن: {{ navCount() }} — لاحظ أن شريط التنقّل نفسه لم يُعد رسمه.</p>
      </app-lesson-card>
      <app-recap class="mt-5" [items]="recapBasics" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="matching">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-lesson-card class="mt-10" label="كيف يُطابَق الـ URL" heading="من الأعلى للأسفل، وأول تطابق يفوز">
        <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
          <li>الـ router يمشي في القائمة من أول مسار ويتوقف عند <strong class="text-stone-100">أول مسار يناسب</strong>.</li>
          <li><code class="text-gold-300" dir="ltr">products/:id</code> يناسب <code class="text-gold-300" dir="ltr">products/42</code> ويلتقط <code class="text-gold-300" dir="ltr">id = '42'</code>. النقطتان تعلّمان جزءًا ديناميكيًا.</li>
          <li>مسار مثل <code class="text-gold-300" dir="ltr">products</code> يجب أن يستهلك الـ URL كله، فلا يلتقط <code class="text-gold-300" dir="ltr">products/42</code>.</li>
          <li><code class="text-gold-300" dir="ltr">**</code> يناسب أي شيء. مكانه <strong class="text-stone-100">الأخير</strong>، كشبكة أمان لصفحة «غير موجود».</li>
          <li>معاملات الاستعلام (<code class="text-gold-300" dir="ltr">?tab=reviews</code>) ليست جزءًا من التطابق. تسير جنبًا إلى جنب معه.</li>
        </ul>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="اكتب URLًا وشاهد الـ router يبحث">
        <ol class="mt-2 list-decimal space-y-1 ps-5 text-sm text-stone-400">
          <li>جرّب <strong class="text-stone-200" dir="ltr">/products/42</strong>. أي مسار يفوز، وماذا يلتقط؟</li>
          <li>جرّب <strong class="text-stone-200" dir="ltr">/settings</strong>. كل مسار يقول «لا يطابق» حتى الـ wildcard.</li>
          <li>فعّل المربع لوضع <strong class="text-stone-200" dir="ltr">**</strong> أولًا، وجرّب العناوين نفسها من جديد.</li>
        </ol>
        <app-route-matcher-demo
          [urlLabel]="ui.matcherUrl"
          [examplesAria]="ui.matcherExamplesAria"
          [wildcardBefore]="ui.matcherWildcardBefore"
          [wildcardAfter]="ui.matcherWildcardAfter"
          [redirectsPrefix]="ui.matcherRedirectsPrefix"
          [matchedState]="ui.matcherMatched"
          [skippedState]="ui.matcherSkipped"
          [neverCheckedState]="ui.matcherNever"
          [redirectBefore]="ui.matcherRedirectBefore"
          [redirectAfter]="ui.matcherRedirectAfter"
          [showsPrefix]="ui.matcherShows"
          [noMatch]="ui.matcherNoMatch"
          [routeParamsLabel]="ui.matcherRouteParams"
          [queryParamsLabel]="ui.matcherQueryParams"
        />
      </app-lesson-card>
      <app-recap class="mt-5" [items]="recapMatch" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="navigation">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-lesson-card class="mt-5" label="3 · تنقّل تصريحي مقابل برمجي" heading="routerLink مقابل خدمة Router">
        <div class="mt-5 grid gap-4 sm:grid-cols-2">
          <div class="min-w-0 rounded-xl bg-stone-800 p-4">
            <p class="text-xs font-bold text-gold-300">تصريحي — routerLink</p>
            <pre class="mt-2 overflow-x-auto text-[11px] leading-relaxed text-stone-300" dir="ltr">&lt;a routerLink="/products"&gt;
  Products
&lt;/a&gt;</pre>
            <p class="mt-2 text-xs text-stone-500">الأنسب للقوائم وأشرطة التنقّل والروابط التي ينقرها المستخدم.</p>
          </div>
          <div class="min-w-0 rounded-xl bg-gold-950/30 p-4">
            <p class="text-xs font-bold text-emerald-300">برمجي — خدمة Router</p>
            <pre class="mt-2 overflow-x-auto text-[11px] leading-relaxed text-gold-100" dir="ltr">private router = inject(Router);

goToLogin() &#123;
  this.router.navigate(['/login']);
&#125;</pre>
            <p class="mt-2 text-xs text-stone-500">الأنسب بعد تشغيل منطق أولًا — مثل إعادة التوجيه بعد إرسال نموذج.</p>
          </div>
        </div>
      </app-lesson-card>

      <app-lesson-card class="mt-5" label="روابط ببيانات" heading="أجزاء المسار ومعاملات الاستعلام والرابط النشط">
        <pre class="mt-3 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ linksCode }}</pre>
        <p class="mt-3 text-sm text-stone-400">
          أعطِ <code class="text-gold-300" dir="ltr">routerLink</code> مصفوفة بدل سلسلة فيبني Angular الـ URL لك، فلا يكسر معرّف فيه شرطة مائلة المسار.
          <code class="text-gold-300" dir="ltr">routerLinkActive</code> يضيف classًا لرابط الصفحة الحالية، وهكذا تُبرز أشرطة التنقّل الصفحة الحالية.
        </p>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="توقّع الناتج" heading="إلى أي URL يذهب هذا؟">
        <app-predict-output
          [challenge]="navigateChallenge"
          [checkLabel]="ui.checkAnswer"
          [retryLabel]="ui.tryAgain"
          [correctLabel]="ui.correct"
          [notQuiteLabel]="ui.notQuite"
          [pickFirst]="ui.pickFirst"
        />
      </app-lesson-card>
      <app-recap class="mt-5" [items]="recapNav" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="params">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-lesson-card class="mt-5" variant="highlight" label="4 · جرّب — معاملات المسار">
        <h2 class="mt-2 text-xl font-bold">تمرير البيانات عبر الـ URL بـ <code dir="ltr">:id</code></h2>
        <p class="mt-2 text-sm text-stone-400">
          المسار: <code class="text-gold-300" dir="ltr">&#123; path: 'products/:id', component: ProductDetailComponent &#125;</code> — النقطتان تعلّمان
          جزءًا ديناميكيًا. تعريف مسار واحد، وصفحات منتج بلا نهاية.
        </p>
        <div class="mt-4 flex flex-wrap items-center gap-3">
          <label class="text-sm text-stone-400">
            معرّف المنتج:
            <input
              type="number"
              [ngModel]="productId()"
              (ngModelChange)="productId.set($event)"
              class="ms-2 w-24 rounded-lg border border-stone-700 bg-stone-800 px-3 py-1.5 text-stone-100 focus:border-gold-400 focus:outline-none"
            />
          </label>
          <button
            type="button"
            (click)="visitProduct()"
            class="rounded-lg bg-gold-solid px-4 py-2 text-sm font-semibold text-white hover:bg-gold-solid-hover"
          >
            زر <span dir="ltr">/products/{{ productId() }}</span>
          </button>
        </div>
        @if (visitedProductId() !== null) {
          <div class="mt-4 rounded-xl bg-stone-900 p-4">
            <p class="text-xs text-stone-400">داخل <span dir="ltr">ProductDetailComponent</span>:</p>
            <pre class="mt-2 text-xs text-gold-200" dir="ltr">id = input.required&lt;string&gt;();
// id() === '{{ visitedProductId() }}'</pre>
            <p class="mt-2 text-sm text-stone-300">→ حُمّلت تفاصيل المنتج <strong class="text-gold-300">#{{ visitedProductId() }}</strong>.</p>
          </div>
        }
      </app-lesson-card>

      <app-lesson-card class="mt-5" label="قراءة المعامل" heading="ثلاث طرق، والواحدة المفضّلة">
        <pre class="mt-3 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ paramsCode }}</pre>
        <p class="mt-3 text-sm text-stone-400">
          مع تفعيل <code class="text-gold-300" dir="ltr">withComponentInputBinding()</code> في <code class="text-gold-300" dir="ltr">provideRouter</code>، تصل معاملات المسار والاستعلام كـ
          <code class="text-gold-300" dir="ltr">input()</code> عادية. هذه أقصر طريقة، وهي signal، وتتحدّث عند تغيّر الـ id.
        </p>
      </app-lesson-card>

      <app-common-mistake
        class="mt-5"
        title="قراءة معامل المسار مرة واحدة فقط"
        [wrong]="mistakeSnapshotWrong"
        [right]="mistakeSnapshotRight"
        [eyebrow]="ui.mistakeEyebrow"
        [avoidLabel]="ui.avoid"
        [doThisLabel]="ui.doThis"
        [ariaPrefix]="ui.mistakeAria"
      >
        الانتقال من <code class="text-gold-300" dir="ltr">/product/1</code> إلى <code class="text-gold-300" dir="ltr">/product/2</code> يعيد استخدام الـ component نفسه، فتصبح لقطة البداية قديمة. استخدم inputًا أو observable يتحدّث.
      </app-common-mistake>

      <app-common-mistake
        class="mt-5"
        title="استخدام رابط عادي للتنقّل"
        [wrong]="mistakeLinkWrong"
        [right]="mistakeLinkRight"
        [eyebrow]="ui.mistakeEyebrow"
        [avoidLabel]="ui.avoid"
        [doThisLabel]="ui.doThis"
        [ariaPrefix]="ui.mistakeAria"
      >
        <code class="text-gold-300" dir="ltr">href</code> عادي يطلب من المتصفح تحميل صفحة جديدة، فيُعاد تشغيل التطبيق كله وتضيع الحالة.
        <code class="text-gold-300" dir="ltr">routerLink</code> يغيّر المخرج فقط.
      </app-common-mistake>

      <app-lesson-card class="mt-5" variant="danger" label="واحدة إضافية" heading="خطأ توجيه يجب تجنّبه">
        <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
          <li><strong class="text-stone-100">وضع مسار الـ wildcard أولًا.</strong> مسار <code class="text-gold-300" dir="ltr">**</code> يطابق كل شيء، فيجب أن يكون الأخير في القائمة.</li>
        </ul>
      </app-lesson-card>
      <app-recap class="mt-5" [items]="recapParams" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="nested">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-lesson-card class="mt-10" label="المسارات المتداخلة" heading="تخطيط يبقى بينما صفحاته تتغيّر">
        <p class="mt-2 text-sm text-stone-400">
          المسارات يمكن أن تملك <code class="text-gold-300" dir="ltr">children</code>. الـ component الأب يحمل الجزء المشترك، مثل قائمة، و
          <code class="text-gold-300" dir="ltr">&lt;router-outlet&gt;</code>
          الخاص به يعرض الابن. الـ URL يطول كلما تعمّقت.
        </p>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="شاهِد" heading="بدّل الابن، وأبقِ التخطيط">
        <div class="mt-3 flex gap-2" role="group" aria-label="صفحة الحساب">
          @for (page of accountPages; track page) {
            <button type="button" [attr.aria-pressed]="accountPage() === page" (click)="accountPage.set(page)"
                    class="min-h-11 rounded-xl border px-4 text-sm font-semibold transition"
                    [class]="accountPage() === page ? 'border-gold-400 bg-gold-500/15 text-gold-200' : 'border-stone-700 text-stone-300 hover:bg-stone-800'">{{ accountPageLabel(page) }}</button>
          }
        </div>
        <app-code-output
          class="mt-4 block"
          [code]="nestedCode"
          [address]="'localhost:4200/account/' + accountPage().toLowerCase()"
          caption="تخطيط الحساب لا يُعاد رسمه أبدًا. يتغيّر فقط الابن داخل مخرجه."
          [codeLabel]="ui.code"
          [seesLabel]="ui.sees"
          [frameLabel]="ui.frame"
        >
          <div class="rounded-lg border border-stone-700">
            <p class="border-b border-stone-700 bg-stone-900 px-3 py-2 text-xs font-bold tracking-wider text-gold-300">تخطيط الحساب (الأب)</p>
            <div class="p-3">
              <p class="text-xs text-stone-500"><code dir="ltr">&lt;router-outlet&gt;</code> يعرض:</p>
              <p class="mt-2 rounded-lg border border-dashed border-gold-400/30 bg-gold-500/5 p-3 text-sm text-gold-200" dir="ltr">{{ accountPage() }}Component</p>
            </div>
          </div>
        </app-code-output>
      </app-lesson-card>

      <app-lesson-card class="mt-5" label="الـ Resolvers" heading="اجلب البيانات قبل أن تُفتح الصفحة">
        <p class="mt-2 text-sm text-stone-400">
          عادةً تُفتح الصفحة أولًا ثم تجلب بياناتها، فيرى المستخدم صفحة فارغة للحظة. الـ
          <strong class="text-stone-200">resolver</strong>
          دالة يشغّلها الـ router <em>قبل</em> تفعيل المسار. تُفتح الصفحة وبياناتها جاهزة.
        </p>
        <pre class="mt-3" [appCode]="resolverCode"></pre>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="مع resolver وبدونه">
        <div class="mt-3 flex flex-wrap items-center gap-2">
          <div class="flex gap-2" role="group" aria-label="Resolver">
            <button type="button" [attr.aria-pressed]="useResolver()" (click)="useResolver.set(true)"
                    class="min-h-11 rounded-xl border px-4 text-sm font-semibold transition"
                    [class]="useResolver() ? 'border-gold-400 bg-gold-500/15 text-gold-200' : 'border-stone-700 text-stone-300 hover:bg-stone-800'">مع resolver</button>
            <button type="button" [attr.aria-pressed]="!useResolver()" (click)="useResolver.set(false)"
                    class="min-h-11 rounded-xl border px-4 text-sm font-semibold transition"
                    [class]="!useResolver() ? 'border-gold-400 bg-gold-500/15 text-gold-200' : 'border-stone-700 text-stone-300 hover:bg-stone-800'">بدون</button>
          </div>
          <button type="button" (click)="openUser()" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">افتح <span dir="ltr">/users/7</span></button>
          <button type="button" (click)="backHome()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">رجوع إلى <span dir="ltr">/home</span></button>
        </div>
        <div class="mt-4 rounded-xl border border-stone-700 bg-stone-900 p-4" aria-live="polite">
          <p class="text-xs text-stone-500">الـ URL: <code class="text-gold-300" dir="ltr">{{ url() }}</code>
            @if (waiting()) { <span class="ms-2 text-amber-300">الـ router ينتظر الـ resolver…</span> }
          </p>
          <p class="mt-3 text-lg font-bold text-gold-200" dir="ltr">{{ pageTitle() }}</p>
          <p class="mt-1 text-sm text-stone-400">{{ pageBody() }}</p>
        </div>
      </app-lesson-card>

      <app-common-mistake
        class="mt-5"
        title="الجلب داخل الصفحة عندما يحتاج التخطيط البيانات أولًا"
        [wrong]="mistakeResolveWrong"
        [right]="mistakeResolveRight"
        [eyebrow]="ui.mistakeEyebrow"
        [avoidLabel]="ui.avoid"
        [doThisLabel]="ui.doThis"
        [ariaPrefix]="ui.mistakeAria"
      >
        إن لم تستطع الصفحة عرض شيء مفيد بلا بياناتها، يُبقي الـ resolver الصفحة القديمة ظاهرة حتى تجهز البيانات، بدل وميض فارغ.
        للبيانات التي يمكن أن تُحمَّل والصفحة ظاهرة، الجلب داخل الصفحة مناسب.
      </app-common-mistake>

      <app-recap class="mt-5" [items]="recapNested" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
      </section>
      </ng-template>

      <ng-template appLessonSection="guards-preview">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <app-lesson-card class="mt-10" label="الـ Guards · معاينة" heading="أوقف مسارًا قبل أن يُفتح">
          <p class="mt-2 text-sm text-stone-400">
            الـ guard دالة يشغّلها الـ router قبل تفعيل مسار. يمكنها السماح بالتنقّل، أو إرجاع
            <code class="text-gold-300" dir="ltr">UrlTree</code>
            لإعادة توجيه المستخدم إلى مكان آخر. الموضوع التالي يغطّي الـ guards بالتفصيل.
          </p>
          <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">&#123; path: 'admin', canActivate: [adminGuard], component: AdminComponent &#125;</pre>
        </app-lesson-card>

      <app-recap class="mt-5" [items]="recapGuards" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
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
export class RoutingArComponent extends RoutingComponent {
  protected readonly ui = UI;

  constructor() {
    super();
    this.pageBody.set('الصفحة التي أنت فيها.');
  }

  protected accountPageLabel(page: 'Profile' | 'Security' | 'Billing'): string {
    switch (page) {
      case 'Profile':
        return 'الملف الشخصي';
      case 'Security':
        return 'الأمان';
      case 'Billing':
        return 'الفوترة';
    }
  }

  override currentRouteLabel(): string {
    const names: Record<string, string> = {
      dashboard: 'Dashboard',
      products: 'Products',
      login: 'Login',
      profile: 'Profile',
    };
    return names[this.currentPath()] ?? '';
  }

  protected override openUser(): void {
    clearTimeout(this.timer);
    if (this.useResolver()) {
      this.waiting.set(true);
      this.timer = setTimeout(() => {
        this.waiting.set(false);
        this.url.set('/users/7');
        this.pageTitle.set('UserComponent');
        this.pageBody.set('Ada Lovelace، جاهزة لحظة فتح الصفحة.');
      }, 900);
    } else {
      this.url.set('/users/7');
      this.pageTitle.set('UserComponent');
      this.pageBody.set('جارٍ التحميل…');
      this.timer = setTimeout(() => this.pageBody.set('Ada Lovelace، بعد وميض «جارٍ التحميل…».'), 900);
    }
  }

  protected override backHome(): void {
    clearTimeout(this.timer);
    this.waiting.set(false);
    this.url.set('/home');
    this.pageTitle.set('HomeComponent');
    this.pageBody.set('الصفحة التي أنت فيها.');
  }

  override readonly mockRoutes = [
    { path: 'dashboard', label: 'لوحة التحكم', icon: '📊' },
    { path: 'products', label: 'المنتجات', icon: '🛒' },
    { path: 'login', label: 'تسجيل الدخول', icon: '🔐' },
    { path: 'profile', label: 'الملف الشخصي', icon: '👤' },
  ];

  protected override readonly descriptions: Record<string, string> = {
    dashboard: 'بطاقات ونظرة عامة ورسوم للمستخدم المسجّل.',
    products: 'شبكة منتجات تُجلب من الـ API.',
    login: 'نموذج يطلب البريد وكلمة المرور.',
    profile: 'تفاصيل حساب المستخدم الحالي وإعداداته.',
  };

  protected override readonly recapBasics = [
    'المسار يربط URLًا بـ component.',
    'الـ router-outlet هو الموضع الوحيد الذي يظهر فيه الـ component المطابَق.',
    'المخرج وحده يتغيّر؛ بقية الصفحة تبقى.',
  ];
  protected override readonly recapMatch = [
    'الـ router يمشي من الأعلى للأسفل ويتوقف عند أول تطابق.',
    ':id يلتقط قيمة؛ ** يلتقط كل شيء ويكون أخيرًا.',
    'معاملات الاستعلام ليست جزءًا من التطابق.',
  ];
  protected override readonly recapNav = [
    'routerLink للروابط التي ينقرها المستخدم.',
    'router.navigate() للتنقّل بعد منطق معيّن.',
    'routerLinkActive يبرز رابط الصفحة الحالية.',
  ];
  protected override readonly recapParams = [
    'النقطتان تصنعان جزءًا ديناميكيًا: products/:id.',
    'فضّل input() مع withComponentInputBinding()؛ يبقى محدَّثًا.',
    'اللقطة تُقرأ مرة واحدة وقد تصبح قديمة.',
  ];
  protected override readonly recapNested = [
    'children تضع صفحات داخل تخطيط أب بمخرجه الخاص.',
    'الـ resolver يحمّل البيانات قبل فتح المسار.',
    'استخدم resolver عندما تكون الصفحة بلا فائدة دون بياناتها.',
  ];
  protected override readonly recapGuards = [
    'الـ guard يعمل قبل فتح المسار ويمكنه السماح أو إعادة التوجيه.',
    'الـ guards تأتي تاليًا، مع عرض تسجيل دخول حي.',
    'canActivate هو الأشيع.',
  ];

  override readonly navigateChallenge: PredictChallenge = {
    question: 'إلى أي URL يتنقّل هذا؟',
    code: "this.router.navigate(['/users', 5, 'edit']);",
    options: [
      { id: 'b', text: '/users,5,edit' },
      { id: 'c', text: '/users/5' },
      { id: 'd', text: '/users5edit' },
      { id: 'a', text: '/users/5/edit' },
    ],
    correct: 'a',
    explanation: 'كل عنصر في المصفوفة يصبح جزءًا من المسار، وAngular يصل الأجزاء بشرطات مائلة.',
  };

  override readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'ما الذي يقرّر أي component يُعرض داخل <router-outlet>؟',
      answer:
        'الـ Router — يطابق الـ URL الحالي مع مصفوفة المسارات من الأعلى للأسفل، ويعرض أول تطابق في المخرج.',
    },
    {
      question: 'متى تستخدم Router.navigate() بدل routerLink؟',
      answer: 'عندما يجب أن يحدث التنقّل بعد منطق أولًا — مثل إعادة التوجيه بعد إرسال نموذج بنجاح.',
    },
    {
      question: "ماذا تعني النقطتان في path: 'products/:id'؟",
      answer:
        'تعلّمان جزءًا ديناميكيًا — تعريف مسار واحد يطابق /products/12 أو /products/45 أو أي id، وActivatedRoute يتيح للـ component قراءة أيّها فُعّل.',
    },
  ];
}
