import { ChangeDetectionStrategy, Component, computed } from '@angular/core';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { PredictChallenge, PredictOutputComponent } from '../../shared/predict-output.component';
import { isolateLatin } from '../../core/i18n/bidi';
import { RecapComponent } from '../../shared/recap.component';
import { Candidate, Era, EraSnippet, MigrationComponent, PATTERNS, Pattern, SNIPPETS } from './migration.component';

/** Keeps code such as @if or *ngIf in its own order inside Arabic text. Ids, answers and code samples are left alone. */
const SKIP = new Set(['id', 'correct', 'version', 'old', 'code', 'before', 'after', 'schematic']);
function iso<T>(value: T): T {
  if (typeof value === 'string') return isolateLatin(value) as T;
  if (Array.isArray(value)) return value.map((v) => iso(v)) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, SKIP.has(k) ? v : iso(v)])) as T;
  }
  return value;
}

const SNIPPET_WHY: Record<string, string> = {
  ngif: 'صيغة * هي structural directive. ومنذ 17 صار @if مدمجًا في القالب.',
  for: 'control flow مدمج مع تعبير track، ويقرأ signal.',
  ctor: 'ما زال يعمل، لكن inject() هو الطريقة الحديثة، ويعمل داخل الدوال أيضًا.',
  input: 'signal input: له نوع، وللقراءة فقط، ويُقرأ بـ name().',
  module: 'المكوّنات اليوم standalone وتعلن استيراداتها بنفسها.',
  zoneless: 'يعمل التطبيق بلا zone.js ويعيد الرسم حين تخبره الـ signals.',
};

const PATTERN_COPY: Record<string, Pick<Pattern, 'title' | 'note'>> = {
  standalone: { title: 'من NgModule إلى standalone', note: 'شغّله ثلاث مرات واختر وضعًا كل مرة، بهذا الترتيب: حوّل المكوّنات، ثم احذف الـ NgModules التي لا يحتاجها أحد، ثم انتقل إلى bootstrapApplication.' },
  'control-flow': { title: 'من *ngIf و *ngFor إلى @if و @for', note: 'لا تحتاج الكتل الجديدة إلى استيراد، و @for يطلب دائمًا تعبير track.' },
  inject: { title: 'من الـ constructor إلى inject()', note: 'يعمل inject() أيضًا في الـ guards والـ interceptors والـ resolvers الوظيفية، حيث لا constructor.' },
  inputs: { title: 'من @Input إلى input()', note: 'تتغير القراءة من label إلى label(). يحدّث الـ migration الأماكن التي يستطيع تتبعها، ويتخطى الـ inputs التي لا يستطيع نقلها بأمان.' },
  outputs: { title: 'من @Output إلى output()', note: 'ما زال الأب يستمع بـ (saved)="..."، فلا يتغير قالبه.' },
  queries: { title: 'من @ViewChild إلى viewChild()', note: 'ينقل @ViewChild و @ViewChildren و @ContentChild و @ContentChildren إلى صورها بالـ signals.' },
};

/** Words used by the demos and by the shared lesson widgets in this Arabic lesson. */
const UI = {
  right: '✓ نعم.',
  wrong: '✕ ليس تمامًا.',
  startAgain: 'ابدأ من جديد',
  fromLabel: 'التطبيق على الإصدار',
  toLabel: 'حدّث إلى',
  dirty: 'تغييرات لم تُحفظ في commit',
  dirtyNote: 'يتوقف ng update: احفظ تغييراتك في commit أو stash أولًا، لتستطيع مراجعة ما تغيّره الـ migrations والتراجع عنه.',
  nothingToDo: 'اختر إصدارًا أحدث لتحدّث إليه.',
  before: 'قديم',
  after: 'حديث',
  command: 'الأمر',
  zoneOn: 'zone.js: يعمل',
  zoneOff: 'zone.js: متوقف',
  addLater: 'أضف 1 بعد مؤقّت',
  plainTitle: 'count = 0 (حقل عادي)',
  signalTitle: 'count = signal(0)',
  screenShows: 'تعرض الشاشة',
  fieldHolds: 'يحمل الحقل فعلًا',
  stale: 'قديم: لم يخبر شيء Angular بأن الحقل تغيّر.',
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
 * Arabic body for Migration. Logic and demos come from the English component; only copy and the template are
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
    <app-lesson-player [topicId]="'migration'" [section]="section()">
      <!-- ── لماذا ── -->
      <ng-template appLessonSection="why">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="الترقية إلى Angular الحديث" illustration="migration">
            يعلّمك هذا الموقع Angular كما يُكتب اليوم. لكن أغلب الوظائف تبدأ في تطبيق عمره بضع سنوات. يعلّمك هذا الدرس أن <em>تقرأ</em> ذلك الكود، وأن تنقله إلى Angular الحديث بأمان، غالبًا بأدوات تكتب عنك.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="تغيّرت طريقة كتابة Angular">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              تطبيق بدأ عام 2020 ما زال يعمل اليوم، لكن شكله مختلف: NgModules، و<code class="text-gold-300" dir="ltr">*ngIf</code>، و<code class="text-gold-300" dir="ltr">&#64;Input()</code>، وخدمات في الـ constructor، وzone.js. لا شيء من هذا خطأ. إنها الطريقة الأقدم، والطريقة الأحدث أقصر وأسرع وأسهل في الفهم.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="2 · الخط الزمني" heading="متى وصلت كل ميزة حديثة">
            <div class="mt-3 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">الإصدار</th><th class="px-4 py-2 font-semibold">ما جاء به</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of timeline; track row.version) {
                    <tr>
                      <td class="whitespace-nowrap px-4 py-2 font-semibold text-gold-300" lang="en" dir="ltr">{{ row.version }}</td>
                      <td class="px-4 py-2">{{ row.change }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              يعيش القديم والحديث في تطبيق واحد. يستطيع مكوّن standalone أن يستخدم NgModule، ويستطيع NgModule أن يستورد مكوّن standalone، فتنقل قطعة بعد قطعة.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="قديم أم حديث؟">
            <p class="mt-2 text-sm text-stone-400">قرّر كيف كُتب كل سطر. وسترى السبب فورًا.</p>
            <ul class="mt-4 space-y-4" data-testid="snippets">
              @for (snippet of snippets; track snippet.id) {
                <li class="rounded-xl border border-stone-800 p-3" [attr.data-snippet]="snippet.id">
                  <pre [appCode]="snippet.code" data-file="snippet.ts" dir="ltr"></pre>
                  <div class="mt-2 flex flex-wrap gap-2" role="group" [attr.aria-label]="snippet.id">
                    @for (era of eras; track era.id) {
                      <button type="button" (click)="pickEra(snippet.id, era.id)"
                        [attr.aria-pressed]="eraPicks()[snippet.id] === era.id"
                        class="min-h-11 rounded-xl border px-3 text-sm font-semibold hover:bg-stone-800"
                        [class]="eraPicks()[snippet.id] === era.id ? 'border-gold-400 text-gold-300' : 'border-stone-600 text-stone-200'">{{ era.label }}</button>
                    }
                  </div>
                  <p class="mt-2 text-sm" aria-live="polite" [attr.data-result]="eraResult(snippet)">
                    @if (eraPicks()[snippet.id]; as chosen) {
                      @if (chosen === snippet.answer) {
                        <span class="font-semibold text-emerald-400">{{ ui.right }}</span>
                      } @else {
                        <span class="font-semibold text-rose-300">{{ ui.wrong }}</span>
                      }
                      <span class="text-stone-400"> {{ snippet.why }}</span>
                    }
                  </p>
                </li>
              }
            </ul>
            <div class="mt-4 flex flex-wrap items-center gap-3">
              <span class="text-sm text-stone-300" data-testid="era-score">{{ eraScoreText() }}</span>
              <button type="button" (click)="resetEras()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">{{ ui.startAgain }}</button>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="مكوّن NgModule يقابل Angular 19">
            <app-predict-output
              [challenge]="standaloneChallenge"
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

      <!-- ── التحديث ── -->
      <ng-template appLessonSection="update">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الأداة" heading="ng update ينقل الإصدارات ويصلح الكود">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              يؤدي
              <code class="text-gold-300" dir="ltr">ng update</code>
              مهمتين. يغيّر الإصدارات في
              <code class="text-gold-300" dir="ltr">package.json</code>
              ويثبّتها. ثم يشغّل الـ <em>migrations</em>: برامج صغيرة تعيد كتابة كودك لتغييرات ذلك الإصدار، مثل دالة تغيّر اسمها.
            </p>
            <pre class="mt-3" [appCode]="updateCode" data-lang="shell" data-file="Terminal" dir="ltr"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="الخطوات" heading="لكل إصدار رئيسي، الخطوات الخمس نفسها">
            <ol class="mt-3 list-decimal space-y-2 ps-5 text-sm text-stone-300">
              @for (step of updateSteps; track step) {
                <li>{{ step }}</li>
              }
            </ol>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="خطّط لتحديث">
            <p class="mt-2 text-sm text-stone-400">اختر الإصدار الذي عليه التطبيق والإصدار الذي تريده. وتعرض الطرفية الأوامر، إصدارًا رئيسيًا واحدًا في كل مرة.</p>
            <div class="mt-3 flex flex-wrap items-end gap-4">
              <label class="text-sm text-stone-300">{{ ui.fromLabel }}
                <select class="ms-2 min-h-11 rounded-xl border border-stone-600 bg-stone-900 px-3 text-stone-100" data-testid="update-from" (change)="setFrom($any($event.target).value)">
                  @for (v of fromVersions; track v) { <option [value]="v" [selected]="v === fromVersion()">{{ v }}</option> }
                </select>
              </label>
              <label class="text-sm text-stone-300">{{ ui.toLabel }}
                <select class="ms-2 min-h-11 rounded-xl border border-stone-600 bg-stone-900 px-3 text-stone-100" data-testid="update-to" (change)="setTo($any($event.target).value)">
                  @for (v of toVersions; track v) { <option [value]="v" [selected]="v === toVersion()">{{ v }}</option> }
                </select>
              </label>
              <button type="button" (click)="dirtyTree.set(!dirtyTree())" [attr.aria-pressed]="dirtyTree()" data-testid="dirty-tree"
                class="min-h-11 rounded-xl border px-4 text-sm font-semibold hover:bg-stone-800"
                [class]="dirtyTree() ? 'border-rose-400 text-rose-300' : 'border-stone-600 text-stone-200'">{{ ui.dirty }}</button>
            </div>
            <div class="mt-4" aria-live="polite">
              <pre [appCode]="terminal()" data-lang="shell" data-file="Terminal" data-testid="update-commands" dir="ltr"></pre>
              @if (dirtyTree()) {
                <p class="mt-2 text-xs font-semibold text-rose-300" role="alert" data-testid="update-dirty">{{ ui.dirtyNote }}</p>
              } @else if (plan().skipped) {
                <p class="mt-2 text-xs font-semibold text-amber-300" data-testid="update-skip">{{ skipNote() }}</p>
              } @else if (!plan().commands.length) {
                <p class="mt-2 text-xs text-stone-400" data-testid="update-none">{{ ui.nothingToDo }}</p>
              }
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="الدليل" heading="update.angular.dev">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              يسألك دليل التحديث الرسمي عن إصدارك، والإصدار الذي تريده، ومدى تعقيد التطبيق. ثم يعرض ما تفعله قبل كل خطوة وأثناءها وبعدها، ومنه التغييرات التي لا يصنعها أي migration عنك. والمكتبات مثل Angular Material تتحدّث بالأمر نفسه: أضف
              <code class="text-gold-300" dir="ltr">&#64;angular/material&#64;N</code>
              إليه.
            </p>
          </app-lesson-card>

          <app-common-mistake class="mt-5" title="القفز فوق عدة إصدارات مرة واحدة" [wrong]="jumpWrong" [right]="jumpRight" [eyebrow]="ui.mistakeEyebrow" [avoidLabel]="ui.avoid" [doThisLabel]="ui.doThis" [ariaPrefix]="ui.mistakeAria">
            يرفض الـ CLI أن ينقل أكثر من إصدار رئيسي واحد في المرة، لأن migrations كل إصدار تتوقع الكود الذي تركه الإصدار قبله. شغّل أمرًا لكل إصدار، واختبر بينها.
          </app-common-mistake>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="من 16 إلى 18 مرة واحدة">
            <app-predict-output
              [challenge]="jumpChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapUpdate" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <!-- ── من القديم إلى الحديث ── -->
      <ng-template appLessonSection="patterns">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الـ schematics" heading="يأتي Angular بإعادة الكتابة جاهزة">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              الـ <em>schematic</em> برنامج يعدّل كودك. ولـ Angular واحد لكل تغيير كبير في الأسلوب. تشغّله بـ
              <code class="text-gold-300" dir="ltr">ng generate</code>،
              وتقرأ الفرق، وتشغّل الاختبارات، وتحفظ في commit. وتستطيع توجيه أغلبها إلى مجلد واحد بـ
              <code class="text-gold-300" dir="ltr">--path</code>،
              لتنقل قليلًا كل مرة.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="قبل وبعد">
            <p class="mt-2 text-sm text-stone-400">اختر نمطًا لترى الكود القديم، والكود الحديث، والأمر الذي يصنع التغيير.</p>
            <div class="mt-3 flex flex-wrap gap-2" role="group" aria-label="الأنماط">
              @for (p of patterns; track p.id) {
                <button type="button" (click)="patternId.set(p.id)" [attr.aria-pressed]="patternId() === p.id" [attr.data-pattern]="p.id"
                  class="min-h-11 rounded-xl border px-3 text-sm font-semibold hover:bg-stone-800"
                  [class]="patternId() === p.id ? 'border-gold-400 text-gold-300' : 'border-stone-600 text-stone-200'">{{ p.title }}</button>
              }
            </div>
            <div class="mt-4 grid gap-3 md:grid-cols-2">
              <div>
                <p class="text-xs font-bold uppercase tracking-widest text-rose-300">{{ ui.before }}</p>
                <pre class="mt-2" [appCode]="pattern().before" data-file="old.ts" data-testid="pattern-before" dir="ltr"></pre>
              </div>
              <div>
                <p class="text-xs font-bold uppercase tracking-widest text-emerald-400">{{ ui.after }}</p>
                <pre class="mt-2" [appCode]="pattern().after" data-file="modern.ts" data-testid="pattern-after" dir="ltr"></pre>
              </div>
            </div>
            <div class="mt-4 rounded-xl border border-stone-700 p-3" aria-live="polite">
              <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ ui.command }}</p>
              <pre class="mt-2" [appCode]="pattern().schematic" data-lang="shell" data-file="Terminal" data-testid="pattern-schematic" dir="ltr"></pre>
              <p class="mt-2 text-sm text-stone-400">{{ pattern().note }}</p>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="واحدًا بعد واحد" heading="ترتيب جيد">
            <ol class="mt-3 list-decimal space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">standalone أولًا.</strong> يمسّ استيرادات كل ملف، فاصنعه وباقي الكود ما زال مألوفًا.</li>
              <li><strong class="text-stone-100">ثم الـ control flow و inject().</strong> آمنان وآليّان.</li>
              <li>
                <strong class="text-stone-100">ثم الـ inputs والـ outputs والـ queries بالـ signals.</strong>
                هذه تغيّر طريقة قراءة القيم
                (<code class="text-gold-300" dir="ltr">name()</code>)،
                فراجع الأماكن التي لم يستطع الـ migration تحويلها.
              </li>
            </ol>
          </app-lesson-card>

          <app-common-mistake class="mt-5" title="قراءة signal input كأنه حقل" [wrong]="readWrong" [right]="readRight" [eyebrow]="ui.mistakeEyebrow" [avoidLabel]="ui.avoid" [doThisLabel]="ui.doThis" [ariaPrefix]="ui.mistakeAria">
            بعد أن يصبح
            <code class="text-gold-300" dir="ltr">&#64;Input() name</code>
            هو
            <code class="text-gold-300" dir="ltr">name = input()</code>
            تصير القيمة دالة. والكود الذي ما زال يقرأ
            <code class="text-gold-300" dir="ltr">this.name</code>
            يحصل على الـ signal نفسه لا على النص. يصلح الـ migration الأماكن التي يراها، ويترك ملاحظة حيث لا يستطيع.
          </app-common-mistake>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="أي schematic؟">
            <app-predict-output
              [challenge]="schematicChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapPatterns" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <!-- ── بلا zone.js ── -->
      <ng-template appLessonSection="zoneless">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="ماذا كان يفعل zone.js" heading="كان يراقب كل شيء، ويفحص كل شيء">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              يغلّف zone.js مؤقّتات المتصفح والـ promises والأحداث. وبعد انتهاء أي منها كان يطلب من Angular فحص كل المكوّنات بحثًا عن تغييرات. لهذا كان الكود القديم يضبط حقلًا عاديًا داخل
              <code class="text-gold-300" dir="ltr">setTimeout</code>
              وتلحقه الشاشة: فقد لاحظ zone.js المؤقّت.
            </p>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              وبدونه يعيد Angular الرسم عندما يُخبَر بأن شيئًا تغيّر: signal يقرؤه القالب، أو حدث في القالب، أو input جديد، أو الـ
              <code class="text-gold-300" dir="ltr">async</code>
              pipe. فيصير التطبيق أصغر تحميلًا، وأقل فحصًا بلا داعٍ، وتصير رسائل الأخطاء أسهل قراءة. والتطبيقات الجديدة بلا zone.js منذ Angular 21.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="أوقف zone.js">
            <p class="mt-2 text-sm text-stone-400">
              يضيف العدّادان واحدًا بعد مؤقّت قصير. الأول يحفظ الرقم في حقل عادي، والثاني في signal. اضغط الزر وzone.js يعمل، ثم أوقفه واضغط مرة أخرى.
            </p>
            <div class="mt-3 flex flex-wrap items-center gap-3">
              <button type="button" (click)="zoneOn.set(!zoneOn())" [attr.aria-pressed]="zoneOn()" data-testid="zone-toggle"
                class="min-h-11 rounded-xl border px-4 text-sm font-semibold hover:bg-stone-800"
                [class]="zoneOn() ? 'border-gold-400 text-gold-300' : 'border-stone-600 text-stone-200'">{{ zoneOn() ? ui.zoneOn : ui.zoneOff }}</button>
              <button type="button" (click)="tick()" data-testid="zone-tick" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">{{ ui.addLater }}</button>
              <button type="button" (click)="resetCounters()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">{{ ui.startAgain }}</button>
            </div>
            <div class="mt-4 grid gap-3 md:grid-cols-2" aria-live="polite">
              <div class="rounded-xl border p-3" [class]="plainStale() ? 'border-rose-400' : 'border-stone-700'">
                <p class="text-xs font-bold uppercase tracking-widest text-gold-400">{{ ui.plainTitle }}</p>
                <p class="mt-2 text-sm text-stone-200">{{ ui.screenShows }} <strong data-testid="plain-count">{{ plainShown() }}</strong></p>
                <p class="text-xs text-stone-400">{{ ui.fieldHolds }} <span data-testid="plain-real">{{ plainReal() }}</span></p>
                @if (plainStale()) {
                  <p class="mt-2 text-xs font-semibold text-rose-300" role="alert" data-testid="plain-stale">{{ ui.stale }}</p>
                }
              </div>
              <div class="rounded-xl border border-stone-700 p-3">
                <p class="text-xs font-bold uppercase tracking-widest text-gold-400" dir="ltr">{{ ui.signalTitle }}</p>
                <p class="mt-2 text-sm text-stone-200">{{ ui.screenShows }} <strong data-testid="signal-count">{{ signalCount() }}</strong></p>
              </div>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="الإيقاف" heading="تغييران في تطبيق أقدم">
            <pre class="mt-3" [appCode]="zonelessCode" data-file="app.config.ts" dir="ltr"></pre>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              ثم احذف
              <code class="text-gold-300" dir="ltr">zone.js</code>
              من الـ
              <code class="text-gold-300" dir="ltr">polyfills</code>
              في
              <code class="text-gold-300" dir="ltr">angular.json</code>،
              للبناء وللاختبارات. وفي Angular 18 و19 كانت الدالة تجريبية واسمها
              <code class="text-gold-300" dir="ltr">provideExperimentalZonelessChangeDetection()</code>.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="ما يتعطل" heading="تغييرات لم يعد Angular يُخبَر بها">
            <div class="mt-3 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">الكود القديم</th><th class="px-4 py-2 font-semibold">الإصلاح</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of breakers; track row.old) {
                    <tr>
                      <td class="px-4 py-2 font-mono text-xs text-stone-300" lang="en" dir="ltr">{{ row.old }}</td>
                      <td class="px-4 py-2">{{ row.fix }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              اختبار جيد قبل الإيقاف: انقل المكوّنات إلى
              <code class="text-gold-300" dir="ltr">OnPush</code>.
              فالمكوّن الذي يعمل مع OnPush يعمل في الغالب بلا zone.js، لأن OnPush أصلًا لا يعيد الرسم إلا حين يُخبَر.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="حقل يُضبط داخل مؤقّت">
            <app-predict-output
              [challenge]="zoneChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapZoneless" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <!-- ── الخطة ── -->
      <ng-template appLessonSection="plan">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الخطة" heading="خطوات صغيرة، كل واحدة ناجحة">
            <ol class="mt-3 list-decimal space-y-2 ps-5 text-sm text-stone-300">
              @for (step of planSteps; track step) {
                <li>{{ step }}</li>
              }
            </ol>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="الكود الجديد" heading="توقف أولًا عن إضافة كود قديم">
            <p class="mt-2 max-w-[60ch] text-sm text-stone-400">
              أرخص خطوة تأتي قبل أي migration: اكتب كل مكوّن جديد بالطريقة الحديثة. فلا يفعل الجزء القديم من التطبيق إلا أن يصغر. وتستطيع جعلها الافتراضية لـ
              <code class="text-gold-300" dir="ltr">ng generate</code>
              في
              <code class="text-gold-300" dir="ltr">angular.json</code>،
              وإضافة قاعدة lint إلى المراجعة.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="مراجعة" heading="جد المشكلات في هذه الخطة">
            <p class="mt-2 text-sm text-stone-400">كتب زميل هذه الخطوات لنقل تطبيق Angular 15 إلى 18. علّم ما هو مشكلة حقيقية. وبعضها سليم.</p>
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

          <app-recap class="mt-5" [items]="recapPlan" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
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
export class MigrationArComponent extends MigrationComponent {
  protected override readonly ui = UI;

  protected override readonly timeline = iso([
    { version: 'v14', change: 'مكوّنات standalone، كمعاينة' },
    { version: 'v15', change: 'مكوّنات standalone مستقرة' },
    { version: 'v16', change: 'الـ signals، كمعاينة' },
    { version: 'v17', change: 'الـ control flow المدمج (@if و @for) و @defer. ولاحقًا في 17: input() و model() و output()' },
    { version: 'v18', change: 'كشف التغييرات بلا zone.js، كتجربة' },
    { version: 'v19', change: 'standalone هو الافتراضي: لا حاجة إلى standalone: true' },
    { version: 'v20', change: 'واجهات الـ signals مستقرة، وzoneless مستقر منذ 20.2' },
    { version: 'v21', change: 'التطبيقات الجديدة بلا zone.js افتراضيًا' },
  ]);

  protected override readonly eras: { id: Era; label: string }[] = iso([
    { id: 'old', label: 'أسلوب قديم' },
    { id: 'modern', label: 'حديث' },
  ]);

  protected override readonly snippets: EraSnippet[] = SNIPPETS.map((s) => ({ ...s, why: isolateLatin(SNIPPET_WHY[s.id] ?? s.why) }));

  protected override readonly eraScoreText = computed(() => `${this.eraRight()} / ${this.snippets.length} صحيحة`);

  protected override readonly updateSteps = iso([
    'احفظ كل شيء في commit. يريد ng update شجرة git نظيفة، لتظهر الـ migrations كتغيير مستقل.',
    'افتح update.angular.dev لهذه الخطوة وحدها، ونفّذ بنود "قبل".',
    'تحقق من إصداري Node.js وTypeScript اللذين يحتاجهما Angular الجديد.',
    'شغّل ng update للإصدار الرئيسي التالي فقط، مع المكتبات التي تتبع Angular.',
    'ابنِ، وشغّل الاختبارات، وجرّب التطبيق، واحفظ في commit. ثم ابدأ من جديد للإصدار التالي.',
  ]);

  protected override skipNote(): string {
    const n = this.plan().commands.length;
    return `هذه ${n} إصدارات رئيسية: ${n} مرات تشغيل، مع اختبار وcommit بعد كل واحدة.`;
  }

  protected override readonly patterns: Pattern[] = PATTERNS.map((p) => ({ ...p, ...iso(PATTERN_COPY[p.id]) }));

  protected override readonly breakers = iso([
    { old: 'setTimeout(() => this.count = 5)', fix: 'احفظ count في signal واستدعِ set().' },
    { old: 'http.get(url).subscribe(d => this.data = d)', fix: 'استخدم signal أو toSignal() أو httpResource() أو الـ async pipe.' },
    { old: 'promise.then(v => this.value = v)', fix: 'اضبط signal داخل then().' },
    { old: 'zone.onStable / onMicrotaskEmpty', fix: 'استخدم afterNextRender() أو afterEveryRender().' },
    { old: 'fakeAsync() and tick() in tests', fix: 'يحتاجان zone.js. استخدم انتظارًا حقيقيًا أو jasmine.clock() أو await fixture.whenStable().' },
  ]);

  protected override readonly planSteps = iso([
    'تأكد أن الاختبارات تنجح قبل أن تبدأ، وأضف بعضها للشاشات الأهم.',
    'حدّث Angular إصدارًا رئيسيًا واحدًا كل مرة، مع commit بعد كل واحد.',
    'شغّل schematic واحدًا كل مرة، على مجلد واحد إن كان التطبيق كبيرًا. اقرأ الفرق، واختبر، واحفظ.',
    'انقل المكوّنات إلى OnPush وحالتها المتغيرة إلى signals.',
    'انتقل إلى zoneless في النهاية، حين يعمل التطبيق أصلًا مع OnPush.',
  ]);

  protected override readonly candidates: Candidate[] = iso([
    { id: 'jump', real: true, text: 'شغّل ng update @angular/core@18 مباشرة.', why: 'يرفض الـ CLI القفز أكثر من إصدار رئيسي واحد. مرّ بـ 16 و17.' },
    { id: 'all', real: true, text: 'شغّل كل الـ schematics، ثم اختبر مرة واحدة في النهاية.', why: 'إن تعطل شيء فلن تعرف أي تغيير سببه. schematic واحد، وتشغيل اختبارات واحد، وcommit واحد.' },
    { id: 'zone', real: true, text: 'احذف zone.js أولًا، ثم انقل المؤقّتات إلى signals.', why: 'تتوقف كل شاشة اعتمدت على zone.js عن إعادة الرسم مرة واحدة. انتقل إلى signals وOnPush أولًا، واحذف zone.js أخيرًا.' },
    { id: 'dirty', real: true, text: 'استخدم --allow-dirty لتحدّث في منتصف عمل آخر.', why: 'تختلط الـ migrations بتعديلات لا علاقة لها، فلا يمكن مراجعة التغيير أو التراجع عنه وحده.' },
    { id: 'guide', real: false, text: 'اقرأ update.angular.dev لكل خطوة إصدار.', why: 'يعرض التغييرات التي لا يصنعها أي migration عنك.' },
    { id: 'mixed', real: false, text: 'اترك بعض الـ NgModules لاحقًا، واكتب كل مكوّن جديد standalone.', why: 'يعمل القديم والحديث معًا، فالنقل خطوة بخطوة آمن.' },
    { id: 'tests', real: false, text: 'شغّل الاختبارات وجرّب التطبيق بعد كل خطوة.', why: 'هذا ما يجعل كل خطوة آمنة.' },
  ]);

  protected override readonly standaloneChallenge: PredictChallenge = iso({
    question: 'في تطبيق Angular 18 مكوّن بلا علم standalone، معلَن في NgModule. شغّلت ng update إلى 19، حيث standalone هو الافتراضي. ماذا يحدث لذلك المكوّن؟',
    options: [
      { id: 'a', text: 'يصبح standalone ويتعطل الـ NgModule' },
      { id: 'b', text: 'يضيف التحديث إليه standalone: false، فيبقى يعمل داخل الـ NgModule' },
      { id: 'c', text: 'يفشل البناء حتى تحوّله بيدك' },
      { id: 'd', text: 'لا شيء: تُتجاهل الـ NgModules منذ 19' },
    ],
    correct: 'b',
    explanation: 'يكتب الـ migration الذي يأتي مع الإصدار 19 العلم standalone: false على المكوّنات المعلنة في NgModule. فيعمل التطبيق كما كان، وتحوّلها حين تكون مستعدًا.',
  });

  protected override readonly jumpChallenge: PredictChallenge = iso({
    question: 'التطبيق على Angular 16. شغّلت ng update @angular/core@18 @angular/cli@18. ماذا يحدث؟',
    options: [
      { id: 'a', text: 'يحدّث إلى 18 ويشغّل migrations الإصدارين 17 و18' },
      { id: 'b', text: 'يرفض: المدعوم إصدار رئيسي واحد كل مرة' },
      { id: 'c', text: 'يحدّث إلى 17 ويتوقف' },
      { id: 'd', text: 'يحدّث إلى 18 بلا أي migrations' },
    ],
    correct: 'b',
    explanation: 'يقول الـ CLI إن تحديث عدة إصدارات رئيسية مرة واحدة غير مدعوم. حدّث إلى 17، واختبر واحفظ، ثم حدّث إلى 18.',
  });

  protected override readonly schematicChallenge: PredictChallenge = iso({
    question: 'تريد أن تستبدل كل constructor(private x: X) بـ inject(). أي أمر يفعل ذلك؟',
    options: [
      { id: 'a', text: 'ng update @angular/core' },
      { id: 'b', text: 'ng generate @angular/core:standalone' },
      { id: 'c', text: 'ng generate @angular/core:inject' },
      { id: 'd', text: 'ng generate service' },
    ],
    correct: 'c',
    explanation: 'لكل تغيير في الأسلوب schematic خاص في @angular/core. وschematic الـ inject ينقل معاملات الـ constructor إلى استدعاءات inject().',
  });

  protected override readonly zoneChallenge: PredictChallenge = iso({
    question: 'في تطبيق بلا zone.js، يضبط مكوّن  this.count = 5  داخل setTimeout. وcount حقل عادي يظهر في القالب. ماذا تعرض الشاشة بعد المؤقّت؟',
    options: [
      { id: 'a', text: '5، فورًا' },
      { id: 'b', text: 'القيمة القديمة، حتى يجعل شيء آخر Angular يفحص المكوّن' },
      { id: 'c', text: 'خطأ عن كشف التغييرات' },
      { id: 'd', text: '5، لكن في بناء التطوير فقط' },
    ],
    correct: 'b',
    explanation: 'بلا zone.js لا شيء يخبر Angular بأن المؤقّت غيّر حقلًا. أما الـ signal فيخبره. وكذلك أي حدث في القالب، ولهذا "تُصلح" النقرة التالية الشاشة غالبًا.',
  });

  protected override readonly recapWhy = iso([
    'Angular القديم يستخدم NgModules و *ngIf و @Input والحقن عبر الـ constructor وzone.js. وما زال يعمل.',
    'وصلت standalone والـ control flow والـ signal inputs وzoneless بين الإصدارين 14 و21.',
    'يعيش القديم والحديث في تطبيق واحد، فتمضي الترقية قطعة بعد قطعة.',
  ]);
  protected override readonly recapUpdate = iso([
    'يغيّر ng update الإصدارات ويشغّل migrations تعيد كتابة كودك.',
    'إصدار رئيسي واحد كل مرة، من شجرة git نظيفة، مع اختبار وcommit بعد كل واحد.',
    'يعرض update.angular.dev ما تفعله بيدك قبل كل خطوة وبعدها.',
  ]);
  protected override readonly recapPatterns = iso([
    'لكل تغيير في الأسلوب schematic في Angular: standalone وcontrol-flow وinject، والـ inputs والـ outputs والـ queries بالـ signals.',
    'شغّل واحدًا كل مرة، واقرأ الفرق، واختبر، واحفظ. ويحصر --path الأمر في مجلد.',
    'تُقرأ الـ signal inputs والـ queries باستدعائها: name() و box().',
  ]);
  protected override readonly recapZoneless = iso([
    'كان zone.js يشغّل كشف التغييرات بعد كل مؤقّت وpromise وحدث. وبدونه يعيد Angular الرسم حين يُخبَر.',
    'تخبره الـ signals وأحداث القالب والـ inputs والـ async pipe. أما حقل عادي يُضبط في مؤقّت أو subscribe() فلا.',
    'فعّله بالـ provider الخاص بـ zoneless في app.config.ts، واحذف zone.js من الـ polyfills. وOnPush أولًا يجعله آمنًا.',
  ]);
  protected override readonly recapPlan = iso([
    'الاختبارات أولًا، ثم إصدار واحد وschematic واحد وcommit واحد كل مرة.',
    'اكتب كل كود جديد بالطريقة الحديثة، فلا يفعل الجزء القديم إلا أن يصغر.',
    'zoneless في النهاية، بعد OnPush والـ signals.',
  ]);

  protected override readonly checkItems: KnowledgeCheckItem[] = iso([
    { question: 'لماذا يريد ng update شجرة git نظيفة؟', answer: 'لتكون تغييرات الـ migrations في commit خاص بها، تقرؤه وتختبره وتتراجع عنه دون أن يختلط بعمل آخر.' },
    { question: 'لماذا يعيش كود Angular القديم والحديث في التطبيق نفسه؟', answer: 'يستطيع مكوّن standalone أن يستورد NgModule، ويستطيع NgModule أن يستورد مكوّن standalone. فتنقل مكوّنًا واحدًا أو مجلدًا واحدًا كل مرة.' },
    { question: 'توقفت شاشة عن التحديث بعد حذف zone.js. عمّ تبحث؟', answer: 'عن حقول عادية تتغير في مؤقّتات أو في callbacks الخاصة بـ subscribe() أو في promises. انقلها إلى signals، أو استخدم الـ async pipe.' },
    { question: 'ماذا يتغير في مكوّن بعد أن يصبح @Input() name هو name = input()؟', answer: 'تُقرأ القيمة باستدعائها: name() في القالب و this.name() في الصنف. وهي للقراءة فقط: لا يستطيع المكوّن أن يسند إليها قيمة.' },
  ]);
}
