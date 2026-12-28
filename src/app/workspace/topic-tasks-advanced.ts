import type { TopicId } from '../core/models/learning.models';
import { CARD_AFTER_BINDING, STYLES_LATER, SHOW_IN_APP, has, count, type TopicTask } from './task-kit';

const BASE = {
  'task-card.ts': CARD_AFTER_BINDING,
  'styles.css': STYLES_LATER,
};

const NOTIFIER = `import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Notifier {
  last = signal('');

  show(text: string) {
    this.last.set(text);
  }
}
`;

/** The advanced lessons that need the CDK, locale data, or a pretend server. Each one is a real run in the preview. */
export const ADVANCED_MORE_TASKS: Partial<Record<TopicId, TopicTask>> = {
  'drag-drop': {
    topicId: 'drag-drop',
    lessonSection: 'list',
    nudge: 'Which two CDK building blocks make a container a drop target and an item draggable, and where must the component list them?',
    title: 'Drag tasks between columns',
    intro: 'The board has two columns, and nothing moves. Use the CDK to reorder tasks inside a column and move them between columns, then add buttons so people who cannot use a mouse can reorder too.',
    files: ['board-dnd.ts', 'app.ts'],
    checkpoint: {
      ...BASE,
      'app.ts': SHOW_IN_APP('app-board-dnd', 'BoardDnd', 'board-dnd'),
      'board-dnd.ts': `import { Component } from '@angular/core';

@Component({
  selector: 'app-board-dnd',
  template: \`
    <div class="cols">
      <section class="panel">
        <h2>To do</h2>
        @for (task of todo; track task) {
          <div class="card">{{ task }}</div>
        }
      </section>
      <section class="panel">
        <h2>Done</h2>
        @for (task of done; track task) {
          <div class="card">{{ task }}</div>
        }
      </section>
    </div>
    <p class="hint">Nothing can be dragged yet.</p>
  \`,
})
export class BoardDnd {
  todo = ['Write the first component', 'Learn pipes', 'Add a directive'];
  done = ['Install the CLI'];
}
`,
    },
    checks: [
      { label: 'Import CdkDropList and CdkDrag from @angular/cdk/drag-drop and add them to imports: [ ]', passes: (f) => has(f, 'board-dnd.ts', /from\s*'@angular\/cdk\/drag-drop'/) && has(f, 'board-dnd.ts', /imports\s*:\s*\[[^\]]*\bCdkDropList\b[^\]]*\bCdkDrag\b|imports\s*:\s*\[[^\]]*\bCdkDrag\b[^\]]*\bCdkDropList\b/) },
      { label: 'Make each column a drop list: add cdkDropList and [cdkDropListData] to both <section>s', passes: (f) => count(f, 'board-dnd.ts', /<section[^>]*\bcdkDropList\b/g) >= 2 && count(f, 'board-dnd.ts', /\[cdkDropListData\]\s*=/g) >= 2 },
      { label: 'Make each task draggable: add cdkDrag to the task <div>s', passes: (f) => count(f, 'board-dnd.ts', /<div[^>]*\bcdkDrag\b/g) >= 2 },
      { label: 'Connect the columns: cdkDropListGroup on the wrapper, or [cdkDropListConnectedTo]', passes: (f) => has(f, 'board-dnd.ts', /\bcdkDropListGroup\b|\[cdkDropListConnectedTo\]/) },
      { label: 'Handle the drop: (cdkDropListDropped)="drop($event)" on both columns', passes: (f) => count(f, 'board-dnd.ts', /\(cdkDropListDropped\)\s*=\s*"\s*\w+\(\s*\$event\s*\)"/g) >= 2 },
      { label: 'In drop(), reorder inside a column with moveItemInArray, and move across columns with transferArrayItem', passes: (f) => has(f, 'board-dnd.ts', /moveItemInArray\s*\(/) && has(f, 'board-dnd.ts', /transferArrayItem\s*\(/) && has(f, 'board-dnd.ts', /previousContainer\s*===\s*\w+\.container/) },
      { label: 'Add a Move up button to each To do task so the list works without a mouse', passes: (f) => has(f, 'board-dnd.ts', /<button[^>]*\(click\)\s*=\s*"[^"]*"[^>]*>[^<]*(Move up|↑)/i) || has(f, 'board-dnd.ts', /<button[^>]*aria-label\s*=\s*"Move[^"]*"[^>]*\(click\)/i) },
    ],
    hint: 'drop(event: CdkDragDrop<string[]>) gets the list the item came from (event.previousContainer.data) and the list it landed in (event.container.data). Same list: moveItemInArray(event.container.data, event.previousIndex, event.currentIndex). Different lists: transferArrayItem(event.previousContainer.data, event.container.data, event.previousIndex, event.currentIndex). A button can call moveItemInArray(list, index, index - 1) with the loop index from @for (... ; track task; let i = $index).',
    solution: {
      'board-dnd.ts': `import { CdkDrag, CdkDragDrop, CdkDropList, CdkDropListGroup, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { Component } from '@angular/core';

@Component({
  selector: 'app-board-dnd',
  imports: [CdkDropListGroup, CdkDropList, CdkDrag],
  template: \`
    <div class="cols" cdkDropListGroup>
      <section class="panel" cdkDropList [cdkDropListData]="todo" (cdkDropListDropped)="drop(\$event)">
        <h2>To do</h2>
        @for (task of todo; track task; let i = \$index) {
          <div class="card" cdkDrag>
            {{ task }}
            <button type="button" aria-label="Move up" (click)="moveUp(i)">↑</button>
          </div>
        }
      </section>
      <section class="panel" cdkDropList [cdkDropListData]="done" (cdkDropListDropped)="drop(\$event)">
        <h2>Done</h2>
        @for (task of done; track task) {
          <div class="card" cdkDrag>{{ task }}</div>
        }
      </section>
    </div>
    <p class="hint">Drag a task, or use the arrow.</p>
  \`,
})
export class BoardDnd {
  todo = ['Write the first component', 'Learn pipes', 'Add a directive'];
  done = ['Install the CLI'];

  drop(event: CdkDragDrop<string[]>) {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(event.previousContainer.data, event.container.data, event.previousIndex, event.currentIndex);
    }
  }

  moveUp(index: number) {
    if (index > 0) moveItemInArray(this.todo, index, index - 1);
  }
}
`,
    },
  },

  i18n: {
    topicId: 'i18n',
    lessonSection: 'formats',
    nudge: 'Why does the date pipe not know German by default, and what must be registered before it can use it?',
    title: 'Show the board in three locales',
    intro: 'A date, a price and a count look different to every reader. The card below shows them one way only. Register German and Arabic, show each value in the chosen locale, pick the right plural, and switch the page direction for right-to-left text.',
    files: ['localized.ts', 'app.ts'],
    checkpoint: {
      ...BASE,
      'app.ts': SHOW_IN_APP('app-localized', 'Localized', 'localized'),
      'localized.ts': `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-localized',
  template: \`
    <div class="row">
      <button type="button" (click)="locale.set('en-US')">English</button>
      <button type="button" (click)="locale.set('de')">Deutsch</button>
      <button type="button" (click)="locale.set('ar')">العربية</button>
    </div>
    <div>
      <div class="card">Due: {{ due.toDateString() }}</div>
      <div class="card">Price: {{ price }}</div>
      <div class="card">{{ count }} tasks</div>
    </div>
  \`,
})
export class Localized {
  locale = signal('en-US');
  due = new Date(2026, 0, 15);
  price = 1234.5;
  count = 3;
}
`,
    },
    checks: [
      { label: 'Register the locale data for German and Arabic: registerLocaleData(localeDe), registerLocaleData(localeAr)', passes: (f) => count(f, 'localized.ts', /registerLocaleData\s*\(\s*\w+\s*\)/g) >= 2 && has(f, 'localized.ts', /from\s*'@angular\/common\/locales\/de'/) && has(f, 'localized.ts', /from\s*'@angular\/common\/locales\/ar'/) },
      { label: 'Show the due date with the date pipe and the chosen locale: {{ due | date: "longDate" : undefined : locale() }}', passes: (f) => has(f, 'localized.ts', /\|\s*date\s*:[^|}]*locale\(\)/) },
      { label: 'Show the price with the currency pipe in euros, with the chosen locale', passes: (f) => has(f, 'localized.ts', /\|\s*currency\s*:\s*['"]EUR['"][^|}]*locale\(\)/) },
      { label: 'Pick the right plural: [ngPlural]="count" with ngPluralCase for =0, =1 and other', passes: (f) => has(f, 'localized.ts', /\[ngPlural\]\s*=/) && has(f, 'localized.ts', /ngPluralCase\s*=\s*"=1"/) && has(f, 'localized.ts', /ngPluralCase\s*=\s*"other"/) },
      { label: 'Set the direction and language of the content: [attr.dir] and [attr.lang]', passes: (f) => has(f, 'localized.ts', /\[attr\.dir\]\s*=/) && has(f, 'localized.ts', /\[attr\.lang\]\s*=/) },
      { label: 'Import DatePipe, CurrencyPipe, NgPlural and NgPluralCase in the component imports: [ ]', passes: (f) => ['DatePipe', 'CurrencyPipe', 'NgPlural', 'NgPluralCase'].every((name) => has(f, 'localized.ts', new RegExp(`imports\\s*:\\s*\\[[^\\]]*\\b${name}\\b`))) },
    ],
    hint: 'The date pipe takes (format, timezone, locale) and the currency pipe takes (code, display, digits, locale), so pass undefined or a value for the ones in between:  due | date: "longDate" : undefined : locale().  A computed(() => locale() === "ar" ? "rtl" : "ltr") gives the direction. A locale must be registered before a pipe can use it, and the import comes from @angular/common/locales/de (default export).',
    solution: {
      'localized.ts': `import { CurrencyPipe, DatePipe, NgPlural, NgPluralCase, registerLocaleData } from '@angular/common';
import localeAr from '@angular/common/locales/ar';
import localeDe from '@angular/common/locales/de';
import { Component, computed, signal } from '@angular/core';

registerLocaleData(localeDe);
registerLocaleData(localeAr);

@Component({
  selector: 'app-localized',
  imports: [DatePipe, CurrencyPipe, NgPlural, NgPluralCase],
  template: \`
    <div class="row">
      <button type="button" (click)="locale.set('en-US')">English</button>
      <button type="button" (click)="locale.set('de')">Deutsch</button>
      <button type="button" (click)="locale.set('ar')">العربية</button>
    </div>
    <div [attr.dir]="dir()" [attr.lang]="locale()">
      <div class="card">Due: {{ due | date: 'longDate' : undefined : locale() }}</div>
      <div class="card">Price: {{ price | currency: 'EUR' : 'symbol' : '1.2-2' : locale() }}</div>
      <div class="card" [ngPlural]="count">
        <ng-template ngPluralCase="=0">No tasks</ng-template>
        <ng-template ngPluralCase="=1">One task</ng-template>
        <ng-template ngPluralCase="other">{{ count }} tasks</ng-template>
      </div>
    </div>
  \`,
})
export class Localized {
  locale = signal('en-US');
  dir = computed(() => (this.locale() === 'ar' ? 'rtl' : 'ltr'));
  due = new Date(2026, 0, 15);
  price = 1234.5;
  count = 3;
}
`,
    },
  },

  devtools: {
    topicId: 'devtools',
    lessonSection: 'style',
    nudge: 'How does the style guide ask a class to receive a service, instead of listing it as a constructor parameter?',
    title: 'Bring a card up to the style guide',
    intro: 'This card works, but it is written the old way. Rewrite it the way the Angular style guide recommends today, without changing what it does: the preview must look and behave exactly the same before and after.',
    files: ['messy-card.ts', 'app.ts'],
    checkpoint: {
      ...BASE,
      'notifier.ts': NOTIFIER,
      'app.ts': `import { Component, signal } from '@angular/core';
import { MessyCard } from './messy-card';

@Component({
  selector: 'app-root',
  imports: [MessyCard],
  template: \`
    <h1>{{ title }}</h1>
    <p class="hint">{{ finished() }} toggles so far</p>
    <app-messy-card [title]="'Write the first component'" [tags]="['angular', 'basics']" (toggled)="onToggled()" />
  \`,
})
export class App {
  title = 'Task Board';
  finished = signal(0);

  onToggled() {
    this.finished.update((n) => n + 1);
  }
}
`,
      'messy-card.ts': `import { NgClass, NgFor, NgIf } from '@angular/common';
import { Component, EventEmitter, HostBinding, HostListener, Input, Output } from '@angular/core';
import { Notifier } from './notifier';

@Component({
  selector: 'app-messy-card',
  imports: [NgIf, NgFor, NgClass],
  template: \`
    <div class="card" [ngClass]="{ done: done }">
      <span *ngIf="title">{{ title }}</span>
      <span class="badge" *ngFor="let tag of tags">{{ tag }}</span>
      <button type="button" (click)="toggle()">{{ done ? 'Undo' : 'Done' }}</button>
    </div>
    <p class="hint">{{ notifier.last() }}</p>
  \`,
})
export class MessyCard {
  @Input() title = '';
  @Input() tags: string[] = [];
  @Output() toggled = new EventEmitter<boolean>();
  @HostBinding('class.is-done') done = false;

  constructor(public notifier: Notifier) {}

  @HostListener('mouseenter') onEnter() {
    this.notifier.show('Hovering the card');
  }

  toggle() {
    this.done = !this.done;
    this.toggled.emit(this.done);
  }
}
`,
    },
    checks: [
      { label: 'Get services with inject() instead of a constructor parameter', passes: (f) => has(f, 'messy-card.ts', /\binject\s*\(\s*Notifier\s*\)/) && !/constructor\s*\([^)]*\bNotifier\b/.test(f['messy-card.ts'] ?? '') },
      { label: 'Use input() and output() instead of @Input() and @Output()', passes: (f) => has(f, 'messy-card.ts', /=\s*input\s*(\.required)?\s*(<[^>]*>)?\s*\(/) && has(f, 'messy-card.ts', /=\s*output\s*(<[^>]*>)?\s*\(/) && !/@(Input|Output)\s*\(/.test(f['messy-card.ts'] ?? '') },
      { label: 'Use the host property instead of @HostBinding and @HostListener', passes: (f) => has(f, 'messy-card.ts', /\bhost\s*:\s*\{/) && !/@(HostBinding|HostListener)\s*\(/.test(f['messy-card.ts'] ?? '') },
      { label: 'Use @if and @for in the template instead of *ngIf and *ngFor', passes: (f) => has(f, 'messy-card.ts', /@if\s*\(/) && has(f, 'messy-card.ts', /@for\s*\(/) && !/\*ng(If|For)\b/.test(f['messy-card.ts'] ?? '') },
      { label: 'Use a class binding instead of ngClass: [class.done]="done()"', passes: (f) => has(f, 'messy-card.ts', /\[class\.done\]\s*=/) && !/\bngClass\b|NgClass/.test(f['messy-card.ts'] ?? '') },
      { label: 'Mark inputs, outputs and injected services readonly', passes: (f) => has(f, 'messy-card.ts', /\breadonly\s+title\s*=\s*input/) && has(f, 'messy-card.ts', /\breadonly\s+toggled\s*=\s*output/) },
    ],
    hint: 'The same card, new style: title = input("") and tags = input<string[]>([]) are read as title() and tags(). The done flag becomes a signal, so the host entry is  "[class.is-done]": "done()"  and the hover is  "(mouseenter)": "onEnter()".  @for needs a track:  @for (tag of tags(); track tag).  The app.ts that uses the card does not change.',
    solution: {
      'messy-card.ts': `import { Component, inject, input, output, signal } from '@angular/core';
import { Notifier } from './notifier';

@Component({
  selector: 'app-messy-card',
  host: {
    '[class.is-done]': 'done()',
    '(mouseenter)': 'onEnter()',
  },
  template: \`
    <div class="card" [class.done]="done()">
      @if (title()) {
        <span>{{ title() }}</span>
      }
      @for (tag of tags(); track tag) {
        <span class="badge">{{ tag }}</span>
      }
      <button type="button" (click)="toggle()">{{ done() ? 'Undo' : 'Done' }}</button>
    </div>
    <p class="hint">{{ notifier.last() }}</p>
  \`,
})
export class MessyCard {
  readonly title = input('');
  readonly tags = input<string[]>([]);
  readonly toggled = output<boolean>();

  protected readonly notifier = inject(Notifier);
  protected readonly done = signal(false);

  onEnter() {
    this.notifier.show('Hovering the card');
  }

  toggle() {
    this.done.update((value) => !value);
    this.toggled.emit(this.done());
  }
}
`,
    },
  },

  ssr: {
    topicId: 'ssr',
    lessonSection: 'browser-only',
    nudge: 'Which hook runs only in the browser after the page has rendered, and what do you import to use it?',
    title: 'Make the page server-safe',
    intro: 'On a server there is no window and no navigator, so code that reads them while a component is created crashes the page. The preview pretends to be a server (see server-sim.ts and the SIMULATE_SERVER switch in main.ts), so the card below starts with an error in the console. Move the browser-only reads to where they only run in a browser, and show a placeholder until they are known.',
    files: ['viewport-info.ts', 'main.ts', 'app.ts'],
    checkpoint: {
      ...BASE,
      'app.ts': SHOW_IN_APP('app-viewport-info', 'ViewportInfo', 'viewport-info'),
      'server-sim.ts': `import { PLATFORM_ID } from '@angular/core';

/** Pretends this code runs on a server: reading the browser's window, navigator or media queries throws. */
export function simulateServer() {
  for (const name of ['innerWidth', 'navigator', 'matchMedia']) {
    Object.defineProperty(window, name, {
      configurable: true,
      get() {
        throw new ReferenceError(name + ' is not defined: on a server there is no browser window');
      },
    });
  }
}

export const SERVER_PROVIDERS = [{ provide: PLATFORM_ID, useValue: 'server' }];
`,
      'main.ts': `import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';
import { SERVER_PROVIDERS, simulateServer } from './server-sim';

// The preview pretends to be a server so you can see what breaks there. Set this to false to run as a normal browser app.
const SIMULATE_SERVER = true;

if (SIMULATE_SERVER) simulateServer();

bootstrapApplication(App, { providers: SIMULATE_SERVER ? SERVER_PROVIDERS : [] }).catch((error) => console.error(error));
`,
      'viewport-info.ts': `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-viewport-info',
  template: \`
    <div class="card">Window width: {{ width() }}px</div>
    <div class="card">Language: {{ language() }}</div>
    <div class="card">Dark mode: {{ dark() ? 'on' : 'off' }}</div>
  \`,
})
export class ViewportInfo {
  width = signal(window.innerWidth);
  language = signal(navigator.language);
  dark = signal(matchMedia('(prefers-color-scheme: dark)').matches);
}
`,
    },
    checks: [
      { label: 'In viewport-info.ts, import afterNextRender from @angular/core', passes: (f) => has(f, 'viewport-info.ts', /import\s*\{[^}]*\bafterNextRender\b[^}]*\}\s*from\s*'@angular\/core'/) },
      {
        label: 'Read window.innerWidth only inside afterNextRender(() => { ... })',
        passes: (f) => {
          const src = f['viewport-info.ts'] ?? '';
          const hook = src.indexOf('afterNextRender(');
          return hook >= 0 && src.indexOf('window.innerWidth') > hook;
        },
      },
      {
        label: 'Read navigator.language only inside it too',
        passes: (f) => {
          const src = f['viewport-info.ts'] ?? '';
          const hook = src.indexOf('afterNextRender(');
          return hook >= 0 && src.indexOf('navigator.language') > hook;
        },
      },
      {
        label: 'And matchMedia(...) too',
        passes: (f) => {
          const src = f['viewport-info.ts'] ?? '';
          const hook = src.indexOf('afterNextRender(');
          return hook >= 0 && src.indexOf('matchMedia(') > hook;
        },
      },
      { label: 'Start with values that exist on a server, like signal<number | null>(null)', passes: (f) => has(f, 'viewport-info.ts', /signal\s*<[^>]*null[^>]*>\s*\(\s*null\s*\)/) },
      { label: 'Show a placeholder until the browser values are known: @if (...) { ... } @else { ... }', passes: (f) => has(f, 'viewport-info.ts', /@if\s*\(/) && has(f, 'viewport-info.ts', /\}\s*@else\s*\{/) },
    ],
    hint: 'afterNextRender(() => { ... }) runs once, in the browser, after the first render, and never on a server. Put the three reads in it and write the results into signals that start as null. Until then the template can show "Measuring in the browser…". To see the real values, set SIMULATE_SERVER to false in main.ts and press Run.',
    solution: {
      'viewport-info.ts': `import { afterNextRender, Component, signal } from '@angular/core';

@Component({
  selector: 'app-viewport-info',
  template: \`
    @if (width() !== null) {
      <div class="card">Window width: {{ width() }}px</div>
      <div class="card">Language: {{ language() }}</div>
      <div class="card">Dark mode: {{ dark() ? 'on' : 'off' }}</div>
    } @else {
      <p class="hint">Measuring in the browser…</p>
    }
  \`,
})
export class ViewportInfo {
  width = signal<number | null>(null);
  language = signal('');
  dark = signal(false);

  constructor() {
    afterNextRender(() => {
      this.width.set(window.innerWidth);
      this.language.set(navigator.language);
      this.dark.set(matchMedia('(prefers-color-scheme: dark)').matches);
    });
  }
}
`,
    },
  },

  testing: {
    topicId: 'testing',
    lessonSection: 'anatomy',
    nudge: 'How do you group related tests under one name, and how do you name each single test?',
    title: 'Test the card and find the bug',
    mode: 'tests',
    intro: 'Write tests for the pricing helpers and for the task card, then press Run tests. One of your tests will fail because pricing.ts has a bug. Read the failure message, find the line, and fix the code until every test passes.',
    files: ['pricing.spec.ts', 'task-card.spec.ts', 'pricing.ts'],
    checkpoint: {
      ...BASE,
      'pricing.ts': `/** The price of a line: price times quantity. */
export function totalOf(price: number, quantity: number): number {
  return price * quantity;
}

/** The total after a discount given in percent: 10 means 10% off. */
export function withDiscount(total: number, percent: number): number {
  return total - percent;
}
`,
      'pricing.spec.ts': `import { totalOf, withDiscount } from './pricing';

// TODO: say what totalOf and withDiscount should do, one test each.
`,
      'task-card.spec.ts': `import { TestBed } from '@angular/core/testing';
import { TaskCard } from './task-card';

// TODO: check that the card shows its title, and that the Done button marks it as done.
`,
    },
    checks: [
      { label: 'In pricing.spec.ts, group tests with describe("...", () => { ... }) and write each one with it("...", () => { ... })', passes: (f) => has(f, 'pricing.spec.ts', /\bdescribe\s*\(/) && has(f, 'pricing.spec.ts', /\bit\s*\(/) },
      { label: 'Test totalOf: expect(totalOf(10, 3)).toBe(30)', passes: (f) => has(f, 'pricing.spec.ts', /expect\s*\(\s*totalOf\s*\(\s*10\s*,\s*3\s*\)\s*\)\s*\.toBe\s*\(\s*30\s*\)/) },
      { label: 'Test withDiscount: expect(withDiscount(50, 10)).toBe(45)', passes: (f) => has(f, 'pricing.spec.ts', /expect\s*\(\s*withDiscount\s*\(\s*50\s*,\s*10\s*\)\s*\)\s*\.(toBe|toBeCloseTo)\s*\(\s*45/) },
      { label: 'In task-card.spec.ts, create the component the way Angular does: TestBed.createComponent(TaskCard)', passes: (f) => has(f, 'task-card.spec.ts', /TestBed\.createComponent\s*\(\s*TaskCard\s*\)/) },
      { label: 'Render it with fixture.detectChanges(), and again after the click', passes: (f) => count(f, 'task-card.spec.ts', /fixture\.detectChanges\s*\(\s*\)/g) >= 2 },
      { label: 'Click the button: fixture.nativeElement.querySelector("button").click()', passes: (f) => has(f, 'task-card.spec.ts', /querySelector\s*\(\s*['"]button['"]\s*\)\s*[!?]?\.click\s*\(/) },
      { label: 'Check the page with expect(fixture.nativeElement...).toContain(...) or .toBeTrue()', passes: (f) => has(f, 'task-card.spec.ts', /expect\s*\([^;]*nativeElement[^;]*\)\s*\.\s*(toContain|toBe|toBeTrue|toEqual)\s*\(/) },
      { label: 'Fix the bug in pricing.ts: withDiscount must take a percentage of the total off', passes: (f) => has(f, 'pricing.ts', /percent\s*\/\s*100|100\s*-\s*percent/) },
    ],
    hint: 'A test has three parts: arrange, act, assert. Run the pricing test first and read the failure: it says what was expected and what the function returned, which points at the line. 10% off 50 is 45, not 40, so withDiscount has to compute total * (1 - percent / 100). For the card: create it, call detectChanges() so Angular draws it, click the button, call detectChanges() again, then read fixture.nativeElement.',
    solution: {
      'pricing.ts': `/** The price of a line: price times quantity. */
export function totalOf(price: number, quantity: number): number {
  return price * quantity;
}

/** The total after a discount given in percent: 10 means 10% off. */
export function withDiscount(total: number, percent: number): number {
  return total * (1 - percent / 100);
}
`,
      'pricing.spec.ts': `import { totalOf, withDiscount } from './pricing';

describe('pricing', () => {
  it('multiplies the price by the quantity', () => {
    expect(totalOf(10, 3)).toBe(30);
  });

  it('takes the discount off the total', () => {
    expect(withDiscount(50, 10)).toBe(45);
  });
});
`,
      'task-card.spec.ts': `import { TestBed } from '@angular/core/testing';
import { TaskCard } from './task-card';

describe('TaskCard', () => {
  it('shows the title', () => {
    const fixture = TestBed.createComponent(TaskCard);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Write the first component');
  });

  it('marks the card as done when the button is clicked', () => {
    const fixture = TestBed.createComponent(TaskCard);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.card').classList.contains('done')).toBeTrue();
  });
});
`,
    },
  },

  deploy: {
    topicId: 'deploy',
    lessonSection: 'config',
    nudge: 'Which file does the production build use for its settings, and where should the address in it point?',
    title: 'Keep the settings out of the code',
    intro: 'The card below shows where the app sends its requests, and it has the development address written into the code. That works on your machine and breaks the day you deploy. Move the values into the two environment files, and read them from there. ng build uses environment.ts and ng serve uses environment.development.ts; the preview cannot swap files for you, so it imports environment.ts. Change that import to ./environment.development to see the other values.',
    files: ['api-status.ts', 'environment.ts', 'environment.development.ts'],
    checkpoint: {
      ...BASE,
      'app.ts': SHOW_IN_APP('app-api-status', 'ApiStatus', 'api-status'),
      'environment.ts': `// The values for a production build (ng build).
export const environment = {};
`,
      'environment.development.ts': `// The values for ng serve, on your own machine.
export const environment = {};
`,
      'api-status.ts': `import { Component } from '@angular/core';

@Component({
  selector: 'app-api-status',
  template: \`
    <div class="card">API address: {{ apiUrl }}</div>
    <div class="card">Mode: {{ mode }}</div>
  \`,
})
export class ApiStatus {
  apiUrl = 'http://localhost:3000/api';
  mode = 'development';
}
`,
    },
    checks: [
      { label: 'In environment.ts, set production: true and an apiUrl that is not localhost, such as "/api"', passes: (f) => has(f, 'environment.ts', /production\s*:\s*true/) && has(f, 'environment.ts', /apiUrl\s*:\s*['"`](?!https?:\/\/localhost)[^'"`]+['"`]/) },
      { label: 'In environment.development.ts, set production: false and an apiUrl on localhost', passes: (f) => has(f, 'environment.development.ts', /production\s*:\s*false/) && has(f, 'environment.development.ts', /apiUrl\s*:\s*['"`]https?:\/\/localhost/) },
      { label: 'In api-status.ts, import environment from ./environment', passes: (f) => has(f, 'api-status.ts', /import\s*\{\s*environment\s*\}\s*from\s*['"]\.\/environment(\.development)?['"]/) },
      { label: 'Read environment.apiUrl instead of the address written in the code', passes: (f) => has(f, 'api-status.ts', /environment\.apiUrl/) },
      { label: 'Show the mode from environment.production', passes: (f) => has(f, 'api-status.ts', /environment\.production/) },
      { label: 'Remove the hard-coded localhost address from api-status.ts', passes: (f) => !has(f, 'api-status.ts', /localhost/) },
    ],
    hint: 'Each environment file exports one object: export const environment = { production: true, apiUrl: "/api" }; and the development file has production: false and apiUrl: "http://localhost:3000/api". In the component, import { environment } from "./environment" and expose it, for example apiUrl = environment.apiUrl; and mode = environment.production ? "production" : "development";. The component file then has no address of its own.',
    solution: {
      'environment.ts': `export const environment = {
  production: true,
  apiUrl: '/api',
};
`,
      'environment.development.ts': `export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
};
`,
      'api-status.ts': `import { Component } from '@angular/core';
import { environment } from './environment';

@Component({
  selector: 'app-api-status',
  template: \`
    <div class="card">API address: {{ apiUrl }}</div>
    <div class="card">Mode: {{ mode }}</div>
  \`,
})
export class ApiStatus {
  apiUrl = environment.apiUrl;
  mode = environment.production ? 'production' : 'development';
}
`,
    },
  },

  migration: {
    topicId: 'migration',
    lessonSection: 'zoneless',
    nudge: 'Without zone.js, what tells Angular that a value changed so the screen is drawn again?',
    title: 'Make an old component work without zone.js',
    intro: 'This order card was written for an older Angular app that used zone.js. Press Refresh: it says "Loading…" and never moves on. The preview, like a new Angular app, runs without zone.js, so nothing redraws the screen when the pretend server answers. Move the card to modern Angular: signals for what changes, input() and computed() instead of @Input() and ngOnChanges, inject() and @if. Then Refresh works.',
    files: ['order-status.ts', 'order-api.ts', 'app.ts'],
    checkpoint: {
      ...BASE,
      'order-api.ts': `import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class OrderApi {
  /** Pretends to ask a server: it answers after a short wait. */
  fetchStatus(id: number, done: (status: string) => void) {
    setTimeout(() => done(id % 2 ? 'Shipped' : 'Packed'), 600);
  }
}
`,
      'app.ts': `import { Component } from '@angular/core';
import { OrderStatus } from './order-status';

@Component({
  selector: 'app-root',
  imports: [OrderStatus],
  template: \`
    <h1>{{ title }}</h1>
    <app-order-status [orderId]="41" />
    <app-order-status [orderId]="42" />
  \`,
})
export class App {
  title = 'Orders';
}
`,
      'order-status.ts': `import { NgIf } from '@angular/common';
import { Component, Input, OnChanges } from '@angular/core';
import { OrderApi } from './order-api';

@Component({
  selector: 'app-order-status',
  imports: [NgIf],
  template: \`
    <div class="card">
      <strong>{{ label }}</strong>
      <span *ngIf="loading"> Loading…</span>
      <span *ngIf="!loading && status"> {{ status }}</span>
      <button type="button" (click)="refresh()">Refresh</button>
    </div>
  \`,
})
export class OrderStatus implements OnChanges {
  @Input() orderId = 0;
  label = '';
  loading = false;
  status = '';

  constructor(private api: OrderApi) {}

  ngOnChanges() {
    this.label = 'Order #' + this.orderId;
  }

  refresh() {
    this.loading = true;
    this.api.fetchStatus(this.orderId, (status) => {
      // Without zone.js, nothing tells Angular that these two fields changed.
      this.loading = false;
      this.status = status;
    });
  }
}
`,
    },
    checks: [
      { label: 'Hold loading and status in signals: loading = signal(false) and status = signal(\'\')', passes: (f) => has(f, 'order-status.ts', /\bloading\s*=\s*signal\s*(<[^>]*>)?\s*\(/) && has(f, 'order-status.ts', /\bstatus\s*=\s*signal\s*(<[^>]*>)?\s*\(/) },
      { label: 'Change them with .set() inside the callback, never with this.status = ...', passes: (f) => has(f, 'order-status.ts', /this\.(loading|status)\.set\s*\(/) && !has(f, 'order-status.ts', /this\.(loading|status)\s*=[^=]/) },
      { label: 'Use input() instead of @Input(): orderId = input(0)', passes: (f) => has(f, 'order-status.ts', /\borderId\s*=\s*input\s*(\.required)?\s*(<[^>]*>)?\s*\(/) && !has(f, 'order-status.ts', /@Input\s*\(/) },
      { label: 'Replace ngOnChanges with a computed() label', passes: (f) => has(f, 'order-status.ts', /\blabel\s*=\s*computed\s*\(/) && !has(f, 'order-status.ts', /ngOnChanges|OnChanges/) },
      { label: 'Get the OrderApi with inject() instead of a constructor parameter', passes: (f) => has(f, 'order-status.ts', /\binject\s*\(\s*OrderApi\s*\)/) && !has(f, 'order-status.ts', /constructor\s*\([^)]*OrderApi/) },
      { label: 'Use @if in the template instead of *ngIf, and drop NgIf from the imports', passes: (f) => has(f, 'order-status.ts', /@if\s*\(/) && !has(f, 'order-status.ts', /\*ngIf|NgIf/) },
    ],
    hint: 'Start with the fields:  loading = signal(false);  status = signal(\'\');  and in the callback  this.loading.set(false); this.status.set(status);.  The input becomes  orderId = input(0),  read as this.orderId(), and the label is worked out from it:  label = computed(() => \'Order #\' + this.orderId()).  Get the service with  private readonly api = inject(OrderApi).  In the template, call the signals:  {{ label() }},  and swap *ngIf for  @if (loading()) { ... } @else if (status()) { ... }.',
    solution: {
      'order-status.ts': `import { Component, computed, inject, input, signal } from '@angular/core';
import { OrderApi } from './order-api';

@Component({
  selector: 'app-order-status',
  template: \`
    <div class="card">
      <strong>{{ label() }}</strong>
      @if (loading()) {
        <span> Loading…</span>
      } @else if (status()) {
        <span> {{ status() }}</span>
      }
      <button type="button" (click)="refresh()">Refresh</button>
    </div>
  \`,
})
export class OrderStatus {
  private readonly api = inject(OrderApi);

  readonly orderId = input(0);
  readonly label = computed(() => 'Order #' + this.orderId());
  readonly loading = signal(false);
  readonly status = signal('');

  refresh() {
    this.loading.set(true);
    this.api.fetchStatus(this.orderId(), (status) => {
      this.loading.set(false);
      this.status.set(status);
    });
  }
}
`,
    },
  },
};
