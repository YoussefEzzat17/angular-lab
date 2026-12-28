# Phase 10, part B: priority tags and the "Signal or Observable?" map: design

Phase 10 of the 2027 roadmap (`/Users/test/Desktop/Backend Learning/reports/Angular Lab distinctive roadmap 2027.md`, item F4). Part A (hint ladder and measurement) shipped on 28 Dec 2026.

## Intent

"Too much to learn at once" is the first pain Angular learners name, and RxJS is a big part of it: people try to learn all of RxJS instead of the few pieces they need. The owner wants a beginner to see, at a glance, what to learn now and what can wait, and to stop confusing signals with Observables.

## Decisions taken with the owner (28 Dec 2026)

| Decision | Choice |
|---|---|
| What gets a tag | **The section**, not each card inside it. |
| How tags behave | **(a) They only inform.** Nothing is hidden, locked or skipped; progress, quizzes and the exam are unchanged. A "focus mode" that hides sections may come later if the numbers ask for it. |

## Priority tags

### Values

| Value | Label (EN) | Label (AR) | Meaning |
|---|---|---|---|
| `now` | Learn it now | اتعلّمه الآن | Core: needed in almost every app and for what comes next. |
| `later` | Later | لاحقًا | Useful, but fine to come back to after the basics. |
| `when-seen` | When you meet it | عندما تقابله | Know it exists; learn it when a project or old code needs it. |

Arabic labels are formal MSA like the rest of the lesson UI (the builder may polish the wording).

### Data

- `LessonSection` (`src/app/core/models/learning.models.ts`) gains `priority?: SectionPriority` where `type SectionPriority = 'now' | 'later' | 'when-seen'`.
- Every `concept` and `reference` section carries an explicit `priority`, `now` included (about 119 lines in `topics.ts`), so every new lesson has to decide. A unit test fails if one is missing (filter `kind !== 'try-it'`). `try-it` sections carry none and count as `now`. *(My call.)*

### Where tags appear

1. **Lesson tabs** (`src/app/learn/player/lesson-tabs.component.ts`): a small dot before the tab title, coloured by value and `aria-hidden`; the label is added to the tab's existing sr-only text (not `title`, not `aria-label`, which would replace the link's name). `now` shows no dot; `later` and `when-seen` show theirs. *(My call.)*
2. **Lesson overview** (`src/app/learn/player/topic-overview.component.ts`, the sections list): the label as a small chip next to the kind and minutes line, for `later` and `when-seen` only.
3. **One line above the overview's sections list**, chosen by the lesson's tags *(my call)*:
   - some `concept`/`reference` sections are `now` and some are not: "Start with the sections without a tag; the others can wait."
   - none of them is `now` (for example animations, i18n, facade): "This whole lesson can wait until the basics feel solid. Come back when a project needs it."
   - all are `now`: no line.
   The overview's Start button is unchanged (it still opens the first section).
- Labels and the two lines live in `lesson.en.ts` / `lesson.ar.ts` (the player strings), under a `priority` key. *(My call.)*

The Journey page lists lessons, not sections, so it shows nothing new.

Colours: reuse the site's existing tokens; `later` amber-ish, `when-seen` stone-grey, never red (nothing here is a warning).

### The proposed tags (owner to review)

Everything not listed is `now`. Try-it sections are omitted.

| Lesson | `later` | `when-seen` |
|---|---|---|
| pipes | custom | pure-impure |
| directives | attribute | built-in (old `*ngIf`/`*ngFor` reference) |
| template-tools | container, template, let | outlet |
| content-projection | slots, queries | |
| lifecycle | render | changes |
| forms | template-driven | comparison |
| routing | guards-preview | |
| guards | | five-kinds |
| signals | effects | |
| signal-forms | model, validation, submit | |
| rxjs | subjects | |
| di | scope | |
| resource | http-rx | |
| interceptor | error-handling | chaining |
| facade | problem, services-overview, building, wiring | patterns, knowledge-check |
| state-management | async, choose | |
| change-detection | default, signals-cd | |
| lazy-loading | preloading | devtools |
| defer | basics, triggers | prefetch |
| images | why, priority | |
| testing | component | |
| security | practices | |
| error-handling | global | |
| animations | why, css, motion | |
| dynamic-components | | why, when |
| drag-drop | | why, a11y |
| i18n | why, translate | |
| ssr | why | routes |
| migration | | why, plan |

Reasoning in one line each for the less obvious ones: `effects` is later because new code needs `effect()` rarely and beginners overuse it; `signals/interop` stays `now` because it is the bridge the map teaches; `forms/template-driven` is later because job ads ask for Reactive Forms; `rxjs/memory-leaks` stays `now` because leaks are the most common real bug; `images/ngsrc` stays `now` (one attribute, big win).

## The "Signal or Observable?" map

A new shared, standalone component `SignalOrObservableComponent` (`src/app/shared/signal-or-observable.component.ts`), English and Arabic, used in two places:
- the end of the `observables` section of the RxJS lesson (`src/app/pages/rxjs/rxjs.component.ts` and `.ar.ts`);
- the `interop` section of the Signals lesson (`src/app/pages/signals-playground/signals-playground.component.ts` and `.ar.ts`).

### Part 1: the decision picture

Three boxes, read top to bottom (right to left in Arabic):
1. **State the screen shows now** (a value, a total, an open/closed flag) → `signal` / `computed`.
2. **Things that happen over time** (typing with a pause, live updates, a stream of clicks you combine) → `Observable` with operators.
3. **One feeds the other** → `toSignal(obs$)` to show an Observable in a template; `toObservable(sig)` to use operators on a signal.

### Part 2: "Classify it" (6 situations from the سُفرة app)

Each situation shows three buttons: **signal**, **Observable**, **Observable → `toSignal`**. Exactly one is right per situation. Picking one shows right/wrong and the one-line why; the learner can pick again until right. The counter "n of 6 right the first time" counts **first picks only**, so retrying does not inflate it. Nothing is saved or sent. *(My call.)*

**Copy:** like the other shared lesson widgets (`order-steps`, `predict-output`, `InteropDemoComponent`), the component takes all its text as inputs (`situations`, button labels, captions, counter text); the English and Arabic lesson files pass their own. Code names inside Arabic text (`toSignal`, `debounceTime`, `HttpClient`) are wrapped in `dir="ltr"` code spans so the Arabic content gates pass. *(My call.)*

| # | Situation (EN) | Answer | Why (EN, one line) |
|---|---|---|---|
| 1 | The cart total shown in the header | signal | It is a value now, worked out from other values: `computed`. |
| 2 | The search box waits until you stop typing, then searches | Observable | Events over time, with `debounceTime` and `switchMap`. |
| 3 | Live order updates from the kitchen, retried if the connection drops | Observable | A stream over time that needs operators like `retry`. |
| 4 | Whether the menu drawer is open | signal | A simple on/off state the screen shows. |
| 5 | The menu from `HttpClient`, shown in the template | Observable → `toSignal` | `HttpClient` returns an Observable; the template reads a signal. |
| 6 | The dishes filtered by the chosen category | signal | Derived from two signals: `computed`. |

Arabic versions of each situation and why are written in the site's lesson Arabic.

### Accessibility

Buttons are real `<button>`s with visible labels; the result is announced with `role="status"`; the picture is described by a caption for screen readers (like `app-lesson-figure`). Works by keyboard; respects reduced motion (no animation needed).

## Goals, non-goals, anti-goals

- **Goals:** every concept/reference section has a priority; tags appear in tabs and the overview; the map and the classify exercise are in both lessons in both languages.
- **Non-goals:** focus mode, per-learner tags, tags on cards, changing quizzes or the exam, analytics for the classify exercise.
- **Anti-goals:** hiding or locking anything; making a `later` section feel like it does not count (its progress still counts the same); red colours or warning tone.

## Constraints

- Angular 22 standalone, signals, OnPush, existing Tailwind tokens and i18n (`lesson.en.ts`/`lesson.ar.ts` for the player strings; the lesson components' own copy for the map), `Translations` parity.
- Unit tests: the priority completeness test; tabs and overview show the right tags (including none for `now`); the overview line appears only when needed; the classify component (right/wrong, retry, counter, Arabic).
- Existing e2e stays green. Branch from `main`; merge only after "Merge and push". Implementation by Sonnet 5.5 (medium), final review on Opus (owner rule).

## Approaches considered

| Approach | Trade-off | Chosen? |
|---|---|---|
| Tags on every card (532) | Finer, but noisy | No |
| **Tags on sections (119)** | Clear at a glance in tabs and overview | **Yes (owner)** |
| **Tags only inform** | Simple, nothing hidden, no effect on progress | **Yes (owner)** |
| Tags plus a focus mode that hides sections | Less to see, but hidden content and progress edge cases | Later, if data asks |
| Tags per learner from placement | Personal, but complex and most skip placement | No |

## Left to the builder

- Exact dot size, chip style and colour tokens, as long as `now` stays unmarked and nothing is red.
- Layout of the decision picture (stacked cards are fine) and the wording polish of labels in both languages.
