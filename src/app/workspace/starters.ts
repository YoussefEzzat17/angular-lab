/** Files of the learner's project, by path. A path may have folders ("ui/task-card.ts"); there are no empty folders. */
export type ProjectFiles = Record<string, string>;

/** The file that starts the app. The preview needs it to exist. */
export const ENTRY_FILE = 'main.ts';

/**
 * The project every learner starts from: a small task board. The first lessons (getting started, components, data
 * binding) leave it in this state; later lessons will add to it. Templates are inline because the preview compiles in the
 * browser, where there is no build step to fetch template files.
 */
export const STARTER_PROJECT: ProjectFiles = {
  [ENTRY_FILE]: `import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';

bootstrapApplication(App).catch((error) => console.error(error));
`,
  'app.ts': `import { Component, signal } from '@angular/core';
import { TaskCard } from './task-card';

@Component({
  selector: 'app-root',
  imports: [TaskCard],
  template: \`
    <h1>{{ title }}</h1>
    <p class="hint">Edit this file and press Run to see the change.</p>

    <app-task-card
      title="Write the first component"
      [done]="true"
    />
    <app-task-card
      title="Bind data to the template"
      [done]="false"
      (toggled)="onToggled($event)"
    />

    <p>Toggled {{ toggles() }} times.</p>
  \`,
})
export class App {
  title = 'Task Board';
  toggles = signal(0);

  onToggled(done: boolean) {
    this.toggles.update((n) => n + 1);
    console.log('A task was marked as', done ? 'done' : 'open');
  }
}
`,
  'task-card.ts': `import { Component, input, model, output } from '@angular/core';

@Component({
  selector: 'app-task-card',
  template: \`
    <label class="card" [class.done]="done()">
      <input type="checkbox" [checked]="done()" (change)="toggle()" />
      {{ title() }}
    </label>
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
  'styles.css': `h1 { margin: 0 0 4px; font-size: 22px; }
.hint { margin: 0 0 16px; color: #78716c; font-size: 13px; }
.card { display: flex; align-items: center; gap: 10px; padding: 10px 12px; margin-bottom: 8px;
        border: 1px solid #d6d3d1; border-radius: 10px; cursor: pointer; }
.card.done { background: #ecfdf5; border-color: #6ee7b7; text-decoration: line-through; color: #57534e; }
`,
};
