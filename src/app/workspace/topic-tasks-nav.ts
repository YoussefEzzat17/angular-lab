import type { TopicId } from '../core/models/learning.models';
import {
  APP_AFTER_COMPONENTS, APP_AFTER_ROUTING, CARD_AFTER_BINDING, MAIN_PLAIN, MAIN_WITH_ROUTER, PAGES_TS, ROUTES_AFTER_ROUTING,
  STYLES_LATER, SHOW_IN_APP, count, has, type TopicTask,
} from './task-kit';

/** Forms, navigation and the reactive lessons: forms, routing, guards, signals, signal forms and RxJS. */
export const NAV_TASKS: Partial<Record<TopicId, TopicTask>> = {
  forms: {
    topicId: 'forms',
    lessonSection: 'reactive',
    nudge: 'Which object stands for the whole form in the class, and which one stands for a single field inside it?',
    title: 'Add a task form',
    intro: 'A reactive form is built in the class, then connected to the template. Create a form with one required field, show a message when it is missing, and add the title to a list when the form is valid.',
    files: ['task-form.ts', 'app.ts'],
    checkpoint: {
      'task-card.ts': CARD_AFTER_BINDING,
      'app.ts': APP_AFTER_COMPONENTS,
      'styles.css': STYLES_LATER,
      'task-form.ts': `import { Component } from '@angular/core';

@Component({
  selector: 'app-task-form',
  template: \`
    <form>
      <label class="field">Task title <input type="text" /></label>
      <button type="submit">Add task</button>
    </form>
    <!-- TODO: connect the form to a group of controls, require the title, and show a message when it is missing. -->
  \`,
})
export class TaskForm {}
`,
    },
    checks: [
      { label: 'In task-form.ts, build the model: form = new FormGroup({ title: new FormControl("") })', passes: (f) => has(f, 'task-form.ts', /new FormGroup\s*\(/) && has(f, 'task-form.ts', /new FormControl\s*(<[^>]*>)?\s*\(/) },
      { label: 'Make the title required with Validators.required', passes: (f) => has(f, 'task-form.ts', /Validators\.required/) },
      { label: 'Connect the template: [formGroup]="form" on the <form> and formControlName="title" on the input', passes: (f) => has(f, 'task-form.ts', /\[formGroup\]\s*=/) && has(f, 'task-form.ts', /formControlName\s*=/) },
      { label: 'Import ReactiveFormsModule from @angular/forms and add it to imports: [ ]', passes: (f) => has(f, 'task-form.ts', /import\s*\{[^}]*\bReactiveFormsModule\b[^}]*\}\s*from\s*'@angular\/forms'/) && has(f, 'task-form.ts', /imports\s*:\s*\[[^\]]*\bReactiveFormsModule\b/) },
      { label: 'Handle the submit with (ngSubmit)="add()" and write add()', passes: (f) => has(f, 'task-form.ts', /\(ngSubmit\)\s*=\s*"\s*\w+\(/) && has(f, 'task-form.ts', /\badd\s*\(\s*\)\s*\{/) },
      { label: 'Show a message with @if when the title is invalid and touched', passes: (f) => has(f, 'task-form.ts', /@if\s*\([^{]*(invalid|errors|hasError)/) },
      { label: 'In app.ts, import TaskForm and show it with <app-task-form />', passes: (f) => has(f, 'app.ts', /<app-task-form\b/) && has(f, 'app.ts', /imports\s*:\s*\[[^\]]*\bTaskForm\b/) },
    ],
    hint: 'Typed controls keep the value a string:  new FormControl("", { nonNullable: true, validators: [Validators.required] }).  In add(), stop when the form is invalid and call this.form.markAllAsTouched() so the message can show, otherwise read this.form.controls.title.value and push it to a signal list.',
    solution: {
      'task-form.ts': `import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-task-form',
  imports: [ReactiveFormsModule],
  template: \`
    <form [formGroup]="form" (ngSubmit)="add()">
      <label class="field">Task title <input type="text" formControlName="title" /></label>
      <button type="submit">Add task</button>
      @if (form.controls.title.invalid && form.controls.title.touched) {
        <p class="error">A title is required.</p>
      }
    </form>
    <p class="hint">Added: {{ added().join(', ') || 'nothing yet' }}</p>
  \`,
})
export class TaskForm {
  form = new FormGroup({
    title: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });
  added = signal<string[]>([]);

  add() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.added.update((list) => [...list, this.form.controls.title.value]);
    this.form.reset();
  }
}
`,
      'app.ts': SHOW_IN_APP('app-task-form', 'TaskForm', 'task-form'),
    },
  },

  routing: {
    topicId: 'routing',
    lessonSection: 'basics',
    nudge: 'What two things does each route connect, and which path matches the page shown at the bare address?',
    title: 'Add two pages',
    intro: 'The router shows a different component for each URL. Define two routes, hand them to the router, then add links and a place to show the page. The preview keeps the page name after a # because it runs without a server.',
    files: ['app.routes.ts', 'main.ts', 'app.ts'],
    checkpoint: {
      'task-card.ts': CARD_AFTER_BINDING,
      'pages.ts': PAGES_TS,
      'app.routes.ts': `import { Routes } from '@angular/router';

export const routes: Routes = [
  // TODO: one route for the home page and one for the about page, using Home and About from ./pages.
];
`,
      'main.ts': MAIN_PLAIN,
      'app.ts': APP_AFTER_COMPONENTS,
      'styles.css': STYLES_LATER,
    },
    checks: [
      { label: 'In app.routes.ts, add the home route: { path: "", component: Home }', passes: (f) => has(f, 'app.routes.ts', /path\s*:\s*(''|"")/) && has(f, 'app.routes.ts', /component\s*:\s*Home\b/) },
      { label: 'Add the about route: { path: "about", component: About }', passes: (f) => has(f, 'app.routes.ts', /path\s*:\s*['"]about['"]/) && has(f, 'app.routes.ts', /component\s*:\s*About\b/) },
      { label: 'In main.ts, give the routes to the router: provideRouter(routes, withHashLocation())', passes: (f) => has(f, 'main.ts', /provideRouter\s*\(\s*routes/) && has(f, 'main.ts', /withHashLocation\s*\(/) },
      { label: 'In app.ts, show the current page with <router-outlet /> and import RouterOutlet', passes: (f) => has(f, 'app.ts', /<router-outlet\b/) && has(f, 'app.ts', /imports\s*:\s*\[[^\]]*\bRouterOutlet\b/) },
      { label: 'Add links with routerLink and import RouterLink', passes: (f) => count(f, 'app.ts', /routerLink\s*=/g) >= 2 && has(f, 'app.ts', /imports\s*:\s*\[[^\]]*\bRouterLink\b/) },
    ],
    hint: 'A route is an object:  { path: "about", component: About }.  provideRouter goes in the providers of bootstrapApplication:  bootstrapApplication(App, { providers: [provideRouter(routes, withHashLocation())] }).  Links look like  <a routerLink="/about">About</a>.',
    solution: {
      'app.routes.ts': ROUTES_AFTER_ROUTING,
      'main.ts': MAIN_WITH_ROUTER,
      'app.ts': APP_AFTER_ROUTING,
    },
  },

  guards: {
    topicId: 'guards',
    lessonSection: 'can-activate',
    nudge: 'How does a guard function get hold of the service that knows whether the visitor is logged in?',
    title: 'Guard the admin page',
    intro: 'A guard decides whether a route may open. The admin page below opens for anyone. Make it open only when the visitor is logged in, and send everyone else to the home page. If app.ts has no Admin link or Log in button, press Reset file on it.',
    files: ['auth.guard.ts', 'app.routes.ts', 'app.ts'],
    checkpoint: {
      'pages.ts': PAGES_TS,
      'auth.ts': `import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Auth {
  loggedIn = signal(false);

  toggle() {
    this.loggedIn.update((value) => !value);
  }
}
`,
      'auth.guard.ts': `import { CanActivateFn } from '@angular/router';

export const authGuard: CanActivateFn = () => {
  // TODO: allow the route only for a logged-in visitor, and send everyone else to the home page.
  return true;
};
`,
      'app.routes.ts': `import { Routes } from '@angular/router';
import { About, Admin, Home } from './pages';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'about', component: About },
  { path: 'admin', component: Admin },
];
`,
      'main.ts': MAIN_WITH_ROUTER,
      'app.ts': `import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Auth } from './auth';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: \`
    <h1>{{ title }}</h1>
    <nav class="nav">
      <a routerLink="/">Home</a>
      <a routerLink="/about">About</a>
      <a routerLink="/admin">Admin</a>
      <button type="button" (click)="auth.toggle()">{{ auth.loggedIn() ? 'Log out' : 'Log in' }}</button>
    </nav>
    <router-outlet />
  \`,
})
export class App {
  title = 'Task Board';
  auth = inject(Auth);
}
`,
      'styles.css': STYLES_LATER,
    },
    checks: [
      { label: 'In auth.guard.ts, get the Auth service with inject(Auth)', passes: (f) => has(f, 'auth.guard.ts', /inject\s*\(\s*Auth\s*\)/) },
      { label: 'Read whether the visitor is logged in: auth.loggedIn()', passes: (f) => has(f, 'auth.guard.ts', /\.loggedIn\s*\(\s*\)/) },
      { label: 'Send everyone else home with Router.createUrlTree(["/"])', passes: (f) => has(f, 'auth.guard.ts', /inject\s*\(\s*Router\s*\)/) && has(f, 'auth.guard.ts', /createUrlTree\s*\(/) },
      { label: 'In app.routes.ts, protect the admin route: canActivate: [authGuard]', passes: (f) => has(f, 'app.routes.ts', /canActivate\s*:\s*\[\s*authGuard\s*\]/) },
    ],
    hint: 'A guard is a function that returns true to let the visitor in, or a UrlTree to redirect. Call inject(...) inside the function to get services. The route is protected by adding  canActivate: [authGuard]  to its object, and authGuard must be imported there.',
    solution: {
      'auth.guard.ts': `import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from './auth';

export const authGuard: CanActivateFn = () => {
  const auth = inject(Auth);
  return auth.loggedIn() ? true : inject(Router).createUrlTree(['/']);
};
`,
      'app.routes.ts': `import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';
import { About, Admin, Home } from './pages';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'about', component: About },
  { path: 'admin', component: Admin, canActivate: [authGuard] },
];
`,
    },
  },

  signals: {
    topicId: 'signals',
    lessonSection: 'basics',
    nudge: 'How do you change a signal that holds a list, so the new list is built from the old one?',
    title: 'Make the board reactive',
    intro: 'A signal holds a value and tells Angular when it changes. Add tasks and toggle them by updating one signal, derive the number of open tasks with computed(), and log it with effect().',
    files: ['board.ts', 'app.ts'],
    checkpoint: {
      'task-card.ts': CARD_AFTER_BINDING,
      'app.ts': APP_AFTER_COMPONENTS,
      'styles.css': STYLES_LATER,
      'board.ts': `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-board',
  template: \`
    <p class="hint">{{ tasks().length }} tasks</p>
    <button type="button" (click)="add()">Add a task</button>
    @for (task of tasks(); track task.id) {
      <div class="card" [class.done]="task.done">
        {{ task.title }}
        <button type="button" (click)="toggle(task.id)">{{ task.done ? 'Undo' : 'Done' }}</button>
      </div>
    }
  \`,
})
export class Board {
  tasks = signal([
    { id: 1, title: 'Write the first component', done: false },
    { id: 2, title: 'Learn signals', done: false },
  ]);

  // TODO: fill in add() and toggle(), count the tasks that are still open, and log that count whenever it changes.
  add() {}

  toggle(id: number) {}
}
`,
    },
    checks: [
      { label: 'In add(), put a new task in the list with this.tasks.update(...)', passes: (f) => has(f, 'board.ts', /\badd\s*\(\s*\)\s*\{\s*this\.tasks\.(update|set)\s*\(/) },
      { label: 'In toggle(), flip the done flag of one task with this.tasks.update(...)', passes: (f) => has(f, 'board.ts', /\btoggle\s*\([^)]*\)\s*\{\s*this\.tasks\.(update|set)\s*\(/) },
      { label: 'Derive the open count: remaining = computed(() => ...)', passes: (f) => has(f, 'board.ts', /\bremaining\s*=\s*computed\s*\(/) },
      { label: 'Show it in the template: {{ remaining() }}', passes: (f) => has(f, 'board.ts', /\{\{\s*remaining\(\)/) },
      { label: 'Log it with effect() whenever it changes', passes: (f) => /\beffect\s*\(\s*\(\)\s*=>[\s\S]*?console\.log/.test(f['board.ts'] ?? '') },
      { label: 'In app.ts, import Board and show it with <app-board />', passes: (f) => has(f, 'app.ts', /<app-board\b/) && has(f, 'app.ts', /imports\s*:\s*\[[^\]]*\bBoard\b/) },
    ],
    hint: 'Signals are never changed in place. update() gets the old list and returns a new one:  this.tasks.update((list) => [...list, newTask]).  A computed reads signals by calling them:  computed(() => this.tasks().filter((t) => !t.done).length).  effect() goes in the constructor.',
    solution: {
      'board.ts': `import { Component, computed, effect, signal } from '@angular/core';

@Component({
  selector: 'app-board',
  template: \`
    <p class="hint">{{ remaining() }} of {{ tasks().length }} open</p>
    <button type="button" (click)="add()">Add a task</button>
    @for (task of tasks(); track task.id) {
      <div class="card" [class.done]="task.done">
        {{ task.title }}
        <button type="button" (click)="toggle(task.id)">{{ task.done ? 'Undo' : 'Done' }}</button>
      </div>
    }
  \`,
})
export class Board {
  tasks = signal([
    { id: 1, title: 'Write the first component', done: false },
    { id: 2, title: 'Learn signals', done: false },
  ]);
  remaining = computed(() => this.tasks().filter((t) => !t.done).length);

  constructor() {
    effect(() => console.log('open tasks:', this.remaining()));
  }

  add() {
    this.tasks.update((list) => [...list, { id: list.length + 1, title: 'New task ' + (list.length + 1), done: false }]);
  }

  toggle(id: number) {
    this.tasks.update((list) => list.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }
}
`,
      'app.ts': SHOW_IN_APP('app-board', 'Board', 'board'),
    },
  },

  'signal-forms': {
    topicId: 'signal-forms',
    lessonSection: 'model',
    nudge: 'What does a signal form wrap, and which function turns that into a form with fields?',
    title: 'Build a sign-up form',
    intro: 'A signal form wraps a signal that holds your data. Turn the plain inputs below into fields of one form, add the rules in one place, and show the messages each field produces.',
    files: ['signup.ts', 'app.ts'],
    checkpoint: {
      'task-card.ts': CARD_AFTER_BINDING,
      'app.ts': APP_AFTER_COMPONENTS,
      'styles.css': STYLES_LATER,
      'signup.ts': `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-signup',
  template: \`
    <label class="field">Email <input type="text" /></label>
    <label class="field">Password <input type="password" /></label>
    <p class="hint">Nothing is checked yet.</p>
  \`,
})
export class Signup {
  model = signal({ email: '', password: '' });

  // TODO: wrap the model in a signal form with rules for both fields.
}
`,
    },
    checks: [
      { label: 'Create the form from the model: f = form(this.model, (path) => { ... })', passes: (f) => has(f, 'signup.ts', /\bform\s*\(\s*this\.model/) },
      { label: 'Add rules in that function: required(path.email), email(path.email), minLength(path.password, 8)', passes: (f) => has(f, 'signup.ts', /\brequired\s*\(\s*path\./) && has(f, 'signup.ts', /\bemail\s*\(\s*path\./) && has(f, 'signup.ts', /\bminLength\s*\(\s*path\./) },
      { label: 'Bind both inputs with [formField]="f.email" and [formField]="f.password"', passes: (f) => count(f, 'signup.ts', /\[formField\]\s*=/g) >= 2 },
      { label: 'Import FormField from @angular/forms/signals and add it to imports: [ ]', passes: (f) => has(f, 'signup.ts', /from\s*'@angular\/forms\/signals'/) && has(f, 'signup.ts', /imports\s*:\s*\[[^\]]*\bFormField\b/) },
      { label: 'Show the messages of a field with @for over f.email().errors()', passes: (f) => has(f, 'signup.ts', /@for\s*\([^{]*\.errors\(\)/) },
      { label: 'In app.ts, import Signup and show it with <app-signup />', passes: (f) => has(f, 'app.ts', /<app-signup\b/) && has(f, 'app.ts', /imports\s*:\s*\[[^\]]*\bSignup\b/) },
    ],
    hint: 'form() returns a tree of fields: f.email is the field, f.email() is its state, and f.email().errors() lists the broken rules. Give a rule a message with required(path.email, { message: "Enter your email" }). The class property that holds the form must come after the model it wraps.',
    solution: {
      'signup.ts': `import { Component, signal } from '@angular/core';
import { email, form, FormField, minLength, required } from '@angular/forms/signals';

@Component({
  selector: 'app-signup',
  imports: [FormField],
  template: \`
    <label class="field">Email <input type="text" [formField]="f.email" /></label>
    @for (error of f.email().errors(); track error.kind) {
      <p class="error">{{ error.message }}</p>
    }
    <label class="field">Password <input type="password" [formField]="f.password" /></label>
    @for (error of f.password().errors(); track error.kind) {
      <p class="error">{{ error.message }}</p>
    }
    <p class="hint">{{ f().valid() ? 'Ready to sign up' : 'Fix the fields above' }}</p>
  \`,
})
export class Signup {
  model = signal({ email: '', password: '' });
  f = form(this.model, (path) => {
    required(path.email, { message: 'Enter your email' });
    email(path.email, { message: 'That is not an email' });
    required(path.password, { message: 'Enter a password' });
    minLength(path.password, 8, { message: 'Use at least 8 characters' });
  });
}
`,
      'app.ts': SHOW_IN_APP('app-signup', 'Signup', 'signup'),
    },
  },

  rxjs: {
    topicId: 'rxjs',
    lessonSection: 'subjects',
    nudge: 'Which kind of stream lets your own code push values into it, one for each keystroke?',
    title: 'Search with a stream',
    intro: 'Typing is a stream of events. Send each keystroke into a Subject, wait until the user pauses, ignore repeats, and update the results from the stream. Stop listening when the component is destroyed.',
    files: ['search.ts', 'app.ts'],
    checkpoint: {
      'task-card.ts': CARD_AFTER_BINDING,
      'app.ts': APP_AFTER_COMPONENTS,
      'styles.css': STYLES_LATER,
      'search.ts': `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-search',
  template: \`
    <label class="field">Search tasks <input type="text" (input)="onType($any($event.target).value)" /></label>
    <p class="hint">Searching for: {{ term() || 'nothing' }}</p>
    @for (result of results(); track result) {
      <div class="card">{{ result }}</div>
    }
  \`,
})
export class Search {
  tasks = ['Write the first component', 'Learn pipes', 'Add a directive', 'Make the card reusable'];
  term = signal('');
  results = signal<string[]>([]);

  // TODO: turn what the user types into a stream, so searching waits for a pause and ignores repeats.
  onType(value: string) {}
}
`,
    },
    checks: [
      { label: 'Create a stream of typed text: typed = new Subject<string>()', passes: (f) => has(f, 'search.ts', /new Subject\s*(<[^>]*>)?\s*\(/) },
      { label: 'In onType(), push the value into it with .next(value)', passes: (f) => has(f, 'search.ts', /\bonType\s*\([^)]*\)\s*\{[\s\S]*?\.next\s*\(/) },
      { label: 'Wait for a pause with debounceTime(300)', passes: (f) => has(f, 'search.ts', /\bdebounceTime\s*\(/) },
      { label: 'Ignore repeats with distinctUntilChanged()', passes: (f) => has(f, 'search.ts', /\bdistinctUntilChanged\s*\(/) },
      { label: 'Listen with .subscribe(...) and update term and results inside it', passes: (f) => has(f, 'search.ts', /\.subscribe\s*\(/) && has(f, 'search.ts', /\bresults\.set\s*\(/) },
      { label: 'Stop listening on destroy with takeUntilDestroyed()', passes: (f) => has(f, 'search.ts', /\btakeUntilDestroyed\s*\(/) },
      { label: 'In app.ts, import Search and show it with <app-search />', passes: (f) => has(f, 'app.ts', /<app-search\b/) && has(f, 'app.ts', /imports\s*:\s*\[[^\]]*\bSearch\b/) },
    ],
    hint: 'A Subject is a stream you push values into with next(). Build the pipeline once, in the constructor:  this.typed.pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed()).subscribe((text) => { ... }).  takeUntilDestroyed works in the constructor because that is an injection context.',
    solution: {
      'search.ts': `import { Component, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, map, Subject } from 'rxjs';

@Component({
  selector: 'app-search',
  template: \`
    <label class="field">Search tasks <input type="text" (input)="onType($any($event.target).value)" /></label>
    <p class="hint">Searching for: {{ term() || 'nothing' }}</p>
    @for (result of results(); track result) {
      <div class="card">{{ result }}</div>
    }
  \`,
})
export class Search {
  tasks = ['Write the first component', 'Learn pipes', 'Add a directive', 'Make the card reusable'];
  term = signal('');
  results = signal<string[]>([]);
  private typed = new Subject<string>();

  constructor() {
    this.typed
      .pipe(debounceTime(300), map((text) => text.trim().toLowerCase()), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((text) => {
        this.term.set(text);
        this.results.set(text ? this.tasks.filter((task) => task.toLowerCase().includes(text)) : []);
      });
  }

  onType(value: string) {
    this.typed.next(value);
  }
}
`,
      'app.ts': SHOW_IN_APP('app-search', 'Search', 'search'),
    },
  },
};
