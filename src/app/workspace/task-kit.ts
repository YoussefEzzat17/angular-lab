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
  /** 'tests' runs the learner's .spec.ts files with Jasmine and shows the results, instead of starting the app. */
  mode?: 'app' | 'tests';
  checks: TaskCheck[];
  hint: string;
  /** A section id of this task's lesson: rung 1 of the hint ladder links to it. */
  lessonSection?: string;
  /** Rung 2 of the hint ladder: a question that points at the idea the first check needs. Never code. */
  nudge?: string;
  /** One possible answer, for the files in `files` that the task asks the learner to change. */
  solution: ProjectFiles;
}

export const has = (files: ProjectFiles, path: string, pattern: RegExp): boolean => pattern.test(files[path] ?? '');
export const count = (files: ProjectFiles, path: string, pattern: RegExp): number => (files[path]?.match(pattern) ?? []).length;

/** The project as it stands once the components task is done. Opening a later task adds these if they are missing. */
export const CARD_AFTER_COMPONENTS = `import { Component } from '@angular/core';

@Component({
  selector: 'app-task-card',
  template: \`<div class="card">Write the first component</div>\`,
})
export class TaskCard {}
`;

export const APP_AFTER_COMPONENTS = `import { Component } from '@angular/core';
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

export const STYLES_AFTER_BINDING = `h1 { margin: 0 0 4px; font-size: 22px; }
.hint { margin: 0 0 16px; color: #78716c; font-size: 13px; }
.card { display: flex; align-items: center; gap: 10px; padding: 10px 12px; margin-bottom: 8px;
        border: 1px solid #d6d3d1; border-radius: 10px; }
.card.done { background: #ecfdf5; border-color: #6ee7b7; text-decoration: line-through; color: #57534e; }
.card button { margin-left: auto; }
`;

export const CARD_AFTER_BINDING = `import { Component } from '@angular/core';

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

export const STYLES_AFTER_DIRECTIVES = STYLES_AFTER_BINDING + `.card.highlight { background: #fffbeb; border-color: #d97706; }
`;

export const STYLES_AFTER_PROJECTION = STYLES_AFTER_DIRECTIVES + `.panel { padding: 14px; border: 1px solid #d6d3d1; border-radius: 14px; }
.panel h2 { margin: 0 0 10px; font-size: 16px; }
`;


/** Styles for the later lessons. Every later checkpoint ships these, so a learner never loses a class an earlier task added. */
export const STYLES_LATER = STYLES_AFTER_PROJECTION + `.nav { display: flex; gap: 14px; margin: 0 0 14px; }
.nav a { color: #b45309; font-weight: 600; }
.field { display: block; margin-bottom: 10px; font-size: 14px; }
.field input { display: block; width: 100%; box-sizing: border-box; margin-top: 4px; padding: 8px 10px; border: 1px solid #d6d3d1; border-radius: 8px; font: inherit; }
.error { margin: 0 0 8px; color: #be123c; font-size: 13px; }
.badge { display: inline-block; padding: 1px 8px; border-radius: 999px; background: #e7e5e4; font-size: 12px; }
.row { display: flex; gap: 8px; align-items: center; margin-bottom: 8px; }
.cols { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.card[cdkdrag] { cursor: grab; }
.cdk-drag-preview { box-sizing: border-box; padding: 10px 12px; border: 1px solid #d6d3d1; border-radius: 10px; background: #fff; box-shadow: 0 6px 18px rgba(0, 0, 0, 0.2); }
.cdk-drag-placeholder { opacity: 0.35; }
.cdk-drag-animating, .cdk-drop-list-dragging .card:not(.cdk-drag-placeholder) { transition: transform 200ms ease; }
`;

/** The starter entry file: no providers yet. */
export const MAIN_PLAIN = `import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';

bootstrapApplication(App).catch((error) => console.error(error));
`;

/** The preview has no server to answer deep links, so the router keeps its path after a # (withHashLocation). */
export const MAIN_WITH_ROUTER = `import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, withHashLocation } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

bootstrapApplication(App, { providers: [provideRouter(routes, withHashLocation())] }).catch((error) => console.error(error));
`;

export const PAGES_TS = `import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  template: \`<h2>Home</h2><p class="hint">Your tasks live here.</p>\`,
})
export class Home {}

@Component({
  selector: 'app-about',
  template: \`<h2>About</h2><p class="hint">A small task board.</p>\`,
})
export class About {}

@Component({
  selector: 'app-admin',
  template: \`<h2>Admin area</h2><p class="hint">Only for logged-in visitors.</p>\`,
})
export class Admin {}
`;

export const ROUTES_AFTER_ROUTING = `import { Routes } from '@angular/router';
import { About, Home } from './pages';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'about', component: About },
];
`;

export const APP_AFTER_ROUTING = `import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: \`
    <h1>{{ title }}</h1>
    <nav class="nav">
      <a routerLink="/">Home</a>
      <a routerLink="/about">About</a>
    </nav>
    <router-outlet />
  \`,
})
export class App {
  title = 'Task Board';
}
`;

/** An app.ts that imports one component and shows it under the title. */
export const SHOW_IN_APP = (selector: string, className: string, file: string) => `import { Component } from '@angular/core';
import { ${className} } from './${file}';

@Component({
  selector: 'app-root',
  imports: [${className}],
  template: \`
    <h1>{{ title }}</h1>
    <${selector} />
  \`,
})
export class App {
  title = 'Task Board';
}
`;

