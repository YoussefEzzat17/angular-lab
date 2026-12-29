import type { ProjectFiles } from '../workspace/starters';
import { STARTER_PROJECT } from '../workspace/starters';
import {
  APP_AFTER_COMPONENTS, APP_AFTER_ROUTING, CARD_AFTER_BINDING, MAIN_WITH_ROUTER, PAGES_TS, ROUTES_AFTER_ROUTING, SHOW_IN_APP, STYLES_LATER,
  count, has,
} from '../workspace/task-kit';
import type { Drill } from './drill';

/** Every drill starts as the Task Board with the later lessons' styles, plus the files the fault needs. */
const board = (files: ProjectFiles): ProjectFiles => ({ ...STARTER_PROJECT, 'styles.css': STYLES_LATER, ...files });

// ─── components: the card that never shows ─────────────────────────────────────────────────────────────────────────

const UNKNOWN_ELEMENT_APP = (imports: string) => `import { Component } from '@angular/core';
import { TaskCard } from './task-card';

@Component({
  selector: 'app-root',${imports}
  template: \`
    <h1>{{ title }}</h1>
    <app-task-card />
    <app-task-card />
  \`,
})
export class App {
  title = 'Task Board';
}
`;

const UNKNOWN_ELEMENT: Drill = {
  id: 'drill-unknown-element',
  topicId: 'components',
  minutes: 5,
  title: 'The card that never shows',
  story: 'A teammate says: the board has a heading but no cards, and the console has this:',
  report: {
    kind: 'error',
    code: 'NG0304',
    message:
      "NG0304: 'app-task-card' is not a known element (used in the 'App' component template):",
  },
  files: ['app.ts', 'task-card.ts'],
  start: board({
    'task-card.ts': CARD_AFTER_BINDING,
    'app.ts': UNKNOWN_ELEMENT_APP(''),
  }),
  checks: [
    { label: 'The App component knows the TaskCard component', passes: (f) => has(f, 'app.ts', /imports\s*:\s*\[[^\]]*\bTaskCard\b/) },
    { label: 'Keep both <app-task-card /> tags in the template', passes: (f) => count(f, 'app.ts', /<app-task-card\b/g) >= 2 },
  ],
  lessonSection: 'anatomy',
  nudge: 'The App template uses a tag that belongs to another component. Where does a component say which other components its template may use?',
  hint: 'Writing  import { TaskCard } from "./task-card"  at the top of a file only makes the class available to the file. A standalone component must also list every component its template uses, in the imports: [ ] of its own settings.',
  solution: { 'app.ts': UNKNOWN_ELEMENT_APP('\n  imports: [TaskCard],') },
  cause: 'The App template uses <app-task-card />, and TaskCard is imported at the top of the file but is missing from the imports: [ ] of the App component. Angular does not know the tag, so it leaves it as an empty element.',
  rule: 'Using a component in a template takes two steps: import the class, and list it in imports: [ ].',
};

// ─── binding: the empty cards ──────────────────────────────────────────────────────────────────────────────────────

const TYPO_CARD = (name: string) => `import { Component } from '@angular/core';

@Component({
  selector: 'app-task-card',
  template: \`
    <div class="card" [class.done]="done">
      {{ ${name} }}
      <button type="button" (click)="toggle()">{{ done ? 'Undo' : 'Done' }}</button>
    </div>
  \`,
})
export class TaskCard {
  title = 'Write the first component';
  done = false;

  toggle() {
    this.done = !this.done;
  }
}
`;

const TYPO_PROPERTY: Drill = {
  id: 'drill-typo-property',
  topicId: 'binding',
  minutes: 5,
  title: 'The empty cards',
  story: 'A teammate says: the board shows two cards, but neither has a title.',
  report: { kind: 'behaviour', text: 'Both cards show only a Done button. The title is missing, and nothing is reported in the console.' },
  files: ['task-card.ts', 'app.ts'],
  start: board({ 'task-card.ts': TYPO_CARD('titel'), 'app.ts': APP_AFTER_COMPONENTS }),
  checks: [
    { label: 'The card template shows the task title', passes: (f) => has(f, 'task-card.ts', /\{\{\s*title\s*\}\}/) },
    { label: 'The template reads only names that the class has', passes: (f) => !has(f, 'task-card.ts', /\btitel\b/) },
    { label: 'The Done button still calls toggle()', passes: (f) => has(f, 'task-card.ts', /\(click\)\s*=\s*"toggle\(\)"/) },
  ],
  lessonSection: 'interpolation',
  nudge: 'A template reads names from its class. Does every name between the double braces exist in the class, spelled the same way?',
  hint: 'The class has a property called title. Compare it, letter by letter, with the name inside the double braces of the template.',
  solution: { 'task-card.ts': TYPO_CARD('title') },
  cause: 'The template reads {{ titel }}, but the class property is title. A template that reads a name the class does not have shows nothing: here, no error is raised.',
  rule: 'When a binding shows nothing and there is no error, check the spelling of the name against the class.',
};

// ─── directives: the wrong row is editing ──────────────────────────────────────────────────────────────────────────

const TASK_ROW = `import { Component, input, output, signal } from '@angular/core';

export interface Task {
  id: number;
  title: string;
}

@Component({
  selector: 'app-task-row',
  template: \`
    <div class="card">
      @if (editing()) {
        <input type="text" [value]="task().title" aria-label="Task title" />
      } @else {
        <span>{{ task().title }}</span>
      }
      <button type="button" (click)="editing.update((e) => !e)">{{ editing() ? 'Save' : 'Edit' }}</button>
      <button type="button" (click)="removed.emit(task().id)">Delete</button>
    </div>
  \`,
})
export class TaskRow {
  task = input.required<Task>();
  removed = output<number>();
  editing = signal(false);
}
`;

const BAD_TRACK_BOARD = (track: string) => `import { Component, signal } from '@angular/core';
import type { Task } from './task-row';
import { TaskRow } from './task-row';

@Component({
  selector: 'app-board',
  imports: [TaskRow],
  template: \`
    <p class="hint">Press Edit on the second row, then Delete the first row.</p>
    @for (task of tasks(); track ${track}) {
      <app-task-row [task]="task" (removed)="remove($event)" />
    }
  \`,
})
export class Board {
  tasks = signal<Task[]>([
    { id: 1, title: 'Write the first component' },
    { id: 2, title: 'Learn pipes' },
    { id: 3, title: 'Add a directive' },
  ]);

  remove(id: number) {
    this.tasks.update((list) => list.filter((task) => task.id !== id));
  }
}
`;

const BAD_TRACK: Drill = {
  id: 'drill-bad-track',
  topicId: 'directives',
  minutes: 8,
  title: 'The wrong row is editing',
  story: 'A teammate says: I was editing one task, deleted the task above it, and now a different task is in edit mode.',
  report: {
    kind: 'behaviour',
    text: 'Press Edit on the second row, then Delete the first row. The row that stays in edit mode is not the task you were editing.',
  },
  files: ['board.ts', 'task-row.ts'],
  start: board({
    'task-row.ts': TASK_ROW,
    'board.ts': BAD_TRACK_BOARD('$index'),
    'app.ts': SHOW_IN_APP('app-board', 'Board', 'board'),
  }),
  checks: [
    { label: 'Each row is tracked by something that belongs to its task', passes: (f) => has(f, 'board.ts', /@for\s*\([^;]*;\s*track\s+\w+\.id\b/) },
    { label: 'Rows are no longer tracked by their position', passes: (f) => !has(f, 'board.ts', /track\s+\$index/) },
    { label: 'The board still draws each task with <app-task-row>', passes: (f) => has(f, 'board.ts', /<app-task-row\b/) },
  ],
  lessonSection: 'track',
  nudge: 'Each row keeps its own state, like being in edit mode. How does the @for decide which row on the screen belongs to which task?',
  hint: 'The track expression is the row\'s identity. A position changes when a row above it is removed, but a task\'s id stays with the task. Track by something that belongs to the task.',
  solution: { 'board.ts': BAD_TRACK_BOARD('task.id') },
  cause: 'With track $index, a row is identified by its position. When the first task is deleted, every row below moves up one place, so each row component stays where it was and receives the next task. The edit state stays with the position, not with the task.',
  rule: 'Track a list by something that belongs to the item, like its id. Use $index only for rows that hold no state of their own.',
};

// ─── communication: the card without a title ───────────────────────────────────────────────────────────────────────

const REQUIRED_CARD = `import { Component, input, signal } from '@angular/core';

@Component({
  selector: 'app-task-card',
  template: \`
    <div class="card" [class.done]="done()">
      {{ title() }}
      <button type="button" (click)="done.update((d) => !d)">{{ done() ? 'Undo' : 'Done' }}</button>
    </div>
  \`,
})
export class TaskCard {
  title = input.required<string>();
  done = signal(false);
}
`;

const REQUIRED_APP = (first: string, second: string) => `import { Component } from '@angular/core';
import { TaskCard } from './task-card';

@Component({
  selector: 'app-root',
  imports: [TaskCard],
  template: \`
    <h1>{{ title }}</h1>
    <app-task-card${first} />
    <app-task-card${second} />
  \`,
})
export class App {
  title = 'Task Board';
}
`;

const REQUIRED_INPUT: Drill = {
  id: 'drill-required-input',
  topicId: 'communication',
  minutes: 5,
  title: 'The card without a title',
  story: 'A teammate says: after the last change the board is blank, and the console has this:',
  report: {
    kind: 'error',
    code: 'NG0950',
    message: 'NG0950: Input is required but no value is available yet. Find more at https://v22.angular.dev/errors/NG0950',
  },
  files: ['app.ts', 'task-card.ts'],
  start: board({ 'task-card.ts': REQUIRED_CARD, 'app.ts': REQUIRED_APP('', '') }),
  checks: [
    { label: 'Every card gets its title from the App template', passes: (f) => count(f, 'app.ts', /<app-task-card\b[^>]*\[?title\]?\s*=/g) >= 2 },
    { label: 'The card still asks for its title: input.required in task-card.ts', passes: (f) => has(f, 'task-card.ts', /\btitle\s*=\s*input\.required\b/) },
  ],
  lessonSection: 'input',
  nudge: 'The card promises its parent that it will always get a title. Which part of the parent has to keep that promise?',
  hint: 'An input declared with input.required has no value until the parent sets it. In the parent template, write the input name on the tag, like a normal attribute, for each card.',
  solution: {
    'app.ts': REQUIRED_APP(' title="Write the first component"', ' title="Learn pipes"'),
  },
  cause: 'TaskCard declares title as input.required, but the App template uses the card without giving it a title. When the card reads title(), there is no value yet, so Angular throws.',
  rule: 'A required input must be set by every parent that uses the component. Reading it before it is set is an error.',
};

// ─── forms: the input that ignores typing ──────────────────────────────────────────────────────────────────────────

const NGMODEL_FORM = (imports: string) => `import { Component } from '@angular/core';
${imports ? "import { FormsModule } from '@angular/forms';\n" : ''}
@Component({
  selector: 'app-task-form',${imports}
  template: \`
    <label class="field">Task title <input type="text" name="title" [(ngModel)]="title" /></label>
    <p class="hint">You typed: {{ title || 'nothing yet' }}</p>
  \`,
})
export class TaskForm {
  title = '';
}
`;

const NGMODEL_IMPORT: Drill = {
  id: 'drill-ngmodel-import',
  topicId: 'forms',
  minutes: 6,
  title: 'The input that ignores typing',
  story: 'A teammate says: I type in the field, but the line under it never changes, and the console has this:',
  report: {
    kind: 'error',
    code: 'NG0303',
    message: "NG0303: Can't bind to 'ngModel' since it isn't a known property of 'input' (used in the 'TaskForm' component template).",
  },
  files: ['task-form.ts', 'app.ts'],
  start: board({
    'task-form.ts': NGMODEL_FORM(''),
    'app.ts': SHOW_IN_APP('app-task-form', 'TaskForm', 'task-form'),
  }),
  checks: [
    {
      label: 'TaskForm gets ngModel from the package that provides it',
      passes: (f) => has(f, 'task-form.ts', /import\s*\{[^}]*\bFormsModule\b[^}]*\}\s*from\s*'@angular\/forms'/),
    },
    { label: 'The TaskForm template is allowed to use it', passes: (f) => has(f, 'task-form.ts', /imports\s*:\s*\[[^\]]*\bFormsModule\b/) },
    { label: 'The input keeps its two-way binding: [(ngModel)]="title"', passes: (f) => has(f, 'task-form.ts', /\[\(ngModel\)\]\s*=\s*"title"/) },
  ],
  lessonSection: 'template-driven',
  nudge: 'ngModel is not part of every template. Which package provides it, and how does a standalone component bring that package in?',
  hint: 'ngModel comes from FormsModule, in @angular/forms. A standalone component only knows what is in its own imports: [ ], so import the module at the top of the file and list it there.',
  solution: { 'task-form.ts': NGMODEL_FORM('\n  imports: [FormsModule],') },
  cause: "The template uses [(ngModel)], but TaskForm does not import FormsModule. Without it, ngModel is only an unknown property of the input, so Angular reports it and typing never reaches the class.",
  rule: 'A directive can only be used in a template after its module or class is listed in imports: [ ]. For ngModel, that is FormsModule.',
};

// ─── routing: the link that goes nowhere ───────────────────────────────────────────────────────────────────────────

const WRONG_ROUTE_APP = (about: string) => APP_AFTER_ROUTING.replace('routerLink="/about"', `routerLink="${about}"`);

/** True when every routerLink in app.ts points to a path that app.routes.ts defines. */
const linksMatchRoutes = (f: ProjectFiles): boolean => {
  const links = [...(f['app.ts'] ?? '').matchAll(/routerLink\s*=\s*"\/([^"]*)"/g)].map((m) => m[1]);
  const paths = [...(f['app.routes.ts'] ?? '').matchAll(/path\s*:\s*['"]([^'"]*)['"]/g)].map((m) => m[1]);
  return links.length > 0 && links.every((link) => paths.includes(link));
};

const WRONG_ROUTE: Drill = {
  id: 'drill-wrong-route',
  topicId: 'routing',
  minutes: 6,
  title: 'The link that goes nowhere',
  story: 'A teammate says: the About link in the menu does not open the About page, and the console has this:',
  report: {
    kind: 'error',
    code: 'NG04002',
    message: "NG04002: Cannot match any routes. URL Segment: 'abuot'",
    trigger: { text: 'Click the About link in the preview.', selector: 'a[href$="abuot"]' },
  },
  files: ['app.ts', 'app.routes.ts'],
  start: board({
    'pages.ts': PAGES_TS,
    'app.routes.ts': ROUTES_AFTER_ROUTING,
    'main.ts': MAIN_WITH_ROUTER,
    'app.ts': WRONG_ROUTE_APP('/abuot'),
  }),
  checks: [
    { label: 'Every link in app.ts points to a path that app.routes.ts has', passes: linksMatchRoutes },
    { label: 'The menu still has both links, Home and About', passes: (f) => count(f, 'app.ts', /routerLink\s*=/g) >= 2 },
  ],
  lessonSection: 'basics',
  nudge: 'The router looks for a route whose path matches the link. Where are the paths defined, and does each link match one of them exactly?',
  hint: 'Open app.routes.ts and read the path of each route. Then compare each routerLink in app.ts with those paths, character by character.',
  solution: { 'app.ts': WRONG_ROUTE_APP('/about') },
  cause: 'The About link points to /abuot, but the only route is about. The router cannot match the address to any route, so it refuses to navigate.',
  rule: 'A routerLink must match the path of a route exactly. When navigation fails, compare the link with the route list first.',
};

// ─── signals: the Add button that does nothing ─────────────────────────────────────────────────────────────────────

const MUTATED_BOARD = (add: string) => `import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-board',
  template: \`
    <p class="hint">{{ count() }} tasks</p>
    <button type="button" (click)="add()">Add a task</button>
    @for (title of titles(); track title) {
      <div class="card">{{ title }}</div>
    }
  \`,
})
export class Board {
  tasks = signal([
    { id: 1, title: 'Write the first component' },
    { id: 2, title: 'Learn signals' },
  ]);
  count = computed(() => this.tasks().length);
  titles = computed(() => this.tasks().map((task) => task.title));

  add() {
    ${add}
  }
}
`;

const MUTATED_SIGNAL: Drill = {
  id: 'drill-mutated-signal',
  topicId: 'signals',
  minutes: 5,
  title: 'The Add button that does nothing',
  story: 'A teammate says: I press Add a task and nothing happens. No error either.',
  report: { kind: 'behaviour', text: 'Pressing Add a task does not add a row, and the count above the list does not change. The console is empty.' },
  files: ['board.ts', 'app.ts'],
  start: board({
    'board.ts': MUTATED_BOARD("this.tasks().push({ id: this.tasks().length + 1, title: 'New task ' + (this.tasks().length + 1) });"),
    'app.ts': SHOW_IN_APP('app-board', 'Board', 'board'),
  }),
  checks: [
    { label: 'add() changes the list through the signal itself', passes: (f) => has(f, 'board.ts', /\badd\s*\(\s*\)\s*\{\s*this\.tasks\.(update|set)\s*\(/) },
    { label: 'Nothing pushes into the array the signal holds', passes: (f) => !has(f, 'board.ts', /this\.tasks\(\)\.push\s*\(/) },
    { label: 'The button still calls add()', passes: (f) => has(f, 'board.ts', /\(click\)\s*=\s*"add\(\)"/) },
  ],
  lessonSection: 'basics',
  nudge: 'How does a signal find out that its value has changed, and does pushing into the array it holds tell it?',
  hint: 'A signal notices a change only when it is given a new value. Build a new list from the old one and hand it to the signal:  this.tasks.update((list) => [...list, newTask]).',
  solution: {
    'board.ts': MUTATED_BOARD(
      "this.tasks.update((list) => [...list, { id: list.length + 1, title: 'New task ' + (list.length + 1) }]);",
    ),
  },
  cause: 'add() calls push on the array that tasks() returns. The array changes in place, but the signal still holds the same array, so it never tells the template that anything changed.',
  rule: 'Never change the value inside a signal. Give the signal a new value with set() or update().',
};

// ─── rxjs: the counter that runs too fast ──────────────────────────────────────────────────────────────────────────

const TICKS = `import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Ticks {
  count = signal(0);

  bump() {
    this.count.update((n) => n + 1);
  }
}
`;

const LEAK_CLOCK = (pipe: string) => `import { Component, inject } from '@angular/core';
${pipe ? "import { takeUntilDestroyed } from '@angular/core/rxjs-interop';\n" : ''}import { interval } from 'rxjs';
import { Ticks } from './ticks';

@Component({
  selector: 'app-clock',
  template: \`<div class="card">The clock panel is running</div>\`,
})
export class Clock {
  private ticks = inject(Ticks);

  constructor() {
    interval(1000)${pipe}.subscribe(() => this.ticks.bump());
  }
}
`;

const LEAK_APP = `import { Component, inject, signal } from '@angular/core';
import { Clock } from './clock';
import { Ticks } from './ticks';

@Component({
  selector: 'app-root',
  imports: [Clock],
  template: \`
    <h1>{{ title }}</h1>
    <button type="button" (click)="shown.update((s) => !s)">{{ shown() ? 'Hide' : 'Show' }} the panel</button>
    @if (shown()) {
      <app-clock />
    }
    <p class="hint">{{ ticks.count() }} ticks counted</p>
  \`,
})
export class App {
  title = 'Task Board';
  shown = signal(true);
  ticks = inject(Ticks);
}
`;

const LEAK: Drill = {
  id: 'drill-leak',
  topicId: 'rxjs',
  minutes: 8,
  title: 'The counter that runs too fast',
  story: 'A teammate says: the tick counter is right at first, but after I hide and show the panel it counts faster and faster.',
  report: {
    kind: 'behaviour',
    text: 'The counter goes up by 1 every second. Press Hide the panel and then Show the panel, and watch again: now it goes up by 2 every second. Each time you repeat it, it goes up by one more.',
  },
  files: ['clock.ts', 'app.ts', 'ticks.ts'],
  start: board({ 'ticks.ts': TICKS, 'clock.ts': LEAK_CLOCK(''), 'app.ts': LEAK_APP }),
  checks: [
    {
      label: 'The clock stops listening when its component is destroyed',
      passes: (f) => has(f, 'clock.ts', /\btakeUntilDestroyed\s*\(/) || (has(f, 'clock.ts', /\bngOnDestroy\s*\(/) && has(f, 'clock.ts', /\.unsubscribe\s*\(/)),
    },
    {
      label: 'The clock still counts: it subscribes to interval() and calls bump()',
      passes: (f) => has(f, 'clock.ts', /\binterval\s*\(/) && has(f, 'clock.ts', /\.subscribe\s*\(/) && has(f, 'clock.ts', /\.bump\s*\(/),
    },
  ],
  lessonSection: 'memory-leaks',
  nudge: 'The panel is destroyed every time it is hidden. What happens to a subscription that nothing ever cancels?',
  hint: 'A new Clock is created each time the panel is shown, and each one starts its own subscription. Make the subscription end together with the component, for example with takeUntilDestroyed() in the pipe (it works in the constructor), or by unsubscribing in ngOnDestroy.',
  solution: { 'clock.ts': LEAK_CLOCK('.pipe(takeUntilDestroyed())') },
  cause: 'Every Clock subscribes to interval() and never stops. Hiding the panel destroys the component, but the subscription lives on and keeps calling bump(). Showing the panel adds one more.',
  rule: 'A subscription that is not tied to the component lives forever. End it with takeUntilDestroyed() or the async pipe.',
};

// ─── di: the three about services ──────────────────────────────────────────────────────────────────────────────────

const PROVIDER_STORE = (decorator: string) => `import { Injectable, signal } from '@angular/core';

${decorator}
export class TaskStore {
  tasks = signal<string[]>([]);

  add(title: string) {
    this.tasks.update((list) => [...list, title]);
  }
}
`;

const PROVIDER_PANELS = `import { Component, inject } from '@angular/core';
import { TaskStore } from './task-store';

@Component({
  selector: 'app-adder',
  template: \`<button type="button" (click)="addOne()">Add a task</button>\`,
})
export class Adder {
  private store = inject(TaskStore);

  addOne() {
    this.store.add('Task ' + (this.store.tasks().length + 1));
  }
}

@Component({
  selector: 'app-counter',
  template: \`<p class="hint">{{ store.tasks().length }} tasks in the store</p>\`,
})
export class Counter {
  store = inject(TaskStore);
}
`;

const PROVIDER_APP = `import { Component } from '@angular/core';
import { Adder, Counter } from './panels';

@Component({
  selector: 'app-root',
  imports: [Adder, Counter],
  template: \`
    <h1>{{ title }}</h1>
    <app-adder />
    <app-counter />
  \`,
})
export class App {
  title = 'Task Board';
}
`;

const NO_PROVIDER: Drill = {
  id: 'drill-no-provider',
  topicId: 'di',
  minutes: 6,
  title: 'The board that will not start',
  story: 'A teammate says: the board stays blank since I moved the tasks into a store, and the console has this:',
  report: {
    kind: 'error',
    code: 'NG0201',
    message: 'NG0201: No provider found for `TaskStore`. Source: Environment Injector. Find more at https://v22.angular.dev/errors/NG0201',
  },
  files: ['task-store.ts', 'panels.ts', 'app.ts'],
  start: board({ 'task-store.ts': PROVIDER_STORE('@Injectable()'), 'panels.ts': PROVIDER_PANELS, 'app.ts': PROVIDER_APP }),
  checks: [
    {
      label: 'Angular knows how to create a TaskStore for the whole app',
      passes: (f) => has(f, 'task-store.ts', /@Injectable\s*\(\s*\{[^}]*providedIn\s*:\s*['"]root['"]/) || has(f, 'app.ts', /providers\s*:\s*\[[^\]]*\bTaskStore\b/),
    },
    { label: 'Both panels still ask for the store with inject(TaskStore)', passes: (f) => count(f, 'panels.ts', /inject\s*\(\s*TaskStore\s*\)/g) >= 2 },
  ],
  lessonSection: 'service',
  nudge: 'inject() asks an injector for the class. Where does this app tell any injector how to create a TaskStore?',
  hint: 'A class marked  @Injectable()  with no options is only a class that could be injected. Give it a place to live: either providedIn: "root" in the decorator, or a providers: [ ] list on a component.',
  solution: { 'task-store.ts': PROVIDER_STORE("@Injectable({ providedIn: 'root' })") },
  cause: 'TaskStore has @Injectable() with no providedIn, and nothing lists it in providers. When Adder asks for it, no injector knows how to create it.',
  rule: 'A service needs a provider. For one shared instance, use providedIn: "root".',
};

const STORE_ROOT = `import { Injectable, computed, signal } from '@angular/core';

export interface Task {
  id: number;
  title: string;
  done: boolean;
}

@Injectable({ providedIn: 'root' })
export class TaskStore {
  tasks = signal<Task[]>([
    { id: 1, title: 'Write the first component', done: false },
    { id: 2, title: 'Learn signals', done: false },
  ]);
  open = computed(() => this.tasks().filter((task) => !task.done).length);

  toggle(id: number) {
    this.tasks.update((list) => list.map((task) => (task.id === id ? { ...task, done: !task.done } : task)));
  }
}
`;

const STORES_PANELS = (providers: string) => `import { Component, inject } from '@angular/core';
import { TaskStore } from './task-store';

@Component({
  selector: 'app-header',
  template: \`<p class="hint">{{ store.open() }} tasks still open</p>\`,
})
export class Header {
  store = inject(TaskStore);
}

@Component({
  selector: 'app-task-list',${providers}
  template: \`
    @for (task of store.tasks(); track task.id) {
      <div class="card" [class.done]="task.done">
        {{ task.title }}
        <button type="button" (click)="store.toggle(task.id)">{{ task.done ? 'Undo' : 'Done' }}</button>
      </div>
    }
  \`,
})
export class TaskList {
  store = inject(TaskStore);
}
`;

const STORES_APP = `import { Component } from '@angular/core';
import { Header, TaskList } from './panels';

@Component({
  selector: 'app-root',
  imports: [Header, TaskList],
  template: \`
    <h1>{{ title }}</h1>
    <app-header />
    <app-task-list />
  \`,
})
export class App {
  title = 'Task Board';
}
`;

const TWO_STORES: Drill = {
  id: 'drill-two-stores',
  topicId: 'di',
  minutes: 7,
  title: 'The count that never moves',
  story: 'A teammate says: I mark tasks as done, the cards change, but the number at the top stays the same.',
  report: { kind: 'behaviour', text: 'Pressing Done on a card crosses it out, but the header keeps saying 2 tasks still open.' },
  files: ['panels.ts', 'task-store.ts', 'app.ts'],
  start: board({ 'task-store.ts': STORE_ROOT, 'panels.ts': STORES_PANELS('\n  providers: [TaskStore],'), 'app.ts': STORES_APP }),
  checks: [
    { label: 'The header and the list share one TaskStore', passes: (f) => !has(f, 'panels.ts', /providers\s*:\s*\[[^\]]*\bTaskStore\b/) },
    { label: 'TaskStore is still provided once for the whole app', passes: (f) => has(f, 'task-store.ts', /@Injectable\s*\(\s*\{[^}]*providedIn\s*:\s*['"]root['"]/) },
    { label: 'Both components still get the store with inject(TaskStore)', passes: (f) => count(f, 'panels.ts', /inject\s*\(\s*TaskStore\s*\)/g) >= 2 },
  ],
  lessonSection: 'scope',
  nudge: 'How many TaskStore objects exist on this page, and which components does each one belong to?',
  hint: 'A service listed in a component\'s providers gets a new instance for that component and its children. Look at the settings of each component in panels.ts and ask whether it needs a store of its own.',
  solution: { 'panels.ts': STORES_PANELS('') },
  cause: 'The service is provided in root, but TaskList also lists TaskStore in its own providers. That creates a second store just for the list: the buttons change it, while the header reads the first one.',
  rule: 'providers on a component means a new instance for it. For a shared service, provide it once, in root, and leave providers out of the components.',
};

const INJECT_STORE = `import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TaskStore {
  tasks = signal<string[]>([]);

  add(title: string) {
    this.tasks.update((list) => [...list, title]);
  }
}
`;

const INJECT_ADDER = (field: string, body: string) => `import { Component, inject, signal } from '@angular/core';
import { TaskStore } from './task-store';

@Component({
  selector: 'app-adder',
  template: \`
    <button type="button" id="add-task" (click)="addOne()">Add a task</button>
    <p class="hint">{{ added() }} tasks added</p>
  \`,
})
export class Adder {${field}
  added = signal(0);

  addOne() {${body}
  }
}
`;

const INJECT_OUTSIDE: Drill = {
  id: 'drill-inject-outside',
  topicId: 'di',
  minutes: 6,
  title: 'The button that throws',
  story: 'A teammate says: the page loads fine, but the Add a task button does nothing, and the console has this:',
  report: {
    kind: 'error',
    code: 'NG0203',
    message:
      'NG0203: The `TaskStore` token injection failed. `inject()` function must be called from an injection context such as a constructor, a factory function, a field initializer, or a function used with `runInInjectionContext`. Find more at https://v22.angular.dev/errors/NG0203',
    trigger: { text: 'Click Add a task in the preview.', selector: 'button#add-task' },
  },
  files: ['adder.ts', 'task-store.ts', 'app.ts'],
  start: board({
    'task-store.ts': INJECT_STORE,
    'adder.ts': INJECT_ADDER(
      '',
      `
    const store = inject(TaskStore);
    store.add('Task ' + (store.tasks().length + 1));
    this.added.set(store.tasks().length);`,
    ),
    'app.ts': SHOW_IN_APP('app-adder', 'Adder', 'adder'),
  }),
  checks: [
    {
      label: 'The store is obtained when the component is created, not when the button is clicked',
      passes: (f) =>
        has(f, 'adder.ts', /^ {2}(?:(?:private|protected|public|readonly)\s+)*\w+\s*=\s*inject\s*\(\s*TaskStore\s*\)/m) ||
        has(f, 'adder.ts', /constructor\s*\([^)]*:\s*TaskStore\b/),
    },
    { label: 'addOne() still adds a task to the store', passes: (f) => has(f, 'adder.ts', /\baddOne\s*\(\s*\)\s*\{[\s\S]*\.add\s*\(/) },
  ],
  lessonSection: 'basics',
  nudge: 'inject() only works while Angular is creating something. When does Angular create this component, and when does the click happen?',
  hint: 'Move the call out of the method. A field of the class, such as  private store = inject(TaskStore);  is filled while the component is created, and the click handler can use it afterwards with this.store.',
  solution: {
    'adder.ts': INJECT_ADDER(
      '\n  private store = inject(TaskStore);',
      `
    this.store.add('Task ' + (this.store.tasks().length + 1));
    this.added.set(this.store.tasks().length);`,
    ),
  },
  cause: 'inject() is called inside addOne(), which runs when the button is clicked. By then Angular has finished creating the component, so there is no injection context and it throws.',
  rule: 'Call inject() while the class is being created: in a field, the constructor, or a factory. Never inside a method that runs later.',
};

// ─── http: loading forever ─────────────────────────────────────────────────────────────────────────────────────────

const FAKE_BACKEND_DOWN = `import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { mergeMap, throwError, timer } from 'rxjs';

/** A pretend server that is down: after a short wait, every request is answered with 404. */
export const fakeBackend: HttpInterceptorFn = (req) =>
  timer(300).pipe(
    mergeMap(() => throwError(() => new HttpErrorResponse({ status: 404, statusText: 'Not Found', url: req.url }))),
  );
`;

const HTTP_MAIN = `import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';
import { fakeBackend } from './fake-backend';

bootstrapApplication(App, { providers: [provideHttpClient(withInterceptors([fakeBackend]))] }).catch((error) => console.error(error));
`;

const HTTP_TODOS = (handlers: string) => `import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';

@Component({
  selector: 'app-todos',
  template: \`
    @if (loading()) {
      <p class="hint">Loading…</p>
    }
    @if (failed()) {
      <p class="error">Could not load the todos.</p>
    }
    @for (item of todos(); track item) {
      <div class="card">{{ item }}</div>
    }
  \`,
})
export class Todos implements OnInit {
  private http = inject(HttpClient);
  todos = signal<string[]>([]);
  loading = signal(true);
  failed = signal(false);

  ngOnInit() {
    this.http.get<{ todos: string[] }>('/api/todos').subscribe({
      next: (res) => {
        this.todos.set(res.todos);
        this.loading.set(false);
      },${handlers}
    });
  }
}
`;

const HTTP_ERROR: Drill = {
  id: 'drill-http-error',
  topicId: 'http',
  minutes: 7,
  title: 'Loading forever',
  story: 'A teammate says: when the server has a problem, the board says Loading… and never changes.',
  report: {
    kind: 'behaviour',
    text: 'The server answers 404. The page keeps showing Loading… forever, and the error message that the template has is never shown.',
  },
  files: ['todos.ts', 'fake-backend.ts', 'main.ts', 'app.ts'],
  start: board({
    'fake-backend.ts': FAKE_BACKEND_DOWN,
    'main.ts': HTTP_MAIN,
    'todos.ts': HTTP_TODOS(''),
    'app.ts': SHOW_IN_APP('app-todos', 'Todos', 'todos'),
  }),
  checks: [
    { label: 'The component reacts when the request fails', passes: (f) => has(f, 'todos.ts', /(\berror\s*:|\bcatchError\s*\()/) },
    {
      label: 'After a failure the page stops saying Loading… and shows the error message',
      passes: (f) =>
        has(f, 'todos.ts', /(\berror\s*:|\bcatchError\s*\()[\s\S]*\bfailed\.set\(\s*true\s*\)/) &&
        has(f, 'todos.ts', /(\berror\s*:|\bcatchError\s*\()[\s\S]*\bloading\.set\(\s*false\s*\)/),
    },
    { label: 'The page still asks the server for the todos', passes: (f) => has(f, 'todos.ts', /\.get\s*(<[\s\S]*?>)?\s*\(/) },
  ],
  lessonSection: 'states',
  nudge: 'The request can end in two ways. Which of them does this component handle, and where does it say what to do for the other?',
  hint: 'subscribe() takes an object with a next handler for success and an error handler for failure. In the error handler, update the same signals that the template reads: loading goes back to false, and failed tells the template to show its message.',
  solution: {
    'todos.ts': HTTP_TODOS(`
      error: () => {
        this.failed.set(true);
        this.loading.set(false);
      },`),
  },
  cause: 'The subscribe call only handles the successful answer. A 404 skips next, so loading is never set back to false and failed is never set to true.',
  rule: 'Every request can fail. Handle the error as well as the answer, and make the screen leave the loading state in both cases.',
};

/** In lesson order, the same as DRILL_INDEX. */
export const DRILLS: readonly Drill[] = [
  UNKNOWN_ELEMENT, TYPO_PROPERTY, BAD_TRACK, REQUIRED_INPUT, NGMODEL_IMPORT, WRONG_ROUTE,
  MUTATED_SIGNAL, LEAK, NO_PROVIDER, TWO_STORES, INJECT_OUTSIDE, HTTP_ERROR,
];

export function drillById(id: string): Drill | undefined {
  return DRILLS.find((drill) => drill.id === id);
}
