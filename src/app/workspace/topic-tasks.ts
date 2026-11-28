import type { TopicId } from '../core/models/learning.models';
import type { ProjectFiles } from './starters';

export interface TaskCheck {
  label: string;
  /** A quick look at the code, not a run of it: it ticks as the learner writes, and can be fooled. */
  passes: (files: ProjectFiles) => boolean;
}

export interface TopicTask {
  topicId: TopicId;
  title: string;
  intro: string;
  /** The files the learner works in, in tab order. The first one opens. */
  files: string[];
  /**
   * Starter files for this lesson, added to the learner's project when they open the task. New files appear, files the
   * learner never touched are updated, and files they edited are left exactly as they are (see mergeCheckpoint).
   */
  checkpoint: ProjectFiles;
  checks: TaskCheck[];
  hint: string;
  /** One possible answer, for the files in `files` that the task asks the learner to change. */
  solution: ProjectFiles;
}

const has = (files: ProjectFiles, path: string, pattern: RegExp): boolean => pattern.test(files[path] ?? '');
const count = (files: ProjectFiles, path: string, pattern: RegExp): number => (files[path]?.match(pattern) ?? []).length;

/** The project as it stands once the components task is done. Opening a later task adds these if they are missing. */
const CARD_AFTER_COMPONENTS = `import { Component } from '@angular/core';

@Component({
  selector: 'app-task-card',
  template: \`<div class="card">Write the first component</div>\`,
})
export class TaskCard {}
`;

const APP_AFTER_COMPONENTS = `import { Component } from '@angular/core';
import { TaskCard } from './task-card';

@Component({
  selector: 'app-root',
  imports: [TaskCard],
  template: \`
    <h1>{{ title }}</h1>
    <p class="hint">Edit this file and press Run to see the change.</p>
    <app-task-card />
    <app-task-card />
  \`,
})
export class App {
  title = 'Task Board';
}
`;

const STYLES_AFTER_BINDING = `h1 { margin: 0 0 4px; font-size: 22px; }
.hint { margin: 0 0 16px; color: #78716c; font-size: 13px; }
.card { display: flex; align-items: center; gap: 10px; padding: 10px 12px; margin-bottom: 8px;
        border: 1px solid #d6d3d1; border-radius: 10px; }
.card.done { background: #ecfdf5; border-color: #6ee7b7; text-decoration: line-through; color: #57534e; }
.card button { margin-left: auto; }
`;

const CARD_AFTER_BINDING = `import { Component } from '@angular/core';

@Component({
  selector: 'app-task-card',
  template: \`
    <div class="card" [class.done]="done">
      {{ title }}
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

const STYLES_AFTER_DIRECTIVES = STYLES_AFTER_BINDING + `.card.highlight { background: #fffbeb; border-color: #d97706; }
`;

/** The tasks, by lesson. Together they build one project: a small task board. */
export const TOPIC_TASKS: Partial<Record<TopicId, TopicTask>> = {
  'getting-started': {
    topicId: 'getting-started',
    title: 'Make the app yours',
    intro: 'Every Angular app starts as a component with a template. Change this one and watch the preview follow.',
    files: ['app.ts'],
    checkpoint: {},
    checks: [
      { label: 'Change the title to your own board name', passes: (f) => /title\s*=\s*(['"`])(?!Task Board\1)[^'"`]+\1/.test(f['app.ts'] ?? '') },
      { label: 'Add a subtitle property to the App class', passes: (f) => has(f, 'app.ts', /\bsubtitle\s*=/) },
      { label: 'Show it in the template with {{ subtitle }}', passes: (f) => has(f, 'app.ts', /\{\{\s*subtitle\s*\}\}/) },
    ],
    hint: 'A class property is a line like  subtitle = "Things to do today";  and the template reads it with {{ subtitle }}. Press Run after each change.',
    solution: {
      'app.ts': `import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: \`
    <h1>{{ title }}</h1>
    <p class="hint">{{ subtitle }}</p>
  \`,
})
export class App {
  title = 'My Board';
  subtitle = 'Things to do today';
}
`,
    },
  },

  components: {
    topicId: 'components',
    title: 'Build a task card',
    intro: 'A component is a class, a template and a selector. Build one for a single task, then use it twice.',
    files: ['task-card.ts', 'app.ts'],
    checkpoint: {
      'task-card.ts': `import { Component } from '@angular/core';

@Component({
  selector: 'app-task-card',
  template: \`<div class="card">TODO: show a task here</div>\`,
})
export class TaskCard {}
`,
      'styles.css': `h1 { margin: 0 0 4px; font-size: 22px; }
.hint { margin: 0 0 16px; color: #78716c; font-size: 13px; }
.card { display: flex; align-items: center; gap: 10px; padding: 10px 12px; margin-bottom: 8px;
        border: 1px solid #d6d3d1; border-radius: 10px; }
`,
    },
    checks: [
      { label: 'In task-card.ts, replace the TODO with a real task name in the template', passes: (f) => has(f, 'task-card.ts', /template\s*:/) && !/TODO/.test(f['task-card.ts'] ?? '') },
      { label: 'In app.ts, import TaskCard and add it to imports: [ ]', passes: (f) => has(f, 'app.ts', /import\s*\{\s*TaskCard\s*\}\s*from/) && has(f, 'app.ts', /imports\s*:\s*\[[^\]]*TaskCard/) },
      { label: 'Use <app-task-card /> at least twice in the App template', passes: (f) => count(f, 'app.ts', /<app-task-card\b/g) >= 2 },
    ],
    hint: 'The selector in task-card.ts is "app-task-card", so that is the tag to write in app.ts. A component can only be used in a template after it is listed in the imports of the component that uses it.',
    solution: {
      'task-card.ts': CARD_AFTER_COMPONENTS,
      'app.ts': APP_AFTER_COMPONENTS,
    },
  },

  binding: {
    topicId: 'binding',
    title: 'Bring the card to life',
    intro: 'Binding keeps the screen and the data in step. Give the task card a title, a done state and a button that changes it.',
    files: ['task-card.ts'],
    checkpoint: {
      'task-card.ts': CARD_AFTER_COMPONENTS,
      'app.ts': APP_AFTER_COMPONENTS,
      'styles.css': STYLES_AFTER_BINDING,
    },
    checks: [
      { label: 'Interpolation: add a title property and show it with {{ title }}', passes: (f) => has(f, 'task-card.ts', /\btitle\s*=/) && has(f, 'task-card.ts', /\{\{\s*title\s*\}\}/) },
      { label: 'Property binding: add a done property and bind it with [class.done]', passes: (f) => has(f, 'task-card.ts', /\bdone\s*=/) && has(f, 'task-card.ts', /\[class\.done\]\s*=\s*"[^"]*done/) },
      { label: 'Event binding: add a button with (click) that calls a method', passes: (f) => has(f, 'task-card.ts', /<button[^>]*\(click\)\s*=\s*"[^"]+"/) },
    ],
    hint: 'A button that flips a value looks like  <button (click)="toggle()">  with a method  toggle() { this.done = !this.done; }  in the class. Because the template reads done, the card updates by itself.',
    solution: {
      'task-card.ts': CARD_AFTER_BINDING,
    },
  },

  pipes: {
    topicId: 'pipes',
    title: 'Format the card',
    intro: 'A pipe changes how a value is shown without changing the value. Show a due date with a built-in pipe, then write your own pipe that shortens long titles.',
    files: ['task-card.ts', 'shorten.pipe.ts'],
    checkpoint: {
      'task-card.ts': CARD_AFTER_BINDING,
      'app.ts': APP_AFTER_COMPONENTS,
      'styles.css': STYLES_AFTER_BINDING,
      'shorten.pipe.ts': `import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'shorten' })
export class ShortenPipe implements PipeTransform {
  // TODO: return only the first "max" characters, followed by "…", when the text is longer than max.
  transform(value: string, max = 20): string {
    return value;
  }
}
`,
    },
    checks: [
      { label: 'In task-card.ts, add a due date to the class: due = new Date(2026, 0, 15);', passes: (f) => has(f, 'task-card.ts', /\bdue\s*=\s*new Date\(/) },
      { label: 'Show it with the date pipe: {{ due | date }}', passes: (f) => has(f, 'task-card.ts', /\{\{\s*due\s*\|\s*date\b/) },
      { label: 'Import DatePipe from @angular/common and add it to imports: [ ]', passes: (f) => has(f, 'task-card.ts', /import\s*\{[^}]*\bDatePipe\b[^}]*\}\s*from\s*'@angular\/common'/) && has(f, 'task-card.ts', /imports\s*:\s*\[[^\]]*\bDatePipe\b/) },
      { label: 'In shorten.pipe.ts, make transform cut the text with slice()', passes: (f) => has(f, 'shorten.pipe.ts', /\.(slice|substring)\(/) },
      { label: 'Use it on the title: {{ title | shorten }}', passes: (f) => has(f, 'task-card.ts', /\|\s*shorten\b/) },
      { label: 'Import ShortenPipe in task-card.ts and add it to imports: [ ]', passes: (f) => has(f, 'task-card.ts', /import\s*\{\s*ShortenPipe\s*\}\s*from/) && has(f, 'task-card.ts', /imports\s*:\s*\[[^\]]*\bShortenPipe\b/) },
    ],
    hint: 'A pipe is used in the template after a bar:  {{ due | date: "mediumDate" }}.  A standalone component must list every pipe it uses in imports: [ ], just like a component. In your own pipe, text.slice(0, max) gives the first max characters.',
    solution: {
      'task-card.ts': `import { Component } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ShortenPipe } from './shorten.pipe';

@Component({
  selector: 'app-task-card',
  imports: [DatePipe, ShortenPipe],
  template: \`
    <div class="card" [class.done]="done">
      {{ title | shorten }} (due {{ due | date: 'mediumDate' }})
      <button type="button" (click)="toggle()">{{ done ? 'Undo' : 'Done' }}</button>
    </div>
  \`,
})
export class TaskCard {
  title = 'Write the first component';
  due = new Date(2026, 0, 15);
  done = false;

  toggle() {
    this.done = !this.done;
  }
}
`,
      'shorten.pipe.ts': `import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'shorten' })
export class ShortenPipe implements PipeTransform {
  transform(value: string, max = 20): string {
    return value.length > max ? value.slice(0, max) + '…' : value;
  }
}
`,
    },
  },

  directives: {
    topicId: 'directives',
    title: 'Show the whole board',
    intro: 'Directives add logic and behaviour to a template. Loop over a list of tasks with @for, handle an empty list, then write a directive that highlights a task when the mouse is over it.',
    files: ['app.ts', 'highlight.directive.ts'],
    checkpoint: {
      'task-card.ts': CARD_AFTER_BINDING,
      'app.ts': APP_AFTER_COMPONENTS,
      'styles.css': STYLES_AFTER_DIRECTIVES,
      'highlight.directive.ts': `import { Directive } from '@angular/core';

@Directive({
  selector: '[appHighlight]',
  host: {
    // TODO: add the class "highlight" while the pointer is over the element, and remove it when the pointer leaves.
  },
})
export class HighlightDirective {}
`,
    },
    checks: [
      { label: 'In app.ts, add a list to the App class: tasks = [ { id: 1, title: "…" }, … ];', passes: (f) => has(f, 'app.ts', /\btasks\s*=\s*\[/) },
      { label: 'Loop over it in the template with @for (task of tasks; track task.id)', passes: (f) => has(f, 'app.ts', /@for\s*\(\s*\w+\s+of\s+tasks\b[^)]*;\s*track\s+\S+/) },
      {
        label: "Show each task's title inside the loop: {{ task.title }}",
        passes: (f) => {
          const loop = /@for\s*\(\s*(\w+)\s+of\s+tasks\b/.exec(f['app.ts'] ?? '');
          return !!loop && new RegExp(`\\{\\{\\s*${loop[1]}\\.\\w+`).test(f['app.ts'] ?? '');
        },
      },
      { label: 'Handle an empty list with @empty { … } after the loop', passes: (f) => has(f, 'app.ts', /\}\s*@empty\s*\{/) },
      { label: 'In highlight.directive.ts, fill host: (mouseenter), (mouseleave) and [class.highlight]', passes: (f) => has(f, 'highlight.directive.ts', /\(mouseenter\)/) && has(f, 'highlight.directive.ts', /\(mouseleave\)/) && has(f, 'highlight.directive.ts', /\[class\.highlight\]/) },
      { label: 'Use it: add appHighlight to the tasks and HighlightDirective to imports: [ ]', passes: (f) => has(f, 'app.ts', /\bappHighlight\b/) && has(f, 'app.ts', /imports\s*:\s*\[[^\]]*\bHighlightDirective\b/) },
    ],
    hint: 'Inside host you can bind to the element the directive sits on:  "(mouseenter)": "active.set(true)"  and  "[class.highlight]": "active()".  The class needs a signal named active:  active = signal(false);  To see @empty, set tasks to an empty list and press Run.',
    solution: {
      'app.ts': `import { Component } from '@angular/core';
import { HighlightDirective } from './highlight.directive';

@Component({
  selector: 'app-root',
  imports: [HighlightDirective],
  template: \`
    <h1>{{ title }}</h1>
    <p class="hint">Move the mouse over a task.</p>
    @for (task of tasks; track task.id) {
      <div class="card" appHighlight>{{ task.title }}</div>
    } @empty {
      <p class="hint">Nothing to do yet.</p>
    }
  \`,
})
export class App {
  title = 'Task Board';
  tasks = [
    { id: 1, title: 'Write the first component' },
    { id: 2, title: 'Learn pipes' },
    { id: 3, title: 'Add a directive' },
  ];
}
`,
      'highlight.directive.ts': `import { Directive, signal } from '@angular/core';

@Directive({
  selector: '[appHighlight]',
  host: {
    '[class.highlight]': 'active()',
    '(mouseenter)': 'active.set(true)',
    '(mouseleave)': 'active.set(false)',
  },
})
export class HighlightDirective {
  active = signal(false);
}
`,
    },
  },

  communication: {
    topicId: 'communication',
    title: 'Make the card reusable',
    intro: 'Right now every card shows the same text. Turn the card into a component the parent controls: it receives a title, keeps a done state the parent can share, and tells the parent when it is toggled.',
    files: ['task-card.ts', 'app.ts'],
    checkpoint: {
      'task-card.ts': CARD_AFTER_BINDING,
      'app.ts': APP_AFTER_COMPONENTS,
      'styles.css': STYLES_AFTER_DIRECTIVES,
    },
    checks: [
      { label: 'In task-card.ts, make the title an input: title = input.required<string>();', passes: (f) => has(f, 'task-card.ts', /\btitle\s*=\s*input(?:\.required)?\s*(?:<[^>]*>)?\s*\(/) },
      { label: 'Read it in the template as a function call: {{ title() }}', passes: (f) => has(f, 'task-card.ts', /\{\{\s*title\(\)/) },
      { label: 'Make done a model: done = model(false);', passes: (f) => has(f, 'task-card.ts', /\bdone\s*=\s*model\s*(?:<[^>]*>)?\s*\(/) },
      { label: 'Add an output and emit it when the card is toggled: toggled = output<boolean>();', passes: (f) => has(f, 'task-card.ts', /\w+\s*=\s*output\s*(?:<[^>]*>)?\s*\(/) && has(f, 'task-card.ts', /\.emit\(/) },
      { label: 'In app.ts, import TaskCard and give each card a title: <app-task-card title="…" />', passes: (f) => has(f, 'app.ts', /<app-task-card[^>]*\btitle\s*=/) && has(f, 'app.ts', /imports\s*:\s*\[[^\]]*\bTaskCard\b/) },
      { label: 'Listen to the output in app.ts: <app-task-card (toggled)="…" />', passes: (f) => has(f, 'app.ts', /<app-task-card[^>]*\(\w+\)\s*=/) },
    ],
    hint: 'input, model and output are functions you import from @angular/core. A signal input is read by calling it, so the template says title() and done(). A model is changed with done.update(...) or done.set(...). Inside the class, this.toggled.emit(this.done()) sends the value to the parent.',
    solution: {
      'task-card.ts': `import { Component, input, model, output } from '@angular/core';

@Component({
  selector: 'app-task-card',
  template: \`
    <div class="card" [class.done]="done()">
      {{ title() }}
      <button type="button" (click)="toggle()">{{ done() ? 'Undo' : 'Done' }}</button>
    </div>
  \`,
})
export class TaskCard {
  title = input.required<string>();
  done = model(false);
  toggled = output<boolean>();

  toggle() {
    this.done.update((d) => !d);
    this.toggled.emit(this.done());
  }
}
`,
      'app.ts': `import { Component, signal } from '@angular/core';
import { TaskCard } from './task-card';

@Component({
  selector: 'app-root',
  imports: [TaskCard],
  template: \`
    <h1>{{ title }}</h1>
    <p class="hint">{{ finished() }} of 2 done</p>
    <app-task-card title="Write the first component" (toggled)="onToggled($event)" />
    <app-task-card title="Learn pipes" (toggled)="onToggled($event)" />
  \`,
})
export class App {
  title = 'Task Board';
  finished = signal(0);

  onToggled(done: boolean) {
    this.finished.update((n) => (done ? n + 1 : n - 1));
  }
}
`,
    },
  },
};

export function taskFor(topicId: TopicId): TopicTask | undefined {
  return TOPIC_TASKS[topicId];
}
