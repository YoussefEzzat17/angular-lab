import type { TopicId } from '../core/models/learning.models';
import { APP_AFTER_COMPONENTS, CARD_AFTER_BINDING, MAIN_PLAIN, STYLES_LATER, SHOW_IN_APP, has, count, type TopicTask } from './task-kit';

const BASE = {
  'task-card.ts': CARD_AFTER_BINDING,
  'styles.css': STYLES_LATER,
};

const FAKE_BACKEND = `import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { delay, of } from 'rxjs';

/** A pretend server: it answers every request itself, and reports the Authorization header it received. */
export const fakeBackend: HttpInterceptorFn = (req) =>
  of(
    new HttpResponse({
      status: 200,
      body: { header: req.headers.get('Authorization'), todos: ['Write the first component', 'Learn pipes'] },
    }),
  ).pipe(delay(200));
`;

/** Services and data: dependency injection, HTTP, resource, interceptors and facades. */
export const DATA_TASKS: Partial<Record<TopicId, TopicTask>> = {
  'state-management': {
    topicId: 'state-management',
    lessonSection: 'service',
    nudge: 'Who should be allowed to change the state, and how can the store keep that power to itself while everyone else only reads?',
    title: 'Build a small store',
    intro: 'The list below works, but its state is open to everyone: the view changes the signal directly, and the count is stored by hand. Turn TodoStore into a proper store. Keep the state in one private signal, expose it through computed values, and change it only through methods that make new objects. The view should keep working without edits. (The editor here only knows Angular, so you build the store by hand. A SignalStore is the same idea written with withState, withComputed and withMethods.)',
    files: ['todo-store.ts', 'todo-list.ts', 'app.ts'],
    checkpoint: {
      ...BASE,
      'todo-store.ts': `import { Injectable, signal } from '@angular/core';

export interface Todo {
  id: number;
  title: string;
  done: boolean;
}

@Injectable({ providedIn: 'root' })
export class TodoStore {
  // TODO: keep all the state in one private signal, and expose read-only computed values instead.
  todos = signal<Todo[]>([]);
  remaining = signal(0);

  add(title: string) {}

  toggle(id: number) {}
}
`,
      'todo-list.ts': `import { Component, inject } from '@angular/core';
import { TodoStore } from './todo-store';

@Component({
  selector: 'app-todo-list',
  template: \`
    <button type="button" (click)="addOne()">Add a todo</button>
    <p class="hint">{{ store.remaining() }} left to do</p>
    @for (todo of store.todos(); track todo.id) {
      <div class="card" [class.done]="todo.done">
        {{ todo.title }}
        <button type="button" (click)="store.toggle(todo.id)">{{ todo.done ? 'Undo' : 'Done' }}</button>
      </div>
    }
  \`,
})
export class TodoList {
  store = inject(TodoStore);

  addOne() {
    this.store.add('Todo ' + (this.store.todos().length + 1));
  }
}
`,
      'app.ts': SHOW_IN_APP('app-todo-list', 'TodoList', 'todo-list'),
    },
    checks: [
      { label: 'Keep the state in one private signal, for example private readonly state = signal<{ todos: Todo[] }>(...)', passes: (f) => has(f, 'todo-store.ts', /private\s+(readonly\s+)?state\s*=\s*signal\s*[<(]/) },
      { label: 'Expose todos as a read-only computed value: todos = computed(() => this.state().todos)', passes: (f) => has(f, 'todo-store.ts', /\btodos\s*=\s*computed\s*\(/) },
      { label: 'Work out remaining with computed(), counting the todos that are not done', passes: (f) => has(f, 'todo-store.ts', /\bremaining\s*=\s*computed\s*\([\s\S]*?!\s*\w+\.done/) || has(f, 'todo-store.ts', /\bremaining\s*=\s*computed\s*\([\s\S]*?\.done\s*===?\s*false/) },
      { label: 'In add(), change the state with this.state.update(...)', passes: (f) => has(f, 'todo-store.ts', /\badd\s*\([^)]*\)\s*\{[\s\S]*?this\.state\.update\s*\(/) },
      { label: 'Add the todo by making a new array, with the spread operator: [...s.todos, ...]', passes: (f) => has(f, 'todo-store.ts', /\[\s*\.\.\.\s*\w+\.todos\s*,/) },
      { label: 'In toggle(), make a new todo with map and the spread operator, so no todo is changed in place', passes: (f) => has(f, 'todo-store.ts', /\btoggle\s*\([^)]*\)\s*\{[\s\S]*?\.map\s*\(/) && has(f, 'todo-store.ts', /\.\.\.\s*\w+\s*,\s*done\s*:/) },
      { label: 'Never push into an array: remove every .push() from the store', passes: (f) => has(f, 'todo-store.ts', /private\s+(readonly\s+)?state\s*=\s*signal\s*[<(]/) && !has(f, 'todo-store.ts', /\.push\s*\(/) },
    ],
    hint: 'Start with the shape:  private readonly state = signal<{ todos: Todo[] }>({ todos: [] });  then  todos = computed(() => this.state().todos);  and  remaining = computed(() => this.state().todos.filter((t) => !t.done).length);.  A method changes state with  this.state.update((s) => ({ ...s, todos: [...s.todos, newTodo] })).  For toggle, map over the todos and return { ...t, done: !t.done } for the one with the matching id. Give each new todo an id, for example Date.now() or the length plus one.',
    solution: {
      'todo-store.ts': `import { computed, Injectable, signal } from '@angular/core';

export interface Todo {
  id: number;
  title: string;
  done: boolean;
}

@Injectable({ providedIn: 'root' })
export class TodoStore {
  private readonly state = signal<{ todos: Todo[] }>({ todos: [] });

  readonly todos = computed(() => this.state().todos);
  readonly remaining = computed(() => this.state().todos.filter((t) => !t.done).length);

  add(title: string) {
    this.state.update((s) => ({
      ...s,
      todos: [...s.todos, { id: s.todos.length + 1, title, done: false }],
    }));
  }

  toggle(id: number) {
    this.state.update((s) => ({
      ...s,
      todos: s.todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    }));
  }
}
`,
    },
  },
  di: {
    topicId: 'di',
    lessonSection: 'service',
    nudge: 'What marks a class as something Angular creates once and shares, and where do you say it is available?',
    title: 'Share one store',
    intro: 'A service is a class Angular creates once and hands to anyone who asks. Turn the empty class into a shared store, then let two separate components use the very same one.',
    files: ['task-store.ts', 'panels.ts', 'app.ts'],
    checkpoint: {
      ...BASE,
      'app.ts': APP_AFTER_COMPONENTS,
      'task-store.ts': `export class TaskStore {
  // TODO: make this a service the whole app shares, and keep the list of tasks in it.
}
`,
      'panels.ts': `import { Component } from '@angular/core';

@Component({
  selector: 'app-adder',
  template: \`<button type="button" (click)="addOne()">Add a task</button>\`,
})
export class Adder {
  // TODO: get the shared store and add a task to it.
  addOne() {}
}

@Component({
  selector: 'app-counter',
  template: \`<p class="hint">{{ 0 }} tasks in the store</p>\`,
})
export class Counter {
  // TODO: get the same store and show how many tasks it holds.
}
`,
    },
    checks: [
      { label: 'In task-store.ts, make it a service: @Injectable({ providedIn: "root" })', passes: (f) => has(f, 'task-store.ts', /@Injectable\s*\(\s*\{\s*providedIn\s*:\s*['"]root['"]/) },
      { label: 'Keep the list in a signal: tasks = signal<string[]>([])', passes: (f) => has(f, 'task-store.ts', /\btasks\s*=\s*signal\s*(<[^>]*>)?\s*\(/) },
      { label: 'Add an add(title) method that puts the title in the list', passes: (f) => has(f, 'task-store.ts', /\badd\s*\(\s*\w+[^)]*\)\s*\{[\s\S]*?this\.tasks\.(update|set)\s*\(/) },
      { label: 'In panels.ts, both components get the store: inject(TaskStore)', passes: (f) => count(f, 'panels.ts', /inject\s*\(\s*TaskStore\s*\)/g) >= 2 },
      { label: 'Make the button call the store, and let the counter show its length: {{ store.tasks().length }}', passes: (f) => has(f, 'panels.ts', /\.add\s*\(/) && has(f, 'panels.ts', /\{\{\s*\w+\.tasks\(\)\.length/) },
      { label: 'In app.ts, show <app-adder /> and <app-counter />', passes: (f) => has(f, 'app.ts', /<app-adder\b/) && has(f, 'app.ts', /<app-counter\b/) && has(f, 'app.ts', /imports\s*:\s*\[[^\]]*\bAdder\b[^\]]*\bCounter\b|imports\s*:\s*\[[^\]]*\bCounter\b[^\]]*\bAdder\b/) },
    ],
    hint: 'A class marked @Injectable({ providedIn: "root" }) has one shared instance for the whole app. Ask for it with a field:  private store = inject(TaskStore);  Both components get the same object, so a change made by one shows up in the other.',
    solution: {
      'task-store.ts': `import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TaskStore {
  tasks = signal<string[]>([]);

  add(title: string) {
    this.tasks.update((list) => [...list, title]);
  }
}
`,
      'app.ts': `import { Component } from '@angular/core';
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
`,
      'panels.ts': `import { Component, inject } from '@angular/core';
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
`,
    },
  },

  http: {
    topicId: 'http',
    lessonSection: 'httpclient',
    nudge: 'What must the whole app switch on before any class can ask for HttpClient, and where do app-wide providers live?',
    title: 'Fetch real data',
    intro: 'HttpClient talks to a server and returns an observable. Turn it on for the app, ask a public API for three todos when the component starts, and show a loading message, the list, or an error.',
    files: ['todos.ts', 'main.ts', 'app.ts'],
    checkpoint: {
      ...BASE,
      'main.ts': MAIN_PLAIN,
      'app.ts': SHOW_IN_APP('app-todos', 'Todos', 'todos'),
      'todos.ts': `import { Component, signal } from '@angular/core';

interface Todo {
  id: number;
  todo: string;
  completed: boolean;
}

@Component({
  selector: 'app-todos',
  template: \`<p class="hint">Nothing loaded yet.</p>\`,
})
export class Todos {
  todos = signal<Todo[]>([]);
  loading = signal(true);
  failed = signal(false);

  // TODO: when the component starts, fetch https://dummyjson.com/todos?limit=3 and fill the signals.
}
`,
    },
    checks: [
      { label: 'In main.ts, turn HttpClient on: provideHttpClient() in the providers', passes: (f) => has(f, 'main.ts', /provideHttpClient\s*\(/) },
      { label: 'In todos.ts, get it with inject(HttpClient)', passes: (f) => has(f, 'todos.ts', /inject\s*\(\s*HttpClient\s*\)/) },
      { label: 'Request the data with http.get<...>("https://...")', passes: (f) => has(f, 'todos.ts', /\.get\s*(<[\s\S]*?>)?\s*\(\s*['"`]https?:\/\//) },
      { label: 'Subscribe with both a next and an error handler', passes: (f) => has(f, 'todos.ts', /\.subscribe\s*\(\s*\{[\s\S]*?\bnext\s*:/) && has(f, 'todos.ts', /\berror\s*:/) },
      { label: 'Show the three states: @if (loading()), @if (failed()) and an @for over todos()', passes: (f) => has(f, 'todos.ts', /@if\s*\(\s*loading\(\)/) && has(f, 'todos.ts', /@if\s*\(\s*failed\(\)/) && has(f, 'todos.ts', /@for\s*\([^{]*todos\(\)/) },
    ],
    hint: 'The API answers with { todos: [...] }, so type it:  this.http.get<{ todos: Todo[] }>(url).subscribe({ next: (res) => ..., error: () => ... }).  Do the request in ngOnInit (or the constructor), and set loading to false in both handlers. In main.ts the providers go in the second argument of bootstrapApplication.',
    solution: {
      'todos.ts': `import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';

interface Todo {
  id: number;
  todo: string;
  completed: boolean;
}

@Component({
  selector: 'app-todos',
  template: \`
    @if (loading()) {
      <p class="hint">Loading…</p>
    }
    @if (failed()) {
      <p class="error">Could not load the todos.</p>
    }
    @for (item of todos(); track item.id) {
      <div class="card" [class.done]="item.completed">{{ item.todo }}</div>
    }
  \`,
})
export class Todos implements OnInit {
  private http = inject(HttpClient);
  todos = signal<Todo[]>([]);
  loading = signal(true);
  failed = signal(false);

  ngOnInit() {
    this.http.get<{ todos: Todo[] }>('https://dummyjson.com/todos?limit=3').subscribe({
      next: (res) => {
        this.todos.set(res.todos);
        this.loading.set(false);
      },
      error: () => {
        this.failed.set(true);
        this.loading.set(false);
      },
    });
  }
}
`,
      'main.ts': `import { provideHttpClient } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';

bootstrapApplication(App, { providers: [provideHttpClient()] }).catch((error) => console.error(error));
`,
    },
  },

  resource: {
    topicId: 'resource',
    lessonSection: 'basics',
    nudge: 'Which two pieces describe a resource: the one that says what to watch and the one that says how to fetch?',
    title: 'Load a user with resource()',
    intro: 'A resource runs an async loader whenever the signals it reads change, and keeps the loading, error and value state for you. Load the picked user, show each state, and add a reload button.',
    files: ['user-loader.ts', 'app.ts'],
    checkpoint: {
      ...BASE,
      'app.ts': SHOW_IN_APP('app-user-loader', 'UserLoader', 'user-loader'),
      'user-loader.ts': `import { Component, signal } from '@angular/core';

const USERS = [
  { id: 1, name: 'Ada Lovelace' },
  { id: 2, name: 'Grace Hopper' },
  { id: 3, name: 'Linus Torvalds' },
];

/** Pretends to be a slow server. */
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

@Component({
  selector: 'app-user-loader',
  template: \`
    <div class="row">
      @for (u of users; track u.id) {
        <button type="button" (click)="userId.set(u.id)">{{ u.name.split(' ')[0] }}</button>
      }
    </div>
    <p class="hint">Pick a user.</p>
  \`,
})
export class UserLoader {
  users = USERS;
  userId = signal(1);

  // TODO: load the user that userId points at, and show whether it is loading, failed, or has a value.
}
`,
    },
    checks: [
      { label: 'Create the resource: user = resource({ params, loader })', passes: (f) => has(f, 'user-loader.ts', /=\s*resource\s*(<[\s\S]*?>)?\s*\(\s*\{/) },
      { label: 'Read userId() inside params, so a new pick reloads it', passes: (f) => has(f, 'user-loader.ts', /\bparams\s*:\s*\(\)\s*=>[^,}]*\buserId\s*\(\)/) },
      { label: 'Write the loader as an async function that waits, then finds the user', passes: (f) => has(f, 'user-loader.ts', /\bloader\s*:\s*async\b/) && has(f, 'user-loader.ts', /\bwait\s*\(/) },
      { label: 'Show the loading state with user.isLoading()', passes: (f) => has(f, 'user-loader.ts', /\.isLoading\s*\(\)/) },
      { label: 'Show the value with user.value()', passes: (f) => has(f, 'user-loader.ts', /\.value\s*\(\)\s*(\?\.|\.)?\s*name|\.value\s*\(\)/) },
      { label: 'Show a failure with user.error()', passes: (f) => has(f, 'user-loader.ts', /\.error\s*\(\)/) },
      { label: 'Add a Reload button that calls user.reload()', passes: (f) => has(f, 'user-loader.ts', /\(click\)\s*=\s*"[^"]*\.reload\s*\(\)/) },
    ],
    hint: 'The loader receives { params }, the value your params function returned:  loader: async ({ params }) => { await wait(400); return USERS.find((u) => u.id === params)!; }.  value() is undefined until the first answer, so read it with ?. in the template.',
    solution: {
      'user-loader.ts': `import { Component, resource, signal } from '@angular/core';

const USERS = [
  { id: 1, name: 'Ada Lovelace' },
  { id: 2, name: 'Grace Hopper' },
  { id: 3, name: 'Linus Torvalds' },
];

/** Pretends to be a slow server. */
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

@Component({
  selector: 'app-user-loader',
  template: \`
    <div class="row">
      @for (u of users; track u.id) {
        <button type="button" (click)="userId.set(u.id)">{{ u.name.split(' ')[0] }}</button>
      }
      <button type="button" (click)="user.reload()">Reload</button>
    </div>
    @if (user.isLoading()) {
      <p class="hint">Loading…</p>
    } @else if (user.error()) {
      <p class="error">Could not load the user.</p>
    } @else {
      <div class="card">{{ user.value()?.name }}</div>
    }
    <p class="hint">Status: {{ user.status() }}</p>
  \`,
})
export class UserLoader {
  users = USERS;
  userId = signal(1);
  user = resource({
    params: () => this.userId(),
    loader: async ({ params }) => {
      await wait(400);
      return USERS.find((u) => u.id === params)!;
    },
  });
}
`,
    },
  },

  interceptor: {
    topicId: 'interceptor',
    lessonSection: 'auth-header',
    nudge: 'Why can an interceptor not change the request it receives, and how do you get a changed copy of it?',
    title: 'Stamp every request',
    intro: 'An interceptor sees every request before it leaves. The app below talks to a pretend server that reports the Authorization header it received. Write an interceptor that adds the header and logs each request, and register it before the pretend server.',
    files: ['auth.interceptor.ts', 'main.ts', 'app.ts'],
    checkpoint: {
      ...BASE,
      'fake-backend.ts': FAKE_BACKEND,
      'api-view.ts': `import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';

@Component({
  selector: 'app-api-view',
  template: \`
    <p class="hint">Header the server saw: {{ header() ?? 'none' }}</p>
    @for (todo of todos(); track todo) {
      <div class="card">{{ todo }}</div>
    }
  \`,
})
export class ApiView {
  private http = inject(HttpClient);
  header = signal<string | null>(null);
  todos = signal<string[]>([]);

  constructor() {
    this.http.get<{ header: string | null; todos: string[] }>('/api/todos').subscribe((res) => {
      this.header.set(res.header);
      this.todos.set(res.todos);
    });
  }
}
`,
      'auth.interceptor.ts': `import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // TODO: add an Authorization header to every request that leaves the app, and log the request.
  return next(req);
};
`,
      'main.ts': `import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';
import { fakeBackend } from './fake-backend';

bootstrapApplication(App, { providers: [provideHttpClient(withInterceptors([fakeBackend]))] }).catch((error) => console.error(error));
`,
      'app.ts': SHOW_IN_APP('app-api-view', 'ApiView', 'api-view'),
    },
    checks: [
      { label: 'In auth.interceptor.ts, copy the request with the header: req.clone({ setHeaders: { Authorization: ... } })', passes: (f) => has(f, 'auth.interceptor.ts', /\.clone\s*\(\s*\{[\s\S]*?setHeaders\s*:\s*\{[\s\S]*?Authorization/) },
      { label: 'Send the copy on, not the original: return next(authed)', passes: (f) => has(f, 'auth.interceptor.ts', /next\s*\(\s*(?!req\b)\w+\s*\)/) },
      { label: 'Log each request: console.log(req.method, req.url)', passes: (f) => has(f, 'auth.interceptor.ts', /console\.log\s*\([^)]*\breq\./) },
      { label: 'In main.ts, import authInterceptor', passes: (f) => has(f, 'main.ts', /import\s*\{[^}]*\bauthInterceptor\b[^}]*\}\s*from/) },
      { label: 'Register it before fakeBackend: withInterceptors([authInterceptor, fakeBackend])', passes: (f) => has(f, 'main.ts', /withInterceptors\s*\(\s*\[\s*authInterceptor\s*,\s*fakeBackend\s*\]/) },
    ],
    hint: 'Requests are immutable, so you clone one with changes:  const authed = req.clone({ setHeaders: { Authorization: "Bearer demo-token" } });  then return next(authed). Interceptors run in the order of the array, and fakeBackend answers the request, so it has to be last to see the header.',
    solution: {
      'auth.interceptor.ts': `import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  console.log('request:', req.method, req.url);
  const authed = req.clone({ setHeaders: { Authorization: 'Bearer demo-token' } });
  return next(authed);
};
`,
      'main.ts': `import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';
import { authInterceptor } from './auth.interceptor';
import { fakeBackend } from './fake-backend';

bootstrapApplication(App, { providers: [provideHttpClient(withInterceptors([authInterceptor, fakeBackend]))] }).catch((error) => console.error(error));
`,
    },
  },

  facade: {
    topicId: 'facade',
    lessonSection: 'building',
    nudge: 'Which two services should the view stop knowing about, and how does the facade get hold of them?',
    title: 'Give the board one front door',
    intro: 'The view below should not know about the API or the notifier. Write a facade: one service that talks to both, and exposes just the tasks and two methods.',
    files: ['task-facade.ts', 'facade-view.ts', 'app.ts'],
    checkpoint: {
      ...BASE,
      'task-api.ts': `import { Injectable } from '@angular/core';

/** Pretends to be the server. */
@Injectable({ providedIn: 'root' })
export class TaskApi {
  list(): Promise<string[]> {
    return new Promise((resolve) => setTimeout(() => resolve(['Write the first component', 'Learn pipes']), 200));
  }

  create(title: string): Promise<string> {
    return new Promise((resolve) => setTimeout(() => resolve(title), 200));
  }
}
`,
      'notifier.ts': `import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Notifier {
  message = signal('');

  show(text: string) {
    this.message.set(text);
  }
}
`,
      'task-facade.ts': `import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TaskFacade {
  tasks = signal<string[]>([]);
  message = signal('');

  // TODO: use the API and the notifier from here, so the view only needs this one class.
  async load() {}

  async add(title: string) {}
}
`,
      'facade-view.ts': `import { Component, inject, OnInit } from '@angular/core';
import { TaskFacade } from './task-facade';

@Component({
  selector: 'app-facade-view',
  template: \`
    <button type="button" (click)="addOne()">Add a task</button>
    <p class="hint">{{ facade.message() || 'No news yet' }}</p>
    @for (task of facade.tasks(); track task) {
      <div class="card">{{ task }}</div>
    }
  \`,
})
export class FacadeView implements OnInit {
  facade = inject(TaskFacade);

  ngOnInit() {
    this.facade.load();
  }

  addOne() {
    this.facade.add('Task ' + (this.facade.tasks().length + 1));
  }
}
`,
      'app.ts': SHOW_IN_APP('app-facade-view', 'FacadeView', 'facade-view'),
    },
    checks: [
      { label: 'In task-facade.ts, get both services: inject(TaskApi) and inject(Notifier)', passes: (f) => has(f, 'task-facade.ts', /inject\s*\(\s*TaskApi\s*\)/) && has(f, 'task-facade.ts', /inject\s*\(\s*Notifier\s*\)/) },
      { label: 'In load(), fetch the list from the API and put it in tasks', passes: (f) => has(f, 'task-facade.ts', /\bload\s*\(\s*\)\s*\{[\s\S]*?await\s+this\.\w+\.list\s*\(/) && has(f, 'task-facade.ts', /this\.tasks\.set\s*\(/) },
      { label: 'In add(title), create the task through the API', passes: (f) => has(f, 'task-facade.ts', /\badd\s*\([^)]*\)\s*\{[\s\S]*?await\s+this\.\w+\.create\s*\(/) },
      { label: 'Add it to tasks with this.tasks.update(...)', passes: (f) => has(f, 'task-facade.ts', /this\.tasks\.update\s*\(/) },
      { label: 'Tell the user with notifier.show(...)', passes: (f) => has(f, 'task-facade.ts', /\.show\s*\(/) },
      { label: 'Expose the notifier message as message, for example message = this.notifier.message', passes: (f) => has(f, 'task-facade.ts', /\bmessage\s*=\s*this\.\w+\.message\b/) },
    ],
    hint: 'A facade holds the other services in private fields:  private api = inject(TaskApi);  private notifier = inject(Notifier);.  Fields run in order, so a field that reads this.notifier must come after the field that creates it. After  await this.api.create(title)  update the list and call this.notifier.show("Added " + title).',
    solution: {
      'task-facade.ts': `import { inject, Injectable, signal } from '@angular/core';
import { Notifier } from './notifier';
import { TaskApi } from './task-api';

@Injectable({ providedIn: 'root' })
export class TaskFacade {
  private api = inject(TaskApi);
  private notifier = inject(Notifier);
  tasks = signal<string[]>([]);
  message = this.notifier.message;

  async load() {
    this.tasks.set(await this.api.list());
  }

  async add(title: string) {
    const created = await this.api.create(title);
    this.tasks.update((list) => [...list, created]);
    this.notifier.show('Added ' + created);
  }
}
`,
    },
  },
};
