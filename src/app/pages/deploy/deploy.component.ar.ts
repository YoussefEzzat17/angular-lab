import { ChangeDetectionStrategy, Component } from '@angular/core';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { PredictChallenge, PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import { BuildPart, Candidate, DeployComponent, Outcome } from './deploy.component';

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
  checkReview: 'تحقّق من مراجعتي',
  startAgain: 'ابدأ من جديد',
  whatWrong: 'ما الخطأ؟',
  found: '✓ وُجد:',
  missed: '✕ فُقد:',
  notProblem: '! ليست مشكلة:',
  fine: 'سليم:',
} as const;

/**
 * Arabic body for Build and Deploy. Logic and demos come from the English component; only copy and the template are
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
    <app-lesson-player [topicId]="'deploy'" [section]="section()">
      <ng-template appLessonSection="why">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="البناء والنشر" illustration="deploy">
            حتى الآن عاش تطبيقك على جهازك وحده. النشر
            <em>(deploy)</em>
            هو الطريقة التي يصل بها الجميع إليه: تحوّل المشروع إلى ملفات عادية، وتضعها على جهاز يعمل دائمًا.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="ng serve لك أنت، لا للزوار">
            <p class="mt-2 text-sm text-stone-400">
              <code class="text-gold-300" dir="ltr">ng serve</code>
              يعيد البناء عند كل حفظ، ويبقي كل شيء في الذاكرة، ولا يستجيب إلا على جهازك. أغلق الطرفية فيختفي التطبيق. ولا أحد غيرك يستطيع فتحه.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="2 · النموذج الذهني" heading="اطبخ مرة، وقدّم مرات كثيرة">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">البناء (build)</strong> هو الطبخ: <code class="text-gold-300" dir="ltr">ng build</code> يحوّل الـ TypeScript والقوالب إلى HTML وJavaScript وCSS عادية، صغيرة وسريعة.</li>
              <li><strong class="text-stone-100">المستضيف (host)</strong> هو الطاولة: جهاز يعمل دائمًا ويسلّم هذه الملفات لكل من يطلبها.</li>
              <li><strong class="text-stone-100">النشر (deploy)</strong> هو حمل الملفات الجاهزة إلى الطاولة. كثير من المستضيفين يفعل ذلك عنك: اربط مستودع Git، فيشغّلون البناء عند كل push.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="أي أمر يصنع الملفات التي ترفعها؟">
            <app-predict-output
              [challenge]="commandChallenge"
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

      <ng-template appLessonSection="output">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الأمر" heading="ng build يكتب مجلدًا من الملفات">
            <pre class="mt-3" [appCode]="buildCode" data-lang="shell" data-file="Terminal" dir="ltr"></pre>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              الأمر
              <code class="text-gold-300" dir="ltr">ng build</code>
              العادي يصنع بناء إنتاج: يُصغَّر الكود، ويُحذف ما لا يُستخدم، ويصبح كل route كسول ملفًا مستقلًا. وتذهب النتيجة إلى
              <code class="text-gold-300" dir="ltr">dist/my-app/browser/</code>.
              وإن كان المشروع يعرض أيضًا على خادم فسيوجد مجلد
              <code class="text-gold-300" dir="ltr">server/</code>
              بجانبه، وهذا لخادم Node فقط.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="ما بداخله" heading="الملفات التي ينزّلها المتصفح">
            <div class="mt-3 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">الملف</th><th class="px-4 py-2 font-semibold">ما هو</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of buildFiles; track row.file) {
                    <tr>
                      <td class="whitespace-nowrap px-4 py-2 font-mono text-xs text-gold-300" dir="ltr">{{ row.file }}</td>
                      <td class="px-4 py-2">{{ row.what }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="عدّل ملفًا وأعد البناء">
            <p class="mt-2 text-sm text-stone-400">
              يحمل اسم كل ملف بصمة لمحتواه. غيّر شيئًا واضغط إعادة البناء، وراقب أي الأسماء تتغيّر. الملف الذي لم يتغيّر محتواه يحتفظ باسمه، فالمتصفح الذي يملكه لا ينزّله من جديد.
            </p>
            <div class="mt-3 flex flex-wrap gap-2" role="group" aria-label="عدّل ملفًا">
              @for (edit of edits; track edit.id) {
                <button type="button" (click)="toggleEdit(edit.id)"
                  [attr.aria-pressed]="pending().has(edit.id)"
                  class="min-h-11 rounded-xl border px-4 text-sm font-semibold hover:bg-stone-800"
                  [class]="pending().has(edit.id) ? 'border-gold-400 text-gold-300' : 'border-stone-600 text-stone-200'">{{ edit.label }}</button>
              }
            </div>
            <div class="mt-3 flex flex-wrap items-center gap-3">
              <button type="button" (click)="rebuild()" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover" data-testid="rebuild">أعد البناء</button>
              <button type="button" (click)="resetBuild()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">{{ ui.startAgain }}</button>
              <span class="text-xs text-stone-500">رقم البناء <bdi dir="ltr">{{ buildNumber() }}</bdi></span>
            </div>
            <div class="mt-4 overflow-x-auto rounded-xl border border-stone-700" aria-live="polite" data-testid="build-table">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">الجزء</th><th class="px-4 py-2 font-semibold">اسم الملف</th><th class="px-4 py-2 font-semibold">المتصفح</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800">
                  @for (row of rows(); track row.id) {
                    <tr>
                      <td class="px-4 py-2 text-stone-200">{{ row.role }}</td>
                      <td class="whitespace-nowrap px-4 py-2 font-mono text-xs" dir="ltr" [class]="row.changed ? 'text-gold-300' : 'text-stone-400'">{{ row.name }}</td>
                      <td class="px-4 py-2 text-xs" [class]="row.changed ? 'text-amber-300' : 'text-emerald-300'">{{ row.changed ? 'ينزّله' : 'يملكه بالفعل' }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            <p class="mt-3 max-w-[60ch] text-xs text-stone-500">
              لاحظ السلسلة: اسم ملف الصفحة مكتوب داخل
              <code class="text-gold-300" dir="ltr">main</code>،
              واسم
              <code class="text-gold-300" dir="ltr">main</code>
              مكتوب داخل
              <code class="text-gold-300" dir="ltr">index.html</code>.
              فتغيير واحد يصعد حتى
              <code class="text-gold-300" dir="ltr">index.html</code>
              الذي يحتفظ باسمه.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="التخزين المؤقت" heading="لماذا تهم البصمات">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>الملف ذو البصمة لا يتغيّر أبدًا تحت الاسم نفسه، فيستطيع المستضيف أن يطلب من المتصفحات الاحتفاظ به سنة.</li>
              <li><code class="text-gold-300" dir="ltr">index.html</code> هو الملف الوحيد باسم ثابت. ويجب ألا يُخزَّن مدة طويلة، وإلا لن يعرف الزوار بالأسماء الجديدة.</li>
              <li>لهذا يصل النشر الجديد إلى المستخدمين في زيارتهم التالية، دون أن يمسح أحد ذاكرته المؤقتة.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="أي مجلد ترفع؟">
            <app-predict-output
              [challenge]="folderChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapBuild" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="host">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="المشكلة" heading="المستضيف يبحث عن ملفات، وAngular يرسم صفحات">
            <p class="mt-2 text-sm text-stone-400">
              المستضيف الثابت يربط عنوانًا بملف.
              <code class="text-gold-300" dir="ltr">/logo.png</code>
              ملف، فيعمل. لكن
              <code class="text-gold-300" dir="ltr">/about</code>
              ليس ملفًا: إنه صفحة يرسمها الـ router في المتصفح بعد أن يُحمَّل
              <code class="text-gold-300" dir="ltr">index.html</code>.
              انقر رابطًا داخل التطبيق فيعمل. حدّث الصفحة أو شارك الرابط فيذهب المستضيف يبحث عن ملف اسمه
              <code class="text-gold-300" dir="ltr">about</code>.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="اسأل المستضيف عن عنوان">
            <p class="mt-2 text-sm text-stone-400">اختر عنوانًا، ثم شغّل الـ fallback وأطفئه، وراقب الإجابة.</p>
            <div class="mt-3 flex flex-wrap gap-2" role="group" aria-label="العنوان المطلوب" dir="ltr">
              @for (r of requests; track r.path) {
                <button type="button" (click)="request.set(r)"
                  [attr.aria-pressed]="request().path === r.path"
                  class="min-h-11 rounded-xl border px-4 font-mono text-xs font-semibold hover:bg-stone-800"
                  [class]="request().path === r.path ? 'border-gold-400 text-gold-300' : 'border-stone-600 text-stone-200'">{{ r.path }}</button>
              }
            </div>
            <label class="mt-3 flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-xl border border-stone-700 px-3 text-sm text-stone-200">
              <input type="checkbox" [checked]="fallback()" (change)="fallback.set(!fallback())" class="h-4 w-4 accent-[rgb(var(--gold-400))]" data-testid="fallback" />
              أرسل <code class="text-gold-300" dir="ltr">index.html</code> حين لا يوجد ملف بهذا الاسم
            </label>
            <div class="mt-4 rounded-xl border border-stone-700 bg-stone-900 p-4" aria-live="polite" data-testid="host-answer">
              <p class="font-semibold" [class]="status() === 200 ? 'text-emerald-300' : 'text-rose-300'">
                <bdi dir="ltr" class="font-mono">{{ request().path }} → {{ status() }}</bdi>
              </p>
              <p class="mt-1 text-sm text-stone-300">{{ messages[outcome()] }}</p>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="الحل" heading="أخبر المستضيف ماذا يفعل حين لا يوجد ملف">
            <p class="mt-2 text-sm text-stone-400">
              لكل مستضيف إعداد لذلك، يسمّى غالبًا rewrite أو fallback: <em>حين لا يطابق ملف، أرسل
              <code class="text-gold-300" dir="ltr">index.html</code></em>.
              عندها يبدأ Angular ويقرأ العنوان ويرسم الصفحة الصحيحة.
            </p>
            <div class="mt-3 grid gap-4 lg:grid-cols-2">
              <div>
                <p class="text-xs font-semibold text-stone-300">Vercel: <bdi dir="ltr">vercel.json</bdi></p>
                <pre class="mt-1" [appCode]="vercelCode" data-file="vercel.json" dir="ltr"></pre>
              </div>
              <div>
                <p class="text-xs font-semibold text-stone-300">Netlify: <bdi dir="ltr">public/_redirects</bdi></p>
                <pre class="mt-1" [appCode]="netlifyCode" data-lang="shell" data-file="public/_redirects" dir="ltr"></pre>
              </div>
              <div>
                <p class="text-xs font-semibold text-stone-300">Firebase: <bdi dir="ltr">firebase.json</bdi></p>
                <pre class="mt-1" [appCode]="firebaseCode" data-file="firebase.json" dir="ltr"></pre>
              </div>
              <div>
                <p class="text-xs font-semibold text-stone-300">GitHub Pages: لا rewrites، فانسخ الملف</p>
                <pre class="mt-1" [appCode]="pagesCode" data-lang="shell" data-file="Terminal" dir="ltr"></pre>
              </div>
            </div>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              موقع مشروع على GitHub Pages يعيش تحت
              <code class="text-gold-300" dir="ltr">/my-app/</code>
              لا في الجذر. أخبر البناء بذلك عبر
              <code class="text-gold-300" dir="ltr">ng build --base-href /my-app/</code>،
              وإلا أشارت ملفاته وروابطه إلى مكان خاطئ.
              وطريقة أخرى للالتفاف على كل هذا هي
              <code class="text-gold-300" dir="ltr">withHashLocation()</code>
              في الـ router، فتضع الصفحة بعد
              <code class="text-gold-300" dir="ltr">#</code>
              لا يراها المستضيف. لكن العناوين تبدو أقل نظافة، ففضّل الـ rewrite متى استطعت.
            </p>
          </app-lesson-card>

          <app-common-mistake class="mt-5" title="قاعدة rewrite تلتقط الـ API" [wrong]="mistakeRewriteWrong" [right]="mistakeRewriteRight" [eyebrow]="ui.mistakeEyebrow" [avoidLabel]="ui.avoid" [doThisLabel]="ui.doThis" [ariaPrefix]="ui.mistakeAria">
            تُفحص القواعد من الأعلى وأول تطابق ينتصر. فإن جاءت القاعدة الشاملة أولًا، أخذت نداءات الـ API الملف
            <code class="text-gold-300" dir="ltr">index.html</code>
            بدل البيانات. ضع القواعد المحددة أولًا والشاملة أخيرًا.
          </app-common-mistake>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="تحديث الصفحة على /about">
            <app-predict-output
              [challenge]="refreshChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapHost" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="config">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الإعدادات" heading="التطوير والإنتاج يحتاجان قيمًا مختلفة">
            <p class="mt-2 text-sm text-stone-400">
              على جهازك يقع الـ API عند
              <code class="text-gold-300" dir="ltr">http://localhost:3000</code>.
              وفي الإنتاج يكون في مكان آخر. لا تعدّل الكود لكل حالة: ضع القيم في ملفات environment ودع البناء يختار.
            </p>
            <pre class="mt-3" [appCode]="envCode" data-file="environment.ts" dir="ltr"></pre>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              الأمر
              <code class="text-gold-300" dir="ltr">ng generate environments</code>
              ينشئ الملفين ويربط الاستبدال: يستخدم
              <code class="text-gold-300" dir="ltr">ng serve</code>
              وإعداد التطوير الملف
              <code class="text-gold-300" dir="ltr">environment.development.ts</code>،
              ويستخدم بناء الإنتاج الملف
              <code class="text-gold-300" dir="ltr">environment.ts</code>.
              وكودك يستورد
              <code class="text-gold-300" dir="ltr">environment</code>
              من المكان نفسه دائمًا.
            </p>
            <pre class="mt-3" [appCode]="serviceCode" data-file="product.service.ts" dir="ltr"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="القاعدة" heading="كل ما في الـ bundle عام">
            <p class="mt-2 text-sm text-stone-400">
              البناء مكوَّن من ملفات ينزّلها كل زائر. يستطيع أي أحد فتح أدوات المطوّر في المتصفح، أو حفظ
              <code class="text-gold-300" dir="ltr">main-….js</code>
              والبحث داخله. التصغير يجعل القراءة أصعب لا مستحيلة.
            </p>
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">لا تدخل الـ bundle أبدًا:</strong> كلمات مرور قواعد البيانات، ومفاتيح API الخاصة، وأي شيء يستطيع الكتابة أو الإنفاق.</li>
              <li><strong class="text-stone-100">لا بأس بها في الـ bundle:</strong> القيم المصنوعة لتكون عامة، مثل معرّف عميل تسجيل الدخول بحساب Google أو مفتاح دفع عام.</li>
              <li>السر مكانه خادم تديره. المتصفح يسأل خادمك، وخادمك يستخدم السر.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="هل هذا جاهز للشحن؟">
            <p class="mt-2 text-sm text-stone-400">
              علّم كل ما ينبغي أن يوقف النشر. بعض السطور سليمة. ثم اضغط «{{ ui.checkReview }}».
            </p>
            <fieldset class="mt-4">
              <legend class="text-sm font-semibold text-stone-100">{{ ui.whatWrong }}</legend>
              <ul class="mt-2 space-y-2">
                @for (c of candidates; track c.id) {
                  <li>
                    <label class="flex min-h-11 cursor-pointer items-start gap-2 rounded-xl border border-stone-700 px-3 py-2 text-sm text-stone-200 hover:bg-stone-800">
                      <input type="checkbox" [checked]="ticked().has(c.id)" (change)="toggle(c.id)" class="mt-0.5 h-4 w-4 accent-[rgb(var(--gold-400))]" />
                      <span>{{ c.text }}</span>
                    </label>
                  </li>
                }
              </ul>
            </fieldset>
            <div class="mt-3 flex flex-wrap items-center gap-3">
              <button type="button" (click)="checked.set(true)" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">{{ ui.checkReview }}</button>
              <button type="button" (click)="reset()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">{{ ui.startAgain }}</button>
            </div>
            @if (checked()) {
              <div class="mt-4 rounded-xl border border-stone-700 bg-stone-900 p-4" aria-live="polite" data-testid="feedback">
                <p class="font-semibold text-stone-100">وجدت <bdi dir="ltr">{{ score().found }}</bdi> من <bdi dir="ltr">{{ score().total }}</bdi> مشاكل حقيقية.</p>
                @if (score().falseAlarms > 0) { <p class="mt-1 text-sm text-amber-300"><bdi dir="ltr">{{ score().falseAlarms }}</bdi> من علاماتك لم تكن مشاكل.</p> }
                <ul class="mt-3 space-y-2 text-sm">
                  @for (c of candidates; track c.id) {
                    <li [class]="c.real ? (ticked().has(c.id) ? 'text-emerald-300' : 'text-rose-300') : (ticked().has(c.id) ? 'text-amber-300' : 'text-stone-400')">
                      {{ c.real ? (ticked().has(c.id) ? ui.found : ui.missed) : (ticked().has(c.id) ? ui.notProblem : ui.fine) }} {{ c.why }}
                    </li>
                  }
                </ul>
              </div>
            }
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="قبل النشر" heading="قائمة قصيرة">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>شغّل <code class="text-gold-300" dir="ltr">ng build</code> وأصلح كل خطأ. بناء الإنتاج أصرم من <code class="text-gold-300" dir="ltr">ng serve</code>.</li>
              <li>جرّب البناء كما يقدّمه المستضيف. أداة مثل <code class="text-gold-300" dir="ltr">npx serve -s dist/my-app/browser</code> تتولى الـ fallback عنك.</li>
              <li>افتح رابطًا عميقًا مباشرة وحدّث الصفحة.</li>
              <li>افتح الـ console في الموقع الحي وابحث عن الطلبات الفاشلة، وغالبًا تكون عنوان API خاطئًا أو نداءً عابرًا للأصل محجوبًا (CORS).</li>
            </ul>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapConfig" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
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
export class DeployArComponent extends DeployComponent {
  protected readonly ui = UI;

  protected override readonly parts: BuildPart[] = [
    { id: 'index', role: 'الصفحة التي تحمّل الباقي', usedBy: [] },
    { id: 'main', role: 'تطبيقك والـ router', usedBy: ['index'] },
    { id: 'home', role: 'الصفحة الرئيسية (route كسول)', usedBy: ['main'] },
    { id: 'about', role: 'صفحة «من نحن» (route كسول)', usedBy: ['main'] },
    { id: 'styles', role: 'الأنماط العامة', usedBy: ['index'] },
  ];

  protected override readonly edits: { id: BuildPart['id']; label: string }[] = [
    { id: 'about', label: 'عدّل صفحة «من نحن»' },
    { id: 'home', label: 'عدّل الصفحة الرئيسية' },
    { id: 'styles', label: 'عدّل الأنماط' },
  ];

  protected override readonly buildFiles = [
    { file: 'index.html', what: 'الصفحة الوحيدة التي يفتحها المتصفح أولًا. وفيها أسماء الملفات الأخرى.' },
    { file: 'main-XXXXXXXX.js', what: 'تطبيقك: المكوّنات والـ router والخدمات.' },
    { file: 'chunk-XXXXXXXX.js', what: 'route كسول، أو كود تشترك فيه عدة ملفات. لا يُحمَّل إلا عند الحاجة.' },
    { file: 'styles-XXXXXXXX.css', what: 'أنماطك العامة.' },
    { file: 'favicon.ico, images', what: 'ما كان في مجلد public، منسوخًا كما هو.' },
    { file: '3rdpartylicenses.txt', what: 'تراخيص المكتبات الموجودة داخل البناء.' },
  ];

  protected override readonly messages: Record<Outcome, string> = {
    'file': 'يجد المستضيف ملفًا بهذا الاسم فيرسله. لا يلزم شيء خاص.',
    'route-404': 'لا يوجد ملف بهذا الاسم، فيجيب المستضيف بـ 404. ولا يبدأ Angular أصلًا. هذا ما يفعله التحديث أو الرابط المشارَك دون fallback.',
    'route-fallback': 'لا ملف يطابق، فيرسل المستضيف index.html. يبدأ Angular ويقرأ العنوان من الشريط، ويرسم الـ router الصفحة الصحيحة.',
    'nothing-404': 'لا شيء هنا، والمستضيف يقول ذلك بـ 404 حقيقي. وهذا هو الجواب الصحيح لملف غير موجود.',
    'nothing-soft': 'أرسل المستضيف index.html بحالة 200 لملف غير موجود. فيستلم المتصفح HTML حيث أراد صورة، ويرى محرك البحث صفحة غير موجودة (soft 404). المستضيفون الحقيقيون يتيحون حصر القاعدة في الـ routes.',
  };

  protected override readonly candidates: Candidate[] = [
    { id: 'secret', real: true, text: "ملف environment.ts فيه stripeSecretKey: 'sk_live_…'", why: 'المفتاح السري داخل الـ bundle عام. أبقِه على خادمك ودع المتصفح يسأل الخادم.' },
    { id: 'localhost', real: true, text: "بيئة الإنتاج فيها apiUrl: 'http://localhost:3000'", why: 'سيبحث متصفح الزائر عن API على جهازه هو. الإنتاج يحتاج العنوان الحقيقي.' },
    { id: 'dotenv', real: true, text: 'ملف .env فيه كلمة مرور قاعدة البيانات مرفوع على Git', why: 'ما يُرفع يصبح مشتركًا، وكثيرًا ما يصبح عامًا. ضعه كمتغير بيئة على المستضيف بدلًا من ذلك.' },
    { id: 'log', real: true, text: 'console.log(user) يطبع المستخدم كله مع بريده في الإنتاج', why: 'السجلات ظاهرة لكل زائر وقد تسرّب بيانات شخصية.' },
    { id: 'client', real: false, text: 'معرّف عميل تسجيل الدخول بحساب Google موجود في environment.ts', why: 'معرّف العميل صُنع ليكون عامًا. يعرّف التطبيق ولا يستطيع فعل شيء وحده.' },
    { id: 'flag', real: false, text: 'ملف environment.ts فيه production: true', why: 'وهذا صحيح: environment.ts هو ملف الإنتاج.' },
    { id: 'hashed', real: false, text: 'الملفات المبنية فيها بصمات داخل أسمائها', why: 'وهذا المقصود: يتيح للمتصفحات الاحتفاظ بالملفات غير المتغيّرة.' },
  ];

  protected override readonly commandChallenge: PredictChallenge = {
    question: 'تريد الملفات التي تضعها على مستضيف. أي أمر يصنعها؟',
    options: [
      { id: 'a', text: 'ng serve' },
      { id: 'b', text: 'ng build' },
      { id: 'c', text: 'ng generate component' },
      { id: 'd', text: 'ng test' },
    ],
    correct: 'b',
    explanation: 'ng build يكتب الملفات الجاهزة داخل dist/. أما ng serve فيشغّل خادمًا مؤقتًا لك أثناء العمل فقط.',
  };

  protected override readonly folderChallenge: PredictChallenge = {
    question: 'تضع تطبيق Angular عاديًا على مستضيف ثابت. ماذا ترفع؟',
    options: [
      { id: 'a', text: 'مجلد src/' },
      { id: 'b', text: 'مجلد node_modules/' },
      { id: 'c', text: 'محتويات dist/my-app/browser/' },
      { id: 'd', text: 'مجلد المشروع كله كما هو' },
    ],
    correct: 'c',
    explanation: 'مجلد browser يحوي بالضبط ما ينزّله الزائر. أما المصدر وnode_modules فللبناء، ولا يلزمان أبدًا على المستضيف.',
  };

  protected override readonly refreshChallenge: PredictChallenge = {
    question: 'يفتح زائر yoursite.com/about مباشرة. ليس عند المستضيف ملف اسمه about ولا fallback. ماذا يحدث؟',
    options: [
      { id: 'a', text: 'تظهر صفحة «من نحن» لأن Angular يعرف المسار' },
      { id: 'b', text: 'تظهر الصفحة الرئيسية' },
      { id: 'c', text: 'يجيب المستضيف بـ 404 ولا يبدأ Angular' },
      { id: 'd', text: 'تظهر صفحة فارغة أثناء تحميل Angular' },
    ],
    correct: 'c',
    explanation: 'لا يعمل الـ router إلا بعد تحميل index.html، والمستضيف لم يرسله. أضف fallback ليأخذ كل عنوان غير معروف الملف index.html.',
  };

  protected override readonly recapWhy = [
    'ng build يحوّل مشروعك إلى ملفات عادية، ويقدّمها مستضيف.',
    'النشر هو وضع البناء على المستضيف. كثير من المستضيفين يبني لك عند كل push إلى Git.',
    'ng serve لك أثناء العمل، لا للزوار.',
  ];
  protected override readonly recapBuild = [
    'ng build يكتب داخل dist/my-app/browser/. ارفع محتوياته.',
    'أسماء الملفات تحمل بصمة لمحتواها، فلا تُنزَّل الملفات غير المتغيّرة من جديد.',
    'index.html يحتفظ باسمه ولا يجوز تخزينه مدة طويلة.',
  ];
  protected override readonly recapHost = [
    'المستضيف يبحث عن ملفات وAngular يرسم صفحات. تحديث الصفحة على /about يطلب ملفًا غير موجود.',
    'أصلحه بـ fallback إلى index.html (قاعدة rewrite)، وضع القواعد المحددة مثل /api أولًا.',
    'على GitHub Pages انسخ index.html إلى 404.html، واضبط --base-href لموقع المشروع.',
  ];
  protected override readonly recapConfig = [
    'ضع القيم التي تختلف بين التطوير والإنتاج في ملفات environment.',
    'كل ما في الـ bundle عام، فالأسرار تبقى على خادم.',
    'ابنِ، وقدّمه كما يفعل المستضيف، وحدّث رابطًا عميقًا قبل أن تعدّه منتهيًا.',
  ];

  protected override readonly checkItems: KnowledgeCheckItem[] = [
    { question: 'لماذا يعطي تحديث /about حالة 404 على مستضيف بلا rewrite؟', answer: 'يبحث المستضيف عن ملف اسمه about فلا يجده. ولا يرسم Angular الصفحة إلا بعد تحميل index.html، وهو لم يُرسَل أبدًا.' },
    { question: 'لماذا تحمل الملفات المبنية بصمات في أسمائها؟', answer: 'الاسم الجديد للمحتوى المتغيّر يتيح للمستضيف أن يطلب من المتصفحات الاحتفاظ بالملفات سنة، ويظل النشر يصل: فالـ index.html الجديد يذكر الأسماء الجديدة.' },
    { question: 'أين يُوضع مفتاح API خاص؟', answer: 'على خادم تتحكم به. كل ما في حزمة Angular يقرؤه كل زائر، فيسأل المتصفح خادمك ويستخدم الخادم المفتاح.' },
  ];
}
