import { MAIN_WITH_ROUTER, MAIN_PLAIN, has } from '../workspace/task-kit';
import type { ProjectFiles } from '../workspace/starters';

/** Text in both languages. The page picks one. */
export interface Localized {
  en: string;
  ar: string;
}

export interface CapstoneCheck {
  label: Localized;
  /** A quick look at the code, not a run of it: it ticks as the learner writes, and can be fooled. */
  passes: (files: ProjectFiles) => boolean;
}

export interface CapstoneStep {
  id: 'card' | 'store' | 'form' | 'pages' | 'server' | 'tests';
  title: Localized;
  intro: Localized;
  hint: Localized;
  /** 'tests' runs the .spec.ts files with Jasmine instead of starting the app. */
  mode: 'app' | 'tests';
  /** The files the learner works in, in tab order. The first one opens. */
  files: string[];
  /** Files this step adds or changes before the learner starts. The rest of the project comes from the steps before. */
  starter: ProjectFiles;
  /** One answer, for the files the learner changes. */
  solution: ProjectFiles;
  checks: CapstoneCheck[];
}

export const CAPSTONE_STORAGE_KEY = 'angular-lab:capstone:v1';

// ── Files shared by every step ─────────────────────────────────────────────────────────────────────

const BOOK_TS = `export interface Book {
  id: number;
  title: string;
  author: string;
}
`;

const STYLES = `h1 { margin: 0 0 4px; font-size: 22px; }
h2 { margin: 0 0 4px; font-size: 18px; }
.hint { margin: 0 0 12px; color: #78716c; font-size: 13px; }
.card { display: flex; align-items: center; gap: 10px; padding: 10px 12px; margin-bottom: 8px;
        border: 1px solid #d6d3d1; border-radius: 10px; }
.card .hint { margin: 0; }
.card button { margin-left: auto; }
.row { display: flex; gap: 8px; align-items: center; }
.row app-book-card { flex: 1; }
.nav { display: flex; gap: 14px; margin: 0 0 14px; }
a { color: #b45309; font-weight: 600; }
form { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 14px; }
form input { padding: 8px 10px; border: 1px solid #d6d3d1; border-radius: 8px; font: inherit; }
`;

const MAIN_WITH_ROUTER_AND_HTTP = `import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, withHashLocation } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { fakeBackend } from './fake-backend';

bootstrapApplication(App, {
  providers: [provideRouter(routes, withHashLocation()), provideHttpClient(withInterceptors([fakeBackend]))],
}).catch((error) => console.error(error));
`;

const BASE: ProjectFiles = { 'main.ts': MAIN_PLAIN, 'book.ts': BOOK_TS, 'styles.css': STYLES };

// ── Step 1: a book card ────────────────────────────────────────────────────────────────────────────

const APP_1 = `import { Component, signal } from '@angular/core';
import { Book } from './book';
import { BookCard } from './book-card';

@Component({
  selector: 'app-root',
  imports: [BookCard],
  template: \`
    <h1>My Library</h1>
    <p class="hint">Picked: {{ picked() }}</p>
    <app-book-card [book]="book" (picked)="picked.set($event.title)" />
  \`,
})
export class App {
  book: Book = { id: 1, title: 'Learning Angular', author: 'Ada' };
  picked = signal('nothing yet');
}
`;

const BOOK_CARD_STARTER = `import { Component } from '@angular/core';
import { Book } from './book';

@Component({
  selector: 'app-book-card',
  template: \`
    <div class="card">
      <!-- TODO: show the title and the author -->
      <button type="button">Pick</button>
    </div>
  \`,
})
export class BookCard {
  // TODO: a required input for the book, and an output that says which book was picked.
}
`;

const BOOK_CARD_SOLUTION = `import { Component, input, output } from '@angular/core';
import { Book } from './book';

@Component({
  selector: 'app-book-card',
  template: \`
    <div class="card">
      <strong>{{ book().title }}</strong>
      <span class="hint">{{ book().author }}</span>
      <button type="button" (click)="picked.emit(book())">Pick</button>
    </div>
  \`,
})
export class BookCard {
  readonly book = input.required<Book>();
  readonly picked = output<Book>();
}
`;

// ── Step 2: a store ────────────────────────────────────────────────────────────────────────────────

const APP_2 = `import { Component, inject, signal } from '@angular/core';
import { BookCard } from './book-card';
import { LibraryStore } from './library-store';

@Component({
  selector: 'app-root',
  imports: [BookCard],
  template: \`
    <h1>My Library</h1>
    <p class="hint">{{ store.count() }} books, picked: {{ picked() }}</p>
    <button type="button" (click)="store.add('Book ' + (store.count() + 1), 'Someone')">Add a book</button>
    @for (book of store.books(); track book.id) {
      <div class="row">
        <app-book-card [book]="book" (picked)="picked.set($event.title)" />
        <button type="button" (click)="store.remove(book.id)">Remove</button>
      </div>
    }
  \`,
})
export class App {
  readonly store = inject(LibraryStore);
  readonly picked = signal('nothing yet');
}
`;

const STORE_STARTER = `import { Injectable, signal } from '@angular/core';
import { Book } from './book';

@Injectable({ providedIn: 'root' })
export class LibraryStore {
  // TODO: keep the books in one private signal, show them through computed values,
  // and change them only in add() and remove(), which must make a new array.
  books = signal<Book[]>([]);
  count = signal(0);

  add(title: string, author: string) {
    this.books().push({ id: this.books().length + 1, title, author });
    this.count.set(this.books().length);
  }

  remove(id: number) {}
}
`;

const STORE_SOLUTION = `import { Injectable, computed, signal } from '@angular/core';
import { Book } from './book';

@Injectable({ providedIn: 'root' })
export class LibraryStore {
  private readonly state = signal<{ books: Book[]; nextId: number }>({ books: [], nextId: 1 });

  readonly books = computed(() => this.state().books);
  readonly count = computed(() => this.state().books.length);

  add(title: string, author: string) {
    this.state.update((s) => ({
      books: [...s.books, { id: s.nextId, title, author }],
      nextId: s.nextId + 1,
    }));
  }

  remove(id: number) {
    this.state.update((s) => ({ ...s, books: s.books.filter((b) => b.id !== id) }));
  }
}
`;

// ── Step 3: a form ─────────────────────────────────────────────────────────────────────────────────

const APP_3 = `import { Component, inject, signal } from '@angular/core';
import { BookCard } from './book-card';
import { BookForm } from './book-form';
import { LibraryStore } from './library-store';

@Component({
  selector: 'app-root',
  imports: [BookCard, BookForm],
  template: \`
    <h1>My Library</h1>
    <app-book-form (added)="store.add($event.title, $event.author)" />
    <p class="hint">{{ store.count() }} books, picked: {{ picked() }}</p>
    @for (book of store.books(); track book.id) {
      <div class="row">
        <app-book-card [book]="book" (picked)="picked.set($event.title)" />
        <button type="button" (click)="store.remove(book.id)">Remove</button>
      </div>
    }
  \`,
})
export class App {
  readonly store = inject(LibraryStore);
  readonly picked = signal('nothing yet');
}
`;

const FORM_STARTER = `import { Component, inject, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-book-form',
  imports: [ReactiveFormsModule],
  template: \`
    <form [formGroup]="form" (ngSubmit)="submit()">
      <!-- TODO: two inputs bound to the form, and an Add button that is off while the form is invalid -->
      <button type="submit">Add</button>
    </form>
  \`,
})
export class BookForm {
  private readonly fb = inject(FormBuilder);
  readonly added = output<{ title: string; author: string }>();

  // TODO: a form with a required title and a required author
  readonly form = this.fb.nonNullable.group({});

  submit() {
    // TODO: emit the values, then clear the form
  }
}
`;

const FORM_SOLUTION = `import { Component, inject, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-book-form',
  imports: [ReactiveFormsModule],
  template: \`
    <form [formGroup]="form" (ngSubmit)="submit()">
      <input formControlName="title" placeholder="Title" />
      <input formControlName="author" placeholder="Author" />
      <button type="submit" [disabled]="form.invalid">Add</button>
    </form>
  \`,
})
export class BookForm {
  private readonly fb = inject(FormBuilder);
  readonly added = output<{ title: string; author: string }>();

  readonly form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    author: ['', Validators.required],
  });

  submit() {
    if (this.form.invalid) return;
    this.added.emit(this.form.getRawValue());
    this.form.reset();
  }
}
`;

// ── Step 4: pages ──────────────────────────────────────────────────────────────────────────────────

const APP_4 = `import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: \`
    <h1>My Library</h1>
    <nav class="nav"><a routerLink="/">All books</a></nav>
    <router-outlet />
  \`,
})
export class App {}
`;

const HOME_BEFORE_LINKS = `import { Component, inject, signal } from '@angular/core';
import { BookCard } from './book-card';
import { BookForm } from './book-form';
import { LibraryStore } from './library-store';

@Component({
  selector: 'app-home-page',
  imports: [BookCard, BookForm],
  template: \`
    <app-book-form (added)="store.add($event.title, $event.author)" />
    <p class="hint">{{ store.count() }} books, picked: {{ picked() }}</p>
    @for (book of store.books(); track book.id) {
      <div class="row">
        <app-book-card [book]="book" (picked)="picked.set($event.title)" />
        <button type="button" (click)="store.remove(book.id)">Remove</button>
      </div>
    }
  \`,
})
export class HomePage {
  readonly store = inject(LibraryStore);
  readonly picked = signal('nothing yet');
}
`;

const HOME_WITH_LINKS = `import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BookCard } from './book-card';
import { BookForm } from './book-form';
import { LibraryStore } from './library-store';

@Component({
  selector: 'app-home-page',
  imports: [BookCard, BookForm, RouterLink],
  template: \`
    <app-book-form (added)="store.add($event.title, $event.author)" />
    <p class="hint">{{ store.count() }} books, picked: {{ picked() }}</p>
    @for (book of store.books(); track book.id) {
      <div class="row">
        <app-book-card [book]="book" (picked)="picked.set($event.title)" />
        <a [routerLink]="['/books', book.id]">Details</a>
        <button type="button" (click)="store.remove(book.id)">Remove</button>
      </div>
    }
  \`,
})
export class HomePage {
  readonly store = inject(LibraryStore);
  readonly picked = signal('nothing yet');
}
`;

const ROUTES_STARTER = `import { Routes } from '@angular/router';
import { BookPage } from './book-page';
import { HomePage } from './home-page';

// TODO: the list at '', one book at 'books/:id', and a '**' route that goes back to the list.
export const routes: Routes = [];
`;

const ROUTES_SOLUTION = `import { Routes } from '@angular/router';
import { BookPage } from './book-page';
import { HomePage } from './home-page';

export const routes: Routes = [
  { path: '', component: HomePage },
  { path: 'books/:id', component: BookPage },
  { path: '**', redirectTo: '' },
];
`;

const BOOK_PAGE_STARTER = `import { Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Book } from './book';

@Component({
  selector: 'app-book-page',
  imports: [RouterLink],
  template: \`
    @if (book(); as b) {
      <h2>{{ b.title }}</h2>
      <p class="hint">by {{ b.author }}</p>
    } @else {
      <p class="hint">No book with that id.</p>
    }
    <a routerLink="/">Back to the list</a>
  \`,
})
export class BookPage {
  // TODO: read the id from the route, and find that book in the store.
  readonly book = computed((): Book | undefined => undefined);
}
`;

const BOOK_PAGE_SOLUTION = `import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LibraryStore } from './library-store';

@Component({
  selector: 'app-book-page',
  imports: [RouterLink],
  template: \`
    @if (book(); as b) {
      <h2>{{ b.title }}</h2>
      <p class="hint">by {{ b.author }}</p>
    } @else {
      <p class="hint">No book with that id.</p>
    }
    <a routerLink="/">Back to the list</a>
  \`,
})
export class BookPage {
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(LibraryStore);

  private readonly id = Number(this.route.snapshot.paramMap.get('id'));
  readonly book = computed(() => this.store.books().find((b) => b.id === this.id));
}
`;

// ── Step 5: from a server ──────────────────────────────────────────────────────────────────────────

const FAKE_BACKEND = `import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { delay, of, throwError } from 'rxjs';

const BOOKS = [
  { id: 101, title: 'Learning Angular', author: 'Ada' },
  { id: 102, title: 'Signals in Practice', author: 'Grace' },
  { id: 103, title: 'Testing Habits', author: 'Linus' },
];

/** A pretend server. GET /api/books answers after a short wait; any other address is a 404. */
export const fakeBackend: HttpInterceptorFn = (req) =>
  req.url === '/api/books'
    ? of(new HttpResponse({ status: 200, body: BOOKS })).pipe(delay(500))
    : throwError(() => new HttpErrorResponse({ status: 404, statusText: 'Not Found', url: req.url }));
`;

const STORE_FOR_STEP_5 = STORE_SOLUTION.replace(
  /\n}\n$/,
  `
  // TODO: load the books from /api/books, with a status that is idle, loading, loaded or error.
}
`,
);

const HOME_FOR_STEP_5 = HOME_WITH_LINKS.replace(
  `  readonly picked = signal('nothing yet');
}`,
  `  readonly picked = signal('nothing yet');

  // TODO: ask the store to load the books when the page opens, and show the loading and error states.
}`,
);

const STORE_WITH_SERVER = `import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Book } from './book';

type Status = 'idle' | 'loading' | 'loaded' | 'error';

@Injectable({ providedIn: 'root' })
export class LibraryStore {
  private readonly http = inject(HttpClient);
  private readonly state = signal<{ books: Book[]; nextId: number; status: Status }>({ books: [], nextId: 1, status: 'idle' });

  readonly books = computed(() => this.state().books);
  readonly count = computed(() => this.state().books.length);
  readonly status = computed(() => this.state().status);

  load() {
    this.state.update((s) => ({ ...s, status: 'loading' }));
    this.http.get<Book[]>('/api/books').subscribe({
      next: (books) =>
        this.state.update((s) => ({ books, nextId: Math.max(0, ...books.map((b) => b.id)) + 1, status: 'loaded' })),
      error: () => this.state.update((s) => ({ ...s, status: 'error' })),
    });
  }

  add(title: string, author: string) {
    this.state.update((s) => ({
      ...s,
      books: [...s.books, { id: s.nextId, title, author }],
      nextId: s.nextId + 1,
    }));
  }

  remove(id: number) {
    this.state.update((s) => ({ ...s, books: s.books.filter((b) => b.id !== id) }));
  }
}
`;

const HOME_WITH_SERVER = `import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BookCard } from './book-card';
import { BookForm } from './book-form';
import { LibraryStore } from './library-store';

@Component({
  selector: 'app-home-page',
  imports: [BookCard, BookForm, RouterLink],
  template: \`
    <app-book-form (added)="store.add($event.title, $event.author)" />
    @switch (store.status()) {
      @case ('loading') {
        <p class="hint">Loading the books…</p>
      }
      @case ('error') {
        <p class="hint">The books could not be loaded.</p>
        <button type="button" (click)="store.load()">Try again</button>
      }
      @default {
        <p class="hint">{{ store.count() }} books, picked: {{ picked() }}</p>
        @for (book of store.books(); track book.id) {
          <div class="row">
            <app-book-card [book]="book" (picked)="picked.set($event.title)" />
            <a [routerLink]="['/books', book.id]">Details</a>
            <button type="button" (click)="store.remove(book.id)">Remove</button>
          </div>
        }
      }
    }
  \`,
})
export class HomePage {
  readonly store = inject(LibraryStore);
  readonly picked = signal('nothing yet');

  constructor() {
    // Only the first time: coming back from a book must not throw away the books added since.
    if (this.store.status() === 'idle') this.store.load();
  }
}
`;

// ── Step 6: a test ─────────────────────────────────────────────────────────────────────────────────

const SPEC_STARTER = `import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LibraryStore } from './library-store';

// TODO: describe('LibraryStore', ...) with a beforeEach that sets up the testing backend and makes the store,
// then one test for add, one for remove, and one that loads the books from the pretend server.
`;

const SPEC_SOLUTION = `import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LibraryStore } from './library-store';

describe('LibraryStore', () => {
  let store: LibraryStore;
  let server: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    store = TestBed.inject(LibraryStore);
    server = TestBed.inject(HttpTestingController);
  });

  it('counts the books it holds', () => {
    store.add('Learning Angular', 'Ada');
    store.add('Signals in Practice', 'Grace');
    expect(store.count()).toBe(2);
  });

  it('removes a book by its id', () => {
    store.add('Learning Angular', 'Ada');
    store.remove(1);
    expect(store.count()).toBe(0);
  });

  it('loads the books from the server', () => {
    store.load();
    expect(store.status()).toBe('loading');
    server.expectOne('/api/books').flush([{ id: 101, title: 'Learning Angular', author: 'Ada' }]);
    expect(store.status()).toBe('loaded');
    expect(store.count()).toBe(1);
  });
});
`;

// ── The steps ──────────────────────────────────────────────────────────────────────────────────────

export const CAPSTONE_STEPS: CapstoneStep[] = [
  {
    id: 'card',
    mode: 'app',
    title: { en: 'A book card', ar: 'بطاقة كتاب' },
    intro: {
      en: 'Start with the smallest piece. The app shows one book through a BookCard, but the card does not know about books yet, so the preview complains. Give it a required input for the book, show the title and the author, and add an output that says when the button is pressed.',
      ar: 'ابدأ بأصغر قطعة. يعرض التطبيق كتابًا واحدًا عبر BookCard، لكن البطاقة لا تعرف الكتب بعد، فتشتكي المعاينة. أعطها مدخلًا مطلوبًا للكتاب، واعرض العنوان والمؤلف، وأضف مخرجًا يقول متى يُضغط الزر.',
    },
    hint: {
      en: 'In the card: book = input.required<Book>(); and picked = output<Book>();. Read the input by calling it in the template: {{ book().title }}. The button sends the book out: (click)="picked.emit(book())".',
      ar: 'في البطاقة: book = input.required<Book>(); و picked = output<Book>();. اقرأ المدخل باستدعائه في القالب: {{ book().title }}. ويرسل الزر الكتاب للخارج: (click)="picked.emit(book())".',
    },
    files: ['book-card.ts', 'app.ts'],
    starter: { 'app.ts': APP_1, 'book-card.ts': BOOK_CARD_STARTER },
    solution: { 'book-card.ts': BOOK_CARD_SOLUTION },
    checks: [
      {
        label: { en: 'Give BookCard a required input for the book: book = input.required<Book>()', ar: 'أعطِ BookCard مدخلًا مطلوبًا للكتاب: book = input.required<Book>()' },
        passes: (f) => has(f, 'book-card.ts', /\bbook\s*=\s*input\s*\.required\s*(<[^>]*>)?\s*\(/),
      },
      {
        label: { en: 'Show the title and the author: {{ book().title }} and {{ book().author }}', ar: 'اعرض العنوان والمؤلف: {{ book().title }} و {{ book().author }}' },
        passes: (f) => has(f, 'book-card.ts', /\{\{\s*book\(\)\.title\s*\}\}/) && has(f, 'book-card.ts', /\{\{\s*book\(\)\.author\s*\}\}/),
      },
      {
        label: { en: 'Add an output that says which book was picked: picked = output<Book>()', ar: 'أضف مخرجًا يقول أي كتاب اختير: picked = output<Book>()' },
        passes: (f) => has(f, 'book-card.ts', /\bpicked\s*=\s*output\s*(<[^>]*>)?\s*\(/),
      },
      {
        label: { en: 'Send the book out when the button is clicked: (click)="picked.emit(book())"', ar: 'أرسل الكتاب عند ضغط الزر: (click)="picked.emit(book())"' },
        passes: (f) => has(f, 'book-card.ts', /\(click\)\s*=\s*"[^"]*\bpicked\.emit\s*\(/),
      },
    ],
  },
  {
    id: 'store',
    mode: 'app',
    title: { en: 'A store', ar: 'مخزن للكتب' },
    intro: {
      en: 'The app now has a list and an Add button, but the store is open to everyone, and it pushes into the array: press Add and the count goes up while the list stays the same. Make LibraryStore a proper store: one private signal for its state, computed values to read it, and methods that make new arrays.',
      ar: 'للتطبيق الآن قائمة وزر إضافة، لكن الـ store مفتوح للجميع ويدفع داخل المصفوفة: اضغط الإضافة فيرتفع العدد وتبقى القائمة كما هي. اجعل LibraryStore مخزنًا حقيقيًا: signal خاص واحد لحالته، وقيم computed لقراءتها، وطرقًا تصنع مصفوفات جديدة.',
    },
    hint: {
      en: 'private readonly state = signal<{ books: Book[]; nextId: number }>({ books: [], nextId: 1 }); then books = computed(() => this.state().books) and count = computed(() => this.state().books.length). A method changes the state with this.state.update((s) => ({ ... })): add makes [...s.books, newBook] and remove uses s.books.filter(...).',
      ar: 'private readonly state = signal<{ books: Book[]; nextId: number }>({ books: [], nextId: 1 }); ثم books = computed(() => this.state().books) و count = computed(() => this.state().books.length). وتغيّر الطريقة الحالة بـ this.state.update((s) => ({ ... })): الإضافة تصنع [...s.books, newBook] والحذف يستخدم s.books.filter(...).',
    },
    files: ['library-store.ts', 'app.ts'],
    starter: { 'app.ts': APP_2, 'library-store.ts': STORE_STARTER },
    solution: { 'library-store.ts': STORE_SOLUTION },
    checks: [
      {
        label: { en: 'Keep the state in one private signal: private readonly state = signal(...)', ar: 'أبقِ الحالة في signal خاص واحد: private readonly state = signal(...)' },
        passes: (f) => has(f, 'library-store.ts', /private\s+(readonly\s+)?state\s*=\s*signal\s*[<(]/),
      },
      {
        label: { en: 'Show the books through a computed value: books = computed(...)', ar: 'اعرض الكتب عبر قيمة computed: books = computed(...)' },
        passes: (f) => has(f, 'library-store.ts', /\bbooks\s*=\s*computed\s*\(/),
      },
      {
        label: { en: 'Work out the count with computed(), from the books', ar: 'احسب العدد بـ computed() من الكتب' },
        passes: (f) => has(f, 'library-store.ts', /\bcount\s*=\s*computed\s*\(/),
      },
      {
        label: { en: 'In add(), change the state with this.state.update(...) and make a new array: [...s.books, ...]', ar: 'في add() غيّر الحالة بـ this.state.update(...) واصنع مصفوفة جديدة: [...s.books, ...]' },
        passes: (f) => has(f, 'library-store.ts', /\badd\s*\([^)]*\)\s*\{[\s\S]*?this\.state\.update\s*\(/) && has(f, 'library-store.ts', /\[\s*\.\.\.\s*\w+\.books\s*,/),
      },
      {
        label: { en: 'In remove(), keep the other books with filter()', ar: 'في remove() أبقِ الكتب الأخرى بـ filter()' },
        passes: (f) => has(f, 'library-store.ts', /\bremove\s*\([^)]*\)\s*\{[\s\S]*?\.filter\s*\(/),
      },
      {
        label: { en: 'Never push into an array: remove every .push() from the store', ar: 'لا تدفع داخل مصفوفة أبدًا: احذف كل .push() من الـ store' },
        passes: (f) => has(f, 'library-store.ts', /private\s+(readonly\s+)?state\s*=\s*signal\s*[<(]/) && !has(f, 'library-store.ts', /\.push\s*\(/),
      },
    ],
  },
  {
    id: 'form',
    mode: 'app',
    title: { en: 'A form', ar: 'نموذج' },
    intro: {
      en: 'Add books from a form. BookForm is an empty shell. Give it a form with a required title and a required author, two inputs, and an Add button that is off while the form is invalid. When it is sent, it should emit the book and clear itself.',
      ar: 'أضف الكتب من نموذج. BookForm هيكل فارغ. أعطه نموذجًا فيه عنوان مطلوب ومؤلف مطلوب، وحقلي إدخال، وزر إضافة معطّل ما دام النموذج غير صالح. وعند إرساله يجب أن يبثّ الكتاب ويفرغ نفسه.',
    },
    hint: {
      en: "const form = this.fb.nonNullable.group({ title: ['', Validators.required], author: ['', Validators.required] }); in the template, <input formControlName=\"title\" /> and the same for author, and [disabled]=\"form.invalid\" on the button. In submit(): this.added.emit(this.form.getRawValue()); this.form.reset();",
      ar: "form = this.fb.nonNullable.group({ title: ['', Validators.required], author: ['', Validators.required] }); وفي القالب <input formControlName=\"title\" /> ومثله للمؤلف، و [disabled]=\"form.invalid\" على الزر. وفي submit(): this.added.emit(this.form.getRawValue()); this.form.reset();",
    },
    files: ['book-form.ts', 'app.ts'],
    starter: { 'app.ts': APP_3, 'book-form.ts': FORM_STARTER },
    solution: { 'book-form.ts': FORM_SOLUTION },
    checks: [
      {
        label: { en: "Make the title required: title: ['', Validators.required]", ar: "اجعل العنوان مطلوبًا: title: ['', Validators.required]" },
        passes: (f) => has(f, 'book-form.ts', /\btitle\s*:\s*\[[^\]]*Validators\.required/),
      },
      {
        label: { en: 'Make the author required too', ar: 'واجعل المؤلف مطلوبًا أيضًا' },
        passes: (f) => has(f, 'book-form.ts', /\bauthor\s*:\s*\[[^\]]*Validators\.required/),
      },
      {
        label: { en: 'Bind two inputs to the form: formControlName="title" and formControlName="author"', ar: 'اربط حقلين بالنموذج: formControlName="title" و formControlName="author"' },
        passes: (f) => has(f, 'book-form.ts', /formControlName\s*=\s*"title"/) && has(f, 'book-form.ts', /formControlName\s*=\s*"author"/),
      },
      {
        label: { en: 'Turn the button off while the form is invalid: [disabled]="form.invalid"', ar: 'عطّل الزر ما دام النموذج غير صالح: [disabled]="form.invalid"' },
        passes: (f) => has(f, 'book-form.ts', /\[disabled\]\s*=\s*"\s*form\.invalid\s*"/),
      },
      {
        label: { en: 'On submit, send the book out with this.added.emit(...) and clear the form with this.form.reset()', ar: 'عند الإرسال أرسل الكتاب بـ this.added.emit(...) وأفرغ النموذج بـ this.form.reset()' },
        passes: (f) => has(f, 'book-form.ts', /this\.added\.emit\s*\(/) && has(f, 'book-form.ts', /this\.form\.reset\s*\(/),
      },
    ],
  },
  {
    id: 'pages',
    mode: 'app',
    title: { en: 'Pages', ar: 'صفحات' },
    intro: {
      en: 'The app is one page now. Split it in two: the list, and one page for each book. Add the routes (the list, books/:id and a catch-all), put a Details link on every card, and make BookPage read the id from the route and show that book from the store.',
      ar: 'التطبيق صفحة واحدة الآن. قسّمه إلى اثنتين: القائمة، وصفحة لكل كتاب. أضف الـ routes (القائمة، و books/:id، وواحدًا يلتقط الباقي)، وضع رابط تفاصيل على كل بطاقة، واجعل BookPage تقرأ المعرّف من المسار وتعرض ذلك الكتاب من الـ store.',
    },
    hint: {
      en: "routes: { path: '', component: HomePage }, { path: 'books/:id', component: BookPage }, { path: '**', redirectTo: '' }. A link to a book: <a [routerLink]=\"['/books', book.id]\">Details</a> (import RouterLink). In BookPage: inject(ActivatedRoute), read Number(route.snapshot.paramMap.get('id')), and book = computed(() => store.books().find((b) => b.id === id)).",
      ar: "الـ routes: { path: '', component: HomePage } و { path: 'books/:id', component: BookPage } و { path: '**', redirectTo: '' }. ورابط إلى كتاب: <a [routerLink]=\"['/books', book.id]\">Details</a> (استورد RouterLink). وفي BookPage: inject(ActivatedRoute) واقرأ Number(route.snapshot.paramMap.get('id')) و book = computed(() => store.books().find((b) => b.id === id)).",
    },
    files: ['app.routes.ts', 'home-page.ts', 'book-page.ts', 'app.ts'],
    starter: { 'main.ts': MAIN_WITH_ROUTER, 'app.ts': APP_4, 'app.routes.ts': ROUTES_STARTER, 'home-page.ts': HOME_BEFORE_LINKS, 'book-page.ts': BOOK_PAGE_STARTER },
    solution: { 'app.routes.ts': ROUTES_SOLUTION, 'home-page.ts': HOME_WITH_LINKS, 'book-page.ts': BOOK_PAGE_SOLUTION },
    checks: [
      {
        label: { en: "In app.routes.ts, send '' to HomePage", ar: "في app.routes.ts وجّه '' إلى HomePage" },
        passes: (f) => has(f, 'app.routes.ts', /path\s*:\s*''\s*,\s*component\s*:\s*HomePage/),
      },
      {
        label: { en: "Send 'books/:id' to BookPage", ar: "وجّه 'books/:id' إلى BookPage" },
        passes: (f) => has(f, 'app.routes.ts', /path\s*:\s*'books\/:id'\s*,\s*component\s*:\s*BookPage/),
      },
      {
        label: { en: "Add a '**' route for addresses that do not exist", ar: "أضف route بالمسار '**' للعناوين غير الموجودة" },
        passes: (f) => has(f, 'app.routes.ts', /path\s*:\s*'\*\*'/),
      },
      {
        label: { en: 'Link each card to its page: import RouterLink and use [routerLink]="[\'/books\', book.id]"', ar: 'اربط كل بطاقة بصفحتها: استورد RouterLink واستخدم [routerLink]="[\'/books\', book.id]"' },
        passes: (f) => has(f, 'home-page.ts', /imports\s*:\s*\[[^\]]*\bRouterLink\b/) && has(f, 'home-page.ts', /\[routerLink\]\s*=\s*"[^"]*books[^"]*book\.id/),
      },
      {
        label: { en: "In BookPage, read the id from the route: inject(ActivatedRoute) and paramMap.get('id')", ar: "في BookPage اقرأ المعرّف من المسار: inject(ActivatedRoute) و paramMap.get('id')" },
        passes: (f) => has(f, 'book-page.ts', /inject\s*\(\s*ActivatedRoute\s*\)/) && has(f, 'book-page.ts', /paramMap\.get\s*\(\s*'id'\s*\)|params\[\s*'id'\s*\]|params\.id/),
      },
      {
        label: { en: 'Show that book from the store with books().find(...)', ar: 'اعرض ذلك الكتاب من الـ store بـ books().find(...)' },
        passes: (f) => has(f, 'book-page.ts', /store\.books\s*\(\s*\)\s*\.find\s*\(/),
      },
    ],
  },
  {
    id: 'server',
    mode: 'app',
    title: { en: 'From a server', ar: 'من خادم' },
    intro: {
      en: 'A real app loads its data. The preview has a pretend server at /api/books. Make the store load the books with HttpClient and keep one status (idle, loading, loaded or error), then make the list page ask for the books and show each status. Try an address the server does not know to see the error.',
      ar: 'التطبيق الحقيقي يحمّل بياناته. في المعاينة خادم تمثيلي على /api/books. اجعل الـ store يحمّل الكتب بـ HttpClient ويحتفظ بحالة واحدة (idle أو loading أو loaded أو error)، ثم اجعل صفحة القائمة تطلب الكتب وتعرض كل حالة. جرّب عنوانًا لا يعرفه الخادم لترى الخطأ.',
    },
    hint: {
      en: "In the store: private readonly http = inject(HttpClient); load() sets the status to 'loading', then this.http.get<Book[]>('/api/books').subscribe({ next: ..., error: ... }) sets 'loaded' with the books, or 'error'. In the list page, call load() when the status is 'idle', and use @switch (store.status()) to show Loading, the error with a Try again button, or the list.",
      ar: "في الـ store: private readonly http = inject(HttpClient); وتضبط load() الحالة على 'loading' ثم this.http.get<Book[]>('/api/books').subscribe({ next: ..., error: ... }) تضبط 'loaded' مع الكتب أو 'error'. وفي صفحة القائمة استدعِ load() حين تكون الحالة 'idle'، واستخدم @switch (store.status()) لعرض التحميل أو الخطأ مع زر المحاولة أو القائمة.",
    },
    files: ['library-store.ts', 'home-page.ts', 'fake-backend.ts'],
    starter: { 'main.ts': MAIN_WITH_ROUTER_AND_HTTP, 'fake-backend.ts': FAKE_BACKEND, 'library-store.ts': STORE_FOR_STEP_5, 'home-page.ts': HOME_FOR_STEP_5 },
    solution: { 'library-store.ts': STORE_WITH_SERVER, 'home-page.ts': HOME_WITH_SERVER },
    checks: [
      {
        label: { en: 'In the store, get HttpClient with inject(HttpClient)', ar: 'في الـ store احصل على HttpClient بـ inject(HttpClient)' },
        passes: (f) => has(f, 'library-store.ts', /inject\s*\(\s*HttpClient\s*\)/),
      },
      {
        label: { en: "Add load(), which asks for the books: this.http.get<Book[]>('/api/books')", ar: "أضف load() التي تطلب الكتب: this.http.get<Book[]>('/api/books')" },
        passes: (f) => has(f, 'library-store.ts', /\bload\s*\(\s*\)\s*\{[\s\S]*?\.get\s*(<[^>]*>)?\s*\(\s*'\/api\/books'\s*\)/),
      },
      {
        label: { en: "Keep one status: 'idle', 'loading', 'loaded' or 'error'", ar: "احتفظ بحالة واحدة: 'idle' أو 'loading' أو 'loaded' أو 'error'" },
        passes: (f) => has(f, 'library-store.ts', /'loading'/) && has(f, 'library-store.ts', /'loaded'/) && has(f, 'library-store.ts', /'error'/),
      },
      {
        label: { en: "Handle a failure with an error handler that sets the status to 'error'", ar: "عالج الفشل بمعالج error يضبط الحالة على 'error'" },
        passes: (f) => has(f, 'library-store.ts', /\berror\s*:\s*\(|catchError\s*\(/),
      },
      {
        label: { en: 'In the list page, call store.load() when the page opens', ar: 'في صفحة القائمة استدعِ store.load() عند فتح الصفحة' },
        passes: (f) => has(f, 'home-page.ts', /store\.load\s*\(\s*\)/),
      },
      {
        label: { en: 'In the list page, show the loading and the error states', ar: 'في صفحة القائمة اعرض حالتي التحميل والخطأ' },
        passes: (f) => has(f, 'home-page.ts', /store\.status\s*\(\s*\)/) && has(f, 'home-page.ts', /'loading'/) && has(f, 'home-page.ts', /'error'/),
      },
    ],
  },
  {
    id: 'tests',
    mode: 'tests',
    title: { en: 'A test', ar: 'اختبار' },
    intro: {
      en: 'Last, tests that protect the store: it counts the books it holds, it removes a book by its id, and it loads the books from the server. A test must not call a real server, so it uses the testing backend and answers the request itself. Then press Run tests.',
      ar: 'أخيرًا، اختبارات تحمي الـ store: يعدّ الكتب التي يحملها، ويحذف كتابًا بمعرّفه، ويحمّل الكتب من الخادم. ويجب ألا يستدعي الاختبار خادمًا حقيقيًا، فيستخدم الـ backend الخاص بالاختبارات ويجيب الطلب بنفسه. ثم اضغط تشغيل الاختبارات.',
    },
    hint: {
      en: "beforeEach(() => { TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] }); store = TestBed.inject(LibraryStore); server = TestBed.inject(HttpTestingController); }); Then one it() for each: add two books and expect(store.count()).toBe(2); add one, remove(1), and expect(store.count()).toBe(0); call store.load(), answer it with server.expectOne('/api/books').flush([...]) and expect(store.status()).toBe('loaded').",
      ar: "beforeEach(() => { TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] }); store = TestBed.inject(LibraryStore); server = TestBed.inject(HttpTestingController); }); ثم it() لكل حالة: أضف كتابين و expect(store.count()).toBe(2)؛ وأضف كتابًا واحدًا ثم remove(1) و expect(store.count()).toBe(0)؛ واستدعِ store.load() وأجبها بـ server.expectOne('/api/books').flush([...]) و expect(store.status()).toBe('loaded').",
    },
    files: ['library-store.spec.ts', 'library-store.ts'],
    starter: { 'library-store.spec.ts': SPEC_STARTER },
    solution: { 'library-store.spec.ts': SPEC_SOLUTION },
    checks: [
      {
        label: { en: 'Set up the testing backend: providers: [provideHttpClient(), provideHttpClientTesting()]', ar: 'جهّز الـ backend الخاص بالاختبارات: providers: [provideHttpClient(), provideHttpClientTesting()]' },
        passes: (f) => has(f, 'library-store.spec.ts', /TestBed\.configureTestingModule\s*\(\s*\{[\s\S]*?provideHttpClientTesting\s*\(\s*\)/),
      },
      {
        label: { en: 'Create the store with TestBed.inject(LibraryStore)', ar: 'أنشئ الـ store بـ TestBed.inject(LibraryStore)' },
        passes: (f) => has(f, 'library-store.spec.ts', /TestBed\.inject\s*\(\s*LibraryStore\s*\)/),
      },
      {
        label: { en: 'Test add: add a book, then expect(store.count()).toBe(1) or more', ar: 'اختبر الإضافة: أضف كتابًا ثم expect(store.count()).toBe(1) أو أكثر' },
        passes: (f) => has(f, 'library-store.spec.ts', /store\.add\s*\([\s\S]*?expect\s*\(\s*store\.count\s*\(\s*\)\s*\)\s*\.toBe\s*\(\s*[1-9]/),
      },
      {
        label: { en: 'Test remove: add a book, remove it by id, then expect(store.count()).toBe(0)', ar: 'اختبر الحذف: أضف كتابًا واحذفه بمعرّفه ثم expect(store.count()).toBe(0)' },
        passes: (f) => has(f, 'library-store.spec.ts', /store\.remove\s*\([\s\S]*?expect\s*\(\s*store\.count\s*\(\s*\)\s*\)\s*\.toBe\s*\(\s*0\s*\)/),
      },
      {
        label: { en: "Test load: answer the request with server.expectOne('/api/books').flush([...]), then expect the status to be 'loaded'", ar: "اختبر التحميل: أجب الطلب بـ server.expectOne('/api/books').flush([...]) ثم توقّع أن تكون الحالة 'loaded'" },
        passes: (f) => has(f, 'library-store.spec.ts', /expectOne\s*\(\s*'\/api\/books'\s*\)\s*\.flush\s*\(/) && has(f, 'library-store.spec.ts', /expect\s*\(\s*store\.status\s*\(\s*\)\s*\)\s*\.toBe\s*\(\s*'loaded'\s*\)/),
      },
    ],
  },
];

/**
 * The whole project as it stands when a learner opens step `index`: what the steps before it gave (their starter files
 * and their solutions), then this step's own starter. A step's solution is not included for the step itself.
 */
export function projectAt(index: number): ProjectFiles {
  let files: ProjectFiles = { ...BASE };
  for (let i = 0; i < index; i++) files = { ...files, ...CAPSTONE_STEPS[i].starter, ...CAPSTONE_STEPS[i].solution };
  return { ...files, ...CAPSTONE_STEPS[index].starter };
}

/** The project after step `index` is solved: the same as opening the next step, without that step's starter. */
export function solvedThrough(index: number): ProjectFiles {
  let files: ProjectFiles = { ...BASE };
  for (let i = 0; i <= index; i++) files = { ...files, ...CAPSTONE_STEPS[i].starter, ...CAPSTONE_STEPS[i].solution };
  return files;
}

/** What a new Capstone project starts as. */
export const CAPSTONE_START: ProjectFiles = projectAt(0);
