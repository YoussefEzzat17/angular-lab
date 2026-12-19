# Migration lesson: design

Approved by the owner on 2026-12-18 ("كده نبدأ التنفيذ").

## Intent

Every lesson teaches Angular 22 as it is written today. A learner who joins a company meets older code: NgModules,
`*ngIf`, `@Input()`, constructor injection, zone.js. This lesson teaches them to read that code, move it to modern
Angular safely, and use the tools that do most of the work.

## Goals

- Read old Angular code and name the modern replacement for each pattern.
- Run `ng update` one major version at a time, and know what it does and what it needs.
- Know the official migration schematics (`ng generate @angular/core:...`) and when to run each.
- Understand what breaks when an app drops zone.js, and how signals fix it.
- Plan a migration in small, tested steps.

## Non-goals

- AngularJS (1.x) upgrades. It is a different framework.
- Specific claims about what changed in Angular 22 itself.

## Approach

Same shape as State Management, the 36th lesson: an English component with the logic and demos, an Arabic component that
extends it and overrides copy, a bilingual quiz, a Build it task, an illustration, objectives, and the wiring files.

Considered and dropped: making the Build it a "modernise a component" task. DevTools already has one (`messy-card.ts`,
covering `@Input`, `*ngIf`, `@HostBinding` and constructor injection). The Migration task instead uses the fact that
the editor's runner has no zone.js, so legacy code visibly breaks there.

## The lesson: `migration`, group `advanced`, level `advanced`, prerequisites `signals`, `change-detection`

| Section | Kind | Content | Demo |
|---|---|---|---|
| `why`: Why you will meet old code | concept | Version timeline of the features that changed how Angular is written (v14 to v21). Which era is this snippet? | "Guess the era": pick old or modern for snippets, with the reason |
| `update`: ng update, one version at a time | try-it | One major at a time, clean git tree, update.angular.dev, Node and TypeScript ranges, automatic migrations | Terminal simulator: pick from and to versions, see the commands; skipping a major is refused |
| `patterns`: Old to new | try-it | NgModule to standalone, `*ngIf`/`*ngFor` to `@if`/`@for`, constructor to `inject()`, `@Input`/`@Output` to `input()`/`output()`, `@ViewChild` to `viewChild()`, each with its schematic | Before/after switcher showing the schematic command |
| `zoneless`: Without zone.js | try-it | What zone.js did, why zoneless, `provideZonelessChangeDetection()`, what breaks (fields changed in `setTimeout` or `subscribe`), fixes (signals, `async` pipe, `markForCheck`) | zone.js on/off toggle with a plain-field counter and a signal counter |
| `plan`: A safe migration plan | reference | Order of steps, tests after each, one change per commit, review exercise on a migration plan | "Find the problems in this plan" (the review pattern from State Management) |

Each section has a recap. Predict challenges appear in `why`, `update`, `patterns` and `zoneless`. The last section ends
with the knowledge check.

## Quiz

14 questions in English and Arabic (`migration.quiz.ts`, `migration.quiz.ar.ts`), mixed single and true-false, each with
a `sectionId`.

## Build it: "Make an old component work without zone.js"

- Files: `order-status.ts` (legacy component) and `app.ts`.
- The checkpoint uses constructor injection, `@Input()`, `ngOnChanges` to work out a label, plain fields changed in `setTimeout`, and `*ngIf`. In the zoneless runner, Refresh shows "Loading…" forever.
- Checks:
  1. Hold `status` in a `signal()`.
  2. Change it with `.set()` or `.update()` in the timer.
  3. Use `input()` instead of `@Input()`.
  4. Replace `ngOnChanges` with a `computed()` label.
  5. Use `inject()` instead of a constructor parameter.
  6. Use `@if` instead of `*ngIf`.
- A hint and a solution go with the checks.

## Facts to keep exact

| Version | What it brought |
|---|---|
| v14 | Standalone components (preview) |
| v15 | Standalone stable |
| v16 | Signals (preview) |
| v17 | Built-in control flow and `@defer`; signal `input()` in 17.1; `model()` in 17.2; `output()` in 17.3 |
| v18 | Zoneless (experimental) |
| v19 | Standalone is the default |
| v20 | Signal APIs stable; zoneless stable in 20.2 |
| v21 | Zoneless is the default for new apps |

Rules about `ng update`:
- It moves one major version per run.
- It wants a clean git tree, or `--allow-dirty`.

The schematics:

| Schematic | What it migrates |
|---|---|
| `standalone` | Three modes, run in order: convert-to-standalone, prune-ng-modules, standalone-bootstrap |
| `control-flow` | `*ngIf` and `*ngFor` to `@if` and `@for` |
| `inject` | Constructor injection to `inject()` |
| `signal-input-migration` | `@Input()` to `input()` |
| `output-migration` | `@Output()` to `output()` |
| `signal-queries-migration` | `@ViewChild` and friends to `viewChild()` and friends |

## Builder's calls

- Wording, demo layouts and the snippets.
- The order of the quiz questions.
- The illustration drawing.
- The OG images: `scripts/make-og-images.mjs` after a build.
- The lesson count goes from 36 to 37 everywhere it appears: README, `llms.txt`, `index.html`, and `vercel.json` redirects.
