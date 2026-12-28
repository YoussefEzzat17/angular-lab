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
    { label: 'In app.ts, add TaskCard to the imports: [ ] of the App component', passes: (f) => has(f, 'app.ts', /imports\s*:\s*\[[^\]]*\bTaskCard\b/) },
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
    { label: 'In task-card.ts, show the title with {{ title }}', passes: (f) => has(f, 'task-card.ts', /\{\{\s*title\s*\}\}/) },
    { label: 'The misspelled name is gone from the template', passes: (f) => !has(f, 'task-card.ts', /\btitel\b/) },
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
    { label: 'In the @for of board.ts, track each task by its id: track task.id', passes: (f) => has(f, 'board.ts', /@for\s*\([^;]*;\s*track\s+\w+\.id\b/) },
    { label: 'Stop tracking by position: track $index is gone', passes: (f) => !has(f, 'board.ts', /track\s+\$index/) },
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
    message: 'NG0950: Input is required but no value is available yet. Find more at https://angular.dev/errors/NG0950',
  },
  files: ['app.ts', 'task-card.ts'],
  start: board({ 'task-card.ts': REQUIRED_CARD, 'app.ts': REQUIRED_APP('', '') }),
  checks: [
    { label: 'In app.ts, give each <app-task-card /> a title', passes: (f) => count(f, 'app.ts', /<app-task-card\b[^>]*\[?title\]?\s*=/g) >= 2 },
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
      label: 'In task-form.ts, import FormsModule from @angular/forms',
      passes: (f) => has(f, 'task-form.ts', /import\s*\{[^}]*\bFormsModule\b[^}]*\}\s*from\s*'@angular\/forms'/),
    },
    { label: 'Add FormsModule to the imports: [ ] of TaskForm', passes: (f) => has(f, 'task-form.ts', /imports\s*:\s*\[[^\]]*\bFormsModule\b/) },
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

/** In lesson order, the same as DRILL_INDEX. */
export const DRILLS: readonly Drill[] = [UNKNOWN_ELEMENT, TYPO_PROPERTY, BAD_TRACK, REQUIRED_INPUT, NGMODEL_IMPORT, WRONG_ROUTE];

export function drillById(id: string): Drill | undefined {
  return DRILLS.find((drill) => drill.id === id);
}
