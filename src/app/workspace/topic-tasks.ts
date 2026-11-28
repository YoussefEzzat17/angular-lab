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
      'styles.css': `h1 { margin: 0 0 4px; font-size: 22px; }
.hint { margin: 0 0 16px; color: #78716c; font-size: 13px; }
.card { display: flex; align-items: center; gap: 10px; padding: 10px 12px; margin-bottom: 8px;
        border: 1px solid #d6d3d1; border-radius: 10px; }
.card.done { background: #ecfdf5; border-color: #6ee7b7; text-decoration: line-through; color: #57534e; }
.card button { margin-left: auto; }
`,
    },
    checks: [
      { label: 'Interpolation: add a title property and show it with {{ title }}', passes: (f) => has(f, 'task-card.ts', /\btitle\s*=/) && has(f, 'task-card.ts', /\{\{\s*title\s*\}\}/) },
      { label: 'Property binding: add a done property and bind it with [class.done]', passes: (f) => has(f, 'task-card.ts', /\bdone\s*=/) && has(f, 'task-card.ts', /\[class\.done\]\s*=\s*"[^"]*done/) },
      { label: 'Event binding: add a button with (click) that calls a method', passes: (f) => has(f, 'task-card.ts', /<button[^>]*\(click\)\s*=\s*"[^"]+"/) },
    ],
    hint: 'A button that flips a value looks like  <button (click)="toggle()">  with a method  toggle() { this.done = !this.done; }  in the class. Because the template reads done, the card updates by itself.',
    solution: {
      'task-card.ts': `import { Component } from '@angular/core';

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
`,
    },
  },
};

export function taskFor(topicId: TopicId): TopicTask | undefined {
  return TOPIC_TASKS[topicId];
}
