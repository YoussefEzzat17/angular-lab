# Phase 11, part B: the `/errors` pages: design

Phase 11 of the 2027 roadmap (`/Users/test/Desktop/Backend Learning/reports/Angular Lab distinctive roadmap 2027.md`, item F3). Part A (the 12 debugging drills) shipped on 29 Dec 2026. Order agreed with the owner: drills (A), then these pages (B), then search-friendly Arabic titles (C), then the community (D).

## Intent

English error messages are the biggest documented pain for Arabic-speaking learners (more than 71% in the Sebha study called them a major problem), and Arabic search results for modern Angular errors are almost empty. A page per common Angular error, in Arabic and English, helps anyone who pastes an error into a search engine, and brings them to the site: from the page to a drill that lets them fix that fault themselves, or to the lesson that teaches the idea. The site's editor already explains the errors it knows in plain words under the preview; these pages are the full, public, indexable version of that, plus the build errors the editor never shows.

## Decisions taken with the owner (29 Dec 2026)

| Decision | Choice |
|---|---|
| A page whose error has no drill | **(a) A link to the lesson section that teaches the idea, and to the Reading Errors lesson.** No new drills in this part; after a month of visits, the most visited pages without a drill are candidates for new ones. |
| How it is built | **Static pages from one data file**: one `ERRORS` data set, one page component, one literal route per error (like the lessons), prerendered in English and in Arabic under `/ar`, picked up by the sitemap and the SEO check. |

## What the reader sees

### `/errors` (the index)

- Heading "Angular errors explained" / "شرح أخطاء Angular", a one-line lead, then two groups: **Errors in the console** (runtime, `NG0…`) and **Errors when building** (`NG8…`, `TS…`). Each row: the code (Latin, LTR), a short name ("No provider found"), and a link.
- Linked from the footer, from the Reading Errors lesson's last section, and from every error page (breadcrumb).

### `/errors/<code>` (one error), for example `/errors/ng0201`

1. **Heading** (the page's one `h1`): English "NG0201: No provider found", Arabic "شرح خطأ NG0201 في Angular: No provider found". The page `<title>` follows the search phrasing: "NG0201: No provider found — what it means and how to fix it | Angular Lab" / "شرح خطأ NG0201 في Angular وطريقة حله | Angular Lab".
2. **The message as Angular prints it**: a `<pre lang="en" dir="ltr">`, the real text from an Angular 22 run, with the variable part (a class name) shown as it appears (for example `` `UserService` ``).
3. **What it means**: two or three plain sentences.
4. **The usual causes**, most common first (one to three), each one line.
5. **The fix**: a short before → after code pair (English code) for the most common cause, and one line on why it works.
6. **For build errors only, "In this site's editor"**: one line saying what the editor shows instead (it runs code without type checking, so `NG8001` appears there as `NG0304`, and `TS2551` shows as an empty value with no message).
7. **Practise it**: if a drill covers this error, a button "Fix this fault yourself" to `/drills/<id>`; otherwise (owner, option a) a link to the lesson section that teaches the idea and a link to the Reading Errors lesson.
8. **Related errors**: up to three links to other error pages (for example NG0201 ↔ NG0200, NG0203).

Nothing on these pages depends on who is reading; no editor runs on them (speed matters for search, and the drill is one click away). *(My call.)*

### From the editor and the drills

- The plain-words box under the preview (`error-explainer`, shown outside drills) gains a link "Read the full page" to `/errors/<code>` when that code has a page. *(My call.)*
- A drill's "What happened" box (shown after it is solved) gains the same link for its error code. *(My call.)*

## The errors (22 pages)

Each message is copied from a real run on Angular 22, never written from memory: runtime errors in the site's own preview where they occur there, and otherwise (and for every build error) in a throwaway Angular 22 app built with the packages already installed in the repo (no new installs). The builder may replace an entry that cannot be reproduced on Angular 22 with another common error of the same kind, keeping at least 20 pages, and says so.

| Code | Kind | Short name | Practise |
|---|---|---|---|
| `NG0100` | runtime | Expression changed after it was checked | lesson `change-detection` |
| `NG0200` | runtime | Circular dependency in DI | lesson `di` |
| `NG0201` | runtime | No provider found | drill `drill-no-provider` |
| `NG0203` | runtime | inject() outside an injection context | drill `drill-inject-outside` |
| `NG0302` | runtime | Pipe not found | lesson `pipes` |
| `NG0303` | runtime | Can't bind to a property it does not know | drill `drill-ngmodel-import` |
| `NG0304` | runtime | Not a known element | drill `drill-unknown-element` |
| `NG0600` | runtime | Writing to a signal where it is not allowed | lesson `signals` |
| `NG0950` | runtime | Required input has no value | drill `drill-required-input` |
| `NG0951` | runtime | Required query found nothing | lesson `content-projection`, section `queries` |
| `NG0955` | runtime | Duplicate keys in `@for` track | lesson `directives`, section `track` |
| `NG0956` | runtime | `@for` re-created the whole list | lesson `directives`, section `track` |
| `NG01203` | runtime | No value accessor for a form control | lesson `forms` |
| `NG04002` | runtime | Cannot match any routes | drill `drill-wrong-route` |
| `NG8001` | build | Not a known element | drill `drill-unknown-element` |
| `NG8002` | build | Can't bind to a property it does not know | drill `drill-ngmodel-import` |
| `NG8004` | build | No pipe found with that name | lesson `pipes` |
| `TS2304` | build | Cannot find name | lesson `reading-errors`, section `compile` |
| `TS2322` | build | Type is not assignable | lesson `reading-errors`, section `compile` |
| `TS2339` | build | Property does not exist on type | drill `drill-typo-property` |
| `TS2345` | build | Argument type is not assignable | lesson `reading-errors`, section `compile` |
| `TS2551` | build | Property does not exist. Did you mean…? | drill `drill-typo-property` |

Lesson links name a real section of that lesson (a unit test checks it, as for the drills).

## Addresses, languages and search

- **Paths are lowercase**: `/errors`, `/errors/ng0201`, `/ar/errors`, `/ar/errors/ng0201`. *(My call: the site's route checks and its Arabic-twin rule work on lowercase paths; the code is shown uppercase on the page and in the title.)*
- **Uppercase addresses redirect** *(my call, after the builder check)*: `/errors/NG0201` and `/ar/errors/NG0201` answer with a permanent redirect to the lowercase page, one rule per error in `vercel.json` (Vercel cannot lowercase a path). `scripts/check-routes.mjs` checks that every error in the light index has both redirects. Aliases such as `NullInjectorError` are not handled.
- **Both languages are prerendered** like the lessons (`app.routes.server.ts`), and `/ar/errors/...` routes sit under the existing `ar` branch with `arabicGuard`.
- **`hasArabicTwin`** (`src/app/core/i18n/arabic-routes.ts`) learns `/errors` and `/errors/<code>`, so the language switch, the hreflang links and the sitemap pair them.
- **SEO data**: a unique title and description per page and language; canonical link; `index, follow`; the site's og image; structured data: `/errors` → `['CollectionPage', 'BreadcrumbList']`, `/errors/<code>` → `['TechArticle', 'BreadcrumbList']`, each naming its own address. **`scripts/check-seo.mjs` today expects structured data by path depth for lesson pages**; it must learn the two error-page shapes (and keep failing a page that has neither).
- **Sitemap**: nothing to change; `scripts/generate-sitemap.mjs` lists every prerendered page and pairs `/ar` twins.
- **Vercel and route checks**: `vercel.json` and `scripts/check-routes.mjs` must serve `/errors` and `/errors/<code>` (and the `/ar` twins) as the prerendered files, and a path like `/errors/unknown` must show the site's 404.
- Submitting the sitemap in Search Console stays with the owner.

## Measuring

No new analytics. Which pages people find and open is read in Search Console (impressions and clicks per page), which the owner sets up with the sitemap; that is also where "the most visited pages without a drill" come from after a month. *(My call, after the builder check: the site's own `visit` event carries no page address, and adding one is server work this part does not need.)*

## Data

- `src/app/errors/` (new folder, lazy except for the light index):
  - a **light index** (`code`, `kind`, `slug`, short name in both languages, the drill id or lesson link) used by the explainer link, the drill box and the index page, so the editor does not pull the full text;
  - the **full entries** in English and Arabic: message, title, description, means, causes, fix (before/after code + line), "in this editor" line for build errors, related codes.
- Arabic is the site's formal MSA, code terms in English; the message itself stays English.
- Copy lives with the data (like the drills), page chrome strings in an i18n file with `Translations` parity.

## Accessibility

One `h1` per page; the message `<pre>` has a label ("The message"); code blocks use the site's existing code-block component; the index groups are lists with headings; links are real links. No motion.

## Goals, non-goals, anti-goals

- **Goals:** 22 (at least 20) prerendered error pages in both languages, an index, links from the editor's explainer, the drills and the footer; each page leads to a drill or a lesson; the SEO check passes on every one.
- **Non-goals:** new drills; an editor on the page; comments or a forum; analytics events beyond the existing page visits; R3's work on lesson titles (part C); the Search Console submission (owner).
- **Anti-goals:** a message text that Angular 22 does not print; a page that tells the reader to "contact support" or links outside the site for the fix; thin pages that only restate the message (each page must explain the cause and show the fix); English-only Arabic pages.

## Constraints

- Angular 22 standalone, signals, OnPush, existing Tailwind tokens; i18n with `Translations` parity; the Arabic content gates (`scripts/arabic-audit.mjs` and the specs) pass.
- The editor runner (`public/editor/runner/`) is not changed.
- The initial bundle does not grow beyond the light index (a few hundred bytes).
- Unit tests: every entry has both languages and every field; codes are unique and match their slug; every drill id exists in `DRILL_INDEX`; every lesson link names a real section; titles and descriptions are unique; the explainer shows the link only for codes with a page. The postbuild checks (`check-routes`, `check-seo`, sitemap) pass; one e2e opens `/ar/errors/ng0201` and follows its drill button.
- No real exam questions or answers in the repo (unchanged rule).
- Branch `feat/phase-11b-error-pages`; merge only after "Merge and push". Implementation by Sonnet 5.5 medium, final review on Opus.

## Approaches considered

| Approach | Trade-off | Chosen? |
|---|---|---|
| **Static pages from one data file, prerendered in both languages** | Uses the site's prerender, `/ar` twins, sitemap and SEO check | **Yes** |
| Markdown pages outside Angular | No site look or language system; a second build | No |
| Pages rendered only in the browser | Search engines read them poorly, and search is the point | No |
| **A page without a drill links to its lesson** | Small; new drills follow the visit numbers | **Yes (owner)** |
| A new drill for every page | Every page has practice, but about twice part A's work | No |

## Left to the builder

- The exact wording of each page in both languages, within the fields above.
- The index layout and the page layout within the order above.
- Which entries to swap if one cannot be reproduced on Angular 22 (keeping at least 20).
