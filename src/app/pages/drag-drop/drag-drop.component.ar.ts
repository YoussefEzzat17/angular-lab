import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList, CdkDropListGroup, moveItemInArray } from '@angular/cdk/drag-drop';
import { ChangeDetectionStrategy, Component } from '@angular/core';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CodeOutputComponent } from '../../shared/code-output.component';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { PredictChallenge, PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';
import { DragDropComponent } from './drag-drop.component';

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
  lessonsAria: 'الدروس بالترتيب',
  lessonsButtonsAria: 'دروس بأزرار',
  announced: 'أُعلن:',
  nothingYet: 'لا شيء بعد',
  moveUp: 'حرّك لأعلى: ',
  moveDown: 'حرّك لأسفل: ',
} as const;

/**
 * Arabic body for Drag and Drop. Logic and demos come from the English component; only copy and the
 * template are overridden. Loaded lazily when the UI language is Arabic.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CdkDrag,
    CdkDragHandle,
    CdkDropList,
    CdkDropListGroup,
    CodeBlockDirective,
    CodeOutputComponent,
    CommonMistakeComponent,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    PageHeaderComponent,
    PredictOutputComponent,
    RecapComponent,
  ],
  styles: `
    .cdk-drag-preview { box-sizing: border-box; border-radius: 0.75rem; box-shadow: 0 8px 24px rgb(0 0 0 / 0.5); }
    .cdk-drag-placeholder { opacity: 0.35; }
    .cdk-drag-animating { transition: transform 200ms cubic-bezier(0, 0, 0.2, 1); }
    .list.cdk-drop-list-dragging .item:not(.cdk-drag-placeholder) { transition: transform 200ms cubic-bezier(0, 0, 0.2, 1); }
    @media (prefers-reduced-motion: reduce) {
      .cdk-drag-animating, .list.cdk-drop-list-dragging .item:not(.cdk-drag-placeholder) { transition-duration: 1ms; }
    }
  `,
  template: `
    <app-lesson-player [topicId]="'drag-drop'" [section]="section()">
      <ng-template appLessonSection="why">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="السحب والإفلات" illustration="drag-drop">
            قوائم يعيد المستخدم ترتيبها، ولوحات تنتقل فيها البطاقات بين الأعمدة: السحب والإفلات يجعلها طبيعية.
            Angular CDK (Component Dev Kit، موجود في هذا المشروع) يتولّى الجزء الصعب، وأنت تحتفظ ببياناتك.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · المشكلة" heading="السحب أصعب مما يبدو">
            <p class="mt-2 text-sm text-stone-400">
              تحريك عنصر بالفأرة يبدو بسيطًا. ثم تحتاج شاشات لمس، تمرير أثناء السحب، نسخة شبح تتبع المؤشّر، فجوة تفتح حيث سيهبط العنصر،
              والنتيجة الصحيحة في بياناتك عند الإفلات. فعل ذلك بنفسك يحتاج كودًا كثيرًا.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="2 · النموذج الذهني" heading="الـ CDK يحرّك الصورة، وأنت تحرّك البيانات">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">cdkDropList</strong> يعلّم حاوية يمكن أن تهبط فيها العناصر.</li>
              <li><strong class="text-stone-100">cdkDrag</strong> يعلّم عنصرًا يمكن التقاطه.</li>
              <li><strong class="text-stone-100">حدث الإفلات</strong> يخبرك بالموضع القديم والجديد. تحدّث مصفوفتك، والصفحة تتبع.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="توقّع" heading="بعد الإفلات، من يحدّث البيانات؟">
            <app-predict-output
              [challenge]="dataChallenge"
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

      <ng-template appLessonSection="list">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="جرّب" heading="أعد ترتيب الدروس">
            <p class="mt-2 text-sm text-stone-400">امسك عنصرًا من مقبضه واسحبه. المصفوفة أدناه تطابق دائمًا ما تراه.</p>
            <app-code-output class="mt-4 block" [code]="reorderCode" caption="moveItemInArray يغيّر المصفوفة، و@for يعيد رسمها بالترتيب الجديد." [codeLabel]="ui.code" [seesLabel]="ui.sees">
              <ul cdkDropList class="list space-y-2" (cdkDropListDropped)="reorder($event)" [attr.aria-label]="ui.lessonsAria">
                @for (item of order(); track item) {
                  <li cdkDrag class="item flex items-center gap-3 rounded-xl border border-stone-700 bg-stone-800 px-3 py-2 text-sm text-stone-100">
                    <span cdkDragHandle class="cursor-grab select-none px-1 text-lg leading-none text-stone-400" aria-hidden="true">⠿</span>
                    {{ item }}
                  </li>
                }
              </ul>
              <p class="mt-3 font-mono text-xs text-gold-300" data-testid="order" dir="ltr">{{ order().join(' › ') }}</p>
            </app-code-output>
          </app-lesson-card>

          <app-common-mistake class="mt-5" title="تغيير الصفحة فقط دون المصفوفة" [wrong]="mistakeDataWrong" [right]="mistakeDataRight" [eyebrow]="ui.mistakeEyebrow" [avoidLabel]="ui.avoid" [doThisLabel]="ui.doThis" [ariaPrefix]="ui.mistakeAria">
            الـ CDK يعرض العنصر حيث هبط، لكن قائمتك ما زالت بالترتيب القديم، فإعادة الرسم التالية تعيده. حدّث المصفوفة دائمًا في معالج الإفلات.
          </app-common-mistake>


          <app-lesson-card class="mt-5" label="عطّل وانسخ" heading="أوقف سحبًا، أو انسخ بدل النقل">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><code class="text-gold-300" dir="ltr">cdkDragDisabled</code> على عنصر توقف التقاطه. و<code class="text-gold-300" dir="ltr">cdkDropListDisabled</code> توقف قائمة كاملة. والأسماء الأخرى غير موجودة.</li>
              <li><code class="text-gold-300" dir="ltr">copyArrayItem()</code> تضع العنصر في المصفوفة الهدف وتترك الأصل. استخدمها حين يجب أن يكرّر الإفلات لا أن ينقل.</li>
              <li><code class="text-gold-300" dir="ltr">moveItemInArray()</code> تضبط الفهارس داخل حدود المصفوفة، فالفهرس بعد النهاية يصبح آخر موضع.</li>
            </ul>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapList" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="lists">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" variant="highlight" label="جرّب" heading="لوحة صغيرة بثلاثة أعمدة">
            <p class="mt-2 text-sm text-stone-400">اسحب بطاقة من عمود إلى آخر. لفّ الأعمدة بـ <code class="text-gold-300" dir="ltr">cdkDropListGroup</code> لربطها كلها.</p>
            <div class="mt-4 grid gap-3 sm:grid-cols-3" cdkDropListGroup>
              @for (col of columns; track col.id) {
                <div class="rounded-xl border border-stone-700 bg-stone-900 p-3">
                  <h3 class="text-xs font-bold tracking-wider text-gold-300">{{ col.label }} · {{ boardOf(col.id).length }}</h3>
                  <ul cdkDropList [cdkDropListData]="boardOf(col.id)" (cdkDropListDropped)="move($event, col.id)" class="list mt-2 min-h-24 space-y-2" [attr.aria-label]="col.label">
                    @for (card of boardOf(col.id); track card) {
                      <li cdkDrag class="item rounded-lg bg-stone-800 px-3 py-2 text-sm text-stone-100">{{ card }}</li>
                    }
                  </ul>
                </div>
              }
            </div>
            <pre class="mt-4" [appCode]="boardCode" dir="ltr"></pre>
          </app-lesson-card>


          <app-lesson-card class="mt-5" label="اربط" heading="مجموعة، أو سمِّ القوائم">
            <p class="mt-2 text-sm text-stone-400">
              <code class="text-gold-300" dir="ltr">cdkDropListGroup</code>
              تربط كل قائمة داخلها بالأخرى، فلا تحتاج
              <code class="text-gold-300" dir="ltr">cdkDropListConnectedTo</code>
              على كل واحدة. ومجموعة حول بعض القوائم فقط تترك الخارجة بلا ربط.
              ومعالجك ما زال ينقل البيانات؛ والمجموعة تقرّر فقط أين يجوز الهبوط.
            </p>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapLists" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
        </section>
      </ng-template>

      <ng-template appLessonSection="a11y">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="المشكلة" heading="السحب يحتاج مؤشّرًا، وليس لدى الجميع واحد">
            <p class="mt-2 text-sm text-stone-400">
              السحب والإفلات صعب أو مستحيل بلوحة مفاتيح أو قارئ شاشة أو جهاز مفتاح. لا تجعله
              <em>الطريقة الوحيدة</em>
              لإعادة الترتيب. قدّم أزرارًا تفعل نفس الشيء، وأعلن النتيجة.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="جرّب" heading="نفس القائمة، بأزرار">
            <ul class="mt-3 space-y-2" [attr.aria-label]="ui.lessonsButtonsAria">
              @for (item of order(); track item; let i = $index; let first = $first; let last = $last) {
                <li class="flex items-center justify-between gap-2 rounded-xl border border-stone-700 bg-stone-800 px-3 py-2 text-sm text-stone-100">
                  {{ item }}
                  <span class="flex gap-1">
                    <button type="button" [disabled]="first" (click)="nudge(i, -1)" [attr.aria-label]="ui.moveUp + item" class="grid h-11 w-11 place-items-center rounded-lg border border-stone-600 hover:bg-stone-700 disabled:opacity-40">↑</button>
                    <button type="button" [disabled]="last" (click)="nudge(i, 1)" [attr.aria-label]="ui.moveDown + item" class="grid h-11 w-11 place-items-center rounded-lg border border-stone-600 hover:bg-stone-700 disabled:opacity-40">↓</button>
                  </span>
                </li>
              }
            </ul>
            <p class="mt-3 text-sm text-stone-300" data-testid="announced">{{ ui.announced }} <strong class="text-gold-300">{{ announced() || ui.nothingYet }}</strong></p>
            <pre class="mt-3" [appCode]="nudgeCode" dir="ltr"></pre>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapA11y" [eyebrow]="ui.remember" [ariaLabel]="ui.recapAria" />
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
export class DragDropArComponent extends DragDropComponent {
  protected readonly ui = UI;

  constructor() {
    super();
    this.order.set(['المكوّنات', 'الربط', 'Signals', 'التوجيه']);
    this.board['todo'] = ['اكتب اختبارات', 'أضف الوضع الداكن'];
    this.board['doing'] = ['أصلح الترويسة'];
    this.board['done'] = ['جهّز المشروع'];
    this.boardState.set({ ...this.board });
  }

  protected override readonly columns: readonly { id: string; label: string }[] = [
    { id: 'todo', label: 'للتنفيذ' },
    { id: 'doing', label: 'جارٍ' },
    { id: 'done', label: 'تم' },
  ];

  protected override nudge(index: number, by: -1 | 1): void {
    const target = index + by;
    const list = this.order();
    if (target < 0 || target >= list.length) return;
    const item = list[index];
    this.order.update((l) => {
      const copy = [...l];
      moveItemInArray(copy, index, target);
      return copy;
    });
    const message = `${item} نُقل إلى الموضع ${target + 1} من ${list.length}`;
    this.announced.set(message);
    void this.announcer.announce(message, 'polite');
  }

  protected override readonly dataChallenge: PredictChallenge = {
    question: 'المستخدم يفلت عنصرًا في مكان جديد. من يغيّر مصفوفتك؟',
    options: [
      { id: 'a', text: 'الـ CDK تلقائيًا' },
      { id: 'b', text: 'معالج الإفلات لديك، بـ moveItemInArray' },
      { id: 'c', text: 'Angular حين يكتشف تغيّر الصفحة' },
      { id: 'd', text: 'المتصفح' },
    ],
    correct: 'b',
    explanation: 'الـ CDK يحرّك الصورة ويبلّغ أين هبط العنصر. أنت تغيّر بياناتك في المعالج، فتبقى البيانات المصدر الوحيد للحقيقة.',
  };

  protected override readonly recapWhy = [
    'الـ CDK يتولّى المؤشّر والمعاينة والفجوة؛ وأنت تتولّى البيانات.',
    'cdkDropList هو الحاوية، cdkDrag هو العنصر.',
    'حدث الإفلات يعطي الموضع القديم والجديد.',
  ];
  protected override readonly recapList = [
    'حدّث مصفوفتك في (cdkDropListDropped) بـ moveItemInArray (والفهارس تُضبط).',
    'cdkDragHandle يحصر السحب بمقبض صغير؛ وcdkDragDisabled توقف عنصرًا.',
    'copyArrayItem تكرّر؛ وmoveItemInArray وtransferArrayItem تنقلان.',
    'صمّم cdk-drag-preview وcdk-drag-placeholder ليطابقا تصميمك.',
  ];
  protected override readonly recapLists = [
    'cdkDropListGroup يربط القوائم داخله (أو استخدم cdkDropListConnectedTo يدويًا).',
    'استخدم transferArrayItem عبر القوائم؛ وmoveItemInArray تعيد ترتيب مصفوفة واحدة فقط.',
    'أعطِ كل قائمة بياناتها بـ cdkDropListData.',
  ];
  protected override readonly recapA11y = [
    'السحب يحتاج مؤشّرًا، فلا تجعله الخيار الوحيد.',
    'قدّم أزرارًا تقوم بنفس التغيير.',
    'أعلن النتيجة لقارئات الشاشة.',
  ];

  protected override readonly checkItems: KnowledgeCheckItem[] = [
    { question: 'ماذا يعلّم cdkDropList وcdkDrag؟', answer: 'cdkDropList يعلّم حاوية يمكن أن تهبط فيها العناصر، وcdkDrag يعلّم عنصرًا يمكن التقاطه.' },
    { question: 'أي مساعد يحرّك عنصرًا داخل مصفوفة واحدة، وأي بين مصفوفتين؟', answer: 'moveItemInArray داخل مصفوفة واحدة، وtransferArrayItem من مصفوفة إلى أخرى.' },
    { question: 'لماذا تضيف أزرارًا بجانب السحب والإفلات؟', answer: 'ليس الجميع يستطيع السحب. الأزرار تتيح لمستخدمي لوحة المفاتيح وقارئات الشاشة إعادة الترتيب أيضًا، ويمكنك إعلان النتيجة.' },
  ];
}
