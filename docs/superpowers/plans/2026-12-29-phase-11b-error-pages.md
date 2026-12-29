# Phase 11B: the `/errors` pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 22 prerendered pages, one per common Angular error, in English (`/errors/<slug>`) and Arabic (`/ar/errors/<slug>`), plus an index. Each page leads to a drill or a lesson, and the editor, the drills and the footer link to them.

**Architecture:**
- The data lives in `src/app/errors/`: a light index (codes, names, where to practise) and the full entries (lazy).
- A lazy `ERRORS_ROUTES` holds one literal route per error. Each route carries a `seo` function in its route data, which `AppTitleStrategy` uses instead of `seoForUrl`, so no error text enters the initial bundle.
- The pages are prerendered in both languages. `hasArabicTwin`, `check-seo`, `check-routes` and `vercel.json` learn them.

**Tech Stack:** Angular 22 (standalone, signals, OnPush, SSR prerender, Tailwind, Karma/Jasmine), node:test + playwright-core e2e, Vercel config. Node 24 / npm 11.

**Spec:** `docs/superpowers/specs/2026-12-29-phase-11b-error-pages-design.md` (approved by the owner on 29 Dec 2026; read it first, its table lists the 22 errors and where each one practises).

## Global Constraints

- **Branch and git:**
  - `feat/phase-11b-error-pages` is checked out, with the spec committed.
  - Never merge or push.
  - Never commit `.impeccable/config.json`.
  - Never `pkill -f "ng.js"`.
  - `git add` only your own files.
- **Commit trailer:** `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- **Addresses:**
  - The slug is `code.toLowerCase()`: `/errors`, `/errors/ng0201`, `/ar/errors`, `/ar/errors/ng0201`.
  - The code is shown uppercase on the page and in titles.
- **Messages:**
  - The English text is what Angular 22 prints in a development build, never written from memory (Task 3 proves it).
  - It is always shown in `<pre lang="en" dir="ltr">`.
- **Languages:**
  - Every field exists in English and Arabic (formal MSA, code terms in English, as in `src/app/drills/drills.ar.ts`).
  - Code samples are English only.
- **Not changed:** the editor runner (`public/editor/runner/`), the server, the analytics.
- **Initial bundle:** it must not grow by more than 1 kB. Error data is imported only by lazy code.
- **Commands:**
  - Unit: `npm test -- --watch=false --browsers=ChromeHeadlessNoSandbox`
  - Build: `npm run build -- --configuration production`. The postbuild runs the sitemap, `check-seo`, `check-routes` and the CSP. Only the existing initial-bundle budget warning is allowed.
  - e2e: `npm run e2e` (after a build)

## Review Focus

1. **Typed or unknown addresses.**
   - `/errors/NG0201` and `/ar/errors/NG0201` redirect permanently to the lowercase page.
   - `/errors/ng9999` shows the site's 404, not an empty error page.
   - Tests in Task 5 (`check-routes`) and Task 4 (router).
2. **The Arabic page.**
   - `/ar/errors/ng0201` is written as Arabic HTML (`lang="ar" dir="rtl"`), with an Arabic `h1` and `<title>`.
   - The message `<pre>` stays English LTR.
   - Its hreflang links pair it with `/errors/ng0201`.
   - Tests in Task 4 (component) and Task 5 (SEO function), plus the e2e in Task 6.
3. **Inside a drill.** The "Read the full page" link must never appear before the drill is solved: the preview's explainer is off in drill mode, and the link lives inside the explainer box. Test in Task 6.
4. **44 pages, one search result each.**
   - Every title and description is unique across both languages and the index.
   - `check-seo` fails the build on a duplicate.
   - Unit test in Task 1, extended in Task 2.
5. **The editor's bundle.** The preview pane imports only the light index, never `errors-data.ts`. Task 6 checks it with the build output.

---

### Task 1: The error model, the light index, the spec and the runtime errors

**Files:**
- Create: `src/app/errors/error-index.ts`, `src/app/errors/errors-data.ts`
- Test: `src/app/errors/errors-data.spec.ts`

**Interfaces (Produces):**
```ts
// error-index.ts (light: no message, no copy beyond the short names)
export type ErrorKind = 'runtime' | 'build';
export type ErrorPractice = { drill: string } | { topicId: TopicId; sectionId: string };
export interface ErrorIndexEntry { code: string; slug: string; kind: ErrorKind; name: { en: string; ar: string }; practise: ErrorPractice }
export const ERROR_INDEX: readonly ErrorIndexEntry[];                 // spec table order: runtime first, then build
export function errorPageFor(code: string): ErrorIndexEntry | undefined; // case-insensitive
export function errorPath(code: string, lang: 'en' | 'ar'): string;   // '/errors/ng0201' | '/ar/errors/ng0201'; errorPath('', lang) is the index
// errors-data.ts (lazy only)
export interface ErrorCopy { title: string; description: string; heading: string; means: string; causes: string[]; fixNote: string; inEditor?: string }
export interface ErrorEntry { code: string; message: string; before: string; after: string; related: string[]; en: ErrorCopy; ar: ErrorCopy }
export const ERRORS: readonly ErrorEntry[];                           // same codes and order as ERROR_INDEX
export function errorBySlug(slug: string): ErrorEntry | undefined;
```

Copy rules:
- **`title`:** the `<title>` text, without the `| Angular Lab` suffix (Task 5 adds it).
  - English: `NG0201: No provider found — what it means and how to fix it`.
  - Arabic: `شرح خطأ NG0201 في Angular وطريقة حله`.
- **`heading`:** the page's `h1`.
  - English: `NG0201: No provider found`.
  - Arabic: `شرح خطأ NG0201 في Angular: No provider found`.
- **`description`:** 120–160 characters, unique.
- **`causes`:** 1 to 3, most common first.
- **`inEditor`:** present exactly for `kind === 'build'`. It says what this site's editor shows instead; the editor runs code with no type check.
- **`related`:** 0–3 codes that exist in the index, never the entry's own code.

This task writes the index for all 22 errors, and full entries for the 14 runtime errors of the spec table. For `NG0951`, link to `content-projection` / `queries`.

- [ ] **Step 1: Write the failing spec.**
  - The index:
    - 22 entries;
    - codes unique;
    - `slug === code.toLowerCase()`;
    - `errorPageFor('ng0201')` and `errorPageFor('NG0201')` both find it, and `errorPageFor('TypeError')` is `undefined`;
    - `errorPath('NG0201', 'ar') === '/ar/errors/ng0201'` and `errorPath('', 'en') === '/errors'`.
  - Every `drill` practice exists in `DRILL_INDEX` (`src/app/drills/drill-index.ts`).
  - Every lesson practice names a real section, using `TOPICS` from `src/app/core/data/topics`.
  - For each entry in `ERRORS`:
    - the code is in the index, and the order is the same;
    - `message` contains `code`;
    - both `en` and `ar` have every field non-empty;
    - `causes` has 1–3 items;
    - `inEditor` is present exactly when the kind is `'build'`;
    - `related` codes exist and are not the entry's own code;
    - `before !== after`.
  - Across all entries and both languages, titles are unique and descriptions are unique (Review Focus 4).
  - Each `description` is 120–160 characters long.
  - The test for "every index entry has a full entry" is skipped with `xit` until Task 2.
- [ ] **Step 2: Run** the unit command. **Expected:** FAIL (files missing).
- [ ] **Step 3: Write `error-index.ts` and the 14 runtime entries** in `errors-data.ts`.
  - Write `message` as your best version of the development-build text; Task 3 corrects it.
  - The tone and depth follow `src/app/workspace/error-explainer.ts`: plain words, where to look, no blame. Each page explains the cause and shows the fix; it never just restates the message.
- [ ] **Step 4: Run** the unit command. **Expected:** PASS.
- [ ] **Step 5: Commit.** `git commit -m "feat(errors): the error index and the runtime error pages' content"`

### Task 2: The build errors

**Files:** Modify `src/app/errors/errors-data.ts`, `src/app/errors/errors-data.spec.ts`

**Interfaces:** Consumes Task 1's; produces none.

The 8 build errors: `NG8001`, `NG8002`, `NG8004`, `TS2304`, `TS2322`, `TS2339`, `TS2345`, `TS2551`. Each has `inEditor`. For example, `NG8001` shows as `NG0304` in the editor (link to it in `related`), and `TS2551` / `TS2339` show as an empty value with no message.

- [ ] **Step 1:** Turn the Task 1 `xit` into `it`. **Run** the unit command. **Expected:** FAIL (8 entries missing).
- [ ] **Step 2: Write the 8 entries** (same rules as Task 1).
- [ ] **Step 3: Run** the unit command. **Expected:** PASS.
- [ ] **Step 4: Commit.** `git commit -m "feat(errors): the build error pages' content"`

### Task 3: Prove every message on Angular 22

**Files:**
- Modify: `src/app/errors/errors-data.ts` (only `message`, and a `before` that does not produce its error)
- No script is committed: keep the throwaway app in the scratchpad directory your brief names.

- [ ] **Step 1: Make a throwaway Angular 22 app** in the scratchpad.
  - Make it a minimal `angular.json` workspace whose `node_modules` is a symlink to the repo's `node_modules`. No `npm install`; no new packages.
  - Use a **development** build (`ng build --configuration development`), so runtime errors keep their long text.
- [ ] **Step 2: Build errors.** For each build entry:
  - put its `before` code in the app;
  - run `ng build --configuration development`;
  - copy the first line of the error into `message`, exactly, without the file path and position prefix.
- [ ] **Step 3: Runtime errors.** For each runtime entry:
  - put its `before` code in the app and build it;
  - open it in headless Chrome with `playwright-core` (see `e2e/smoke.e2e.mjs` for the launch);
  - do the click that triggers the error if it needs one;
  - copy the first line of the console error into `message`. Keep the `NG0…:` prefix; drop the "ERROR " prefix and the `Find more at` URL only if the page shows it separately (be consistent across all 14).
  - If a `before` does not produce its error, fix the `before`. If the error cannot be produced on Angular 22 at all, replace the entry with another common error of the same kind and update the index, the spec and the table in the spec file (keep at least 20). Say so in the commit.
- [ ] **Step 4: Run** the unit command. **Expected:** PASS.
- [ ] **Step 5: Commit.** `git commit -m "fix(errors): every message is what Angular 22 prints"`. The commit body lists each code whose message changed.

### Task 4: The pages and their routes

**Files:**
- Create:
  - `src/app/errors/errors.routes.ts`
  - `src/app/errors/errors-index.component.ts`
  - `src/app/errors/error-page.component.ts`
  - `src/app/errors/errors.en.ts`, `errors.ar.ts`
- Modify:
  - `src/app/app.routes.ts` (a `SiteLayoutComponent` child `{ path: 'errors', loadChildren: … ERRORS_ROUTES }`, and the same inside the `ar` branch)
  - `src/app/core/i18n/types.ts` (`Area` gains `'errors'`), `src/app/core/i18n/arabic.ts`, `src/app/core/i18n/translations.spec.ts`
- Test: `error-page.component.spec.ts`, `errors-index.component.spec.ts`, `errors.routes.spec.ts`

**Interfaces:**
- Consumes `ERROR_INDEX`, `errorPath` (Task 1), `ERRORS`, `errorBySlug` (Tasks 1–2), and `DRILL_INDEX`.
- Produces:
  - `export const ERRORS_ROUTES: Routes`, which has `''` → index, then one literal route per slug → `ErrorPageComponent`, with `data: { slug }`;
  - the strings `errors.*` in the `'errors'` translation area.

**The page,** in the spec's order:
1. Breadcrumb.
2. `h1` from `heading`.
3. The message `<pre lang="en" dir="ltr" aria-label=…>`.
4. Means.
5. Causes as a list.
6. Before → after, using the site's existing code-block component and a `fixNote`.
7. `inEditor` (build errors only).
8. The practice block:
   - **drill:** a button-styled link to `/drills/<id>` with the drill's title from `DRILL_INDEX` in the current language;
   - **lesson:** links to `/learn/<topicId>/<sectionId>` and to `/learn/reading-errors` (with the `/ar` prefix on the Arabic site).
9. Related: links built with `errorPath` and the current language.

**The index:** two lists with headings (runtime, then build). Each row has the code (Latin, LTR), the short name and a link.

**Strings** (`errors.en.ts` / `errors.ar.ts`):

| key | English | Arabic |
|---|---|---|
| `crumb` | `Errors` | `الأخطاء` |
| `indexHeading` | `Angular errors explained` | `شرح أخطاء Angular` |
| `indexLead` | `What each error means, why it happens and how to fix it.` | `معنى كل خطأ، وسبب ظهوره، وطريقة إصلاحه.` |
| `runtimeGroup` | `Errors in the console` | `أخطاء في الـ console` |
| `buildGroup` | `Errors when building` | `أخطاء عند البناء` |
| `messageLabel` | `The message` | `الرسالة` |
| `meansTitle` | `What it means` | `معناها` |
| `causesTitle` | `Usual causes` | `الأسباب الشائعة` |
| `fixTitle` | `The fix` | `الإصلاح` |
| `before` | `Before` | `قبل` |
| `after` | `After` | `بعد` |
| `inEditorTitle` | `In this site's editor` | `في محرر هذا الموقع` |
| `practiseTitle` | `Practise it` | `تدرّب عليه` |
| `drillButton` | `Fix this fault yourself` | `أصلح هذا العطل بنفسك` |
| `lessonLink` | `The lesson that explains it` | `الدرس الذي يشرحه` |
| `readingErrors` | `How to read any error` | `كيف تقرأ أي خطأ` |
| `relatedTitle` | `Related errors` | `أخطاء ذات صلة` |

- [ ] **Step 1: Write failing tests.**
  - Router:
    - `/errors` shows the index;
    - `/errors/ng0201` shows the `NG0201` heading;
    - `/errors/ng9999` reaches the app's not-found page;
    - `/ar/errors/ng0201` renders the Arabic `heading` (Review Focus 1 and 2).
  - Page:
    - the `<pre>` has `lang="en"` and `dir="ltr"` and contains the message;
    - `NG0201` shows a link to `/drills/drill-no-provider`;
    - `NG0302` shows links to its lesson section and to `/learn/reading-errors`;
    - in Arabic those links start with `/ar/learn/`;
    - `NG8001` shows `inEditor` and `NG0201` does not;
    - the page has exactly one `h1`.
  - Index: 14 rows under the runtime heading and 8 under the build heading.
  - Translations parity passes with the new area.
- [ ] **Step 2: Run** the unit command. **Expected:** FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the unit command. **Expected:** PASS.
- [ ] **Step 5: Commit.** `git commit -m "feat(errors): the error pages and the index"`

### Task 5: Search: SEO, prerender, the Arabic twin, Vercel and the build checks

**Files:**
- Create: `src/app/errors/error-seo.ts`
- Modify:
  - `src/app/errors/errors.routes.ts` (each route gets `data.seo`)
  - `src/app/core/services/app-title-strategy.ts`
  - `src/app/core/services/page-seo.ts` (export `breadcrumbs` and `PUBLISHER`)
  - `src/app/core/i18n/arabic-routes.ts` (`hasArabicTwin`)
  - `src/app/app.routes.server.ts`
  - `scripts/check-seo.mjs`, `scripts/check-routes.mjs`, `vercel.json`
- Test: `error-seo.spec.ts`, `app-title-strategy.spec.ts`, `arabic-routes.spec.ts` (next to each file)

**Interfaces (Produces):**
```ts
// error-seo.ts
export type RouteSeo = (path: string, lang: 'en' | 'ar') => PageSeo;
export function errorsIndexSeo(path: string, lang: 'en' | 'ar'): PageSeo;
export function errorSeo(entry: ErrorEntry): RouteSeo;
```

**Rules:**
- **Titles:**
  - an error page: `${copy.title} | Angular Lab`;
  - the index in English: `Angular errors explained: what each error means and how to fix it | Angular Lab`;
  - the index in Arabic: `شرح أخطاء Angular بالعربي: معنى كل خطأ وطريقة حله | Angular Lab`.
- **Descriptions:** an error page uses `copy.description`. The index uses:
  - English: `Plain explanations of the Angular errors beginners meet most, from NG0201 to TS2551, with the usual cause, the fix and a drill to practise it.`
  - Arabic: `شرح واضح بالعربية لأشهر أخطاء Angular من NG0201 إلى TS2551: السبب المعتاد، والإصلاح، وتمرين للتدرّب عليه.`
- **Other tags:**
  - `index: true` and `image: SITE_IMAGE`;
  - `alternates: { en, ar }` with the twin paths.
- **Structured data:**
  - an error page: `[TechArticle, BreadcrumbList]`. The `TechArticle` has `headline`, `description`, `url` (its own address), `inLanguage`, `isAccessibleForFree: true` and `publisher`. The breadcrumbs are Angular Lab → Errors → the code.
  - the index: `[CollectionPage, BreadcrumbList]`.
- **`AppTitleStrategy.updateTitle`:** when the deepest route snapshot has a `data['seo']` function, use `seo(pagePath(url), isArabicPath(path) ? 'ar' : 'en')`; otherwise keep `seoForUrl`.
- **`hasArabicTwin`:** also true for `/errors` and `/errors/<slug>`.
- **`app.routes.server.ts`:** Prerender `errors` and `errors/:code`, with `getPrerenderParams` from `ERROR_INDEX` slugs, and the same with the `ar/` prefix. List them before `**`.
- **`check-seo.mjs`:** the expected structured data is `['CollectionPage','BreadcrumbList']` for `/errors` and `['TechArticle','BreadcrumbList']` for `/errors/<slug>`, both with or without `/ar`. Lesson pages keep today's rule.
- **`vercel.json`:** two permanent redirects per error, kept in the spec table order:
  - `/errors/<CODE>` → `/errors/<slug>`;
  - `/ar/errors/<CODE>` → `/ar/errors/<slug>`.
- **`check-routes.mjs`:** it reads the codes from `src/app/errors/error-index.ts` (regex on `code: '…'`) and expects:
  - each `/errors/<slug>` and `/ar/errors/<slug>` to reach a page;
  - each uppercase form to redirect to its lowercase page;
  - `/errors/ng9999` to get 404.

- [ ] **Step 1: Write failing tests.**
  - `errorSeo(NG0201 entry)`:
    - in English: the title is `NG0201: No provider found — what it means and how to fix it | Angular Lab`; the structured data types are `['TechArticle','BreadcrumbList']`; the `url` is `https://angular-lab-omega.vercel.app/errors/ng0201`;
    - in Arabic: the title starts with `شرح خطأ NG0201`, `inLanguage` is `'ar'` and the url is `/ar/errors/ng0201`;
    - `alternates` are `{ en: '/errors/ng0201', ar: '/ar/errors/ng0201' }`.
  - The title strategy uses `data.seo` when it is present, and lesson pages are unchanged.
  - `hasArabicTwin('/errors/ng0201')` and `hasArabicTwin('/errors')` are true; `hasArabicTwin('/drills')` is false.
- [ ] **Step 2: Run** the unit command. **Expected:** FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the unit command, then the build.
  - **Expected:** both PASS.
  - The sitemap line counts 44 more pages (22 of them in Arabic).
  - `check-seo` and `check-routes` pass.
  - The initial bundle grows by at most 1 kB (report before and after).
- [ ] **Step 5: Commit.** `git commit -m "feat(errors): the error pages are found: SEO, prerender, redirects and checks"`

### Task 6: Links in, the e2e and the docs

**Files:**
- Modify:
  - `src/app/workspace/preview-pane.component.ts` (help box)
  - `src/app/drills/drill-workspace.component.ts` ("What happened" box)
  - `src/app/core/layout/footer.component.ts` (and its strings, where the footer keeps them)
  - `src/app/pages/reading-errors/reading-errors.component.ts` and `reading-errors.component.ar.ts` (its last section, `method`)
  - the `workspace` and lesson string files for the new link labels
  - `docs/PLAN.md`
- Create: `e2e/errors.e2e.mjs` (like `e2e/drills.e2e.mjs`)
- Test: the specs next to each modified component

**Interfaces:** Consumes `errorPageFor` and `errorPath` (Task 1). These files import only `error-index.ts`, never `errors-data.ts` (Review Focus 5).

**Strings:**
- `workspace.errorHelpPage`: `Read the full page` / `اقرأ الصفحة كاملة`.
- `workspace.drills.errorPage`: the same text.
- Footer: `Angular errors` / `أخطاء Angular`.
- Reading-errors lesson: `All the error pages` / `كل صفحات الأخطاء`.

**Rules:**
- **The preview's help box:** when `errorPageFor(help.code)` exists, a link to `errorPath(code, lang)` sits next to the existing lesson link. It is never shown in drill mode, because the whole box is off there.
- **The drill's "What happened" box:** the same link, for an error report.
- **The footer:** a link to `errorPath('', lang)`.
- **The lesson:** the reading-errors lesson's `method` section ends with a link to `errorPath('', lang)`.

- [ ] **Step 1: Write failing tests.**
  - The preview, with an `NG0201` error, shows a link to `/errors/ng0201` (or `/ar/errors/ng0201` in Arabic).
  - With a `TypeError`, there is no link.
  - With `drill = true`, there is no help box and no link (Review Focus 3).
  - The drill box links to the page once the drill is solved.
  - The footer has the link.
- [ ] **Step 2: Run** the unit command. **Expected:** FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Write the e2e** `e2e/errors.e2e.mjs`:
  - open `/ar/errors/ng0201`: the html is `lang="ar" dir="rtl"`, there is one `h1`, and the `<pre>` contains `NG0201`;
  - click the drill button: it lands on `/drills/drill-no-provider`;
  - fetch `/errors/NG0201` with redirects off: 308 (or 301) to `/errors/ng0201`;
  - fetch `/errors/ng9999`: 404.
- [ ] **Step 5: Run** the unit command, the build and `npm run e2e`.
  - **Expected:** all pass.
  - In the build output, the chunk that holds `preview-pane` does not contain a sentence from `errors-data.ts`. Grep for one of the `means` sentences in `dist/` and report which chunk has it.
- [ ] **Step 6: Add a `docs/PLAN.md` bullet after the Phase 11A one:** "**Phase 11B, error pages (29 Dec, on branch `feat/phase-11b-error-pages`, not merged yet):**", then two or three sentences on what shipped, in the style of the 11A bullet.
- [ ] **Step 7: Commit.** `git commit -m "feat(errors): links from the editor, the drills, the footer and the lesson; e2e; docs"`
