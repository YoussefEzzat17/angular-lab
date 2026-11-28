/** Files of the learner's project, by path. A path may have folders ("ui/task-card.ts"); there are no empty folders. */
export type ProjectFiles = Record<string, string>;

/** The file that starts the app. The preview needs it to exist. */
export const ENTRY_FILE = 'main.ts';

/**
 * The project every learner starts from: a tiny task board, as it stands after the first lesson's setup. Each lesson's
 * task (see topic-tasks.ts) adds to it, so the project grows with the learner. Templates are inline because the preview
 * compiles in the browser, where there is no build step to fetch template files.
 */
export const STARTER_PROJECT: ProjectFiles = {
  [ENTRY_FILE]: `import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';

bootstrapApplication(App).catch((error) => console.error(error));
`,
  'app.ts': `import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: \`
    <h1>{{ title }}</h1>
    <p class="hint">Edit this file and press Run to see the change.</p>
  \`,
})
export class App {
  title = 'Task Board';
}
`,
  'styles.css': `h1 { margin: 0 0 4px; font-size: 22px; }
.hint { margin: 0 0 16px; color: #78716c; font-size: 13px; }
`,
};
