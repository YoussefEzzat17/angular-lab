# Phase 11A: "Fix the broken app" drills Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 12 optional drills, each a copy of the Task Board with one fault, that the learner fixes in the site's editor. A solved drill gives XP, follows the account, and adds one "what caused it?" question to Today's review a week later.

**Architecture:**
- Drill data lives in `src/app/drills/`: a light index (for the Dashboard, the list and the lesson link), the full drills (English), their Arabic copy and one review question each.
- `/drills/:id` reuses the editor, the preview, the checks and the hint ladder, with its own `WorkspaceService` per drill (the Capstone pattern), so the lesson project is never touched. The preview gains a drill mode.
- A root `DrillProgressService` keeps the solved ids, adds the review item and feeds XP. Solved ids sync through the existing progress merge (union), stored on the server in one JSONB column.

**Tech Stack:**
- Client: Angular 22 (standalone, signals, OnPush, Tailwind, Karma/Jasmine, Playwright e2e), Node 24 / npm 11.
- Server: Spring Boot, JdbcClient, Flyway, PostgreSQL, Testcontainers.

**Spec:** `docs/superpowers/specs/2026-12-29-phase-11a-debugging-drills-design.md` (approved by the owner on 29 Dec 2026; read it first, it holds every rule this plan implements, including the table of the 12 drills).

## Global Constraints

- **Branch:** `feat/phase-11a-drills` is checked out, with the spec committed. Never merge or push. Never commit `.impeccable/config.json`. Never `pkill -f "ng.js"`.
- **Commit trailer:** `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- **What drills never change:** lesson completion, the Journey, the exam, the certificate, the lesson project (`angular-lab:workspace:v1`), the editor runner (`public/editor/runner/`).
- **Ids:** every drill id matches `^drill-[a-z0-9-]{1,58}$` (client `DRILL_ID`, server `ProgressDtos.DRILL_ID`), which also fits the review id pattern `^[a-z0-9][a-z0-9-]{0,63}$`.
- **Numbers:** `XP.drill = 30`; the review item's first due is the solved day + 7, `level` 0; the `drill_solved` detail is the learner's Run count, capped at 99; at most 50 solved ids are sent or stored.
- **Error text:** a drill's `report.message` is exactly what this site's preview prints (Task 8 proves it). English only, shown `lang="en" dir="ltr"`.
- **Languages:** every learner-facing string exists in English and Arabic (formal MSA; code terms stay English, as in `arabic-tasks.ts`). Drill code, snippets and solutions are English only.
- **Analytics:** drill pages send only `drill_opened` and `drill_solved`, with the drill id as the topic id. None of the Build-it page's events.
- **Dates:** day keys from `dayKey` / `addDays` in `src/app/core/services/clock.ts`; today from the `CLOCK` token.
- **Commands:**
  - Unit: `npm test -- --watch=false --browsers=ChromeHeadlessNoSandbox`
  - Build: `npm run build -- --configuration production`
  - e2e: `npm run e2e`
  - Server: `cd server && ./mvnw -q test` (Docker is available for Testcontainers)

## Review Focus

1. **Edited after the last Run.** The checks pass on the new code, but the preview still shows the old run. The drill must not count as solved until the learner runs again. Test in Task 6.
2. **A drill question in Today's review.** The review page must show it (in English, and in Arabic after switching language), never retire it as "not in the quiz bank". Test in Task 4.
3. **"Reset progress".** Solved drills, their XP and their review items are gone from the browser (Task 3) and from the account (Task 5).
4. **Two devices.** A drill solved on each device: after the merge both are solved, XP counts each once, and no second review item appears. Tests in Tasks 3, 4 and 5.
5. **The Arabic site.** The drill page shows the Arabic copy, the error stays English and LTR, and the runner's `NG0950` hint line is not shown. Test in Task 6.

---

### Task 1: Drill model, index, spec and the first six drills

**Files:**
- Create: `src/app/drills/drill.ts`, `src/app/drills/drill-index.ts`, `src/app/drills/drills-data.ts`, `src/app/drills/drills.ar.ts`, `src/app/drills/drill-questions.ts`
- Test: `src/app/drills/drills-data.spec.ts`

**Interfaces (Produces):**
```ts
// drill.ts
export const DRILL_ID = /^drill-[a-z0-9-]{1,58}$/;
export type DrillReport =
  | { kind: 'error'; code: string; message: string; trigger?: { text: string; selector: string } } // the click that shows the error (drills 3, 10): what to tell the learner, and a CSS selector inside the preview for the e2e
  | { kind: 'behaviour'; text: string };
export interface Drill {
  id: string; topicId: TopicId; minutes: number; title: string; story: string; report: DrillReport;
  files: string[]; start: ProjectFiles; checks: TaskCheck[];
  lessonSection: string; nudge: string; hint: string; solution: ProjectFiles;
  cause: string; rule: string;
}
export interface DrillArabic { title: string; story: string; trigger?: string; behaviour?: string; checks: string[]; nudge: string; hint: string; cause: string; rule: string }
// drill-index.ts (no code, so the Dashboard and the lesson chunk stay light)
export interface DrillIndexEntry { id: string; topicId: TopicId; minutes: number; title: { en: string; ar: string } }
export const DRILL_INDEX: readonly DrillIndexEntry[];            // lesson order (TOPICS order of topicId)
export function drillsForTopic(topicId: TopicId): DrillIndexEntry[];
// drills-data.ts
export const DRILLS: readonly Drill[];                            // same ids and order as DRILL_INDEX
export function drillById(id: string): Drill | undefined;
// drills.ar.ts
export const ARABIC_DRILLS: Record<string, DrillArabic>;
// drill-questions.ts
export const DRILL_QUESTIONS: Record<string, { en: QuizQuestion; ar: QuizQuestion }>;
export function drillQuestion(id: string, lang: 'en' | 'ar'): QuizQuestion | undefined;
```
`TaskCheck` and `has`/`count` come from `src/app/workspace/task-kit.ts`; `ProjectFiles` and `STARTER_PROJECT` from `src/app/workspace/starters.ts`; `QuizQuestion` from `src/app/core/models/learning.models.ts`.

This task writes the six drills whose lessons come first: `drill-unknown-element` (`components`), `drill-typo-property` (`binding`), `drill-bad-track` (the lesson that teaches `@for`: find it in the lesson content), `drill-required-input` (`communication`), `drill-ngmodel-import` (`forms`), `drill-wrong-route` (`routing`). The faults, lessons and reports are in the spec's table.

- [ ] **Step 1: Write the failing spec** `drills-data.spec.ts`, looping over `DRILLS` like `src/app/workspace/topic-tasks.spec.ts`:
  - `DRILL_INDEX` and `DRILLS` have the same ids in the same order; that order follows `TOPICS`; ids are unique and match `DRILL_ID`; `minutes` is 5–10.
  - per drill:
    - `start` fails at least one check, and the project with `solution` applied passes every check;
    - `solution` only holds paths listed in `files`, and every path in `files` exists in `start`;
    - `report.kind === 'error'` ⇒ `report.message` contains `report.code`;
    - `ARABIC_DRILLS[id]` exists, has `checks.length === drill.checks.length`, has `behaviour` exactly when the report is a behaviour, and has `trigger` exactly when the report has one;
    - `drillQuestion(id, 'en')` and `drillQuestion(id, 'ar')` exist:
      - `type === 'single'`, the `id` equals the drill id, 3 choices with the same choice ids in both languages, `correct` is one of them;
      - `code` is set and is not a substring of any `start` or `solution` file (the question uses different code);
      - `sectionId === drill.lessonSection`.
  - `drillsForTopic('components')` returns the `drill-unknown-element` entry.

- [ ] **Step 2: Run** the unit command. **Expected:** FAIL (files missing).

- [ ] **Step 3: Write `drill.ts`, `drill-index.ts`, and the six drills** in `drills-data.ts`, `drills.ar.ts` and `drill-questions.ts`.
  - Each `start` is a small Task Board, built from `STARTER_PROJECT` plus the files the drill needs, with **exactly one** fault.
  - Checks: 2 or 3, read the code with `has` / `count`. At least one check targets the fix itself, so deleting the faulty line does not pass it.
  - `report.message`: the first line of what the preview prints. Write your best version now; Task 8 runs it and you correct it there.
  - `story`, `nudge`, `hint`, `cause` and `rule` follow the tone of `topic-tasks.ts`. The nudge is a question with no code.

- [ ] **Step 4: Run** the unit command. **Expected:** PASS.

- [ ] **Step 5: Commit.**
```bash
git add src/app/drills
git commit -m "feat(drills): the drill model and the first six drills"
```

### Task 2: The other six drills

**Files:**
- Modify: `src/app/drills/drill-index.ts`, `drills-data.ts`, `drills.ar.ts`, `drill-questions.ts`

**Interfaces:** Consumes everything Task 1 produces; produces no new names.

Drills: `drill-mutated-signal` (`signals`), `drill-leak` (`rxjs`), `drill-no-provider`, `drill-two-stores`, `drill-inject-outside` (all `di`), `drill-http-error` (`http`). Insert them at their lesson's place, so the index stays in `TOPICS` order.
- `drill-http-error` uses the same fake backend the `http` Build-it task uses (`src/app/workspace/topic-tasks-data.ts`).
- `drill-leak` makes the fault visible: a counter that grows by more than 1 per tick after the panel has been toggled.
- If a fault cannot show in the preview as the spec describes, swap it for another fault from the same lesson, keep 12 drills, and say so in the commit message.

- [ ] **Step 1: Run** the unit command. **Expected:** the Task 1 spec passes with 6 drills.
- [ ] **Step 2: Add the six drills** (the same rules as Task 1, Step 3).
- [ ] **Step 3: Add to `drills-data.spec.ts`:** `expect(DRILLS.length).toBe(12)`. **Run** the unit command. **Expected:** PASS.
- [ ] **Step 4: Commit.** `git commit -m "feat(drills): the other six drills"`

### Task 3: Solved drills, the review item and XP

**Files:**
- Create: `src/app/drills/drill-progress.service.ts`
- Modify: `src/app/core/review/review-schedule.ts`, `src/app/core/review/review.service.ts`, `src/app/core/services/gamification-rules.ts`, `src/app/core/services/gamification.service.ts`
- Test: `src/app/drills/drill-progress.service.spec.ts`, `src/app/core/review/review-schedule.spec.ts`, `src/app/core/services/gamification.service.spec.ts`

**Interfaces (Produces):**
```ts
// review-schedule.ts
export const DRILL_FIRST_REVIEW_DAYS = 7;
export function afterDrill(items: readonly ReviewItem[], questionId: string, topicId: TopicId, today: string, now: string): ReviewItem[];
// review.service.ts
addDrill(questionId: string, topicId: TopicId): void;
// gamification-rules.ts
export const XP = { section: 10, quizPass: 50, perfectBonus: 25, drill: 30 } as const;
// drill-progress.service.ts, key 'angular-lab:drills:v1', stored { solved: Record<id, dayKey>, runs: Record<id, number> }
@Injectable({ providedIn: 'root' }) export class DrillProgressService {
  readonly solved: Signal<readonly string[]>;     // ids, DRILL_INDEX order
  readonly solvedCount: Signal<number>;
  isSolved(id: string): boolean;
  runs(id: string): number;
  countRun(id: string): number;                   // +1, saved, returns the new count
  markSolved(id: string): boolean;                // true only the first time; also reviews.addDrill(id, topicId of the drill)
  adoptRemote(ids: readonly string[] | undefined): void; // union; never adds review items
  clearLocal(): void;
}
```

- [ ] **Step 1: Write failing tests.**
  - `afterDrill`:
    - adds `{questionId, topicId, level: 0, due: addDays(today, 7), updatedAt: now}`;
    - returns the items unchanged when that `questionId` is already there.
  - `DrillProgressService`, with `CLOCK` frozen:
    - `markSolved('drill-no-provider')` returns `true` and then `false`;
    - after it, `reviews.items()` holds one item for it with `due` 7 days later;
    - `countRun` counts 1, 2, 3 and survives a new service instance (storage);
    - `adoptRemote(['drill-leak', 'drill-no-provider'])` after a local `drill-no-provider` → `solvedCount() === 2`, `reviews.items().length === 1`;
    - unknown or malformed ids, in storage or from `adoptRemote`, are dropped;
    - after `progress.reset()` (the `removals` `'reset'` event, as `StudyPlanService` listens): `solvedCount() === 0` and storage is cleared.
  - Gamification: `xp()` with one passed quiz and 2 solved drills = `50 + 60` (plus the sections' XP the fixture has).
- [ ] **Step 2: Run** the unit command. **Expected:** FAIL.
- [ ] **Step 3: Implement.** `GamificationService.xp = computeXp(topics) + drills.solvedCount() * XP.drill`. No new badge.
- [ ] **Step 4: Run** the unit command. **Expected:** PASS.
- [ ] **Step 5: Commit.** `git commit -m "feat(drills): keep solved drills, add the review question and the XP"`

### Task 4: Sync and the review page

**Files:**
- Modify: `src/app/core/auth/progress-mapping.ts`, `src/app/core/auth/progress-sync.service.ts`, `src/app/pages/review/review-page.component.ts`
- Test: `progress-mapping.spec.ts`, `progress-sync.service.spec.ts`, `review-page.component.spec.ts` (next to each file)

**Interfaces:**
- Consumes `DrillProgressService` (Task 3), `drillQuestion` and `DRILL_ID` (Task 1).
- Produces:
  - `MergeRequest.drillsSolved: string[]`;
  - `Snapshot.drillsSolved?: string[]`;
  - `toMergeRequest(…, plan, drillsSolved: readonly string[] = [])` as the 7th argument;
  - `fromSnapshot(...)` returns `drillsSolved: string[]` (`[]` when missing).

- [ ] **Step 1: Write failing tests.**
  - Mapping:
    - ids that fail `DRILL_ID` are left out;
    - more than 50 → the first 50;
    - a snapshot without `drillsSolved` gives `[]`.
  - Sync service:
    - the upload contains `drills.solved()`;
    - after a merge, `adoptRemote` gets the server's list;
    - on sign-out with `inAccount`, `drills.clearLocal()` is called (mirror the study plan tests).
  - Review page:
    - a due item `{questionId: 'drill-no-provider', topicId: 'di'}` becomes a card with `drillQuestion('drill-no-provider', 'en')` and is **not** retired;
    - switching to Arabic shows the Arabic prompt;
    - answering right calls `reviews.answer('drill-no-provider', true)`.
- [ ] **Step 2: Run** the unit command. **Expected:** FAIL.
- [ ] **Step 3: Implement.**
  - The review page looks up ids starting with `drill-` with `drillQuestion(id, lang)` first, both in `ngOnInit` and in `translateCards`, with `bankVersion: 1`.
  - Other ids keep the quiz bank path.
- [ ] **Step 4: Run** the unit command. **Expected:** PASS.
- [ ] **Step 5: Commit.** `git commit -m "feat(sync): solved drills follow the account, and review shows drill questions"`

### Task 5: Server

**Files:**
- Create: `server/src/main/resources/db/migration/V14__drills.sql`
- Modify:
  - `server/src/main/java/com/angularlab/server/progress/ProgressDtos.java`, `ProgressService.java`
  - `server/src/main/java/com/angularlab/server/analytics/AnalyticsDtos.java`, `AnalyticsService.java`
  - `src/app/core/analytics/analytics.service.ts` (client type only)
- Test: `server/src/test/java/com/angularlab/server/ApiIntegrationTests.java`

**Interfaces (Produces):**
- `ProgressDtos.DRILL_ID = "drill-[a-z0-9-]{1,58}"`.
- `MergeRequest` gains the optional field `@Size(max = 50) List<@Pattern(regexp = DRILL_ID) String> drillsSolved`. Keep the existing secondary constructors compiling, passing `null`.
- `Snapshot` gains `List<String> drillsSolved`, which is never null (`[]`).
- Client `AnalyticsEventType` gains `'drill_opened' | 'drill_solved'`.

- [ ] **Step 1: Write failing integration tests:**
  - `drillsSolvedAreUnitedAcrossMerges`: merge `[a]`, then `[b]` → the snapshot holds both, sorted, without duplicates.
  - `badDrillIdIsRejected`: `["Drill X"]` → 400.
  - `resetClearsDrills`: after a reset the snapshot has `[]`.
  - `drillSolvedEventKeepsItsDetail`: post `{type: 'drill_solved', topicId: 'drill-leak', detail: '7'}`; the stored row has detail `'7'`.
- [ ] **Step 2: Run** `cd server && ./mvnw -q test`. **Expected:** FAIL.
- [ ] **Step 3: Implement.**
  - V14:
    - `ALTER TABLE users ADD COLUMN drills_solved JSONB;`
    - Re-create `analytics_events_type_check` with V13's full list plus `'drill_opened', 'drill_solved'`.
    - Comment the file like V13.
  - Merge: union with the stored array (distinct, sorted, at most 50).
  - `reset` sets `drills_solved = NULL`.
  - `AnalyticsDtos.TYPES`: add `|drill_opened|drill_solved`.
  - `AnalyticsService.DETAIL_TYPES`: add `"drill_solved"`.
- [ ] **Step 4: Run** the server tests and the client unit tests. **Expected:** PASS.
- [ ] **Step 5: Commit.** `git commit -m "feat(server): keep solved drills with the account, and two drill events"`

### Task 6: Preview drill mode, the solved rule and the drill page

**Files:**
- Create:
  - `src/app/drills/drill-rules.ts`
  - `src/app/drills/drill-page.component.ts` (the route: finds the drill, shows "not found")
  - `src/app/drills/drill-workspace.component.ts` (the editor, preview, ladder and boxes, with its own `WorkspaceService`)
- Modify:
  - `src/app/workspace/preview-pane.component.ts`
  - `src/app/workspace/workspace.en.ts`, `workspace.ar.ts` (new `drills` key)
  - `src/app/app.routes.ts`
- Test: `drill-rules.spec.ts`, `drill-workspace.component.spec.ts`, `drill-page.component.spec.ts`, `preview-pane.component.spec.ts`

**Interfaces (Produces):**
```ts
// drill-rules.ts
export interface SolveInput { checksPass: boolean; fresh: boolean; status: RunStatus; error: string | null; lines: readonly ConsoleLine[]; code: string | null }
export function drillSolved(input: SolveInput): boolean;
// true iff checksPass && fresh && status === 'ready' && (code === null || neither error nor any line's text contains code)
// fresh: the files of the last Run are the current files (the task page's `stale` turned around)
// preview-pane.component.ts
readonly drill = input(false);
export const RUNNER_HINT_LINES: readonly string[]; // the HINTS text of public/editor/runner/runner.html, word for word; a comment says to keep them in step
export function withoutRunnerHints(text: string): string; // drops lines equal to one of RUNNER_HINT_LINES
```

**How the page is built:**
- Route `drills/:id` sits next to `capstone` in `app.routes.ts`, with `title: 'Drill'` and `data: { savePrompt: false }`.
- `DrillPageComponent` reads `:id`, finds the drill with `drillById`, and renders `@for (d of current(); track d.id) { <app-drill-workspace [drill]="d" /> }`, where `current` holds 0 or 1 drill. The child is then created again for each drill.
- `DrillWorkspaceComponent` gets its own project: `providers: [WorkspaceService, { provide: WORKSPACE_CONFIG, useFactory: … }]`. The factory reads the drill from a `CURRENT_DRILL` token that the parent provides (a signal). The config is `{ storageKey: 'angular-lab:drill:' + id + ':v1', starter: drill.start }`.
- Everything else mirrors `task-page.component.ts`:
  - **Runs:** `run(byLearner)`. The automatic run on open passes `false` and is not counted; Runs the learner presses call `drills.countRun(id)`.
  - **Tracking freshness:** `lastRun` plus `fresh`.
  - **Checks:** the list.
  - **Hints:** `app-hint-ladder` with a local rung and guess. The rung is not stored. The lesson link is `['/learn', topicId, lessonSection]`.
  - **Solution:** shown after rung 3, with `app-solution-diff`.
  - **Start over:** `app-confirm-dialog`, then `workspace.reset()`.
- **Report section:** a `section` with a heading. An error report shows `<pre lang="en" dir="ltr" aria-label=… data-testid="drill-error">`; a behaviour report shows a paragraph. The `trigger.text` line appears when there is one, and the section carries `data-trigger-selector` with `trigger.selector` (Task 8's e2e reads both).
- **The solved rule:** an `effect` feeds `drillSolved` from the pane's public `status`, `error` and `lines` signals and the drill's code. The first time it is true:
  - `drills.markSolved(id)`;
  - `analytics.track('drill_solved', id, undefined, String(Math.min(drills.runs(id), 99)))`;
  - confetti and a toast, like the task page.
- **"What happened" box:** `role="status"`, `data-testid="drill-solved"`. It shows `cause`, `rule` and, for an error report, `explainError(report.message, lang)`'s means and look. One more line says the question comes back in review in a week. The box shows whenever `drills.isSolved(id)` is true.
- `analytics.track('drill_opened', id)` is sent once, in `afterNextRender`.
- **Arabic:** with the language set to Arabic, the strings come from `ARABIC_DRILLS[id]` (check labels by index). The error message stays English.

**Strings** (`workspace.en.ts` → `drills`; give `workspace.ar.ts` the same keys):

| key | English | Arabic |
|---|---|---|
| `drills.crumb` | `Drills` | `التمارين` |
| `drills.reportTitle` | `What went wrong` | `ما الذي حدث` |
| `drills.errorLabel` | `The error` | `الخطأ` |
| `drills.job` | `Find the cause and fix it, then press Run.` | `اعثر على السبب وأصلحه، ثم اضغط Run.` |
| `drills.startOver` | `Start over` | `ابدأ من جديد` |
| `drills.startOverTitle` | `Start this drill over?` | `أتبدأ هذا التمرين من جديد؟` |
| `drills.startOverBody` | `Your changes to this drill are replaced by the broken app.` | `ستُستبدل تعديلاتك في هذا التمرين بالتطبيق المعطّل.` |
| `drills.solvedTitle` | `What happened` | `ما الذي حدث` |
| `drills.ruleLabel` | `Remember:` | `تذكّر:` |
| `drills.reviewNote` | `A question about this fault comes back in Today's review in a week.` | `يعود سؤال عن هذا العطل في مراجعة اليوم بعد أسبوع.` |
| `drills.toastTitle` | `Drill solved` | `حُلّ التمرين` |
| `drills.toastBody` | `+30 XP` | `+30 XP` |
| `drills.notFound` | `This drill does not exist.` | `هذا التمرين غير موجود.` |
| `drills.allDrills` | `All drills` | `كل التمارين` |

- [ ] **Step 1: Write failing tests.**
  - `drillSolved`:
    - each condition on its own makes it false: `checksPass` false, `fresh` false, `status` `'running'` and `'error'`, the code in `error`, the code in a line;
    - another `NG` code or a `console.error` line without the code still gives true;
    - `code: null` ignores the lines.
  - `withoutRunnerHints(message + '\n' + RUNNER_HINT_LINES[0]) === message`.
  - Preview with `drill = true`:
    - no `[data-testid="error-help"]`;
    - the NG0950 hint line is not in the rendered console;
    - with `drill = false` both stay as they are today.
  - Drill page:
    - `/drills/nope` shows `drills.notFound`;
    - `/drills/drill-no-provider` creates its workspace under `angular-lab:drill:drill-no-provider:v1`, and the lesson workspace key is untouched;
    - in Arabic the title comes from `ARABIC_DRILLS` and the `<pre>` has `lang="en"`;
    - with a stubbed pane:
      - when all checks pass but the files changed after the last Run, `markSolved` is not called;
      - after a Run it is called once, and `drill_solved` is tracked with detail `'1'`;
    - the automatic run on open does not count.
- [ ] **Step 2: Run** the unit command. **Expected:** FAIL.
- [ ] **Step 3: Implement** as described above.
- [ ] **Step 4: Run** the unit command and the build. **Expected:** PASS. The build has no new warnings beyond the existing initial-bundle budget warning.
- [ ] **Step 5: Commit.** `git commit -m "feat(drills): the drill page and the preview's drill mode"`

### Task 7: The drills list, the Dashboard card and the lesson link

**Files:**
- Create: `src/app/drills/drills-list.component.ts`, `src/app/drills/drills-card.component.ts`
- Modify:
  - `src/app/app.routes.ts` (`drills` → list, `title: 'Drills'`)
  - `src/app/pages/dashboard/dashboard.component.ts` (the card goes right after the review card block)
  - `src/app/learn/player/lesson-player.component.ts` (a second link in the `build-bridge` aside)
  - `src/app/pages/progress.en.ts` / `progress.ar.ts` (`drills` key)
  - `src/app/learn/player/lesson.en.ts` / `lesson.ar.ts` (`player.drillLink`)
- Test: `drills-list.component.spec.ts`, `drills-card.component.spec.ts`, `lesson-player.component.spec.ts`, `dashboard.component.spec.ts`

**Interfaces:**
- Consumes `DRILL_INDEX`, `drillsForTopic` (Task 1), `DrillProgressService` (Task 3), and topic status from `ProgressService`.
- Produces `export function suggestedDrill(index: readonly DrillIndexEntry[], solved: readonly string[], completed: ReadonlySet<TopicId>): DrillIndexEntry | null`, in `drills-card.component.ts`. It returns the first unsolved drill whose lesson is completed; otherwise the first unsolved drill; `null` when all are solved.

**Rules:**
- **List:** one row per drill. Each row has a real link to `/drills/<id>`, the title in the current language, the lesson title, ✓ plus a visually hidden "Solved" when solved, and `{{minutes}} min`. When the lesson is not completed, the row adds `progress.drills.bestAfter`.
- **Card:** a `section` with a heading. It is hidden when `suggestedDrill` is `null`.
- **Lesson link:** shown only when `drillsForTopic(topicId)` is not empty. It goes to the first unsolved drill of that lesson, or to the first one when all are solved.

**Strings:**

| key | English | Arabic |
|---|---|---|
| `progress.drills.title` | `Fix a broken app` | `أصلح تطبيقًا معطّلًا` |
| `progress.drills.lead` | `Short drills: read the error, find the cause, fix it.` | `تمارين قصيرة: اقرأ الخطأ، واعثر على السبب، وأصلحه.` |
| `progress.drills.count` | `{{done}} of {{total}} solved` | `حُلّ {{done}} من {{total}}` |
| `progress.drills.next` | `Next drill` | `التمرين التالي` |
| `progress.drills.bestAfter` | `Best after the {{lesson}} lesson` | `الأفضل بعد درس {{lesson}}` |
| `progress.drills.minutes` | `{{minutes}} min` | `{{minutes}} دقائق` |
| `progress.drills.solved` | `Solved` | `محلول` |
| `progress.drills.seeAll` | `All drills` | `كل التمارين` |
| `lesson.player.drillLink` | `Try a drill: fix a broken app` | `جرّب تمرينًا: أصلح تطبيقًا معطّلًا` |

- [ ] **Step 1: Write failing tests.**
  - `suggestedDrill`: all three branches.
  - List: 12 links; the ✓ on a solved one; `bestAfter` on a drill whose lesson is not completed.
  - Card: hidden when all are solved; it shows `1 of 12 solved` with one solved.
  - Lesson player: the `di` lesson shows the drill link to `/drills/drill-no-provider`; `pipes` shows none.
  - Dashboard: the card renders.
- [ ] **Step 2: Run** the unit command. **Expected:** FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the unit command. **Expected:** PASS.
- [ ] **Step 5: Commit.** `git commit -m "feat(drills): the drills list, the Dashboard card and the lesson link"`

### Task 8: Prove each drill in the real preview, then the docs

**Files:**
- Create: `e2e/drills.e2e.mjs` (node:test + playwright-core against the production build, exactly like `e2e/smoke.e2e.mjs`: same server helper, same Chrome launch)
- Modify: `src/app/drills/drills-data.ts` (correct any `report.message` the test proves wrong), `docs/PLAN.md`

The e2e cannot import the TypeScript drill data, so it reads what the pages render (Task 6 puts it there): the drill links on `/drills`, the `<pre data-testid="drill-error">` text, and the `data-trigger-selector` attribute on the report section.

- [ ] **Step 1: Write the e2e.**
  - Open `/drills` and collect the 12 `/drills/<id>` links.
  - For each drill page that has `[data-testid="drill-error"]`:
    - wait for the preview to finish;
    - if the report section has `data-trigger-selector`, click that selector inside the preview frame (`frameLocator('[data-testid="preview-frame"] iframe')`);
    - assert that `[data-testid="preview-console"]` or `[data-testid="preview-error"]` contains the `drill-error` text.
  - For `drill-no-provider`:
    - type the fix into the editor, the way `smoke.e2e.mjs` edits it;
    - press Run;
    - expect `[data-testid="drill-solved"]`, and the `/drills` row showing it solved.
- [ ] **Step 2: Run** `npm run build` then `npm run e2e`. Where a message differs, copy the exact text the preview printed into `report.message` (and into the review question if it quotes it), then run again. **Expected:** all e2e pass, the old 17 included.
- [ ] **Step 3: Run** the unit command, the build and the server tests one last time. **Expected:** PASS.
- [ ] **Step 4: Add a `docs/PLAN.md` bullet after the Phase 10D one:** "**Phase 11A, debugging drills (29 Dec, on branch `feat/phase-11a-drills`, not merged yet):**", then two or three sentences on what shipped, in the style of the 10D bullet.
- [ ] **Step 5: Commit.** `git commit -m "test(drills): every drill's error is what the preview prints; docs"`
