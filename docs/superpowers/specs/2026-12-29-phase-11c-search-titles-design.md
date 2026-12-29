# Phase 11, part C: Arabic lesson titles in search phrasing: design (small change)

Phase 11 of the 2027 roadmap (item R3). Parts A (drills) and B (`/errors` pages) shipped on 29 Dec 2026.

## Intent

Arabic-speaking developers search the way they talk about Angular: "شرح Signals في Angular بالعربي", with the English term. The Arabic lesson pages are already prerendered under `/ar`, but their `<title>` reads like a heading ("الـ Signals في Angular: درس تفاعلي"), not like a search. This changes only what search engines and link previews read, so the pages match those searches.

## Decisions taken with the owner (29 Dec 2026)

- **Titles only.** No weekly LinkedIn posts. The owner will edit, themselves, the title of the Angular Lab post they plan to publish on 3 Jan 2027, and otherwise "we wait for Google".

## What changes

Only the Arabic lesson and section pages (`/ar/learn/<topic>` and `/ar/learn/<topic>/<section>`), in `arabicSeo` in `src/app/core/services/page-seo.ts`. The page's `h1`, the English pages, the home page and the `/errors` pages stay as they are.

| Page | Today | After |
|---|---|---|
| Lesson `<title>` | `الـ Signals في Angular: درس تفاعلي \| Angular Lab` | `شرح Signals في Angular بالعربي: درس تفاعلي مجاني \| Angular Lab` |
| Section `<title>` | `أساسيات signal(): الـ Signals في Angular \| Angular Lab` | `أساسيات signal(): شرح Signals في Angular بالعربي \| Angular Lab` |
| Lesson description | `<topic description> درس Angular تفاعلي مجاني: …` | `شرح Signals في Angular بالعربي. <topic description> درس Angular تفاعلي مجاني: …` |
| Section description | `<section>، جزء من درس <topic>. <topic description>` | `<section>، جزء من شرح Signals في Angular بالعربي. <topic description>` |

The og/twitter titles follow the `<title>` (they already do). The structured data `name` stays the topic's Arabic title.

**The search term** of a lesson is its English title, except where that reads badly after "شرح … في Angular" *(my call)*:

| Lesson | Term |
|---|---|
| `getting-started` | special title: `شرح Angular للمبتدئين بالعربي: درس تفاعلي مجاني`; sections `<section>: شرح Angular للمبتدئين بالعربي` |
| `components` | `Components` |
| `forms` | `Forms` |
| `http` | `HttpClient` |
| `content-projection` | `Content Projection` |
| `defer` | `@defer` |
| `images` | `NgOptimizedImage` |
| `security` | `Security` |
| `ssr` | `SSR وHydration` |
| `devtools` | `DevTools` |
| `deploy` | `Build وDeploy` |
| `migration` | `الترحيل إلى Angular الحديث` (title: `شرح الترحيل إلى Angular الحديث بالعربي: …`) |
| `reading-errors` | `رسائل الخطأ` |

All other lessons use their English title (`Signals`, `RxJS`, `Routing`, `Dependency Injection`, …).

## Constraints

- One table of overrides (lesson id → term) next to `arabicSeo`; every override names an existing lesson (unit test).
- Titles and descriptions stay unique (`scripts/check-seo.mjs` already fails a duplicate); the build and every existing test pass; no change to the initial bundle beyond the small table.
- Branch `feat/phase-11c-search-titles`; implementation by Sonnet 5.5 medium; merge only after "Merge and push".

## Approaches considered

| Approach | Trade-off | Chosen? |
|---|---|---|
| **One pattern in `arabicSeo` plus a small override table** | One place, every lesson at once, testable | **Yes** |
| A hand-written Arabic title per lesson and section | Most control, but about 230 strings to keep in step | No |
| Change the visible `h1` too | The heading would read like a search query on the page | No |

## Left to the builder

Nothing beyond the exact unit tests.
