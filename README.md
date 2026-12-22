<div align="center">

# Angular Lab

**Learn Angular by doing: 38 interactive lessons, an in-browser code editor, and a certified final exam, in English and Arabic.**

[**Live demo →**](https://angular-lab-omega.vercel.app/)

![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-4.2-6DB33F?logo=springboot&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-4169E1?logo=postgresql&logoColor=white)
[![CI](https://github.com/YoussefEzzat17/angular-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/YoussefEzzat17/angular-lab/actions/workflows/ci.yml)

<img src="docs/screenshots/home-dark.png" alt="Angular Lab home page in dark mode" width="49%" />
<img src="docs/screenshots/home-light.png" alt="Angular Lab home page in light mode" width="49%" />

</div>

---

## Overview

Angular Lab teaches modern Angular (version 22: standalone components, signals, the new control flow, signal inputs, no NgModules) through **38 lessons in 7 groups**. Each lesson explains *why* a concept exists, shows it live in a small interactive demo, and ends with a quiz. A learner can then build a real app in the browser, and finish with a **timed final exam that issues a verifiable certificate**.

It has three parts:

| Part | What it is | Where it runs |
| --- | --- | --- |
| **Web app** | Angular 22, prerendered to static HTML, with an English and an Arabic (right-to-left) interface | Vercel |
| **API** | Spring Boot 4.2 on Java 25: accounts, progress, the code workspace, analytics, the exam and the certificate PDF | Render (Docker) |
| **Database** | PostgreSQL 18 with Flyway migrations (V1 to V8) | Neon |

The exam's question bank lives in a separate private repository, and is loaded into the database by an import script.

## Learn, build, prove

<table>
  <tr>
    <td width="33%" valign="top">
      <b>📚 Learn</b><br>
      38 lessons in short sections, each with animated diagrams, predict-the-output and ordering exercises, live visualisers, a glossary of hard words, and a final quiz per topic.
    </td>
    <td width="33%" valign="top">
      <b>🛠️ Build</b><br>
      A Monaco-based editor that knows Angular's types (completions, hovers, underlined errors) with a live preview. Every lesson adds one feature to your own Task Board, with checks, a next-step marker, hints and a solution, and errors in the preview are explained in plain words. Your project is saved in your account. After the lessons, a **Capstone** builds one app, My Library, in six steps (a card, a store, a form, pages, a server and a test) in a project of its own.
    </td>
    <td width="33%" valign="top">
      <b>🎓 Prove</b><br>
      A 50-question final exam, graded only on the server, and a PDF certificate with a QR code and a public page anyone can use to check it.
    </td>
  </tr>
</table>

<div align="center">
<img src="docs/screenshots/editor.png" alt="A Build it task: the editor completes filter and fill on an array of orders, and a card under the preview explains NG0304 in plain words" width="90%" />
</div>

## Final exam and certificate

<div align="center">
<img src="docs/screenshots/exam.png" alt="The final exam page: confirm the name for the certificate, then the rules" width="49%" />
<img src="docs/screenshots/exam-question.png" alt="A sample question during the exam: predict the output, with the question navigator and the timer" width="49%" />
</div>

| | |
| --- | --- |
| **Format** | 50 questions in 75 minutes. 70% passes, 90% passes with distinction |
| **Questions** | Drawn at random from a private bank of 680 questions, in English and Arabic, across the 7 course groups. Difficulty mix: 20 medium, 20 hard, 10 very hard |
| **Five forms, all multiple choice** | A plain question, several correct answers, *predict the output* of code, *find the bug* in code, and *improve the code*. No question asks you to write code |
| **Always current** | Every question is about Angular 22. Older APIs (`NgModule`, `*ngIf`, decorator inputs) appear only as wrong choices. Each question that shows code was run against the real Angular 22 before it was added |
| **Fair and safe** | The clock, the grading and the certificate are on the server. The correct answers never reach the browser. Every answer is saved the moment you choose it, so a refresh or a lost connection loses nothing, and closing the page does not stop the clock (leaving the exam asks you first) |
| **After a fail** | Study advice by topic, then a wait before the next attempt |
| **Certificate** | Your name, the date, the score, a verification id and a QR code, as a PDF and as a public page at `/certificate/<id>` that anyone can open without an account. It can be added to a LinkedIn profile |

The exam is open to every signed-in learner: no lesson has to be finished first.

<div align="center">
<img src="docs/screenshots/certificate.png" alt="A sample certificate of completion with distinction: the name, the score, the date, a verification id and a QR code" width="70%" />
<br />
<sub>A sample certificate: its id is not a real one. A real certificate opens at <code>/certificate/&lt;id&gt;</code> and its QR code leads there.</sub>
</div>

## Accounts and sync

- Sign up with an email and password, or continue with Google. The Google sign-in uses Google's ID-token flow, and the button follows the site's dark theme.
- The session is an `HttpOnly` cookie stored in PostgreSQL, so it survives restarts. State-changing requests are protected with a CSRF token.
- Progress (sections, quizzes, bookmarks) and the code workspace follow the learner across devices. A guest's progress in the browser is merged into the account on sign-in, and the merge only moves state forward.
- A small, privacy-minded analytics layer counts visits and learning events (never the address of a referrer, only its name) and feeds an owner-only dashboard. `/privacy` describes exactly what is collected.

## Arabic and English

The whole interface, all 38 lessons, the quizzes and the exam are available in Arabic with a proper right-to-left layout, using logical CSS properties. The language switch is in every page, including the exam. The tests check that the Arabic screens have no untranslated English and no mixed text direction.

## Everything in the course

<table>
  <tr>
    <td width="33%" valign="top">
      <b>📚 Interactive lessons</b><br>
      38 lessons in short sections (concept / try-it / reference), with an overview, objectives and animated diagrams.
    </td>
    <td width="33%" valign="top">
      <b>✅ Final quiz per topic</b><br>
      6 random questions drawn from a bank of 10–15, shuffled choices, 75% to pass, best score kept. Unlocks when every section is done.
    </td>
    <td width="33%" valign="top">
      <b>📈 Progress tracking</b><br>
      Sections and quiz results saved on your device, and in your account when you sign in (a guest's progress is merged in).
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <b>🔥 Dashboard</b><br>
      Welcome by name, day streak, level and XP, overall progress ring, a per-topic progress map and your latest activity.
    </td>
    <td width="33%" valign="top">
      <b>🔖 Save for later</b><br>
      Bookmark any section and find it on the Saved Topics page. Toasts confirm saves and removals.
    </td>
    <td width="33%" valign="top">
      <b>👋 Onboarding</b><br>
      A first-visit dialog asks for an optional name, then a short skippable 5-step tour shows how the app works.
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <b>🧭 Sidebar &amp; mobile nav</b><br>
      Curriculum in seven groups, in a collapsible sidebar (icon rail when collapsed). On phones, a bottom bar: Home, Topics (a bottom sheet), Journey, Dashboard and Saved.
    </td>
    <td width="33%" valign="top">
      <b>🌗 Light &amp; dark themes</b><br>
      Built on CSS variables. Toggle in the navbar, or follow the system preference.
    </td>
    <td width="33%" valign="top">
      <b>⌘ Command palette</b><br>
      <kbd>⌘</kbd>/<kbd>Ctrl</kbd> + <kbd>K</kbd> finds any topic or any section of a lesson, best match first.
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <b>🛠️ Build it tasks</b><br>
      An in-browser editor with a live preview. Every lesson adds one feature to your own Task Board, with checks, a hint and a solution.
    </td>
    <td width="33%" valign="top">
      <b>✉️ Feedback form</b><br>
      Sends a real email through <a href="https://www.emailjs.com/">EmailJS</a>, client-side with only the public key.
    </td>
    <td width="33%" valign="top">
      <b>♿ Accessible &amp; responsive</b><br>
      Keyboard navigable, every control has an accessible name (checked by tests on every page), respects <code>prefers-reduced-motion</code>, works down to phone width.
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <b>🏆 XP, levels &amp; badges</b><br>
      10 XP per section, 50 for passing a quiz, 25 more for full marks. 7 levels and 8 badges, celebrated with a toast and a little confetti (loaded only when needed).
    </td>
    <td width="33%" valign="top">
      <b>🗺️ Journey map</b><br>
      Every topic as a stop on a path through seven worlds, with "You are here", the XP earned in each topic and the badge wall.
    </td>
    <td width="33%" valign="top">
      <b>🕑 History</b><br>
      The last 200 things you did, grouped by day (Today, Yesterday, full dates), filtered by type or topic, shown 20 at a time.
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <b>🧪 Practice widgets</b><br>
      Predict the output, put the steps in order, and live visualisers: change detection tree, DI tree and provider recipes, Subject radio station, switchMap vs. mergeMap vs. concatMap lanes, RxJS marble timelines, an interceptor chain trace, a <code>track</code> demo, and a real <code>resource()</code>.
    </td>
    <td width="33%" valign="top">
      <b>📖 Glossary</b><br>
      Tap or hover a hard word (injector, stream, OnPush…) for a plain-language explanation.
    </td>
    <td width="33%" valign="top">
      <b>🎚️ Levels &amp; prerequisites</b><br>
      Every topic shows Beginner / Intermediate / Advanced, its time, and which topics it builds on.
    </td>
  </tr>
</table>

<div align="center">
<img src="docs/screenshots/dashboard.png" alt="Dashboard with welcome message, streak and progress ring" width="49%" />
<img src="docs/screenshots/quiz.png" alt="Final quiz question with shuffled choices" width="49%" />
<br />
<sub><i>Dashboard · Final quiz</i></sub>
</div>

<div align="center">
<img src="docs/screenshots/save-for-later.png" alt="Saving a section for later with a confirmation toast" width="49%" />
<img src="docs/screenshots/communication.png" alt="Component Communication lesson" width="49%" />
<br />
<sub><i>Save for later · Component Communication lesson</i></sub>
</div>

<div align="center">
<img src="docs/screenshots/mobile-home.png" alt="Home page on a phone with the bottom navigation bar" width="24%" />
<img src="docs/screenshots/mobile-topics.png" alt="Course Topics bottom sheet on a phone" width="24%" />
<br />
<sub><i>Mobile home · Mobile topics sheet</i></sub>
</div>

## Lessons

The lessons are grouped, and the order below is the recommended learning path (it is also what Next / Previous follow).

| Group | Topic | Route | What you learn |
| --- | --- | --- | --- |
| **Fundamentals** | Getting Started | `/learn/getting-started` | What Angular is, the CLI, a tour of a new project, and your first change |
| | Component Essentials | `/learn/components` | Class, template and styles, selectors, view encapsulation and `:host` |
| | Data Binding | `/learn/binding` | Interpolation, property, event and two-way binding |
| | Pipes | `/learn/pipes` | Formatting dates, prices and text, chaining pipes, a custom pipe, and why a pure pipe beats a method call (live call counter) |
| | Directives | `/learn/directives` | `@if` / `@else` / `@for`, why `track` matters (type in a row, then remove one), custom attribute directives |
| | Template Tools | `/learn/template-tools` | `ng-container`, `ng-template`, `@let` and `ngTemplateOutlet`, with a cart table |
| | Component Communication | `/learn/communication` | `@Input()` / `@Output()`, parent ↔ child with animated data-flow arrows |
| | Content Projection & Queries | `/learn/content-projection` | `ng-content` slots, `viewChild`, `contentChild` and a tabs component that builds itself |
| | Component Lifecycle | `/learn/lifecycle` | `ngOnInit`, `ngOnDestroy`, `DestroyRef`, `afterNextRender` and a live creation and destruction log |
| **Forms & Navigation** | Angular Forms | `/learn/forms` | Template-driven vs. reactive forms, validation, custom validators, and `touched` / `dirty` / `errors` live on a real control |
| | Routing | `/learn/routing` | Routes, `router-outlet`, `routerLink`, route parameters |
| | Route Guards | `/learn/guards` | `canActivate`, redirecting with a `UrlTree`, and the other guard kinds (live login demo) |
| **Reactivity** | Signals | `/learn/signals` | `signal()`, `computed()` (lazy and cached, with a run counter), `effect()`, `toSignal()` / `toObservable()` |
| | Signal Forms | `/learn/signal-forms` | `form()`, `[formField]`, `required` / `email` / `minLength`, field state and `submit()` (stable in Angular 22) |
| | RxJS | `/learn/rxjs` | Observables, marble diagrams for `map` / `filter` / `debounceTime` / `take` / `scan`, `switchMap` vs. `mergeMap` vs. `concatMap`, subjects, memory leaks and `takeUntilDestroyed` |
| **Services & Data** | Dependency Injection | `/learn/di` | `inject()`, `providedIn: 'root'` vs. component `providers`, `InjectionToken` and `useClass` / `useValue` / `useFactory` on a real injector |
| | Fetch API & HTTP | `/learn/http` | `HttpClient`, services, a real public API |
| | Resource API | `/learn/resource` | `resource()`, `rxResource()` and `httpResource()`: loading, error and cancelled requests as signals |
| | HttpInterceptor | `/learn/interceptor` | One checkpoint for every request and response: reorder three real interceptors and read the trace |
| | Facade Pattern | `/learn/facade` | One simple front door over several services: build one, use it, test it, and when *not* to (live checkout demo with rollback) |
| **Performance** | Change Detection | `/learn/change-detection` | Default vs. `OnPush`, mutating vs. replacing, and why signals fit `OnPush` |
| | Lazy Loading | `/learn/lazy-loading` | `loadComponent`, smaller initial bundles, and preloading strategies compared by waiting time and background data |
| | `@defer` Blocks | `/learn/defer` | Placeholders, triggers (`viewport`, `interaction`, `timer`) and prefetching for parts of a page |
| | Optimized Images | `/learn/images` | `NgOptimizedImage`: `ngSrc`, `priority`, `fill`, and a live look at the attributes Angular adds |
| **Quality & Safety** | Testing | `/learn/testing` | Arrange, act, assert, `TestBed`, and a live runner you can break on purpose |
| | Accessibility | `/learn/accessibility` | Real elements, keyboard and focus, `LiveAnnouncer`, and an `@angular/aria` accordion |
| | Security Basics | `/learn/security` | How Angular escapes and sanitizes, `javascript:` URLs, and the `bypassSecurityTrust` trap |
| | Error Handling | `/learn/error-handling` | `try/catch`, `catchError` and `retry`, `ErrorHandler`, and friendly error states |
| | Animations | `/learn/animations` | `animate.enter` and `animate.leave` with plain CSS, and reduced motion |
| **Going Further** | Dynamic Components | `/learn/dynamic-components` | `ngComponentOutlet`, `ViewContainerRef.createComponent`, and when a simple `@if` is better |
| | Drag and Drop | `/learn/drag-drop` | CDK `cdkDropList` and `cdkDrag`, `moveItemInArray`, `transferArrayItem`, and keyboard alternatives |
| | Internationalization | `/learn/i18n` | Locale-aware pipes, `ngPlural`, `i18n` and `$localize`, and right-to-left layouts |
| | SSR and Hydration | `/learn/ssr` | Client, server and prerendered modes, hydration, and browser-only code |
| | DevTools and Style Guide | `/learn/devtools` | Angular DevTools, and a live review against the style guide |

Each lesson has its own overview at `/learn/<id>`, and its sections at `/learn/<id>/<section>`. The quiz is at `/learn/<id>/quiz` and opens only after all sections are done. `/learn` opens the first lesson, and the old paths (such as `/binding`) redirect to `/learn/<id>`.

**Also:** `/dashboard` (progress), `/bookmarks` (Saved Topics), `/guards/members` (guard demo), `/feedback`. The home page is at `/`.

## Architecture

```text
Browser (Angular 22, prerendered)  ──►  Spring Boot API  ──►  PostgreSQL (Neon)
        Vercel                              Render                  ▲
                                                                    │ npm run import
                              private repo: angular-lab-exam-bank ──┘
                              680 questions, validators and checks
```

- **Prerendering.** `npm run build` writes the home page, every lesson overview and every section as HTML, plus a `sitemap.xml`, so pages load fast and search engines can read them. A strict Content Security Policy is added to every page.
- **One list of topics.** `core/data/topics.ts` drives the sidebar, the navbar, the command palette, the routes, the section lists and progress tracking.
- **The exam is lazy.** Its code and its translations load only when the learner opens `/exam`, so they never slow the first visit.

## Tech stack

| | |
| --- | --- |
| Web | Angular 22: standalone components, signals, signal inputs, signal forms, new control flow, prerendering (`@angular/ssr`), `@angular/cdk` and `@angular/aria` |
| Language | TypeScript 6 |
| Styling | Tailwind CSS 3 with CSS-variable design tokens (light and dark) |
| Editor | Monaco, served as static files and run in a sandboxed preview |
| API | Spring Boot 4.2, Java 25, Spring Security, Spring Session (JDBC), Spring Data JPA, Flyway, OpenPDF |
| Database | PostgreSQL 18 (Neon in production) |
| Tests | Jasmine and Karma, JUnit with Testcontainers, end-to-end tests in Chrome, Lighthouse CI |
| Hosting | Vercel (web), Render (API), Neon (database) |

## Getting started

**Requirements:** Node.js 22+ and npm. For the server also a JDK 25 and Docker.

```bash
git clone https://github.com/YoussefEzzat17/angular-lab.git
cd angular-lab
npm install
npm start          # http://localhost:4200
```

The web app reloads on every save. To run the API too (accounts, progress, the exam):

```bash
cd server
docker compose up -d --wait   # PostgreSQL on 127.0.0.1:5432
./mvnw spring-boot:run        # API on http://localhost:8080
```

`proxy.conf.json` sends `/api` from the dev server to the API. The exam stays closed until a question bank has been imported into the database; the server has its own README with every setting.

| Command | What it does |
| --- | --- |
| `npm start` | Dev server on `http://localhost:4200` |
| `npm run build` | Production build into `dist/angular-lab/`: every public page as HTML, the sitemap, SEO checks and the Content Security Policy |
| `npm test` | Unit tests in Karma and Jasmine. They also render every lesson section and every page and audit them for accessibility, and check the Arabic screens |
| `npm run e2e` | End-to-end tests in Chrome against the production build, served like Vercel (hydration, the editor preview, the language switch, the exam, the security headers) |
| `./mvnw test` (in `server/`) | API tests against a real PostgreSQL started by Testcontainers |

### Feedback form (optional)

The feedback page sends mail through EmailJS. Its service ID, template ID and **public** key live in `src/app/core/services/feedback.service.ts`. To use your own account, replace those three values. Never put a private key in the browser.

## Quality

- **Tests everywhere.** Unit tests for the web app, integration tests for the API with a real database, and browser tests for the main flows, including the exam and its clock.
- **Accessibility is tested, not hoped for.** Every page is audited in the unit tests (names, roles, headings), every control has an accessible name, and `prefers-reduced-motion` is respected.
- **CI on every pull request.** `.github/workflows/ci.yml` runs the unit tests, a production build, the end-to-end tests, and Lighthouse on the public pages (SEO 100 and accessibility 95 or more are required).
- **Secrets stay out.** Nothing secret is in the repository; the server reads everything from environment variables, and the exam bank, its answers and the database address are never committed here.

## Project structure

```text
src/app/
├── core/          topics.ts (the list of lessons), glossary, quiz banks, services (progress, auth and sync,
│                  analytics, theme, search), layout, onboarding, i18n
├── learn/         the lesson system: layout, sidebar, player, final quiz, routes
├── pages/         one folder per lesson, plus home, dashboard, journey, history, bookmarks, feedback, privacy,
│                  admin and not-found
├── exam/          the final exam: start page, taking it, result, certificate page, its clock and translations
├── account/       sign in and sign up (email and Google)
├── workspace/     the code editor, preview and Build it tasks
├── shared/        reusable UI: lesson cards, quizzes, widgets, icons, glossary terms
└── testing/       the accessibility and Arabic-screen audits used by the specs
server/            Spring Boot API: auth, progress, workspace, analytics, exam (rules, picker, grading,
                   certificates, PDF) and the Flyway migrations
e2e/               end-to-end tests
docs/              plans, designs and README screenshots
```

To add a lesson:

1. Add a `Topic` entry (id, group, `legacyPath`, `sections`, `objectives`) to `topics.ts`.
2. Add its id to the `TopicId` type in `core/models/learning.models.ts`.
3. Add its page component to `TOPIC_LOADERS` in `learn/learn.routes.ts`.
4. Add a question bank in `core/data/quizzes/` and register it in `QUIZ_BANK_LOADERS` in `core/services/quiz.service.ts`.

Colours are CSS variables in `src/styles.css` mapped into Tailwind, so light and dark share the same classes. Everything stored in the browser goes through `safe-storage.ts`, which never throws if storage is blocked or the saved JSON is corrupt.

## Deployment

Every push to `main` deploys the web app on Vercel (`vercel.json` holds the rewrites, the security headers and the caching) and the API on Render, which runs the database migrations when it starts. The exam questions are loaded with the import script of the private bank repository.

## Contributing

1. Create a branch from `main`.
2. Make your change and run `npm test` and `npm run build`.
3. Open a pull request describing what changed and why.

## Author

Built by **Youssef Ezzat** — [Portfolio](https://youssef-ezzat.vercel.app/) · [GitHub @YoussefEzzat17](https://github.com/YoussefEzzat17).

## License

All rights reserved. See [LICENSE](LICENSE).

## Resources

- [Angular documentation](https://angular.dev)
- [Angular CLI reference](https://angular.dev/tools/cli)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [RxJS](https://rxjs.dev)
