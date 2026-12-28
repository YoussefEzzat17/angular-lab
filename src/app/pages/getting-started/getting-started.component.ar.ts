import { ChangeDetectionStrategy, Component } from '@angular/core';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CodeOutputComponent } from '../../shared/code-output.component';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { KnowledgeCheckComponent } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { LessonFigureComponent } from '../../shared/lesson-figure.component';
import { OrderStepsComponent } from '../../shared/order-steps.component';
import { OutputFrameComponent } from '../../shared/output-frame.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { PredictChallenge, PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import { GettingStartedComponent } from './getting-started.component';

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
  frame: 'النتيجة في المتصفح',
  terminal: 'مخرجات الطرفية',
  cliCommands: 'أوامر الـ CLI',
  projectFiles: 'ملفات المشروع',
} as const;

/**
 * Arabic body for Getting Started. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CodeBlockDirective,
    CodeOutputComponent,
    CommonMistakeComponent,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonFigureComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    OrderStepsComponent,
    OutputFrameComponent,
    PageHeaderComponent,
    PredictOutputComponent,
    RecapComponent,
  ],
  template: `
    <app-lesson-player [topicId]="'getting-started'" [section]="section()">
      <ng-template appLessonSection="what-is">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="البداية" illustration="getting-started">
            Angular إطار لبناء تطبيقات ويب من قطع صغيرة قابلة لإعادة الاستخدام اسمها
            <strong class="text-stone-200">components</strong>.
            يأتي ومعه الأدوات التي تحتاجها معظم التطبيقات جاهزة، فتقضي وقتك على تطبيقك لا على اختيار المكتبات.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="تطبيق الويب أكثر من صفحة HTML واحدة">
            <p class="mt-2 text-sm text-stone-400">
              التطبيقات الحقيقية فيها شاشات كثيرة ونماذج وبيانات من خادم، ومستخدمون يتوقعون أن يتحدّث كل شيء فورًا.
              كتابتها بـ JavaScript خام تعني أن تقرّر وحدك كيف تنظّم الكود وكيف تحدّث الصفحة وكيف تختبر.
              Angular يحسم هذه القرارات مرة واحدة حتى يتبع فريقك نمطًا واحدًا.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="2 · النموذج الذهني" heading="مجموعة لبنات مع تعليمات">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">الـ component</strong> لبنة واحدة: جزء من الشاشة ببياناته وسلوكه.</li>
              <li><strong class="text-stone-100">تطبيقك</strong> لبنات داخل لبنات. الصفحة لبنة كبيرة تضمّ أصغر منها.</li>
              <li><strong class="text-stone-100">Angular</strong> صندوق الأدوات الذي يربطها: الـ routing والنماذج وHTTP وغيرها.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-figure
            class="mt-5"
            caption="تطبيق Angular شجرة من الـ components."
            description="صندوق اسمه App في الأعلى يضم ثلاثة صناديق: الترويسة وقائمة الدروس والتذييل. قائمة الدروس تضم صندوقين أصغر اسم كل منهما بطاقة."
          >
            <svg viewBox="0 0 400 190" role="presentation" fill="none" xmlns="http://www.w3.org/2000/svg" style="direction:ltr">
              <g stroke="rgb(var(--stone-600))" stroke-width="1.5" stroke-linecap="round">
                <path d="M200 40 V56 M70 56 H330 M70 56 V72 M200 56 V72 M330 56 V72 M200 112 V126 M150 126 H250 M150 126 V140 M250 126 V140" />
              </g>
              <g font-family="ui-monospace, monospace" font-size="12" font-weight="600" text-anchor="middle">
                <rect x="150" y="10" width="100" height="30" rx="8" fill="rgb(var(--stone-900))" stroke="rgb(var(--gold-400))" stroke-width="1.5" />
                <text x="200" y="30" fill="rgb(var(--gold-300))">App</text>
                <rect x="20" y="72" width="100" height="30" rx="8" fill="rgb(var(--stone-900))" stroke="rgb(var(--stone-600))" stroke-width="1.5" />
                <text x="70" y="92" fill="rgb(var(--stone-300))">الترويسة</text>
                <rect x="150" y="72" width="100" height="40" rx="8" fill="rgb(var(--stone-900))" stroke="rgb(var(--stone-600))" stroke-width="1.5" />
                <text x="200" y="97" fill="rgb(var(--stone-300))">قائمة الدروس</text>
                <rect x="280" y="72" width="100" height="30" rx="8" fill="rgb(var(--stone-900))" stroke="rgb(var(--stone-600))" stroke-width="1.5" />
                <text x="330" y="92" fill="rgb(var(--stone-300))">التذييل</text>
                <rect x="110" y="140" width="80" height="30" rx="8" fill="rgb(var(--stone-900))" stroke="rgb(var(--stone-600))" stroke-width="1.5" />
                <text x="150" y="160" fill="rgb(var(--stone-300))">بطاقة</text>
                <rect x="210" y="140" width="80" height="30" rx="8" fill="rgb(var(--stone-900))" stroke="rgb(var(--stone-600))" stroke-width="1.5" />
                <text x="250" y="160" fill="rgb(var(--stone-300))">بطاقة</text>
              </g>
            </svg>
          </app-lesson-figure>

          <app-lesson-card class="mt-5" label="3 · ما المضمّن" heading="أدوات لا تحتاج أن تبحث عنها">
            <div class="mt-4 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">الاحتياج</th><th class="px-4 py-2 font-semibold">Angular يعطيك</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of included; track row.need) {
                    <tr>
                      <td class="whitespace-nowrap px-4 py-2 text-stone-200">{{ row.need }}</td>
                      <td class="px-4 py-2">{{ row.tool }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapWhat" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="cli">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الأداة" heading="الـ Angular CLI ينشئ تطبيقك ويشغّله">
            <p class="mt-2 text-sm text-stone-400">
              الـ CLI (واجهة سطر الأوامر) برنامج اسمه <code class="text-gold-300" dir="ltr">ng</code>.
              تكتب أوامرًا في الطرفية فينشئ ملفات ويشغّل خادم اختبار ويبني تطبيقك للإصدار.
              تحتاج Node.js أولًا لأن الـ CLI يُثبَّت بـ <code class="text-gold-300" dir="ltr">npm</code>.
            </p>
            <pre class="mt-4" [appCode]="installCode"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="نفّذ الأوامر واحدًا تلو الآخر">
            <p class="mt-2 text-sm text-stone-400">اضغط أمرًا لترى تقريبًا ما يطبعه. هذه أمثلة، وليست طرفية حقيقية.</p>
            <div class="mt-3 flex flex-wrap gap-2" role="group" [attr.aria-label]="ui.cliCommands">
              @for (cmd of commands; track cmd.id) {
                <button
                  type="button"
                  [attr.aria-pressed]="selectedCommand().id === cmd.id"
                  (click)="selectedCommand.set(cmd)"
                  class="min-h-11 rounded-xl border px-3 font-mono text-xs font-semibold transition"
                  [class]="selectedCommand().id === cmd.id ? 'border-gold-400 bg-gold-500/15 text-gold-200' : 'border-stone-700 text-stone-300 hover:bg-stone-800'"
                >
                  <bdi dir="ltr">{{ cmd.command }}</bdi>
                </button>
              }
            </div>
            <p class="mt-4 text-sm text-stone-300" aria-live="polite">{{ selectedCommand().what }}</p>
            <app-output-frame class="mt-3 block" address="terminal" [label]="ui.terminal">
              <div class="overflow-x-auto font-mono text-xs leading-6 text-stone-300" data-testid="terminal" dir="ltr">
                @for (line of selectedCommand().output; track $index) {
                  <div class="whitespace-pre">{{ line || ' ' }}</div>
                }
              </div>
            </app-output-frame>
          </app-lesson-card>

          <app-common-mistake
            class="mt-5"
            title="تشغيل أوامر ng من المجلد الخطأ"
            [wrong]="mistakeFolderWrong"
            [right]="mistakeFolderRight"
            [eyebrow]="ui.mistakeEyebrow"
            [avoidLabel]="ui.avoid"
            [doThisLabel]="ui.doThis"
            [ariaPrefix]="ui.mistakeAria"
          >
            معظم الأوامر، مثل <code class="text-gold-300" dir="ltr">ng serve</code>، تعمل فقط داخل مشروع Angular، أي المجلد الذي فيه
            <code class="text-gold-300" dir="ltr">angular.json</code>.
            إن رأيت «not inside a workspace»، انتقل أولًا إلى مجلد المشروع.
          </app-common-mistake>

          <app-recap class="mt-5" [items]="recapCli" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="project-tour">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="الملفات" heading="ماذا يفعل كل ملف في مشروع جديد">
            <p class="mt-2 text-sm text-stone-400">اختر ملفًا لترى دوره. الأسماء قد تختلف قليلًا بين الإصدارات، لكن الأدوار ثابتة.</p>
            <div class="mt-4 grid min-w-0 gap-4 md:grid-cols-[14rem_1fr]">
              <ul class="space-y-1" [attr.aria-label]="ui.projectFiles">
                @for (file of files; track file.id) {
                  <li>
                    <button
                      type="button"
                      [attr.aria-pressed]="selectedFile().id === file.id"
                      (click)="selectedFile.set(file)"
                      class="min-h-11 w-full rounded-lg border px-3 text-start font-mono text-xs font-semibold transition"
                      [class]="selectedFile().id === file.id ? 'border-gold-400 bg-gold-500/15 text-gold-200' : 'border-stone-800 text-stone-300 hover:bg-stone-800'"
                    >
                      <bdi dir="ltr">{{ file.path }}</bdi>
                    </button>
                  </li>
                }
              </ul>
              <div class="min-w-0">
                <p class="text-sm text-stone-300" aria-live="polite">{{ selectedFile().role }}</p>
                @if (selectedFile().code; as code) {
                  <pre class="mt-3" [appCode]="code"></pre>
                }
              </div>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="التدفّق" heading="كيف يصل المتصفح إلى أول component">
            <p class="mt-2 text-sm text-stone-400">
              <code class="text-gold-300" dir="ltr">index.html</code> فيه وسم فارغ واحد،
              <code class="text-gold-300" dir="ltr">&lt;app-root&gt;</code>.
              <code class="text-gold-300" dir="ltr">main.ts</code> يخبر Angular أن يبدأ بـ component اسمه
              <code class="text-gold-300" dir="ltr">App</code>، فيملأ Angular هذا الوسم بـ template الخاص به. كل component آخر يكون داخله.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="أين تعدّل هذا؟">
            <app-predict-output
              [challenge]="tourChallenge"
              [checkLabel]="ui.checkAnswer"
              [retryLabel]="ui.tryAgain"
              [correctLabel]="ui.correct"
              [notQuiteLabel]="ui.notQuite"
              [pickFirst]="ui.pickFirst"
            />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapTour" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="first-change">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="غيّر العنوان وشاهد الصفحة تتبعه">
            <p class="mt-2 text-sm text-stone-400">
              في مشروع حقيقي تعدّل <code class="text-gold-300" dir="ltr">title</code> في
              <code class="text-gold-300" dir="ltr">app.ts</code> وتحفظ. هنا اكتب اسمًا جديدًا لترى النتيجة نفسها.
            </p>
            <label class="mt-4 block text-xs text-stone-400" for="gs-title-ar">قيمة title في app.ts</label>
            <input
              id="gs-title-ar"
              type="text"
              dir="ltr"
              [value]="title()"
              (input)="title.set($any($event.target).value)"
              class="mt-1 w-full rounded-xl border border-stone-600 bg-stone-800 px-3 py-2 text-stone-100 focus:border-gold-400 focus:outline-none sm:max-w-sm"
            />
            <app-code-output
              class="mt-4 block"
              [code]="firstChangeCode"
              address="localhost:4200"
              caption="الـ template يقرأ العنوان بأقواس مزدوجة، فالصفحة تعرض القيمة الحالية دائمًا."
              [codeLabel]="ui.code"
              [seesLabel]="ui.sees"
              [frameLabel]="ui.frame"
            >
              <h3 class="text-lg font-bold text-stone-100" dir="ltr">Hello, {{ title() || '…' }}!</h3>
            </app-code-output>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="رتّبها" heading="ماذا يحدث عندما تحفظ ملفًا؟">
            <app-order-steps
              [steps]="saveSteps"
              explanation="ng serve يراقب ملفاتك. عندما يتغيّر ملف يعيد بناء ما يلزم فقط ويخبر المتصفح، فترى النتيجة خلال ثانية أو اثنتين من غير تحديث يدوي."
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

          <app-recap class="mt-5" [items]="recapFirst" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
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
export class GettingStartedArComponent extends GettingStartedComponent {
  protected readonly ui = UI;

  constructor() {
    super();
    this.selectedCommand.set(this.commands[0]);
    this.selectedFile.set(this.files[0]);
  }

  protected override readonly included = [
    { need: 'عرض بيانات على الصفحة', tool: 'Templates مع data binding' },
    { need: 'عدة صفحات وروابط', tool: 'الـ Router' },
    { need: 'نماذج وvalidation', tool: 'Reactive وtemplate-driven وSignal Forms' },
    { need: 'التواصل مع خادم', tool: 'HttpClient' },
    { need: 'مشاركة منطق بين الـ components', tool: 'Dependency injection' },
    { need: 'إبقاء الشاشة متزامنة مع البيانات', tool: 'Signals وchange detection' },
    { need: 'اختبار الكود', tool: 'مشغّل اختبارات جاهز لك' },
  ];

  protected override readonly commands = [
    {
      id: 'new',
      command: 'ng new my-app',
      what: 'ينشئ مشروعًا جديدًا في مجلد اسمه my-app، ويثبّت حزمه ويضبط كل شيء.',
      output: ['CREATE my-app/angular.json', 'CREATE my-app/package.json', 'CREATE my-app/src/main.ts', 'CREATE my-app/src/app/app.ts', '…', 'Packages installed successfully.'],
    },
    {
      id: 'serve',
      command: 'ng serve',
      what: 'يبني التطبيق ويشغّل خادم اختبار محليًا. يعيد البناء مع كل حفظ.',
      output: ['Application bundle generation complete.', '', '  Local:   http://localhost:4200/', '  press h + enter to show help'],
    },
    {
      id: 'generate',
      command: 'ng generate component card',
      what: 'ينشئ component جديدًا في ملفاته، بأسماء جاهزة، فلا تكتب القالب المكرّر بنفسك.',
      output: ['CREATE src/app/card/card.ts', 'CREATE src/app/card/card.html', 'CREATE src/app/card/card.css', 'CREATE src/app/card/card.spec.ts'],
    },
    {
      id: 'test',
      command: 'ng test',
      what: 'يشغّل اختبارات الوحدة ويخبرك أيها نجح وأيها فشل.',
      output: ['Executed 4 of 4 SUCCESS'],
    },
    {
      id: 'build',
      command: 'ng build',
      what: 'يبني نسخة صغيرة سريعة من التطبيق للإصدار داخل مجلد dist.',
      output: ['Application bundle generation complete.', 'Output location: dist/my-app'],
    },
  ];

  protected override readonly files = [
    {
      id: 'main',
      path: 'src/main.ts',
      role: 'سطر البداية. يخبر Angular بأي component يبدأ وأي إعدادات يستخدم.',
      code: `import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig).catch((err) => console.error(err));`,
    },
    {
      id: 'index',
      path: 'src/index.html',
      role: 'صفحة HTML الوحيدة. تضم وسمًا فارغًا واحدًا، <app-root>، يظهر فيه تطبيقك.',
      code: `<body>
  <app-root></app-root>
</body>`,
    },
    {
      id: 'app',
      path: 'src/app/app.ts',
      role: 'أول component. الـ class يحمل البيانات، والـ selector هو app-root، ويشير إلى الـ template والتنسيقات.',
      code: `@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('my-app');
}`,
    },
    {
      id: 'html',
      path: 'src/app/app.html',
      role: 'الـ template الخاص بـ App. هذا الـ HTML الذي تعدّله لتغيير ما يراه المستخدم. يمكنه قراءة الـ class: هنا title() يأتي من app.ts.',
      code: `<h1>Hello, {{ title() }}</h1>
<p>Your app is running.</p>

<router-outlet />`,
    },
    {
      id: 'config',
      path: 'src/app/app.config.ts',
      role: 'إعدادات على مستوى التطبيق: الـ router وHTTP وما شابه. تضيف سطرًا هنا عندما تفعّل ميزة.',
      code: `export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
  ],
};`,
    },
    {
      id: 'routes',
      path: 'src/app/app.routes.ts',
      role: 'قائمة الصفحات: أي URL يعرض أي component. تبدأ فارغة.',
      code: `export const routes: Routes = [];`,
    },
    {
      id: 'angularjson',
      path: 'angular.json',
      role: 'إعدادات الـ CLI لمشروعك: خيارات البناء والاختبار ومجلد الإخراج. الملف الحقيقي أطول؛ هذا يعرض الأجزاء التي ستقابلها أكثر.',
      code: `{
  "projects": {
    "my-app": {
      "architect": {
        "build": {
          "builder": "@angular/build:application",
          "options": {
            "outputPath": "dist/my-app",
            "browser": "src/main.ts",
            "styles": ["src/styles.css"]
          }
        },
        "serve": {
          "builder": "@angular/build:dev-server"
        }
      }
    }
  }
}`,
    },
    {
      id: 'packagejson',
      path: 'package.json',
      role: 'قائمة الحزم التي يحتاجها المشروع، واختصارات مثل npm start التي تشغّل ng serve. مختصر هنا إلى الأسطر المهمة.',
      code: `{
  "name": "my-app",
  "scripts": {
    "start": "ng serve",
    "build": "ng build",
    "test": "ng test"
  },
  "dependencies": {
    "@angular/core": "^22.0.0",
    "@angular/router": "^22.0.0",
    "rxjs": "~7.8.0"
  }
}`,
    },
  ];

  protected override readonly tourChallenge: PredictChallenge = {
    question: 'تريد تغيير النص الذي يراه المستخدم في الشاشة الأولى. أي ملف تفتح؟',
    options: [
      { id: 'main', text: 'src/main.ts' },
      { id: 'html', text: 'src/app/app.html' },
      { id: 'angularjson', text: 'angular.json' },
      { id: 'packagejson', text: 'package.json' },
    ],
    correct: 'html',
    explanation:
      'app.html هو الـ template لأول component، فهو يحمل الـ HTML الذي يراه المستخدم. main.ts يبدأ التطبيق فقط، والآخران إعدادات للأدوات.',
  };

  protected override readonly saveSteps = [
    'تعدّل app.html وتضغط حفظ',
    'ng serve يلاحظ أن الملف تغيّر',
    'يعيد بناء الأجزاء التي تغيّرت',
    'يخبر المتصفح أن هناك نسخة جديدة',
    'تتحدّث الصفحة من غير تحديث يدوي',
  ];

  protected override readonly recapWhat = [
    'Angular يبني التطبيق من components، قطع صغيرة تتداخل داخل بعضها.',
    'يشمل الـ routing والنماذج وHTTP والاختبار، فتختار مكتبات أقل.',
    'تكتب TypeScript وHTML وCSS.',
  ];
  protected override readonly recapCli = [
    'ng هو الـ Angular CLI. ثبّته مرة واحدة بـ npm.',
    'ng new ينشئ مشروعًا، وng serve يشغّله، وng generate يضيف قطعًا، وng build يجهّز إصدارًا.',
    'شغّل أوامر المشروع من داخل مجلد المشروع.',
  ];
  protected override readonly recapTour = [
    'main.ts يبدأ التطبيق، وindex.html يحمل وسم app-root الفارغ.',
    'app.ts وapp.html هما أول component: كوده وtemplate الخاص به.',
    'app.config.ts وapp.routes.ts يحملان إعدادات التطبيق وقائمة الصفحات.',
  ];
  protected override readonly recapFirst = [
    'احفظ ملفًا وng serve يحدّث المتصفح نيابة عنك.',
    'الـ template يعرض بيانات من class الـ component، فتغيير البيانات يغيّر الصفحة.',
    'الوجهة التالية: الـ components، اللبنة التي ستبني بها دائمًا.',
  ];

  protected override readonly checkItems = [
    {
      question: 'ماذا يفعل ng serve؟',
      answer: 'يبني تطبيقك، ويشغّل خادمًا محليًا على المنفذ 4200، ويعيد البناء كلما حفظت ملفًا.',
    },
    {
      question: 'أي ملف يبدأ تطبيقك، وأي ملف يحمل الوسم الفارغ الذي يملؤه؟',
      answer: 'main.ts يبدأه. index.html يحمل وسم app-root الفارغ الذي يملؤه أول component.',
    },
    {
      question: 'لماذا يتضمّن المشروع الجديد أدوات كثيرة؟',
      answer: 'حتى يتبع الفريق كله نمطًا واحدًا للـ routing والنماذج وHTTP والاختبارات، وتقضي وقتك على التطبيق.',
    },
  ];
}
