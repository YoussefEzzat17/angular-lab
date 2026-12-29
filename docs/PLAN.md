# Angular Lab — Architecture and Phased Plan

Shared reference for the phased improvement of Angular Lab. Part 1 records the app as it was on 26 Nov 2026 (branch `main` at `0aba8e4`); it is a snapshot, so see "Changed since this snapshot" below it. Part 2 is the eight-phase plan. Part 3 is the working agreement.

---

## Part 1 — Current architecture

> **Changed since this snapshot (12 Dec 2026):** change detection is zoneless (`provideZonelessChangeDetection()` in `app.config.ts`; `zone.js` stays only as a Karma test polyfill). There is now a backend: the Spring Boot API in `server/` on Render with Postgres on Neon (accounts, progress sync, workspace, analytics, exam). The tables below are kept as they were.

### Versions and dependencies

| Area | Version |
| --- | --- |
| Angular (core, router, forms, common) | 22.2.x |
| Angular CDK / `@angular/aria` | 22.2.x |
| TypeScript | ~6.0.3 |
| RxJS | ~7.8 |
| zone.js | ~0.15 (still loaded; change detection is zone-based with `eventCoalescing`) |
| Tailwind CSS | 3.4 (via PostCSS + autoprefixer) |
| Tests | Karma 6 + Jasmine 5 (`@angular/build:karma`) |
| Node (engines) | `^22.22.3 \|\| ^24.15.0` (CI uses Node 22) |
| Other runtime deps | `@emailjs/browser` (feedback form), `canvas-confetti` |

There is no backend. Everything runs in the browser.

### Project structure

```
src/
  index.html            static <title>, meta description, Open Graph tags
  main.ts, styles.css
  app/
    app.config.ts       providers: zone CD, HttpClient (withXhr), router (withComponentInputBinding)
    app.routes.ts       top-level routes
    core/
      data/             topics.ts (single source of truth), topic-objectives.ts, glossary.ts, quizzes/*.quiz.ts
      models/           learning.models.ts (TopicId, sections, quiz, progress, profile, bookmark types)
      services/         progress, quiz, gamification, profile, bookmarks, theme, toast, search, safe-storage …
      layout/           navbar, footer, site layout, search palette, toast
      onboarding/       onboarding dialog, guided tour
      guards/           members.guard (demo auth)
    learn/
      learn.routes.ts   /learn/:topic/... routes, generated from TOPICS
      learn.guards.ts   quizUnlockedGuard, completedGuard
      layout/           learn layout (sidebar shell), top navbar, footer
      player/           LessonPlayerComponent, LessonSectionDirective, section nav, topic overview
      quiz/             quiz, question, result, topic-complete
      sidebar/          course sidebar
    pages/              one folder per lesson (34) plus dashboard, journey, history, bookmarks, demo pages
    directives/, pipes/, shared/ (code-block directive), testing/
public/                 icons, og-image.png, robots.txt, sitemap.xml (hand-written), site.webmanifest, llms.txt
```

About 285 TypeScript files under `src/app`, 86 of them specs.

### Routing

- `app.routes.ts`
  - Legacy redirects generated from `TOPICS` (`/binding` → `/learn/binding`).
  - `''` → `HomeComponent` inside `SiteLayoutComponent` (eager).
  - A lazy `LearnLayoutComponent` shell hosting `dashboard`, `journey`, `history`, `bookmarks`, `learn` (lazy child routes), the demo pages (`products`, `products/:id`, `favorites`, `watchlist`, `movies`, `feedback`) and `guards/members`.
  - `**` → lazy `NotFoundComponent`.
- `learn.routes.ts`, generated per topic from `TOPICS`, with the topic id passed in route `data`:
  - `/learn/:topic` → `TopicOverviewComponent`
  - `/learn/:topic/quiz` → `QuizComponent`, behind `quizUnlockedGuard` (silently redirects to the first unfinished section)
  - `/learn/:topic/complete` → `TopicCompleteComponent`, behind `completedGuard`
  - `/learn/:topic/:section` → the topic's page component from `TOPIC_LOADERS`
- Page titles come from the route `title` property only. There is no custom `TitleStrategy` and no `Meta` service usage, so titles are inconsistent (`'Data Binding'`, `'Quiz'`, `'Complete'`) and the meta description is the static one in `index.html`.

### Content model: topics, sections, quizzes

- `core/data/topics.ts` holds `TOPICS: Topic[]` (34 topics, 161 sections), in learning-path order, grouped into 7 `TOPIC_GROUPS`. Each topic has `id`, `path`, `legacyPath`, `icon`, `title`, `description`, `group`, `level`, `prerequisites` and `sections[]` (`id`, `title`, `kind: concept | try-it | reference`, `minutes`).
- Every lesson page wraps its content in `LessonPlayerComponent`. Each section is marked with `LessonSectionDirective` (`appLessonSection="<section-id>"`). The player shows one section at a time and handles tabs, Previous/Next, bookmarks, and correcting bad `:section` URLs.
- Quizzes live in `core/data/quizzes/<topic>.quiz.ts` as a `QuizBank` (`topicId`, `version`, 10–15 questions of type `single | multi | true-false`, each with `correct[]`, `explanation` and `sectionId`). They are lazy-loaded through `QUIZ_BANK_LOADERS` in `quiz.service.ts`. `QUIZ_RULES` = draw 6, pass at 75%. Grading happens in the browser, and the answer keys ship in the client bundle.
- Topic ids are listed in three places: the `TopicId` union, `TOPIC_LOADERS` and `QUIZ_BANK_LOADERS`.

### Learner progress and local state

Everything is in `localStorage`, read and written through `core/services/safe-storage.ts` (`readStored`/`writeStored`, which tolerate blocked storage):

| Key | Owner | Contents |
| --- | --- | --- |
| `angular-lab:progress` | `ProgressService` | `ProgressStateV2`: per-topic `sectionsDone`, visit times, `lastSectionId`, `completedAt`/`completedVia`, `bestScore`, last 5 quiz attempts; plus an activity log capped at `ACTIVITY_LIMIT` |
| `angular-lab:completed-topics`, `angular-lab:visited-topics` | `progress-migration.ts` | legacy v1 keys, migrated into v2 on load |
| `angular-lab:profile` | `ProfileService` | name, onboarding/tour flags, active days (streaks) |
| `angular-lab:gamification` | `GamificationService` | badges already celebrated (XP and badges are derived from progress) |
| `angular-lab:bookmarks` | `BookmarkService` | section bookmarks |
| `angular-lab:theme`, `angular-lab:sidebar-collapsed` | UI services | preferences |

A section is marked done only when the learner presses Next or Quiz in the player (`LessonPlayerComponent` → `LearningFacade.completeSection`). `completeSection` is idempotent and logs activity only the first time.

### Build, test, deploy

- Builder: `@angular/build:application`, browser-only (no `server`/`prerender` options, no SSR). Production budgets: initial bundle 600 kB warning / 1 MB error; component styles 12 kB / 16 kB.
- CI (`.github/workflows/ci.yml`): on push to `main` and on PRs, runs `npm ci`, the unit tests in headless Chrome, and a production build.
- Hosting: Vercel (`vercel.json`). Builds with `npm run build`, serves `dist/angular-lab/browser`, rewrites all paths to `index.html` (SPA), and caches JS/CSS as immutable. Live at `angular-lab-omega.vercel.app`. Git remote: `github.com/YoussefEzzat17/angular-lab`.

### Outdated or surprising (flagged, not changed)

1. ~~**Stale lesson count.**~~ Fixed: `og:description` and `site.webmanifest` now say 34 lessons, matching the meta description.
2. ~~**Stale comments.**~~ Fixed: the `learn.routes.ts` comment is gone, and the `legacyPath` comment in `topics.ts` now says what it is for (the redirects in `app.routes.ts`).
3. **Two "movies" entry points.** There is a lesson at `/learn/movies` (topic id `movies`) and a separate top-level `/movies` route with the title "Fetch API & HTTP". Phase 2 renames the demo, so both should be handled.
4. **Silent quiz redirect.** `quizUnlockedGuard` redirects without telling the learner why. (Phase 2.)
5. **SEO plumbing: addressed in Phase 5 (below).** Pages are prerendered, titles and descriptions are per page, and the sitemap is generated from the build.
6. **Quiz answers in the bundle.** This is acceptable for self-study, but it matters for Phase 8: the final exam must be graded on the server.
7. ~~**zone.js is still on**~~ Fixed: the app is zoneless; `zone.js` is only a Karma test polyfill.
8. **Hard-coded EmailJS IDs** in `feedback.service.ts`. Still there after Phase 3. They are public client IDs, so this is tidiness, not a leak.
9. **Demo app removed.** The movie demo (`/products`, `/favorites`, `/watchlist`) was not tied to any lesson, and the Build it tasks now cover what it showed. Its old links redirect to the home page.
10. **Tailwind 3.4.** Tailwind 4 exists. An upgrade is out of scope for every phase unless decided separately.
11. ~~**Leftover local branches.**~~ Done: the `claude/*` branches were already gone, and the four merged phase branches (`phase-4/editor`, `phase-4/editor-poc`, `phase-5/seo`, `phase-6/arabic-ui`) were deleted locally on 30 Nov 2026. The copies on GitHub were left as they are.
12. ~~**`CODE_REVIEW_REPORT.md` is partly out of date.**~~ Fixed: H2, H4 and L11 are marked as fixed there.

---

## Part 2 — Phased plan

The order is deliberate: quick wins first, then the backend that the editor depends on, then expansion, with the exam and certificate last.

### Phase 1 — Discovery (this document)
- **Goal:** document the current project before any code change.
- **Scope:** an inspection report, this `docs/PLAN.md`, and a branch naming convention.
- **Done when:** the report is reviewed, `PLAN.md` is committed, and no application code has changed.

### Phase 2 — Quick UX fixes (frontend only)
- **Status:** done. All five items shipped and were checked on desktop and at 320, 390 and 1024 px. Branch `phase-2/ux-fixes`, 704 tests passing. Beyond the five items it also replaced emoji icons with SVG icons, raised small tap targets to 44 px, modernised the demo pages, and made the page scroll back to the top when the page changes.
- **Scope:**
  1. Mark a section complete when its last content block becomes visible, not only on Next. This must also work for short sections without scrolling, be recorded once and persisted, and work with keyboard and touch.
  2. When the quiz is locked, show "اخلص X أقسام الأول" with the real remaining count instead of redirecting silently.
  3. Rename the movie example to a clear "Demo app" and add a one-line explanation above it.
  4. Give every page a unique title in the format `Angular Lab | <Topic>` using the `Title` service, and fix the meta description so it uses the real topic count.
  5. Rename `/learn/movies` or redirect it to the new name.
- **Done when:** each item is checked on desktop and at 390 px, with no regressions in navigation or progress.

### Phase 3 — Backend and database
- **Status:** done (Nov 2026). Live: frontend on Vercel, the `/server` API on Render (free, Frankfurt), PostgreSQL 18 on Neon (Frankfurt). Vercel rewrites `/api/*` to Render, so the session cookie stays first-party. Register, sign-in and progress sync were checked on the live site. Sign-in is rate limited per email and per address, and the sign-in form explains the wait while the free server wakes up. Server: 22 tests; frontend: 756 tests.
- **Decisions made:** the backend lives in `/server` in this repository. Auth is a session cookie with an `/api` proxy on the frontend's own domain, because the cookie must be first-party. Guests can use everything; an account is offered after the first finished section and is required only for features that need one (the exam certificate and server-saved code).
- **Verified versions (Nov 2026):** Spring Boot 4.2.0, Java 25, PostgreSQL 18 (Neon's default).
- **Stack:** Spring Boot (latest stable; 4.x needs Java 17+, verify at spring.io), Spring Web, Data JPA, Security, PostgreSQL (managed free tier such as Neon or Supabase).
- **Scope:**
  - Tables for users, per-topic/section progress and quiz attempts, plus learner code files ready for Phase 4.
  - Email and password auth with bcrypt. Pick the session approach for a stated reason: an HttpOnly Secure SameSite cookie plus CSRF protection, or JWT access/refresh tokens.
  - CORS limited to the frontend origin, and per-user ownership checks on the server.
  - An idempotent progress API.
  - On first login, merge the existing `localStorage` progress into the account. After that the server is the source of truth.
  - Secrets in environment variables, and a README covering local run and deploy.
- **Done when:** register and login work from the app, progress follows the user across devices, old local progress is kept, and API failures are handled in the UI.
- **Left for later:** email verification and password reset (both need an email sender), and recent-activity sync.
- **Sign in with Google (30 Nov 2026, `558f184`):** Google Identity Services button on sign in and create account; the browser posts Google's ID token to `POST /api/auth/google`, the server checks its signature, issuer, audience and expiry (`GoogleIdTokenVerifier`, `spring-security-oauth2-jose`) and starts the same `al_session` session. A first Google sign-in links to the account with the same email only when Google has verified that email; otherwise it creates an account with no password (Flyway V4: `password_hash` nullable, unique `google_sub`). The button is offered only on the origins registered in Google Cloud (project `angular-lab-17`, published). A `/privacy` page in English and Arabic exists for Google's consent screen. Tests: 16 new on the server, 8 on the frontend.
- **Keeping the free server awake (30 Nov 2026, `83670c0`):** `/actuator/health/liveness` answers without opening a database connection. UptimeRobot calls it every 10 minutes so Render does not put the instance to sleep after 15 idle minutes, while Neon can still suspend. One always-on free instance uses about 744 of Render's 750 free hours a month.

### Phase 4 — Code editor and personal project
- **Gate 0:** a proof of concept of a real multi-file Angular compile and preview in an isolated sandbox (WebContainers or a server-side build). The licensing and cost decision waits for explicit approval. No paid plan is accepted inside the PoC.
- **Scope:** Monaco editor; one cumulative multi-file project per learner; starter files and checkpoints that never overwrite learner edits; autosave, recovery and cross-device sync; zip export; learner code runs only in the sandbox; existing interactive examples stay.
- **Done when:** the PoC and licensing decision are documented, code carries over from topic to topic and across devices, starter updates never erase work, zip export works, and no code is lost offline (local queue with retry).
- **Gate 0 result (Nov 2026, branch `phase-4/editor-poc`, Chrome only):** a real Angular 22.2 app can be compiled and run in the browser with no CLI and no Node, which makes WebContainers unnecessary for most lessons. The proof of concept is in `poc/editor-poc` (`node prepare.mjs`, `node serve.mjs`, open `/`). 11 of 11 checks pass:
  - Signal `input()`, `input.required()`, `model()`, `output()` and `viewChild()` work across several files. The Angular JIT does not recognise them by itself, so a small TypeScript transform adds the decorator metadata, copied from what Angular's own JIT build does (about 60 lines).
  - Also passing: services and DI, `@for`/`@if`, pipes, router with lazy `loadComponent` (dynamic `import()` of a learner file), reactive forms, `@defer`, `console.log` capture, and clear reporting of TypeScript errors and template runtime errors.
  - Isolation: the runner lives on a different site from the app, so learner code gets "blocked" when it reads `parent.document.cookie`. An infinite loop is killed after a timeout and the app page keeps running (heartbeat gap about 50 ms).
  - Finding: a killed runaway loop stalls later runs that use the same host name, so every run needs its own host (`run<N>.<runner-domain>`). In production that means a wildcard subdomain on a separate domain, which is the main infrastructure cost of this approach.
  - Cost: nothing to license or pay. First load is about 2.4 MB gzipped (TypeScript 1.6 MB, Angular core 0.25 MB, compiler 0.23 MB, common/router/forms/platform-browser 0.18 MB, rxjs and tslib 0.04 MB), then cached. Compile of a small project takes about 20 ms and boot about 100 ms on localhost.
  - Not covered: Safari and Firefox, phones, `@angular/cdk`, signal forms, `ng test`, SSR and build-time i18n, so lessons on testing, SSR and i18n need another route (StackBlitz link or static examples). Runaway recursion and loops inside a still-responding page are only handled by the timeout; a loop-guard transform would catch most of them sooner.
  - Decision still open: WebContainers licensing (the owner has written to StackBlitz). It is no longer on the critical path.
- **Status of Phase 4 (Nov 2026, branch `phase-4/editor`):** Gate 0 passed (above), and decision was taken to use the in-browser compile instead of WebContainers. Built so far (step 1 of the plan): the `/workspace` page, with Monaco, a file list (add, delete, reset file, reset project), the learner's task-board project, a live preview in a sandboxed iframe, a console panel, a time guard that stops a runaway loop, and autosave to this browser (works for guests). The sandbox runs as `sandbox="allow-scripts allow-forms"` (opaque origin; allow-forms is needed so a form fires its submit event, and the runner cancels the native submit) from `/editor/runner/runner.html`; the Angular, TypeScript and Monaco files it needs are copied from `node_modules` into `public/editor` by `scripts/prepare-editor.mjs` (runs before `start` and `build`, output is git-ignored). Lazy-loaded: the initial bundle only grew by the route, a nav link and five icons (597.4 → 599.3 kB at that point). Lesson tasks, safe starter updates, server sync and zip export came after this (below).
  - Known limits: templates must be inline (no `templateUrl`/`styleUrl`), npm packages beyond Angular and rxjs are not available, `labelled` loops with `continue label` can break under the loop guard, and Monaco does not know Angular's types (type checking is off, so errors show when the code runs). Without a separate domain for the sandbox, a loop that ignores the guard could still freeze the tab; the guard and a 20-second watchdog cover the common cases. CORS headers for the sandbox's static files are set in `angular.json` (dev) and `vercel.json` (production) and have only been checked in dev so far.
- **Lesson tasks (step 2, branch `phase-4/editor`):** all 34 lessons now have a "Build it" tab at `/learn/<topic>/build`: a short task, a checklist that ticks from a quick look at the code, a hint, a solution to compare with, and the editor with a live preview. All of them edit the same project as `/workspace`, so what is built in one lesson is there in the next. Opening a task adds that lesson's starter files without overwriting the learner: new files are added, files the learner never touched are updated, files they edited are kept (`mergeCheckpoint`). Tasks live in `src/app/workspace/topic-tasks.ts`, and a spec checks that each one's solution passes its own checks and that no check passes before anything is written. The preview can run them all because the editor assets now include the CDK (drag and drop), a few locales (i18n), Jasmine and TestBed (testing: the task page runs the learner's `.spec.ts` files with a Run tests button and lists each test) and a simulated server for the SSR lesson (`server-sim.ts` hides window, navigator and matchMedia and sets PLATFORM_ID to server, so browser-only code fails the way it does on a real server), the "Build it" step counting toward lesson progress, server sync.
- **Build it in the lesson flow (branch `phase-4/editor`):** "Build it" is optional and never gates the quiz. It now appears in the sidebar under the lesson's sections (with a "New" badge until opened, "optional" after, and a tick once the task is done), with the Quiz listed below it (locked until the sections are done). The tab row shows the same badges. After the last section a card explains the difference ("practice checks you understood the idea, Build it is where you write the code") and links to it. Finishing a task celebrates once (toast and confetti) and the tick is kept even if the code changes later. The dashboard shows how many tasks are done. The phone's topic list now loads when the page is idle instead of with the first download, which took the initial bundle from 599.5 to 568.7 kB. Opening a task directly, without the earlier ones, still gives a working project: each task's starter includes the files it needs, and files the learner changed are kept, with a note that says so and a Reset file that restores the lesson's version.

- **Sync, offline and export (step 3, branch `phase-4/editor`):**
  - Server: `GET` and `PUT /api/workspace` (Flyway V3 adds `workspaces` and `learner_files.base_content`). The project is sent whole with the revision it was made from; an out-of-date revision gets `409` plus the current project and nothing is written. Finished tasks only grow, so they merge even on a conflict. Paths, size (100 files, 200,000 characters each, 2,000,000 in all) and NUL characters are validated; 7 integration tests cover round trip, conflict, isolation between accounts, bad input and CSRF.
  - Client: `WorkspaceSyncService` fetches the account's copy on sign-in and merges it file by file against what both sides last agreed on (`mergeProjects`). A change on one side wins; a file both sides changed keeps the account's version under its name and this device's version next to it as `name.this-device.ts`, with a toast. Nothing is dropped to make a save go through. A browser that has never synced treats a file still at the lesson's version as unchanged, so the account's edit wins, and keeps files the account lacks.
  - Offline: every edit is already in localStorage. The difference from the account is remembered across reloads, the upload retries with a growing delay (5 s up to 60 s) and when the browser comes back online, and the status line says "Saved on this device" while it waits. A project the server refuses (400) is not retried until the next edit. A different account signing in on a browser never receives the previous account's code. Signing out clears the browser's copy only when the account holds everything.
  - Zip: "Download .zip" on the workspace writes every file plus a README under `angular-lab-project/`, with a small built-in ZIP writer (no library).
  - Verified with the real API and two browser profiles: code written on one device appears on the other, a conflicting edit keeps both versions, an edit made offline uploads on reconnect, the downloaded zip passes `unzip -t`.
  - Also: when a task's checks are all ticked but the preview was not run, the page now says so. The ticks come from reading the code, not from running it.
  - Not covered: Safari, Firefox and phones; editing the same file on two devices at the same moment is resolved on the next save, not live; the account copy is whole-project, so a very large project (the 2,000,000-character limit) cannot sync.

### Phase 5 — SEO and performance
- **Scope:**
  - Per-topic title, description, Open Graph and Twitter tags.
  - Build-time prerendering (SSG) for public pages, with user-specific pages kept client-rendered.
  - sitemap, robots, canonical URLs, and one `h1` per page.
  - Lazy loading, image and font optimisation, bundle budgets.
  - Lighthouse CI on mobile: Performance ≥ 95 and SEO = 100 on key pages.
- **Done when:** the targets are met on the home, topic and journey pages, every page has a unique title and description, the sitemap works, and view-source shows the lesson content.

- **Status of Phase 5 (Nov 2026, branch `phase-5/seo`), step 1: per-page SEO, prerendering, sitemap.**
  - Which pages are written as HTML at build time (SSG) and which stay in the browser (CSR), by one rule: *is the page the same for everyone, and is its text what a search engine or link preview should read?*

    | Pages | Mode | Why |
    |---|---|---|
    | Home, 34 lesson overviews, 161 lesson sections (196 pages) | **Prerender** | Same for everyone; this is the content to be found |
    | Dashboard, Journey, History, Bookmarks | Client | Built from this learner's progress |
    | Workspace, Build it (`/learn/<id>/build`) | Client | The learner's own code, an editor and a sandbox |
    | Quiz, Complete (`/learn/<id>/quiz`, `/complete`) | Client | Guarded by the learner's progress |
    | Sign in, Create account, Feedback, Members, 404, old links | Client | Forms and redirects; nothing to be found |

  - How: `@angular/ssr` and `@angular/platform-server` (pinned to the same 22.2.x as the other Angular packages), `outputMode: static` and `prerender` in `angular.json`, `src/app/app.routes.server.ts` (one entry per lesson, because the app gives each lesson its own literal path), `provideClientHydration()`. The build writes `index.html` per page and `index.csr.html` for everything else; `vercel.json` now falls back to `/index.csr.html` (the old fallback, `/index.html`, is the prerendered home page).
  - Per page: `seoForUrl` (`core/services/page-seo.ts`) gives each public page its own title and description; `AppTitleStrategy` writes description, `og:*`, `twitter:*`, canonical and `robots` (`noindex, follow` is the default in `index.html`; public pages replace it with `index, follow`). A unit test checks that all 196 titles differ.
  - `scripts/generate-sitemap.mjs` writes `sitemap.xml` after the build from the pages that were really written (196 URLs; the stale hand-written one is gone).
  - Browser-only code made safe for the build: theme and navbar use `DOCUMENT`; the code-block directive keeps code as plain text on the server (the browser adds the panel) and avoids `dataset` and `classList` spreading; the RxJS async-pipe demo starts its timer only in the browser (a timer that never ends would stall the build of that page); the first-visit welcome dialog only appears in the browser; app start-up skips sign-in lookup and syncing on the server.
  - Checked in a real browser on the production build: hydration reports 78 components and 4,745 nodes hydrated with none skipped; no hydration errors for a new learner or one with progress, bookmarks and the light theme; demos still respond after hydration. Lighthouse (mobile, local server with gzip): Performance 100, SEO 100, Accessibility 100 on the home page and a lesson section. The same lesson served client-only scored Performance 93 with a first paint of 2.6 s instead of 0.8 s, and view-source had no lesson text.
  - Not done yet: see step 2 below.

- **Status of Phase 5, step 2: checks that keep it that way.**
  - `npm run build` now ends with two checks (`scripts/generate-sitemap.mjs`, `scripts/check-seo.mjs`). The second fails the build if any of the 196 public pages lacks one `h1`, its own title and description, a canonical link to its own address, `robots: index, follow` and an `og:title`, or if the first-visit dialog leaked into the HTML. It was shown to fail on a page with the canonical link removed.
  - Pages that run only in the browser also have a description of their own, and `robots.txt` disallows `/api/`.
  - Lighthouse CI (`lighthouserc.json`, job `lighthouse` in `.github/workflows/ci.yml`): home, a lesson overview and a lesson section, median of 3 runs, mobile. Fails if Performance < 90, Accessibility < 95 or SEO < 100 (and on `is-crawlable`, `meta-description`, `document-title`, `canonical`). Performance is 90 in CI and 95 in the goal because shared runners vary; local runs score 100.
  - Run locally against all 34 lesson overviews and one section of each (68 pages): SEO 100 and Accessibility 100 on every page, Performance 100 on 65 and 92 to 99 on 3. It found two real problems, now fixed: the overview's "Start" link had no descriptive text (SEO 92), and the bookmark button's accessible name did not contain its visible text.
  - The initial bundle is 595.83 kB, under the 600 kB warning: the home page is loaded on demand (it is written as HTML at build time, so it does not have to be in the first download). Hydration costs about 26 kB of that.
  - Deviation from the goal: the plan listed the Journey page. It belongs to one learner, so it is `noindex` by design and its SEO score cannot be 100. The targets are measured on the home page, lesson overviews and lesson sections, which are the pages meant to be found.
  - CI result on the first runs: SEO 100 and Accessibility 100 on all three pages; Performance on the shared runner was 70 to 96 (home 70, 95, 93; overview 83 to 85; section 94 to 96), against 100 on a developer machine. A hard 90 would have failed on noise, so the job warns below 90 and fails below 70. Both jobs are green.
  - The real site after deploy (Lighthouse, mobile, from a developer machine over the network): Performance 99 on the home page and 100 on a lesson overview and a section, SEO 100, Accessibility 100, layout shift 0, first paint 1.1 to 1.3 s. PageSpeed Insights was not available (daily quota).
  - Not done: a link-preview image per lesson (all pages share one `og:image`); `lastmod` in the sitemap.
- **Status of Phase 5 (Nov 2026): done.** Every page that is meant to be found has its own title and description, the sitemap lists exactly the 196 pages the build wrote, view-source shows the lesson text, the Lighthouse targets are met on the public pages, and CI keeps them that way. The owner's remaining step is to add the site to Google Search Console and submit the sitemap.
  - Search Console (the owner's step): add the site, then submit `https://angular-lab-omega.vercel.app/sitemap.xml`.

### Phase 6 — Arabic UI
- **Status:** done (Nov 2026, merged in `d569238`). Arabic for the whole interface, all 34 lessons, Build it tasks and quizzes, with a persisted AR/EN switch and `dir="rtl"`. Checked by `npm run audit:arabic` (Playwright, 273 routes at 390 and 1400 px), unit tests and the SEO check. Details: `docs/phase-6-arabic-final-report.md`.
- **Deviation:** a small signal-based translation service (`core/i18n/language.service.ts`) instead of Transloco; the reasons are in `docs/phase-6-stage-0-spike.md`.
- **Stack (planned):** Transloco (runtime switching, no per-language build).
- **Scope:**
  - Persisted AR/EN switch, with `dir="rtl"` on the document for Arabic.
  - Translation files for all UI strings, with technical terms kept in English.
  - Logical CSS properties, and `bdi`/`unicode-bidi` around English terms and code.
  - An Arabic-friendly font and line height.
  - Checks on desktop and at 390 px.
- **Done when:** the Arabic UI is complete with no reversed mixed-direction text, and the switch persists.

### Phase 7 — Analytics
- **Scope:**
  - Server-side events: topic started, section completed, quiz passed/failed, editor used.
  - A protected admin dashboard with a funnel per topic, drop-off points and active users.
  - No third-party trackers in v1, and documentation of what is collected.
- **Done when:** "Where do learners leave?" can be answered from real data.
- **Decisions (owner, 30 Nov 2026):** guests and accounts are both counted; a guest is a random id fixed per browser (`localStorage`, `angular-lab:visitor-id`), with no name, email or address; the admin page is for the accounts listed in `ADMIN_EMAILS`; raw events are kept 90 days.
- **Status (Dec 2026, branch `phase-7/analytics`):**
  - Server: Flyway V5 adds `analytics_events` (visitor id, user id when signed in, type, lesson, section, server time). `POST /api/events` is open to guests, keeps CSRF, takes up to 20 events of six known types (`topic_started`, `section_completed`, `quiz_passed`, `quiz_failed`, `editor_run`, `build_done`) and is limited per visitor id and per address. `GET /api/admin/analytics?days=` counts distinct visitors per day, per lesson and per section; anyone not in `ADMIN_EMAILS` gets 404 (401 when signed out). A nightly job deletes events older than 90 days. 7 integration tests.
  - Client: `AnalyticsService` listens to `ProgressService.milestones` (a lesson opened for the first time, a section finished, a quiz taken); the task page sends `build_done` and the editor sends `editor_run` once per lesson per page. Events go out in batches after 5 seconds or when the page is hidden (`fetch` with `keepalive`), and a failure never reaches the learner. The service loads in its own chunk; the app start subscribes at once and hands it what happened meanwhile, so the initial bundle stays under the 610 kB warning (609.6 kB).
  - `/admin`: visitors today, 7 and 30 days, signed-in accounts, visitors per day, and per lesson in course order the step that lost the most learners, with every step on demand. `/privacy` describes what is collected, in both languages.
  - Checked in a real browser against the local server: a guest's events reach the table with one visitor id, and the admin page shows them; no horizontal scroll at 375 px.
  - Owner's step: set `ADMIN_EMAILS` on Render to the account email(s) that may open `/admin`.
  - `/admin` now follows the site language (English and Arabic, strings in `admin.en.ts` / `admin.ar.ts`) and shows a visitors-per-day chart, the most opened lessons and the funnel as bars.
  - **Analytics v2 (Dec 2026, branch `phase-7/analytics-v2`):**
    - The funnel counts a step as everyone who finished it or any later one, and only people who opened the lesson in the period, so skipping a section is no longer a drop and no step has more people than the one before. The server returns each lesson's routes (`paths`: sections finished, quiz passed, how many learners) and the page works out each step.
    - A person is an account on all of its browsers (a browser that signed in later keeps its earlier guest events with the account), otherwise the browser's id.
    - A new `visit` event, once per page load (Flyway V6): the referring site's name only (never the address; `?ref=` or `?utm_source=` on a link we post wins over the referrer), a device class from the screen width (phone under 768 px, tablet under 1024) and the language. It gives "started learning" as a share of visitors, where visitors come from, devices and languages. Counted from the day it shipped.
    - An event from an account that no longer exists (its session outlived it) is kept as a guest event instead of failing. `/privacy` describes the new fields.
  - Not done: per-country numbers (nothing is collected for them); a visitor who clears their browser data counts as a new person.

### Phase 8 — Final exam and certificate
- **Scope** (design: `docs/superpowers/specs/2026-12-05-phase-8-exam-certificate-design.md`; plan: `docs/superpowers/plans/2026-12-05-phase-8-exam-certificate.md`):
  - A timed exam of 50 questions drawn from a private, server-side bank (target about 700, in Arabic and English). Every question is multiple choice; the form varies: a plain question, "predict the output" of code, "find the bug" in code, and "improve the code" (`refactor`, added 6 Dec 2026). Mix about 45/20/20/15.
  - Every question is about current Angular 22. Older APIs (`NgModule`, `*ngIf`/`*ngFor`, decorator inputs and outputs) appear only as wrong choices.
  - No "write code" questions in the exam, now or later (owner, 6 Dec 2026): writing code stays in the lesson tasks of the editor.
  - Open to anyone signed in; no lesson-completion condition. Grading, timing and issuing happen only on the server; answers never reach the browser.
  - A formal PDF certificate (name, date, score, verification id, QR code) and a public page `/certificate/<id>`.
- **Status (6 Dec 2026, evening):** merged to `main` and deployed; the bank (680 questions, 7 groups; 760 since 22 Dec 2026) is in Neon; the owner took the exam on the live site. Added after the merge: a warning before leaving the exam by the logo (the clock keeps running), the dark Google button, a new README. Open: the rest of Task 23 (fail and cooldown, a pass with a second account, the certificate, PDF and QR, LinkedIn, CSP on four pages, Lighthouse on `/certificate/<id>`).
- **Done when:** a test user completes the exam and gets a verifiable certificate, and failed attempts get useful feedback without revealing answers.
- **After the launch (queued, in this order):**
  1. ~~`LICENSE` and a README line~~ Done 6 Dec 2026 (in `main`).
  2. ~~A professional README~~ Rewritten 6 Dec 2026 for everything built so far. The certificate screenshot is a sample whose id does not exist, and the README now says so under it (22 Dec 2026). Swap it for a real certificate when one is issued from a test account.
  3. ~~A custom dark "Continue with Google" button~~ Done 6 Dec 2026: Google's own `filled_black` theme with a thin ring, so it matches the dark page and keeps within Google's branding rules (no hand-made copy of the button).
  4. ~~A one-time scan of the git history for secrets~~ Done 22 Dec 2026 on all 382 commits: no database URLs with passwords, no Google client secret, no keys or tokens. Only expected values: the public Google client id, the local Docker Postgres password and a made-up JWT in a lesson. Still the owner's: turn on GitHub secret scanning in the repository settings.
  5. Refresh `.impeccable/design.json`; settle `.impeccable/config.json` (modified on the branch, never committed).
  6. Search Console follow-up around 12 Dec 2026.
  7. Delete-account (deferred by the owner). Forgot-password is dropped: the owner decided on 6 Dec 2026 not to build it.
  8. Phase 9, the lesson assistant (below).


### After the launch: the December 2026 roadmap
A review against strong interactive coding sites (Dec 2026) produced a short roadmap. Everything below is merged to `main` and deployed.
- **Quick wins (12 Dec):** real 404 status codes and redirects, a richer 404 page, exam outcomes on `/admin`, an "Angular 22" badge, a What's new page (linked from the version tag on every lesson; removed from the footer on 22 Dec).
- **Coming back and starting fast (12 to 14 Dec):** today's review from the quiz banks, a forgiving streak, a "where to start" choice, an optional tour after the first section and a placement check that explains each answer. The tour and placement flags follow the account (Flyway V11).
- **Leftovers (13 Dec):** the right answer shown in review, per-question exam analysis on `/admin`, browser errors reported, Arabic pages with `hreflang`, and a link-preview image for every lesson (`/og/<topic>.jpg`, 1200×630, checked 22 Dec).
- **New lessons (13 to 19 Dec), 34 → 38:** Build and Deploy, State Management, Migrating to Modern Angular, Reading Error Messages, each with a quiz, a Build it task and Arabic text.
- **Editor:** Compare with my code, a "next step" in the hint, plain-words help for common errors under the preview, Angular-aware completions and type errors in Monaco, and constructor injection in the preview.
- **Capstone "My Library" (`/capstone`, 20 to 22 Dec):** one app in six steps (card, store, form, pages, server, test), its own project in the browser (not synced to the account, on purpose). A step opens only when the steps before it are done. Linked from the Dashboard, the Journey (before the exam) and the Workspace header.
- **Exam bank:** 80 questions for the four new lessons, 44 of them checked by running real code on Angular 22.2.7; 760 questions in Neon since 22 Dec. Writing them corrected five claims in the lessons (see the commit `89daed1`).
- **Server:** Neon may now suspend when the site is idle; the server README names `/actuator/health/liveness` as the health check path.
- **Phase 10A, hint ladder and first-week measurement (28 Dec, merged and deployed):** every Build it task has a four-rung ladder (link back to the lesson, an optional guess that never leaves the browser, a guiding question, the current hint), and the solution and Compare open after hint 3. Five new events (`hint_step`, `guess_written`, `solution_revealed`, `compare_used`, `check_failed`) carry an optional `detail` (Flyway V12). `/admin` replaces the "came back" card with a first-week card (active 3 of the first 7 days) and adds the checks that fail most and the help used per task. First-week baseline: to be written here after 4 weeks of data.
- **Phase 10B, priority tags and "Signal or Observable?" (28 Dec, merged and deployed):** every concept and reference section carries a priority (`now`, `later`, `when-seen`), shown as a dot in the lesson tabs and a chip in the lesson overview, with one line above the sections list when some or all of them can wait. Tags only inform: nothing is hidden or locked, and progress, quizzes and the exam are unchanged. The RxJS and Signals lessons get a three-box "Signal or Observable?" picture and a six-situation classify exercise, in English and Arabic.
- **Phase 10C, adaptive ordering and mixed review (28 Dec, merged and deployed):** the ordering exercise places and locks one right step for a learner who failed two checks (and one more after each later failed check, never leaving fewer than two free rows); "Start over" clears it, and nothing is saved or sent. Today's review picks the same due items as before but alternates lessons instead of grouping them. The challenge-before-explanation idea (10C part b) waits for a month of 10A numbers.
- **Phase 10D, study plan (28 Dec, merged and deployed):** a learner can start an optional 8- or 4-week plan from a world they choose. The Journey shows a label with dates before the first lesson of each week, the plan card shows this week's bar, the next lesson and how far behind they are, and one "Push my plan back" press catches up however late they are (the dates move; the lessons left out never change). Only the settings are stored (pace, start day, world, weeks pushed, last change) and the schedule is worked out in the browser; the plan follows the account (the newer change wins, a stop on one device beats an older plan on another) and "Reset progress" clears it. Two analytics events, `plan_started` and `plan_pushed`, are recorded. The monthly cohort and the Discord moved to Phase 11, and an `/admin` card for the two events waits for a month of data.
- **Phase 11A, debugging drills (29 Dec, merged and deployed):** twelve short drills at `/drills`, each a small broken Task Board with one fault: six that throw an Angular error (NG0304, NG0950, NG0303, NG04002, NG0201, NG0203) and six that fail without an error (a typo in a binding, `track $index`, a mutated signal, a leaking subscription, two stores, an unhandled 404). The learner reads the report, finds the cause, fixes the code and presses Run; a drill counts as solved only when the checks pass and the new run is clean, then shows what happened and why, gives 30 XP and adds a question to Today's review a week later. Solved drills follow the account and "Reset progress" clears them, and a drill's own workspace never touches the lesson project. Every error message on a drill page is proved by `e2e/drills.e2e.mjs` to be exactly what the preview prints.
- **Phase 11B, error pages (29 Dec, merged and deployed):** 22 prerendered pages, one per common Angular error (14 runtime, 8 build), in English at `/errors/<code>` and Arabic at `/ar/errors/<code>`, plus an index. Each page shows the message exactly as Angular 22 prints it (proved on a real app), what it means, the usual causes, a before and after fix, what this site's editor shows instead for build errors, and a button to the drill or lesson that practises it. The error text lives only in a lazy route chunk, so the first load grows by under 0.4 kB. The editor's help box, a solved drill, the footer and the reading-errors lesson link to the pages. A typed upper-case address redirects to the lower-case page, an unknown code shows the 404, and `e2e/errors.e2e.mjs` covers both.
- **Phase 11C, Arabic search titles (29 Dec, on branch `feat/phase-11c-search-titles`, not merged yet):** the Arabic lesson and section `<title>` and description now use search phrasing ("شرح Signals في Angular بالعربي"), built by `arabicSearchPhrase` in `page-seo.ts` from the English title plus a small override table (`getting-started` and `migration` have their own phrases). H1s, English pages, the home page and `/errors` are unchanged; `check-seo` passes on all 484 pages.
- **The owner's steps still open:** the Render health check path `/actuator/health/liveness`; a new Neon password, then the same value on Render; `ADMIN_EMAILS` on Render; GitHub secret scanning; the live exam checks of Task 23 (with a second account); Search Console.

---

## Part 3 — Working agreement

- One phase per conversation or PR. Nothing outside the phase's scope is changed.
- Each phase starts by inspecting the code it touches. Nothing is assumed.
- Small, clear commits. Each phase closes with a manual review on desktop and mobile.
- Versions and libraries are checked against official docs at implementation time.
- Any larger change proposed mid-phase is recorded under "Proposed changes" below, and the decision is left to the owner.

### Branch naming

`phase-<n>/<short-slug>`, created from an up-to-date `main` and merged back by PR:

| Phase | Branch |
| --- | --- |
| 1 | `phase-1/discovery` |
| 2 | `phase-2/ux-fixes` |
| 3 | `phase-3/backend` (a separate backend repo or a `/server` folder is decided at the start of Phase 3) |
| 4 | `phase-4/editor-poc` (Gate 0), then `phase-4/editor` |
| 5 | `phase-5/seo-performance` |
| 6 | `phase-6/arabic-ui` |
| 7 | `phase-7/analytics` |
| 8 | `phase-8/exam-certificate` |
| 9 | `phase-9/lesson-assistant` (proposed) |

Large phases may split into sub-branches such as `phase-3/backend-auth`, each with its own PR into `main`. Commit messages keep the existing Conventional Commits style (`feat:`, `fix:`, `docs:` …).

### Phase 9 — Lesson assistant (proposed, after the Phase 8 launch)
- **Why:** learners can ask about what they are reading without leaving the site, in Arabic or English. Proposed by the owner on 6 Dec 2026; agreed to come after launch, once Search Console and `/admin` show real traffic.
- **Scope sketch (to agree before building):**
  - Starts small: an "Ask about this code" button inside a lesson section, before any general chat.
  - Answers from the course's own lesson content (retrieval), so it stays on Angular 22 and on what the site teaches.
  - Signed-in only, with a daily message limit per account; the model key lives only on the server; a small, low-cost model.
  - Switched off while the account has an open exam attempt (the server refuses), so it cannot help in the exam.
- **Done when:** measured use justifies widening it, and its cost per active learner is known.

### Proposed changes (awaiting decision)

- **Custom domain (decided 6 Dec 2026, owner):** stay on the Vercel domain for now; buy a domain once there are real users. Meanwhile, visibility comes from links (GitHub README, LinkedIn, dev.to, r/angular) and Arabic queries ("تعلم Angular بالعربي") where competition is low. The exact name "angular lab" is shared with an unrelated studio that owns `angular-lab.com`.
- **Lifecycle lesson fix (done 6 Dec 2026):** the lesson card, the recap and quiz question `lifecycle-10` said `ngOnChanges` does not run for signal inputs, in English and Arabic. In Angular 22.2.7 it does (checked in the runtime). The text now says it still runs and that new code prefers `computed()` and `effect()`; `lifecycle-10` now has the answer True.
