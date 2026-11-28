# Phase 6 brief: Arabic UI for Angular Lab

This is the full brief for an AI coding agent (Cursor). Read all of it before touching code. The paste-in prompt only points here.

## 0. The goal in one paragraph

A learner can switch Angular Lab between English and Arabic. In Arabic the whole interface (navigation, buttons, forms, dashboard, messages, accessibility labels, topic and section titles) is Arabic and the page is right-to-left, while technical terms stay in English inside Arabic sentences (component, signal, directive, pipe, service, RxJS, HttpClient and so on). Code, diagrams, the editor and the preview never flip. The choice persists. **Nothing that works today may break**: not the layout, not the 196 prerendered pages, not SEO, not the Lighthouse scores, not the tests.

Scope decision (do not widen it without being told):

| In scope | Out of scope for this phase |
|---|---|
| Every UI string: navbar, sidebar, home, dashboard, journey, history, bookmarks, feedback, sign in and register, workspace and Build it task chrome, quiz chrome, onboarding and tour, search palette, toasts, empty states, errors, `aria-label`s | The body text of the 34 lessons (the explanations inside `pages/*`) |
| Topic titles, descriptions and section titles from `core/data/topics.ts` (they appear in the sidebar, cards and search) | Quiz questions and answers (`core/data/quizzes/*`) |
| RTL layout, fonts, bidi handling, persistence | The text of Build it task descriptions, hints and checks (`workspace/topic-tasks-*.ts`) |
| A visible note on lessons that exist in English only | `<title>` and meta tags of the prerendered pages (stay English) |

Untranslated content must **fall back to English and still look right inside an RTL page** (see 6.4).

## 1. Facts about the project you must know

- Angular **22.2.7** (exact pins, zone-based, standalone components, OnPush, signals). Tailwind **3.4.17** (supports logical utilities such as `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `border-s`, `rounded-s`). `@angular/cdk` is installed (use `Directionality` from `@angular/cdk/bidi`).
- Most components have **inline templates** (131 files). Lesson pages are in `src/app/pages/*`. UI chrome is in `core/layout`, `learn/sidebar`, `learn/player`, `shared`, `account`, `workspace`, `core/onboarding`.
- **The build prerenders 196 public pages** (home, every lesson overview, every section) with `@angular/ssr`, then hydrates them in the browser. Pages that depend on the learner (dashboard, journey, history, bookmarks, workspace, Build it, quiz, complete, sign in, feedback) run only in the browser. See `src/app/app.routes.server.ts`.
- `npm run build` ends with `scripts/generate-sitemap.mjs` and `scripts/check-seo.mjs`. The second one **fails the build** if any public page lacks one `h1`, its own title and description, a canonical link, `robots: index, follow` or an `og:title`, or if the first-visit dialog leaks into the HTML. Keep it passing.
- Titles and descriptions come from `core/services/page-seo.ts` and `app-title-strategy.ts`. Unit tests assert the English strings. Keep SEO metadata in English.
- Browser-only code must not run while pages are written at build time (no `window`, `localStorage`, `document` outside `DOCUMENT`, no timers that never end). Use `isPlatformBrowser`, `afterNextRender`, `inject(DOCUMENT)`. The existing helpers `core/services/safe-storage.ts` (`readStored`, `writeStored`) never throw: use them.
- Hydration: the server HTML is English. Structure must match on the first client render. Apply the saved language **after** the first render if switching early would change the DOM structure. Check with a **development** build and look for `NG05xx` errors in the console.
- Tests: Karma + Jasmine (`npm test`). `all-lessons.spec.ts` and `all-pages.spec.ts` render every lesson section and page and run the accessibility audit in `src/app/testing/a11y-audit.ts`. Many specs assert English text: with English selected they must pass unchanged.
- CI (`.github/workflows/ci.yml`): job `test-and-build` and job `lighthouse` (`lighthouserc.json`). Lighthouse on the home page, a lesson overview and a lesson section must keep **SEO 100** and **Accessibility >= 95** (both fail the job), and Performance should stay >= 90 (warns below 90, fails below 70). Locally these pages score 100.
- Initial bundle is **595.83 kB**, just under the 600 kB budget warning. Do not push it over. Anything new that is large must load on demand.
- The in-browser editor (Monaco) and its preview iframe (`public/editor/runner/*`) must be left alone.
- Sidebar (`learn/sidebar/curriculum-tree.component.ts`) was just redrawn with a vertical line and branches using **physical** utilities (`ml-`, `border-l`, `left-0`, `pl-`, `pr-`, `border-l-2`). These must become logical.
- Numbers like "1/9", XP and percentages must not reverse in RTL.

## 2. Hard rules (stop and ask if you cannot follow one)

1. Work on branch `phase-6/arabic-ui`. Small commits, one per stage. **Do not push to `main`** until everything in section 9 passes. Open a PR (or leave the branch ready) with the report from section 11.
2. English is the default and must look and behave exactly as today. Do not change English copy while moving it into translation files, except to fix a typo, and say so in the report.
3. Do not touch `server/`, `public/editor/`, `angular.json` prerender settings or the list of prerendered routes. Do not edit `docs/PLAN.md` except the Phase 6 status at the end.
4. Dependencies: add the minimum. Pin versions the way `package.json` does (Angular packages are exact because their peers are exact). After installing, run `npm ls` (no `invalid`) and check that `npm ci --dry-run` still works in a clean copy. If the translation library has no release compatible with Angular 22.2.x, **stop and report** instead of forcing it with `--legacy-peer-deps`.
5. No machine-translated lesson bodies. No placeholders like `TODO translate` in the Arabic file: every key that exists in English exists in Arabic.
6. Never leave a raw key (like `nav.dashboard`) visible to a user. Missing keys fall back to English and fail a test.

## 3. Stages (stop and report at the end of stages 0 and 1)

### Stage 0: spike and decision (no mass migration yet)

The plan says **Transloco** (runtime switching, no per-language build). Verify before committing to it and report numbers:

- Does a Transloco release support Angular 22.2.x? (`npm view @transloco/transloco peerDependencies`.) If not, propose the smallest alternative (for example a small signal-based service with typed keys) and explain why.
- Bundle impact in KB (raw and gzip) with the English file bundled and the Arabic file loaded on demand.
- Does it work during prerender? English must render in the static HTML **without a network request before first paint**, and `check-seo.mjs` must still pass.
- Hydration: no `NG05xx` errors when English is active, and none after switching to Arabic.
- Lighthouse on the three CI pages with the integration in place: no drop (SEO 100, A11y >= 95, Performance within 3 points, CLS 0).

Deliver a short written recommendation. Only continue to stage 1 on that basis.

### Stage 1: foundation, with a small vertical slice

- Language state in one service (`LanguageService`, signals): `lang` (`'en' | 'ar'`), `dir` (computed), persisted with `readStored/writeStored` under `angular-lab:lang`. Default `en`. A first-time visitor whose browser language is Arabic still gets English unless they choose Arabic (do not guess).
- Apply to the document: `document.documentElement.lang` and `dir` (use `DOCUMENT`, guard for the server). `lang="ar"` and `dir="rtl"` for Arabic, `lang="en"` and `dir="ltr"` otherwise. Update `<meta name="theme-color">` and nothing else in `<head>`.
- A language switch in the navbar (desktop and the phone menu), as a real `button` with `aria-pressed` or a small menu. Its label always shows the **other** language in its own script ("العربية" / "English") and has `lang` set on that text. Keyboard and screen reader friendly.
- Translate three components end to end as the slice: the navbar, the sidebar tree, one lesson overview. Prove the approach, then stop and report.
- Typography (section 7) and the global bidi rules (section 6.2).

### Stage 2: all UI strings

Move every user-visible string in the in-scope list into the translation files and switch components to use them. Work area by area and commit each: `core/layout`, `learn/sidebar`, `learn/player` (not lesson bodies), `shared/*`, `pages/home`, `dashboard`, `journey`, `history`, `bookmarks`, `feedback`, `account`, `workspace` (chrome only), `core/onboarding`, toasts and every `ToastService` call, every `aria-label`, `title`, `placeholder`, `alt`, empty states and error messages, and the strings in `core/services/*` that reach the screen.

### Stage 3: data (titles and descriptions)

Keep English in `core/data/topics.ts` as the source. Add Arabic for each topic's `title`, `description` and each section's `title` in the translation files, keyed by id (for example `topics.signals.title`, `topics.signals.sections.computed`). Provide one accessor used by the sidebar, cards, the search palette and the journey page. The search palette must search the active language and English. Do not change `seoForUrl` output.

### Stage 4: RTL layout pass, content notice, polish

- The logical-property migration (section 5).
- "English only" notice for lesson bodies, quizzes and Build it tasks when Arabic is active: one small, dismissible-free banner at the top of the lesson, translated, with `lang="en"` on the content that follows (not on the whole page).
- Visual pass at 1400 px and 390 px in both languages (section 9).

## 4. Translation files and keys

- One file per language, nested keys by area (`nav`, `sidebar`, `home`, `dashboard`, `quiz`, `workspace`, `account`, `toast`, `aria`, `common`, `topics`). Keys are in English, lower camel case, short, stable.
- Plurals and counts use the library's ICU or plural support. Arabic has six plural forms (zero, one, two, few, many, other). Do not write `${n} topics`.
- Interpolation, not concatenation: `"Welcome back, {{name}}"`. Names and numbers are wrapped as isolated inline content (6.2).
- Parity: a unit test compares the key sets of `en` and `ar` and fails on any difference, on an empty Arabic value, and on a placeholder (`{{x}}`) present in one language only.
- Typed or checked keys if the library allows it, so a typo is a compile error or a test failure.
- Missing key at runtime: show the English text, never the key. In tests, a missing key is an error.

### Arabic copy rules

- Clear, simple Modern Standard Arabic, friendly and short, understood by an Egyptian reader. Not a literal word-for-word translation, not slang.
- Keep in English, inside the Arabic sentence: Angular, component, directive, pipe, service, signal, computed, effect, RxJS, Observable, HttpClient, router, guard, interceptor, template, binding, CLI, build, quiz (only where it is the name of the feature; the UI word may be "اختبار"), URLs, file names, code, commands.
- Buttons start with a verb ("ابدأ الدرس", "احفظ", "ارجع"). Sentence style, no trailing period on labels.
- Western digits (0 to 9) everywhere, to match code and the rest of the site. Arabic comma and question mark where the sentence needs them.
- A glossary file `docs/arabic-glossary.md` (term, Arabic, keep-in-English yes/no) is created in stage 1 and used in every later stage.

## 5. RTL migration (this is where layouts break)

Use logical utilities everywhere in app code. Current counts of physical utilities in non-spec code, to scope the work: `ml-`/`mr-` 21 uses in 16 files; `pl-`/`pr-` 95 in 38; `text-left`/`text-right` 44 in 34; `left-`/`right-` offsets 31 in 19; `border-l`/`border-r` 5 in 4; `translate-x`/`translateX` 22 in 3; `margin-left`, `padding-right` and similar in raw CSS 9 in 8; `left:`/`right:` in CSS 8 in 2; `scrollLeft` 2 in 1; `ArrowLeft`/`ArrowRight` 2 in 1; directional icons or arrows (`chevron-right`, `→`, `←`) 97 in 36.

| Physical | Logical |
|---|---|
| `ml-*` `mr-*` | `ms-*` `me-*` |
| `pl-*` `pr-*` | `ps-*` `pe-*` |
| `left-*` `right-*` | `start-*` `end-*` |
| `text-left` `text-right` | `text-start` `text-end` |
| `border-l` `border-r` (and `-2`) | `border-s` `border-e` |
| `rounded-l-*` `rounded-r-*` | `rounded-s-*` `rounded-e-*` |
| `space-x-*` | `gap-*` (or add `space-x-reverse` under `rtl:`) |
| raw CSS `margin-left`, `padding-right`, `left`, `float: left`, `text-align: left` | `margin-inline-start`, `padding-inline-end`, `inset-inline-start`, `float: inline-start`, `text-align: start` |

Careful cases (check each by eye):

- **Tree lines and branches** in `curriculum-tree.component.ts`: the vertical line, the branch ticks (`left-0`), the tinted block's gold edge (`border-l-2`) and its padding must all mirror.
- **Directional icons and arrows**: chevrons that mean "next" or "back", the sidebar collapse arrow, "→" in text. Mirror with `rtl:-scale-x-100` or swap the icon. Icons that are not directional (search, check, plus, bookmark, play) must not flip.
- **Chevron-down** used for expand and collapse rotates by 180 degrees: that does not change.
- **Progress bars and rings**: bars fill from the start side (`origin-left` becomes `origin-start` or `rtl:origin-right`). Rings and charts are not mirrored.
- **Animations** with `translateX` or slide-in panels (sidebar drawer, topics sheet, toasts, dialogs): they slide from the start side in LTR and from the other side in RTL. Use `rtl:` variants or CSS logical equivalents.
- **Horizontal scroll containers** (lesson section tabs, the phone's file list): in RTL `scrollLeft` is zero or negative depending on the browser. Do not hand-compute. Check the active tab scrolls into view in both directions.
- **Keyboard**: where ArrowLeft and ArrowRight move between tabs, steps or items, the meaning flips in RTL. Use `Directionality` from `@angular/cdk/bidi` or the roving-focus logic of `@angular/aria`.
- **Absolute positioned popovers and menus** anchored to `right-0` or `left-0` must use `end-0` / `start-0`.
- **Tables and `grid` templates** with fixed column order: confirm they read correctly.
- **Dialogs, toasts, tooltips, the search palette**: alignment and close buttons.
- **Forms**: inputs hold English values (email, URLs, code names) in a RTL page. Use `dir="auto"` on free-text inputs, `dir="ltr"` on email, URL and password fields, and keep the caret and placeholder alignment sensible.

## 6. Bidi: what must never flip or reverse

### 6.1 Always left-to-right (even when the page is RTL)

- `<pre>` and code blocks (the `CodeBlockDirective` panel: header, Copy button, line-number gutter, the code), ASCII diagrams (box-drawing characters), terminal commands.
- The Monaco editor, its file tabs and file names, and the preview pane and console.
- SVG diagrams and animated diagrams: they are drawings, not text. Do not mirror them. Their text labels stay readable.
- Anything showing file paths, URLs, email addresses, version numbers, keyboard shortcuts (Ctrl+K), HTTP verbs and status codes, JSON.
- Put `dir="ltr"` on those containers and keep them left-aligned. The Copy button and header of a code panel sit on the same visual side as in English.

### 6.2 Inline English inside Arabic sentences

Global rule in `styles.css`:

```css
code, kbd, samp, var, .term { unicode-bidi: isolate; direction: ltr; }
bdi, .isolate { unicode-bidi: isolate; }
```

- Wrap every inline English term, number with units, name or count inserted by interpolation in `<bdi>` (or the `.isolate` class), so punctuation does not jump to the wrong end (the classic bug: "(component)" showing as ")component(").
- Fractions and counters ("1/9", "140 XP", "3 of 7") are isolated and `direction: ltr`.
- Test strings that mix both directions in every component that has one, at both widths.

## 7. Typography

- Add an Arabic font: **IBM Plex Sans Arabic** or **Noto Sans Arabic** (pick one, explain why). Self-host a subset (Arabic and Latin ranges, 400 and 600 weights), `font-display: swap`, `size-adjust` to limit layout shift. **Load it only when Arabic is active** (a `<link rel="preload">` or a font-face injected on switch), so English pages pay nothing and CLS stays 0.
- Arabic needs more line height: body about 1.75, headings about 1.4. Set them with an `[dir=rtl]` or `[lang=ar]` scope, not by editing every component.
- Do not use letter spacing or uppercase transforms on Arabic (they break joining). Check `tracking-*` and `uppercase` on labels.
- Code stays in the existing monospace font.

## 8. SEO, prerender and hydration (do not regress)

- The prerendered HTML stays English: `lang="en"`, `dir="ltr"`, English titles and descriptions. Arabic is applied in the browser.
- No `hreflang`, no new URLs, no language in the path in this phase.
- `check-seo.mjs` still reports 196 pages, each with one `h1` and its own title, description and canonical link.
- No hydration mismatch errors (`NG05xx`) with English or Arabic selected, on a fresh visit and on a visit with a saved Arabic preference. If applying the language early changes the DOM structure, apply it after hydration (`afterNextRender`) and avoid a visible flash with a small inline script only if it is provably safe. Explain the choice in the report.
- The language switch and the `dir` change must not cause layout shift on the public pages (CLS stays 0).

## 9. Verification checklist (all of it, before asking to merge)

Automated:

- [ ] `npm test`: all existing tests pass unchanged with English; new tests pass.
- [ ] New tests: key parity `en` vs `ar`; no empty or placeholder values; switching language sets `lang` and `dir` and persists; a reload keeps it; with storage unavailable it falls back to English without errors; every page and lesson overview renders in Arabic under `dir="rtl"` and passes the same accessibility audit as English; no raw keys appear (assert no visible text matches the key pattern); the sidebar tree mirrors (assert logical classes); code blocks keep `dir="ltr"` in RTL.
- [ ] `npm run build` with the default configuration: prerenders 196 routes, `check-seo` passes, initial bundle stays under 600 kB (report the number).
- [ ] A **development** build served like Vercel (static files, fallback `index.csr.html`): no `NG05xx` hydration errors on `/`, `/learn/signals`, `/learn/signals/basics`, `/dashboard` with English and with Arabic selected.
- [ ] Lighthouse CI config unchanged and green on the PR (`lighthouse` job), SEO 100, Accessibility >= 95, Performance not worse than before by more than 3 points locally.

Manual, with screenshots attached to the PR (desktop 1400 px and phone 390 px, light and dark theme, English and Arabic):

- [ ] Home, a lesson overview, a lesson section with code and a diagram, the dashboard, journey, history, bookmarks, feedback, sign in, register, workspace, a Build it page, a quiz, the search palette, the phone menu and topics sheet, a toast, a dialog.
- [ ] No horizontal scrolling on any page at 390 px (check `document.documentElement.scrollWidth <= innerWidth` in a script).
- [ ] No reversed mixed-direction text: brackets, slashes, dots and numbers next to English terms read in the right order. List the strings you checked.
- [ ] Switching language with the keyboard only; focus stays on the switch; the page announces nothing odd.
- [ ] The sidebar tree lines, the tinted block under the open topic, the chevrons and the progress ring look right mirrored.

## 10. Things that commonly go wrong here (read twice)

1. Replacing `ml-` with `ms-` but leaving `left-0` or `border-l` in the same component: half-mirrored layouts.
2. Mirroring everything, including code, SVG and Monaco.
3. `${count} items` style concatenation: Arabic grammar breaks and numbers jump.
4. A visible English or Arabic flash on load: apply the saved language without changing structure.
5. Loading a large font on every page: Lighthouse and CLS regress.
6. A translation library that makes the first paint wait for a JSON request: LCP regresses and prerender output has empty text.
7. Hard-coded `aria-label`s left in English in an Arabic page.
8. Tests that pass only because they run in English.
9. Putting `dir="rtl"` on `<body>` only and forgetting `<html>` (scrollbars, `overscroll`, native form controls).
10. Hydration errors hidden in production builds: always check in a development build.

## 11. What to report at the end (and at the end of stages 0 and 1)

- What you built, by stage, with file lists.
- Decisions taken and why (library, font, how the language is applied before hydration).
- The numbers: bundle size before and after, Lighthouse on the three pages before and after, test count, translated key count, files migrated to logical properties.
- Screenshots (before and after) for the checklist pages.
- Anything you could not do, anything you were unsure about, and every English copy change.
- A list of strings that are still English on purpose (lesson bodies, quizzes, task text).

## 12. Definition of done

From the plan: the Arabic UI is complete, there is no reversed mixed-direction text, and the switch persists, **plus**: every item in section 9 is checked, the English site is unchanged (same tests, same prerendered pages, same SEO metadata, same Lighthouse results within noise), and the PR describes the stage-by-stage commits so each can be reviewed or reverted on its own.
