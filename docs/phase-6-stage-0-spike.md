# Phase 6, Stage 0: translation library spike

Branch `phase-6/arabic-ui`. Measured on Nov 28, 2026, with Angular 22.2.7, against `main` at `525c2d7`.

## Recommendation

Do not use Transloco. Use a small signal-based `LanguageService` with typed keys and a `t` pipe (about 80 lines, no dependency). Transloco works with Angular 22.2.x, but it alone puts the initial bundle 9.93 kB over the 600 kB budget, and the plural support the brief requires takes it 82 kB over. The small service costs 2.27 kB, prerenders English with no request, hydrates without errors in both languages and keeps Lighthouse at 100.

## Transloco

- The package is now `@jsverse/transloco` (`@transloco/transloco` does not exist; `@ngneat/transloco` is the old name, last release 6.0.4). Latest stable 8.4.0, peers `@angular/core >=16.0.0` and `rxjs >=6.0.0`, so it installs on 22.2.7 without `--legacy-peer-deps`. `npm ls` showed no `invalid`.
- It pulls 15 packages: `@jsverse/utils@1.0.0-beta.5` (a beta, pinned exactly) and, through `@jsverse/transloco-utils`, `cosmiconfig` and its 11 dependencies (`js-yaml`, `parse-json`, ...), which are only for its command-line tools.
- Plurals: core Transloco has no ICU or plural support. That needs `@jsverse/transloco-messageformat`, which ships the `@messageformat/core` compiler to the browser.
- Keys are plain strings: a typo is found only at runtime.

## Numbers

Initial bundle from `npm run build` (production). The same build prerendered 196 routes and `check-seo` passed in every variant.

| Variant | Initial raw | Initial gzip | Change (raw / gzip) | Budget 600 kB |
|---|---|---|---|---|
| `main` (baseline) | 595.95 kB | 162.41 kB | | ok |
| Transloco 8.4.0 | 609.92 kB | 166.38 kB | +13.97 / +3.97 kB | **over by 9.93 kB** |
| Transloco + messageformat | 682.24 kB | 183.86 kB | +86.29 / +21.45 kB | **over by 82.24 kB** |
| Small service (`LanguageService` + `t` pipe, plurals with `Intl.PluralRules`) | 598.22 kB | 163.15 kB | +2.27 / +0.74 kB | ok, 1.78 kB left |

The brief quotes 595.83 kB. The sidebar commit that landed after it added 0.12 kB. The Arabic file is a separate chunk loaded on demand in both approaches (229 bytes with Transloco and 380 bytes with the small service, for the spike's few keys).

## Prerender

English is bundled and used synchronously, so the prerendered HTML contains the English text (`>Journey<`, `Search topics…`) and `<html lang="en">`, with no request before first paint. Checked in `dist/angular-lab/browser/index.html` and `learn/signals/index.html`.

## Hydration (development build, served like Vercel with the `index.csr.html` fallback)

The saved language is applied in `afterNextRender`, so the first client render matches the English server HTML. Only text and the `lang` and `dir` attributes change after that, never structure.

| Page | English, fresh visit | Arabic saved, reload |
|---|---|---|
| `/` | no errors, server nodes reused | no errors, `lang="ar"`, `dir="rtl"`, Arabic labels |
| `/learn/signals` | no errors, server nodes reused | no errors, same |
| `/learn/signals/basics` | no errors, server nodes reused | no errors, same |
| `/dashboard` (browser only) | no errors | no errors, same |

"Server nodes reused" means that a marker placed on the server's `<header>` before the app started was still on the live `<header>` afterwards (hydration kept the node and did not redraw it). Switching with the button both ways also logged nothing: `lang`, `dir`, the stored value and the button's `aria-label` all followed. The only console output was Angular's development-mode notice and the lesson demo's own `Cart changed: 50`.

English flash for a returning Arabic visitor: locally the switch to `dir="rtl"` happened before first contentful paint (89 ms vs 148 ms; with throttling on a warm cache, 258 ms vs 360 ms). A cold cache on a slow connection could not be measured reliably with the browser tool, so a short English flash is still possible there. An inline script would only be worth it if it does not change structure; I have not added one.

## Lighthouse (CI config `lighthouserc.json`, 3 runs per page, local)

| Page | Before (Perf / A11y / SEO, CLS) | Small service (Perf / A11y / SEO, CLS) |
|---|---|---|
| `/` | 100 / 100 / 100, 0.000 | 100 / 100 / 100, 0.001 |
| `/learn/signals` | 100 / 100 / 100, 0.000 | 100 / 100 / 100, 0.001 |
| `/learn/signals/basics` | 100 / 100 / 100, 0.006 | 100 / 100 / 100, 0.001 to 0.006 |

The 0.001 comes from the new switch button. "العربية" is first drawn in a fallback Arabic font, and the button changes width when the page's web font loads. Stage 1 gives the switch a fixed width and re-measures. The 0.006 on the lesson section is already there on `main`. I did not run Lighthouse for Transloco because it already fails the budget.

## Tests

`npm test`: 1013 of 1013 pass (the 1008 existing ones unchanged, plus 5 new ones for the service: English default, Arabic switch with `lang`/`dir`/storage, restore, the six Arabic plural forms, English plurals).

## What the spike left in the code

- `src/app/core/i18n/`: `en.ts` (source of keys and the `TranslationKey` type), `ar.ts` (typed against English, so a missing key is a compile error), `language.service.ts`, `translate.pipe.ts`, `language.service.spec.ts`.
- `app.config.ts`: applies the saved language in `afterNextRender`.
- `learn/layout/top-navbar.component.ts`: four labels through the pipe, and a temporary language switch (it is visible in English too; Stage 1 replaces it with the real one).

## Findings that affect the next stages

1. **The navbar.** `core/layout/navbar.component.ts` is not used anywhere; every layout uses `learn/layout/top-navbar.component.ts`. The slice should translate the top navbar, and the dead navbar can be deleted.
2. **Bundle budget.** With 1.78 kB left, one `en` file holding every UI string would move the text of lazy pages (dashboard, account, workspace, quiz chrome...) into the initial bundle and break the budget. I propose that each area keeps its English strings in a file next to its components, imported only from that lazy area, with the matching Arabic file loaded on demand. Shared chrome (navbar, sidebar, common, aria, topics) stays in the main file. The brief asks for one file per language, so this needs your approval.
3. **Plurals** use `Intl.PluralRules` (built into every browser) with `zero/one/two/few/many/other` objects in the translation files, not ICU strings.
