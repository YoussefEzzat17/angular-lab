# Phase 6 Arabic UI — final report

Branch: `phase-6/arabic-ui`. STEP 5 polish, screenshots, and verification. **Uncommitted STEP 5 changes are left for the parent commit.**

## Per-step commits (on branch)

Grouped from `git log` on `phase-6/arabic-ui` (oldest → newest). Full list: `git log --oneline $(git merge-base main HEAD)..HEAD`.

| Step / stage | Commits (representative) |
|---|---|
| Stage 0 spike | `eff1604` spike(i18n): signal-based translation service instead of Transloco |
| Stage 1 foundation | `e92a4b2` Arabic slice (navbar, tree, overview); `23d154e` Alexandria font |
| Stage 2 UI strings | `803d31e` shell; `111fcad` / `4ef8801` lesson layout & player; `d38ddda` home; `90c1c54` progress pages; `1381924` account, feedback, onboarding, quiz, workspace |
| Stage 3 data titles | `4cc0c3d` Arabic topic and section titles |
| Stage 4 RTL | `f63d3f7` logical pass + English-only notice; `055d190` objectives / 404 |
| Pilot lesson | `1236997` getting-started Arabic body; `ccb7648` Monaco/editor LTR layout |
| STEP 1 gates | `8798256` content gates + `audit:arabic` Playwright script |
| STEP 2 Build it | `e309876` breadcrumb/direction; `c1f3c32` Arabic tasks for all 34 topics |
| STEP 3 lessons | Batch of `feat(i18n): Arabic lesson …` through `488667f` remaining bodies (plus pin-test / demo / loader fixes) |
| STEP 4 quizzes | `075c841` Arabic quizzes for all 34 topics |
| STEP 5 polish | `ARABIC_CONTENT_COMPLETE`, journey badge Arabic via `arData`, glossary, screenshots, this report |

## Verification numbers (STEP 5)

| Check | Result |
|---|---|
| Unit tests | **1183 SUCCESS** (`npx ng test --no-watch --browsers=ChromeHeadless`) |
| Production initial bundle | **605.46 kB** raw / **165.75 kB** estimated transfer |
| Prerender | **196** static routes |
| `check-seo` | **PASS** — 196 pages, each with one `h1`, title, description, canonical |
| Biggest Arabic lesson chunk | **`rxjs-component-ar` 43.29 kB** (next: `forms-component-ar` 36.26 kB, `signals-playground-component-ar` 32.52 kB) |
| Registries | 34/34 lessons, 34/34 quizzes, 34/34 Build it tasks — no gaps |
| `ARABIC_CONTENT_COMPLETE` | `true` |

### `npm run audit:arabic` (paste)

```
Arabic audit: 273 routes × 2 viewports (lessons with AR body: getting-started, components, binding, pipes, directives, template-tools, communication, content-projection, lifecycle, forms, routing, guards, signals, signal-forms, rxjs, di, http, resource, interceptor, facade, images, testing, accessibility, security, error-handling, change-detection, lazy-loading, defer, animations, dynamic-components, drag-drop, i18n, ssr, devtools)

PASS: no Arabic audit failures.
```

## Gates that failed and fixes (history)

| Gate / failure | Fix |
|---|---|
| Karma clone overflow at 390 on Arabic lessons (false positives vs real viewport) | Removed clone-based overflow from Karma; moved to Playwright `scripts/arabic-audit.mjs` (`npm run audit:arabic`) against production `dist` |
| Demo chrome labels English-only failed Arabic content audit | Lessons accept translated demo labels (`9dac32f` and follow-ups); operator labels that are API names stay LTR (`917277b`) |
| Monaco / Build it editor mirrored or broken in RTL | Pinned editor + preview layout LTR (`ccb7648`); left editor / right preview in both languages |
| Quiz body mixed with Arabic chrome / lang pin | Quiz chrome translated; question banks load Arabic when registered; untranslated pins stay `lang="en"` only around English prose |
| `RAW_KEY` false positive on code (`status.set`, similar) | Content gates strip `pre`/`code`/Monaco before `RAW_KEY` check |
| Audit missed unquoted lesson loader keys | Parser update (`939fe3d`) |
| Pin-test stub blocking lesson batches | Stub moved forward topic-by-topic as loaders landed |

## Glossary terms added (STEP 5 / content phase)

Badge titles and descriptions (were English-only; now MSA via `arData`):

| English | Arabic |
|---|---|
| First Step / Finish your first section. | الخطوة الأولى / أنهِ أول قسم. |
| Quiz Taker / Pass your first quiz. | خائض الاختبار / انجح في أول اختبار. |
| Perfectionist / Score 100% on a quiz. | الكمالي / احصل على 100% في اختبار. |
| On a Roll / Learn 3 days in a row. | على الطريق / تعلّم 3 أيام متتالية. |
| Week Warrior / Learn 7 days in a row. | محارب الأسبوع / تعلّم 7 أيام متتالية. |
| Explorer (badge) / Complete 5 topics. | مستكشف / أكمل 5 دروس. |
| Solid Foundations / … Fundamentals … | أساس متين / أكمل كل دروس الأساسيات. |
| Graduate / Complete every topic. | متخرّج / أكمل كل الدروس. |

Earlier content-phase glossary already covered lesson chrome (Remember, Knowledge check, Q:/A:, etc.) and technical keep-in-English terms. Full file: `docs/arabic-glossary.md`.

## STEP 5 polish (this pass)

- Flipped `ARABIC_CONTENT_COMPLETE = true` (registry completeness gate is now strict).
- Journey badge titles/descriptions + unlock toasts use `badgeTitles` / `badgeDescriptions` (same `data` pipe pattern as ranks). English mode unchanged.
- Level-up toast rank title uses Arabic `ranks` when `lang === 'ar'`.
- Empty states and account validation were already Arabic; no English behaviour changes.
- Screenshots: `docs/phase-6-final-shots/` (Playwright Chrome, `angular-lab:lang` seeded like `arabic-audit.mjs`). Helper: `.spike/final-shots.mjs`.

### Screenshot inventory

| File | Notes |
|---|---|
| `ar-lesson-getting-started-what-is-{1400,390}.png` | fundamentals |
| `ar-lesson-forms-reactive-{1400,390}.png` | forms-navigation |
| `ar-lesson-signals-basics-{1400,390}.png` | reactivity |
| `ar-lesson-http-httpclient-1400.png` | services-data |
| `ar-lesson-testing-anatomy-{1400,390}.png` | quality |
| `ar-lesson-drag-drop-why-{1400,390}.png` | advanced (first section) |
| `ar-build-getting-started-1400.png` | Build it |
| `ar-build-signals-1400.png` | Build it |
| `ar-build-testing-1400.png` | Build it, tests mode |
| `en-build-getting-started-1400.png` | English unchanged proof |
| `ar-quiz-binding-question-1400.png` | question |
| `ar-quiz-binding-result-1400.png` | result (seeded unlock) |
| `ar-journey-{1400,390}.png` | |
| `ar-dashboard-{1400,390}.png` | |
| `ar-workspace-{1400,390}.png` | |

## English text allowed to remain in Arabic mode

| English that stays visible | Why |
|---|---|
| Code samples, `pre`/`code`, CLI output, file paths, URLs | Always LTR; not UI chrome |
| Monaco editor, file tabs, preview, console | Fixed LTR layout; code never flips |
| SVG / diagram labels inside lesson illustrations | Accepted exception (aria in Arabic where safe) |
| Technical terms in prose (component, signal, HttpClient, RxJS, binding, …) | Glossary: keep-in-English inside MSA sentences |
| API / operator names in demos (e.g. switchMap labels) | Identity of the API; isolated LTR |
| Keyboard shortcuts (⌘K, Esc) | Key glyphs stay English |
| Site name “Angular Lab”, “Angular” in ranks/copy | Brand / product |
| SEO `<title>` / meta on prerendered HTML | Stay English by design |
| “Run” on some workspace buttons; “English” language switch label | Named in their own language / product convention |
| Quiz choice *code* snippets | Code stays English; prompts/explanations are Arabic |
| Build it starter/solution source and check *logic* | Only title/intro/hint/check *labels* are Arabic |

## Open for parent commit

Uncommitted working tree (STEP 5):

- `src/app/core/i18n/arabic-content.ts` (`ARABIC_CONTENT_COMPLETE`)
- `src/app/core/i18n/{ar,types,language.service,translations.spec,arabic-progress.spec}.ts`
- `src/app/core/services/gamification.service.ts`
- `src/app/pages/journey/journey.component.ts`
- `docs/arabic-glossary.md`
- `docs/phase-6-arabic-final-report.md` (this file)
- `.spike/final-shots.mjs` and `docs/phase-6-final-shots/*.png` (local spike artifacts; may be gitignored)
