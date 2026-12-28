import type { TopicId } from '../core/models/learning.models';
import { CARD_AFTER_BINDING, MAIN_PLAIN, STYLES_LATER, SHOW_IN_APP, has, type TopicTask } from './task-kit';

const BASE = {
  'task-card.ts': CARD_AFTER_BINDING,
  'styles.css': STYLES_LATER,
};

/** Quality lessons (accessibility, security, error handling, animations) and the advanced one that can run in the preview. */
export const QUALITY_TASKS: Partial<Record<TopicId, TopicTask>> = {
  accessibility: {
    topicId: 'accessibility',
    lessonSection: 'semantic',
    nudge: 'Which element does the browser already treat as clickable and reachable by keyboard, so a div does not have to pretend?',
    title: 'Make the board usable without a mouse',
    intro: 'The board below only works for people who can click with a mouse and see the screen. Use real buttons, give the icon-only button a name, label the input, and announce changes to screen readers.',
    files: ['a11y-board.ts', 'app.ts'],
    checkpoint: {
      ...BASE,
      'app.ts': SHOW_IN_APP('app-a11y-board', 'A11yBoard', 'a11y-board'),
      'a11y-board.ts': `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-a11y-board',
  template: \`
    <div class="card" (click)="toggle()">{{ done() ? 'Done:' : 'To do:' }} Write the first component</div>
    <div class="card" (click)="remove()">✕</div>
    <input type="text" placeholder="New task" />
    <p class="hint">{{ message() }}</p>
  \`,
})
export class A11yBoard {
  done = signal(false);
  message = signal('');

  toggle() {
    this.done.update((value) => !value);
    this.message.set(this.done() ? 'Task marked as done' : 'Task marked as to do');
  }

  remove() {
    this.message.set('Task removed');
  }
}
`,
    },
    checks: [
      { label: 'Use real <button> elements for everything that can be clicked, not <div (click)>', passes: (f) => has(f, 'a11y-board.ts', /<button[^>]*\(click\)/) && !/<div[^>]*\(click\)/.test(f['a11y-board.ts'] ?? '') },
      { label: 'Give the icon-only button a name: aria-label="Remove the task"', passes: (f) => has(f, 'a11y-board.ts', /<button[^>]*\baria-label\s*=\s*"[^"]+"/) },
      { label: 'Say what the task toggle is: [attr.aria-pressed]="done()"', passes: (f) => has(f, 'a11y-board.ts', /\[attr\.aria-pressed\]\s*=/) },
      { label: 'Give the input a real label (a <label> around it, or with for="id")', passes: (f) => has(f, 'a11y-board.ts', /<label[^>]*>[^<]*<input/) || (has(f, 'a11y-board.ts', /<label[^>]*\bfor\s*=\s*"\w+"/) && has(f, 'a11y-board.ts', /<input[^>]*\bid\s*=\s*"\w+"/)) },
      { label: 'Announce the message to screen readers: aria-live="polite" on its <p>', passes: (f) => has(f, 'a11y-board.ts', /aria-live\s*=\s*"(polite|assertive)"/) },
    ],
    hint: 'A <button type="button"> is focusable and works with Enter and Space for free; a <div> does neither. An element with only an icon needs aria-label so a screen reader has something to say. A placeholder is not a label: it disappears when you type. aria-live makes the browser read out changes to that element.',
    solution: {
      'a11y-board.ts': `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-a11y-board',
  template: \`
    <button type="button" class="card" [attr.aria-pressed]="done()" (click)="toggle()">
      {{ done() ? 'Done:' : 'To do:' }} Write the first component
    </button>
    <button type="button" class="card" aria-label="Remove the task" (click)="remove()">✕</button>
    <label class="field">New task <input type="text" /></label>
    <p class="hint" aria-live="polite">{{ message() }}</p>
  \`,
})
export class A11yBoard {
  done = signal(false);
  message = signal('');

  toggle() {
    this.done.update((value) => !value);
    this.message.set(this.done() ? 'Task marked as done' : 'Task marked as to do');
  }

  remove() {
    this.message.set('Task removed');
  }
}
`,
    },
  },

  security: {
    topicId: 'security',
    lessonSection: 'bypass',
    nudge: 'What protection that Angular normally gives you for free did the bypass call switch off?',
    title: 'Close the script hole',
    intro: 'The comment below comes from a user, and it contains a hidden attack: an image whose onerror runs code. The component switches Angular\'s protection off with bypassSecurityTrustHtml, so the attack works (the preview sets window.pwned). Turn the protection back on and show the comment safely.',
    files: ['comments.ts', 'app.ts'],
    checkpoint: {
      ...BASE,
      'app.ts': SHOW_IN_APP('app-comments', 'Comments', 'comments'),
      'comments.ts': `import { Component, inject } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'app-comments',
  template: \`
    <div class="card" [innerHTML]="html"></div>
  \`,
})
export class Comments {
  private sanitizer = inject(DomSanitizer);
  raw = '<b>Nice board!</b> <img src="x" onerror="window.pwned = true">';
  html = this.sanitizer.bypassSecurityTrustHtml(this.raw);
}
`,
    },
    checks: [
      { label: 'Stop bypassing Angular: remove the bypassSecurityTrustHtml call', passes: (f) => has(f, 'comments.ts', /class\s+Comments\b/) && !/bypassSecurityTrust/.test(f['comments.ts'] ?? '') },
      { label: 'Remove the DomSanitizer you no longer use (the import and the field)', passes: (f) => has(f, 'comments.ts', /class\s+Comments\b/) && !/DomSanitizer/.test(f['comments.ts'] ?? '') },
      { label: 'Bind the raw text with [innerHTML]="raw": Angular removes the dangerous parts', passes: (f) => has(f, 'comments.ts', /\[innerHTML\]\s*=\s*"\s*raw\s*"/) },
      { label: 'Also show the comment as plain text with {{ raw }}, which never runs any code', passes: (f) => has(f, 'comments.ts', /\{\{\s*raw\s*\}\}/) },
    ],
    hint: 'Angular cleans anything bound to [innerHTML]: it keeps <b> but removes onerror and script. bypassSecurityTrustHtml tells Angular "I trust this", which is only right for HTML you wrote yourself. {{ raw }} shows the text exactly as typed, tags included, because interpolation escapes it.',
    solution: {
      'comments.ts': `import { Component } from '@angular/core';

@Component({
  selector: 'app-comments',
  template: \`
    <div class="card" [innerHTML]="raw"></div>
    <p class="hint">As plain text: {{ raw }}</p>
  \`,
})
export class Comments {
  raw = '<b>Nice board!</b> <img src="x" onerror="window.pwned = true">';
}
`,
    },
  },

  'error-handling': {
    topicId: 'error-handling',
    lessonSection: 'local',
    nudge: 'Which statement lets the code keep going when parsing the text fails, and where do you say what went wrong?',
    title: 'Handle errors where they belong',
    intro: 'Two buttons break on purpose. Catch the first error where it happens and say what went wrong. For everything you did not expect, write one global error handler that logs the error and tells the user something friendly, and register it for the whole app.',
    files: ['risky.ts', 'app-error-handler.ts', 'main.ts'],
    checkpoint: {
      ...BASE,
      'app.ts': SHOW_IN_APP('app-risky', 'Risky', 'risky'),
      'main.ts': MAIN_PLAIN,
      'error-state.ts': `import { Injectable, signal } from '@angular/core';

/** Where the app keeps the message it shows when something unexpected goes wrong. */
@Injectable({ providedIn: 'root' })
export class ErrorState {
  message = signal('');

  show(text: string) {
    this.message.set(text);
  }
}
`,
      'risky.ts': `import { Component, inject, signal } from '@angular/core';
import { ErrorState } from './error-state';

@Component({
  selector: 'app-risky',
  template: \`
    <button type="button" (click)="parse()">Parse bad data</button>
    <button type="button" (click)="crash()">Crash</button>
    @if (state.message()) {
      <p class="error">{{ state.message() }}</p>
    }
    <p class="hint">{{ info() }}</p>
  \`,
})
export class Risky {
  state = inject(ErrorState);
  info = signal('');

  parse() {
    const data = JSON.parse('{bad json');
    this.info.set('Parsed: ' + data);
  }

  crash() {
    throw new Error('Something broke');
  }
}
`,
      'app-error-handler.ts': `import { ErrorHandler, Injectable } from '@angular/core';

@Injectable()
export class AppErrorHandler implements ErrorHandler {
  // TODO: log the error, and show the user a friendly message.
  handleError(error: unknown) {}
}
`,
    },
    checks: [
      { label: 'In risky.ts, catch the bad JSON: wrap JSON.parse in try { ... } catch { ... }', passes: (f) => has(f, 'risky.ts', /try\s*\{[\s\S]*?JSON\.parse[\s\S]*?\}\s*catch/) },
      { label: 'In the catch, tell the user with this.info.set(...)', passes: (f) => has(f, 'risky.ts', /catch[\s\S]*?this\.info\.set\s*\(/) },
      { label: 'In app-error-handler.ts, log the error with console.error(error)', passes: (f) => has(f, 'app-error-handler.ts', /console\.error\s*\(/) },
      { label: 'Show a friendly message through ErrorState: inject(ErrorState) and .show(...)', passes: (f) => has(f, 'app-error-handler.ts', /inject\s*\(\s*ErrorState\s*\)/) && has(f, 'app-error-handler.ts', /\.show\s*\(/) },
      { label: 'In main.ts, import AppErrorHandler', passes: (f) => has(f, 'main.ts', /import\s*\{[^}]*\bAppErrorHandler\b[^}]*\}\s*from/) },
      { label: 'Register it: { provide: ErrorHandler, useClass: AppErrorHandler }', passes: (f) => has(f, 'main.ts', /provide\s*:\s*ErrorHandler\s*,\s*useClass\s*:\s*AppErrorHandler/) },
    ],
    hint: 'Catch the errors you can predict, close to where they happen:  try { ... } catch { this.info.set("That data is not valid JSON.") }.  Errors nobody caught reach Angular\'s ErrorHandler. Replace it by providing your own:  providers: [{ provide: ErrorHandler, useClass: AppErrorHandler }]  in bootstrapApplication, and import ErrorHandler from @angular/core there.',
    solution: {
      'risky.ts': `import { Component, inject, signal } from '@angular/core';
import { ErrorState } from './error-state';

@Component({
  selector: 'app-risky',
  template: \`
    <button type="button" (click)="parse()">Parse bad data</button>
    <button type="button" (click)="crash()">Crash</button>
    @if (state.message()) {
      <p class="error">{{ state.message() }}</p>
    }
    <p class="hint">{{ info() }}</p>
  \`,
})
export class Risky {
  state = inject(ErrorState);
  info = signal('');

  parse() {
    try {
      const data = JSON.parse('{bad json');
      this.info.set('Parsed: ' + data);
    } catch {
      this.info.set('That data is not valid JSON.');
    }
  }

  crash() {
    throw new Error('Something broke');
  }
}
`,
      'app-error-handler.ts': `import { ErrorHandler, inject, Injectable } from '@angular/core';
import { ErrorState } from './error-state';

@Injectable()
export class AppErrorHandler implements ErrorHandler {
  private state = inject(ErrorState);

  handleError(error: unknown) {
    console.error(error);
    this.state.show('Something went wrong. Please try again.');
  }
}
`,
      'main.ts': `import { ErrorHandler } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';
import { AppErrorHandler } from './app-error-handler';

bootstrapApplication(App, { providers: [{ provide: ErrorHandler, useClass: AppErrorHandler }] }).catch((error) => console.error(error));
`,
    },
  },

  'reading-errors': {
    topicId: 'reading-errors',
    lessonSection: 'runtime',
    nudge: 'What does the error code tell you about the component Angular could not recognise, and what must the page do before using it?',
    title: 'Fix the app by reading its errors',
    intro: 'This order list has three bugs, and the preview tells you about each one. Open the console under the preview, read the first error, and fix it in the file it names. Then read the next. The errors: a component the page has not imported (NG0304), a pipe the card has not imported (NG0302), and a method called by the wrong name (TypeError: ... is not a function). When all three are fixed, both orders and the total show.',
    files: ['order-page.ts', 'order-card.ts', 'app.ts'],
    checkpoint: {
      ...BASE,
      'app.ts': SHOW_IN_APP('app-order-page', 'OrderPage', 'order-page'),
      'order-card.ts': `import { Component, input } from '@angular/core';

export interface Order {
  id: number;
  title: string;
  total: number;
}

@Component({
  selector: 'app-order-card',
  template: \`
    <div class="card">
      <strong>{{ order().title }}</strong>
      <span class="hint">{{ order().total | currency }}</span>
    </div>
  \`,
})
export class OrderCard {
  order = input.required<Order>();
}
`,
      'order-page.ts': `import { Component, computed, signal } from '@angular/core';
import { Order } from './order-card';

@Component({
  selector: 'app-order-page',
  template: \`
    @for (order of orders(); track order.id) {
      <app-order-card [order]="order" />
    }
    <p class="hint">Total: {{ totl() }}</p>
  \`,
})
export class OrderPage {
  orders = signal<Order[]>([
    { id: 1, title: 'Notebook', total: 5 },
    { id: 2, title: 'Backpack', total: 40 },
  ]);

  total = computed(() => this.orders().reduce((sum, order) => sum + order.total, 0));
}
`,
    },
    checks: [
      { label: 'NG0304: import OrderCard into the page, in the import line and in imports: [OrderCard]', passes: (f) => has(f, 'order-page.ts', /import\s*\{[^}]*\bOrderCard\b[^}]*\}\s*from\s*['"]\.\/order-card['"]/) && has(f, 'order-page.ts', /imports\s*:\s*\[[^\]]*\bOrderCard\b/) },
      { label: 'NG0302: import CurrencyPipe from @angular/common into the card: imports: [CurrencyPipe]', passes: (f) => has(f, 'order-card.ts', /import\s*\{[^}]*\bCurrencyPipe\b[^}]*\}\s*from\s*['"]@angular\/common['"]/) && has(f, 'order-card.ts', /imports\s*:\s*\[[^\]]*\bCurrencyPipe\b/) },
      { label: 'TypeError: call the method by its real name, total(), in the page template', passes: (f) => has(f, 'order-page.ts', /\{\{\s*total\(\)/) && !has(f, 'order-page.ts', /\btotl\b/) },
    ],
    hint: 'Read each error to the end. NG0304 names the component and says to add it to "@Component.imports": in order-page.ts, add  OrderCard  to the import from "./order-card" and  imports: [OrderCard]  to the decorator. NG0302 says the pipe "currency" could not be found: in order-card.ts,  import { CurrencyPipe } from "@angular/common"  and add  imports: [CurrencyPipe].  The TypeError names the missing function: the class has total, the template calls totl.',
    solution: {
      'order-card.ts': `import { CurrencyPipe } from '@angular/common';
import { Component, input } from '@angular/core';

export interface Order {
  id: number;
  title: string;
  total: number;
}

@Component({
  selector: 'app-order-card',
  imports: [CurrencyPipe],
  template: \`
    <div class="card">
      <strong>{{ order().title }}</strong>
      <span class="hint">{{ order().total | currency }}</span>
    </div>
  \`,
})
export class OrderCard {
  order = input.required<Order>();
}
`,
      'order-page.ts': `import { Component, computed, signal } from '@angular/core';
import { Order, OrderCard } from './order-card';

@Component({
  selector: 'app-order-page',
  imports: [OrderCard],
  template: \`
    @for (order of orders(); track order.id) {
      <app-order-card [order]="order" />
    }
    <p class="hint">Total: {{ total() }}</p>
  \`,
})
export class OrderPage {
  orders = signal<Order[]>([
    { id: 1, title: 'Notebook', total: 5 },
    { id: 2, title: 'Backpack', total: 40 },
  ]);

  total = computed(() => this.orders().reduce((sum, order) => sum + order.total, 0));
}
`,
    },
  },
  animations: {
    topicId: 'animations',
    lessonSection: 'enter-leave',
    nudge: 'Which attribute tells Angular the name of the class to add while an item is arriving?',
    title: 'Animate the list',
    intro: 'Items below appear and disappear with a jump. Add animate.enter and animate.leave to each item, write the CSS that gives them a short fade, and turn the motion off for people who asked their system for less motion.',
    files: ['animated-list.ts', 'styles.css'],
    checkpoint: {
      ...BASE,
      'app.ts': SHOW_IN_APP('app-animated-list', 'AnimatedList', 'animated-list'),
      'animated-list.ts': `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-animated-list',
  template: \`
    <div class="row">
      <button type="button" (click)="add()">Add a task</button>
      <button type="button" (click)="removeLast()">Remove the last</button>
    </div>
    @for (item of items(); track item) {
      <div class="card">{{ item }}</div>
    }
  \`,
})
export class AnimatedList {
  items = signal(['Write the first component']);

  add() {
    this.items.update((list) => [...list, 'Task ' + (list.length + 1)]);
  }

  removeLast() {
    this.items.update((list) => list.slice(0, -1));
  }
}
`,
    },
    checks: [
      { label: 'Add animate.enter="fade-in" to the item in the template', passes: (f) => has(f, 'animated-list.ts', /animate\.enter\s*=\s*"[\w-]+"/) },
      { label: 'Add animate.leave="fade-out" to the same item', passes: (f) => has(f, 'animated-list.ts', /animate\.leave\s*=\s*"[\w-]+"/) },
      { label: 'In styles.css, write @keyframes for the fade', passes: (f) => has(f, 'styles.css', /@keyframes\s+[\w-]+/) },
      {
        label: 'Give the enter class an animation: .fade-in { animation: ... }',
        passes: (f) => {
          const name = /animate\.enter\s*=\s*"([\w-]+)"/.exec(f['animated-list.ts'] ?? '')?.[1];
          return !!name && new RegExp(`\\.${name}\\s*\\{[^}]*animation`).test(f['styles.css'] ?? '');
        },
      },
      {
        label: 'Give the leave class an animation too',
        passes: (f) => {
          const name = /animate\.leave\s*=\s*"([\w-]+)"/.exec(f['animated-list.ts'] ?? '')?.[1];
          return !!name && new RegExp(`\\.${name}\\s*\\{[^}]*animation`).test(f['styles.css'] ?? '');
        },
      },
      { label: 'Respect reduced motion: @media (prefers-reduced-motion: reduce) { ... }', passes: (f) => has(f, 'styles.css', /@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/) },
    ],
    hint: 'animate.enter adds a class when the element is inserted, and animate.leave keeps the element in the page until the animation of the class it adds has finished. In CSS:  .fade-in { animation: fade-in 300ms ease-out; }  and  @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }.  In the reduced-motion media query, set animation: none for both classes.',
    solution: {
      'animated-list.ts': `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-animated-list',
  template: \`
    <div class="row">
      <button type="button" (click)="add()">Add a task</button>
      <button type="button" (click)="removeLast()">Remove the last</button>
    </div>
    @for (item of items(); track item) {
      <div class="card" animate.enter="fade-in" animate.leave="fade-out">{{ item }}</div>
    }
  \`,
})
export class AnimatedList {
  items = signal(['Write the first component']);

  add() {
    this.items.update((list) => [...list, 'Task ' + (list.length + 1)]);
  }

  removeLast() {
    this.items.update((list) => list.slice(0, -1));
  }
}
`,
      'styles.css': STYLES_LATER + `.fade-in { animation: fade-in 300ms ease-out; }
.fade-out { animation: fade-out 300ms ease-in forwards; }
@keyframes fade-in { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
@keyframes fade-out { from { opacity: 1; } to { opacity: 0; transform: translateY(6px); } }
@media (prefers-reduced-motion: reduce) {
  .fade-in, .fade-out { animation: none; }
}
`,
    },
  },
};

/** The one advanced lesson that runs fully in the preview. Drag and drop needs the CDK, i18n needs locale data, and SSR needs a server. */
export const ADVANCED_TASKS: Partial<Record<TopicId, TopicTask>> = {
  'dynamic-components': {
    topicId: 'dynamic-components',
    lessonSection: 'outlet',
    nudge: 'What kind of value can a signal hold so that it stands for a whole component, not for text?',
    title: 'Pick the widget at run time',
    intro: 'Which component to show is not always known when you write the template. Keep the chosen component in a signal, draw it with ngComponentOutlet, and pass it an input. Two widgets are ready for you in widgets.ts.',
    files: ['widget-host.ts', 'app.ts'],
    checkpoint: {
      ...BASE,
      'app.ts': SHOW_IN_APP('app-widget-host', 'WidgetHost', 'widget-host'),
      'widgets.ts': `import { Component, input } from '@angular/core';

@Component({
  selector: 'app-notes-widget',
  template: \`<div class="card">Notes: {{ title() }}</div>\`,
})
export class NotesWidget {
  title = input('Untitled');
}

@Component({
  selector: 'app-stats-widget',
  template: \`<div class="card">Stats: {{ title() }}</div>\`,
})
export class StatsWidget {
  title = input('Untitled');
}
`,
      'widget-host.ts': `import { Component } from '@angular/core';
import { NotesWidget, StatsWidget } from './widgets';

@Component({
  selector: 'app-widget-host',
  template: \`
    <div class="row">
      <button type="button">Notes</button>
      <button type="button">Stats</button>
    </div>
    <p class="hint">Pick a widget.</p>
  \`,
})
export class WidgetHost {
  // TODO: keep the chosen widget in a signal, and draw it in the template.
}
`,
    },
    checks: [
      { label: 'Keep the current widget in a signal: widget = signal<Type<unknown>>(NotesWidget)', passes: (f) => has(f, 'widget-host.ts', /\bwidget\s*=\s*signal\s*(<[\s\S]*?>)?\s*\(\s*\w*Widget\b/) },
      { label: 'Make each button choose its widget: (click)="widget.set(StatsWidget)"', passes: (f) => has(f, 'widget-host.ts', /\(click\)\s*=\s*"\s*widget\.set\s*\(\s*NotesWidget\s*\)"/) && has(f, 'widget-host.ts', /\(click\)\s*=\s*"\s*widget\.set\s*\(\s*StatsWidget\s*\)"/) },
      { label: 'Draw the chosen component: <ng-container *ngComponentOutlet="widget()" />', passes: (f) => has(f, 'widget-host.ts', /\*ngComponentOutlet\s*=\s*"\s*widget\(\)/) },
      { label: 'Pass it an input: inputs: { title: "Today" } after the component, or [ngComponentOutletInputs]', passes: (f) => has(f, 'widget-host.ts', /ngComponentOutletInputs\s*\]?\s*=\s*"\s*\{\s*title\s*:|\*ngComponentOutlet\s*=\s*"[^"]*;\s*inputs\s*:\s*\{\s*title\s*:/) },
      { label: 'Import NgComponentOutlet from @angular/common and add it to imports: [ ]', passes: (f) => has(f, 'widget-host.ts', /import\s*\{[^}]*\bNgComponentOutlet\b[^}]*\}\s*from\s*'@angular\/common'/) && has(f, 'widget-host.ts', /imports\s*:\s*\[[^\]]*\bNgComponentOutlet\b/) },
    ],
    hint: 'The signal holds the class itself, not an instance:  widget = signal<Type<unknown>>(NotesWidget);  (Type comes from @angular/core). In the template:  <ng-container *ngComponentOutlet="widget(); inputs: { title: \'Today\' }" />  or the long form with [ngComponentOutletInputs]. When the signal changes, Angular destroys the old component and creates the new one.',
    solution: {
      'widget-host.ts': `import { NgComponentOutlet } from '@angular/common';
import { Component, signal, Type } from '@angular/core';
import { NotesWidget, StatsWidget } from './widgets';

@Component({
  selector: 'app-widget-host',
  imports: [NgComponentOutlet],
  template: \`
    <div class="row">
      <button type="button" (click)="widget.set(NotesWidget)">Notes</button>
      <button type="button" (click)="widget.set(StatsWidget)">Stats</button>
    </div>
    <ng-container *ngComponentOutlet="widget(); inputs: { title: 'Today' }" />
  \`,
})
export class WidgetHost {
  NotesWidget = NotesWidget;
  StatsWidget = StatsWidget;
  widget = signal<Type<unknown>>(NotesWidget);
}
`,
    },
  },
};
