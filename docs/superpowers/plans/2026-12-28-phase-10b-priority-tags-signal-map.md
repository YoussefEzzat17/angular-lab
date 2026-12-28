# Phase 10B: priority tags and the "Signal or Observable?" map Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every concept and reference section carries a priority (`now`, `later`, `when-seen`) shown in the lesson tabs and the lesson overview, and the RxJS and Signals lessons get a "Signal or Observable?" picture with a six-situation classify exercise.

**Architecture:** `priority` is data on `LessonSection` in `topics.ts`; two player components read it. A new shared presentational component takes all its copy as inputs; the English and Arabic lesson files pass theirs.

**Tech Stack:** Angular 22 (standalone, signals, OnPush, Tailwind, Karma/Jasmine), Node 24 / npm 11.

**Spec:** `docs/superpowers/specs/2026-12-28-phase-10b-priority-tags-signal-map-design.md` (the owner approved the tag table as written).

## Global Constraints

- Branch `feat/phase-10b-priority-tags` (checked out; the spec is its first commit). Never merge or push.
- Commit trailer: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- Nothing is hidden, locked or skipped by a tag; progress, quizzes and the exam do not change. `now` is never marked visually. No red colours.
- Player strings in `src/app/learn/player/lesson.en.ts` and `lesson.ar.ts` (typed `Translations`, both change together). Arabic is formal MSA like the existing lesson UI.
- Code names inside Arabic text are wrapped in `<code dir="ltr" class="[unicode-bidi:isolate]">` (or passed as separate code parts) so `src/app/core/i18n/arabic-content-gates.spec.ts` keeps passing.
- Commands: unit `npm test -- --watch=false --browsers=ChromeHeadlessNoSandbox`; build `npm run build -- --configuration production`; e2e `npm run e2e`.

## Review Focus

1. **A lesson whose concept and reference sections are all `later`/`when-seen`** (facade, animations, i18n, change-detection, dynamic-components, drag-drop, migration): the overview shows the "whole lesson can wait" line, never "start with the sections without a tag". Test in Task 2.
2. **A lesson with no tagged section** (getting-started): no line and no chips at all. Test in Task 2.
3. **The Arabic site:** tab sr-only text and overview chips use the Arabic labels; the map renders right to left with code names left to right. Tests in Tasks 2 and 3.
4. **Retrying a wrong pick in the classify exercise** does not raise the "right the first time" counter. Test in Task 3.
5. **Keyboard-only use of the classify exercise:** every choice is a `<button>`, the result is in a `role="status"` element. Test in Task 3.

---

### Task 1: `priority` on sections, every concept/reference section tagged

**Files:**
- Modify: `src/app/core/models/learning.models.ts` (`SectionKind` line 11, `LessonSection` lines 13–21)
- Modify: `src/app/core/data/topics.ts`
- Test: `src/app/core/data/topics.spec.ts`

**Interfaces:**
- Produces: `export type SectionPriority = 'now' | 'later' | 'when-seen';` and `LessonSection.priority?: SectionPriority` (doc comment: "How soon a beginner needs this section. Every concept and reference section sets it; try-it sections leave it out and count as now.").
- Produces: `export function sectionPriority(section: LessonSection): SectionPriority` in `learning.models.ts` (returns `section.priority ?? 'now'`).

- [ ] **Step 1: Failing tests** in `topics.spec.ts`:
  - `every concept and reference section has a priority` (loop `TOPICS`, `kind !== 'try-it'`, expect `priority` defined).
  - `try-it sections have no priority`.
  - `matches the approved tags` with a literal map of the spec's table, e.g. `{ 'pipes/custom': 'later', 'pipes/pure-impure': 'when-seen', 'facade/problem': 'later', 'dynamic-components/why': 'when-seen', ... }` covering every row of the spec's table, asserting each, and asserting every other concept/reference section is `now`.
- [ ] **Step 2: Run**, expect FAIL. **Step 3:** add the type, the helper, and `priority` to all 119 concept/reference sections in `topics.ts` exactly per the spec's table. **Step 4: Run**, expect PASS.
- [ ] **Step 5: Commit** `feat(lessons): a priority on every concept and reference section`.

### Task 2: Tags in the lesson tabs and the overview

**Files:**
- Modify: `src/app/learn/player/lesson-tabs.component.ts` (tab link, lines ~34–47)
- Modify: `src/app/learn/player/topic-overview.component.ts` (sections list, lines ~99–123, and a computed for the line)
- Modify: `src/app/learn/player/lesson.en.ts`, `lesson.ar.ts`
- Test: `src/app/learn/player/lesson-tabs.component.spec.ts`, `src/app/learn/player/topic-overview.component.spec.ts` (create a spec file if one does not exist, following the nearest existing player spec's setup)

**Interfaces:**
- Consumes: `sectionPriority(section)` from Task 1.
- New strings (English; Arabic in the same structure): `priority: { later: 'Later', whenSeen: 'When you meet it', mixedLine: 'Start with the sections without a tag; the others can wait.', allLaterLine: 'This whole lesson can wait until the basics feel solid. Come back when a project needs it.' }`. Arabic: `لاحقًا`، `عندما تقابله`، and natural MSA for the two lines.
- Overview line rule: among `kind !== 'try-it'` sections, none `now` → `allLaterLine`; some `now` and some not → `mixedLine`; all `now` → no line.

- [ ] **Step 1: Failing tests:**
  - tabs: `marks later and when-seen tabs with a dot and says the tag to screen readers` (the dot has `aria-hidden="true"` and `data-priority`; the existing sr-only span text includes the label); `shows no dot on a now section`.
  - overview: `shows a chip for later and when-seen sections only`; `says to start with untagged sections when some sections can wait` (use `rxjs`); `says the whole lesson can wait when no concept section is now` (use `animations`) — Review Focus 1; `shows no line and no chips on a lesson where everything is now` (use `getting-started`) — Review Focus 2; `uses the Arabic labels on the Arabic site` — Review Focus 3.
- [ ] **Step 2: Run**, expect FAIL. **Step 3: Implement.** Dot: `h-1.5 w-1.5 rounded-full`, `later` uses the site's gold tone at reduced strength, `when-seen` a stone tone; chip: the same small pill style the overview already uses for meta text. **Step 4: Run** the unit suite, expect PASS.
- [ ] **Step 5: Commit** `feat(lessons): show section priorities in the tabs and the lesson overview`.

### Task 3: `SignalOrObservableComponent`

**Files:**
- Create: `src/app/shared/signal-or-observable.component.ts`
- Test: `src/app/shared/signal-or-observable.component.spec.ts`

**Interfaces:**
- Produces:
  ```ts
  export type StateTool = 'signal' | 'observable' | 'to-signal';
  export interface CopyPart { text: string; code?: boolean }          // so code names stay LTR inside Arabic
  export interface StateSituation { id: string; text: CopyPart[]; answer: StateTool; why: CopyPart[] }
  export interface SignalOrObservableCopy {
    title: string;
    boxes: { signal: CopyPart[]; observable: CopyPart[]; bridge: CopyPart[] };   // the decision picture
    caption: string;                                                             // for screen readers
    classifyTitle: string;
    choices: Record<StateTool, string>;                                          // button labels
    right: string; wrong: string;                                                // result words
    counter: string;                                                             // with {{right}} and {{total}}
  }
  ```
  `@Component({ selector: 'app-signal-or-observable' })` with `readonly copy = input.required<SignalOrObservableCopy>()` and `readonly situations = input.required<readonly StateSituation[]>()`. State: per situation the last pick and whether the first pick was right (a `signal<Record<string, { pick: StateTool; firstRight: boolean }>>`).
- [ ] **Step 1: Failing tests:** `draws the three boxes and the caption`; `marks a right pick and shows why`; `marks a wrong pick, lets the learner pick again, and shows why once right`; `counts only first picks as right the first time` (wrong then right on one situation, right on another → "1 of 2" style counter text) — Review Focus 4; `every choice is a button and the result is announced in a role=status element` — Review Focus 5; `keeps code parts in an LTR code element` — Review Focus 3.
- [ ] **Step 2: Run**, expect FAIL. **Step 3: Implement** (OnPush, the lesson card look used by `predict-output`). **Step 4: Run**, expect PASS.
- [ ] **Step 5: Commit** `feat(shared): the Signal or Observable picture and classify exercise`.

### Task 4: Put the map in the RxJS and Signals lessons, in English and Arabic

**Files:**
- Modify: `src/app/pages/rxjs/rxjs.component.ts` (end of the `observables` section, the block that starts at line ~43 and ends before `appLessonSection="operators"` at ~142) and `rxjs.component.ar.ts` (lines ~139–238)
- Modify: `src/app/pages/signals-playground/signals-playground.component.ts` (end of `interop`, lines ~254–279) and `.ar.ts` (lines ~410–450)
- Create: `src/app/shared/signal-or-observable.copy.ts` exporting `SIGNAL_OR_OBSERVABLE_EN` and `SIGNAL_OR_OBSERVABLE_AR` (`{ copy: SignalOrObservableCopy; situations: StateSituation[] }`), so both lessons share one copy per language.
- Test: extend `src/app/shared/signal-or-observable.component.spec.ts`

**Interfaces:** Consumes Task 3's types.

- [ ] **Step 1: Write the copy** in `signal-or-observable.copy.ts`: the six situations, answers and whys exactly as in the spec's table (situation 3 is the kitchen updates with retry), and the box texts from the spec's "Part 1"; Arabic versions in the lesson Arabic, with `code: true` parts for `signal`, `computed`, `debounceTime`, `switchMap`, `retry`, `HttpClient`, `toSignal`, `toObservable`.
- [ ] **Step 2: Test** `the English and Arabic copy have the same six situations with the same answers` (ids and answers equal; Arabic text contains Arabic letters).
- [ ] **Step 3:** Add `<app-signal-or-observable [copy]="..." [situations]="...">` to the four lesson files at the places above (English files use the EN copy, Arabic files the AR copy), and add the component to each file's `imports`.
- [ ] **Step 4: Run** the unit suite (this includes `arabic-content-gates.spec.ts`), the production build, and `npm run e2e`; all must pass.
- [ ] **Step 5: Commit** `feat(lessons): Signal or Observable in the RxJS and Signals lessons`.

### Task 5: Docs and whole-branch check

**Files:** Modify `docs/PLAN.md` (under "After the launch: the December 2026 roadmap", one bullet for Phase 10B, saying "on branch, not merged yet").

- [ ] **Step 1:** Add the bullet. **Step 2:** Run unit, build and e2e once more; paste `TOTAL: N SUCCESS`, the build result and the e2e pass/fail line. **Step 3: Commit** `docs: Phase 10B in the plan`.
