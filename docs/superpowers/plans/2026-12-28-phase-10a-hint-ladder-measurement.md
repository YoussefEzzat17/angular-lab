# Phase 10A: hint ladder and first-week measurement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every Build it task gets a 4-rung hint ladder (lesson link, optional guess, guiding question, current hint, then the solution), and the site records where learners get stuck and shows it, with a first-week number, on `/admin`.

**Architecture:** Content (`lessonSection`, `nudge`) lives on the existing task data. A small `HintLadderService` keeps the rung reached and the guess per task in browser storage; a presentational `HintLadderComponent` draws the ladder inside the task page. Five new analytics events carry an optional `detail`; the server stores it in a new column, and `AnalyticsService.summary` replaces the retention block with a first-week block and adds two lists the admin page shows.

**Tech Stack:** Angular 22 (standalone, signals, OnPush, Tailwind, Karma/Jasmine), Spring Boot + JdbcClient + Flyway + PostgreSQL (Testcontainers tests), Node 24 / npm 11.

**Spec:** `docs/superpowers/specs/2026-12-28-phase-10a-hint-ladder-measurement-design.md`

## Global Constraints

- Branch `feat/phase-10a-hint-ladder` (already created from `main`, the spec is its first commit). Never merge or push: the owner merges after "Merge and push".
- Commit trailer on every commit: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- Angular: standalone components, `ChangeDetectionStrategy.OnPush`, signals, `inject()`, the site's existing Tailwind classes. No new npm dependency.
- Every new UI string in English and Arabic (`workspace.en.ts`/`workspace.ar.ts`, `admin.en.ts`/`admin.ar.ts`), keeping the `Translations` key parity the existing specs enforce. Arabic task text is formal MSA like the rest of `arabic-tasks.ts`.
- Never send to the server: the guess text, file contents, or anything the learner typed.
- Counts on `/admin` are distinct `person` (the `EVENTS` CTE in `AnalyticsService`), never raw event counts.
- `nudge` is a question, never code, never the answer.
- Storage key for the ladder: `angular-lab:hint-ladder:v1`, read and written only through `readStored`/`writeStored` (`src/app/core/services/safe-storage.ts`).
- Commands: unit `npm test -- --watch=false --browsers=ChromeHeadlessNoSandbox`; build `npm run build -- --configuration production`; e2e `npm run e2e` (after a build); server `cd server && ./mvnw -q test` (needs Docker, which is running).

## Review Focus

1. **Arabic UI on a task whose prose is pinned to English** (`pinEnglish()`): the ladder must show the English `nudge` and English labels for rungs, like the hint does today. Test in Task 5.
2. **A task already finished** (`BuildProgressService.isBuilt`): the solution must be unlocked at once, with no rung opened. Test in Task 4.
3. **Browser storage that throws or is empty** (private window): the ladder still works for the page's life and never throws. Test in Task 4.
4. **The admin page against an older API** (Render may deploy after Vercel): missing `firstWeek`, `failingChecks` or `help` shows a dash or an empty note, never an error. Test in Task 8.
5. **A failing check whose index no longer exists** in the task data (tasks edited after the event was recorded): the admin list skips the label lookup gracefully (shows `#<index>`), never throws. Test in Task 8.

---

### Task 1: Ladder fields on the task model, and the completeness test

**Files:**
- Modify: `src/app/workspace/task-kit.ts` (interface `TopicTask`, around lines 10–27)
- Modify: `src/app/workspace/arabic-tasks.ts` (interface `ArabicTaskCopy`, lines 7–13)
- Test: `src/app/workspace/topic-tasks.spec.ts`

**Interfaces:**
- Produces: `TopicTask.lessonSection: string` and `TopicTask.nudge: string` (both required); `ArabicTaskCopy.nudge: string` (required).

- [ ] **Step 1: Write the failing tests** in `topic-tasks.spec.ts`, one `it` per task (loop over `TASK_TOPIC_IDS`), so later content tasks turn them green group by group:

```ts
describe('hint ladder content', () => {
  for (const id of TASK_TOPIC_IDS) {
    it(`${id}: points at a real section of its lesson and asks a guiding question in both languages`, () => {
      const task = taskFor(id)!;
      const sections = TOPICS.find((t) => t.id === id)!.sections.map((s) => s.id);
      expect(sections).toContain(task.lessonSection);
      expect(task.nudge.trim().length).toBeGreaterThan(10);
      expect(task.nudge).not.toMatch(/[{};=]|=>/);           // a question, not code
      expect(task.nudge.trim().endsWith('?')).toBeTrue();
      const ar = ARABIC_TASKS[id]!;
      expect(ar.nudge.trim().length).toBeGreaterThan(10);
      expect(ar.nudge).not.toMatch(/[{};=]|=>/);
      expect(/[?؟]$/.test(ar.nudge.trim())).toBeTrue();
    });
  }
});
```

- [ ] **Step 2: Run, expect FAIL** (TypeScript errors on the missing fields, then 38 failing `it`s once the fields exist).
- [ ] **Step 3: Add the fields** to both interfaces with a one-line doc comment each (`lessonSection`: "A section id of this task's lesson: rung 1 of the hint ladder links to it."; `nudge`: "Rung 2 of the hint ladder: a question that points at the idea the first check needs. Never code."). Declare them **optional** (`?:`) for now so the project keeps compiling while Tasks 2–3 fill the values; the spec above is what enforces them. Task 3 makes them required. In the spec, read them with `!`/`?? ''` so it compiles.
- [ ] **Step 4: Commit** `feat(workspace): lessonSection and nudge on Build it tasks, with a completeness test`.

### Task 2: Ladder content, part 1 (`topic-tasks.ts`, `topic-tasks-data.ts`, `topic-tasks-nav.ts`)

**Files:**
- Modify: `src/app/workspace/topic-tasks.ts`, `src/app/workspace/topic-tasks-data.ts`, `src/app/workspace/topic-tasks-nav.ts`
- Modify: `src/app/workspace/arabic-tasks.ts` (the same topics)

**Interfaces:** Consumes Task 1's fields.

- [ ] **Step 1:** For each task in these three files, read its `intro`, `checks` and `hint`, and the topic's `sections` in `src/app/core/data/topics.ts`; set `lessonSection` to the section that teaches what the **first** check needs, and write `nudge` (English) and the Arabic `nudge` in `ARABIC_TASKS`. Example of the expected level (getting-started): `lessonSection: 'first-change'`, `nudge: 'Where does the template read the words it shows, and how would it read a new property?'`, Arabic: `'من أين يقرأ القالب النص الذي يعرضه، وكيف سيقرأ خاصية جديدة؟'`.
- [ ] **Step 2: Run** `npm test -- --watch=false --browsers=ChromeHeadlessNoSandbox --include=src/app/workspace/topic-tasks.spec.ts`; expected: the `hint ladder content` tests for these topics pass, the rest still fail.
- [ ] **Step 3: Commit** `feat(workspace): hint ladder content for the fundamentals, data and navigation tasks`.

### Task 3: Ladder content, part 2 (`topic-tasks-advanced.ts`, `topic-tasks-performance.ts`, `topic-tasks-quality.ts`)

Same as Task 2 for the remaining files and their Arabic copies.

- [ ] **Step 1:** Fill `lessonSection`, `nudge` and Arabic `nudge` for every task in the three files.
- [ ] **Step 2:** Make `lessonSection`, `nudge` (on `TopicTask`) and `nudge` (on `ArabicTaskCopy`) required (drop the `?`); the compiler now proves no task was missed.
- [ ] **Step 3: Run** the whole unit suite; expected: all 38 `hint ladder content` tests pass and nothing else breaks.
- [ ] **Step 4: Commit** `feat(workspace): hint ladder content for the advanced, performance and quality tasks`.

### Task 4: `HintLadderService`

**Files:**
- Create: `src/app/workspace/hint-ladder.service.ts`
- Test: `src/app/workspace/hint-ladder.service.spec.ts`

**Interfaces:**
- Consumes: `BuildProgressService.isBuilt(topicId: TopicId): boolean`; `readStored`, `writeStored`.
- Produces (`@Injectable({ providedIn: 'root' })`):
  - `rung(topicId: TopicId): number` — 0 (nothing opened) to 3.
  - `openNext(topicId: TopicId): number` — opens the next rung (max 3), saves, returns the new rung; returns the same number when already at 3.
  - `guess(topicId: TopicId): string`
  - `setGuess(topicId: TopicId, text: string): void` — stores at most 500 characters.
  - `solutionUnlocked(topicId: TopicId): boolean` — `rung >= 3 || isBuilt(topicId)`.
  - State is a `signal<Record<string, { rung: number; guess: string }>>` so the methods are reactive when read in a template or `computed`.

- [ ] **Step 1: Write failing tests**:
  - `starts every task at rung 0 with an empty guess and a locked solution`
  - `opens rungs one at a time up to 3 and unlocks the solution at 3` (`openNext` returns 1, 2, 3, 3)
  - `keeps each task's rung and guess apart` (signals vs di)
  - `remembers the rung and the guess after a reload` (new `TestBed` instance reads `angular-lab:hint-ladder:v1`)
  - `unlocks the solution of a task already built, with no rung opened` (stub `BuildProgressService.isBuilt` → true) — Review Focus 2
  - `ignores a stored value that is not an object of known tasks, and works when storage throws` (pre-seed garbage; spy `localStorage.setItem` to throw; `openNext` still returns 1) — Review Focus 3
  - `cuts a guess to 500 characters`
- [ ] **Step 2: Run** the spec; expect FAIL (no service).
- [ ] **Step 3: Implement** the service; drop stored entries whose key is not a task (`hasTask`) and clamp `rung` to 0–3.
- [ ] **Step 4: Run**; expect PASS.
- [ ] **Step 5: Commit** `feat(workspace): HintLadderService keeps the rung and the guess per task`.

### Task 5: `HintLadderComponent` and the task page

**Files:**
- Create: `src/app/workspace/hint-ladder.component.ts`
- Test: `src/app/workspace/hint-ladder.component.spec.ts`
- Modify: `src/app/workspace/task-page.component.ts` (hint button and panel, lines ~107–125; solution and compare buttons; `toggleSolution`, `toggleCompare`, lines ~240–254)
- Modify: `src/app/workspace/workspace.en.ts`, `src/app/workspace/workspace.ar.ts`

**Interfaces:**
- Consumes: Task 4's service; Task 1's fields.
- Produces: `<app-hint-ladder>` with inputs `rung: number`, `lessonLink: readonly unknown[]` (router commands), `lessonTitle: string`, `nudge: string`, `hint: string`, `startWith: string | null`, `guess: string`, `english: boolean`; outputs `next: void`, `guessChange: string`.
- New i18n keys (English values; Arabic in the same structure): `ladder.title: 'Need help?'`, `ladder.next: 'Next hint'`, `ladder.lesson: 'Back to the lesson: {{title}}'`, `ladder.guessLabel: 'What do you think is wrong? (optional)'`, `ladder.guessNote: 'Only you see this.'`, `ladder.step: 'Hint {{n}} of 3'`, `ladder.solutionLocked: 'Open hint 3 first'`.

- [ ] **Step 1: Write failing component tests** (`hint-ladder.component.spec.ts`):
  - `at rung 0 shows only the title and a Next hint button`
  - `at rung 1 shows the lesson link and the guess box, not the question` (link `routerLink` equals the input)
  - `at rung 2 shows the question; at rung 3 the Start with line and the current hint`
  - `emits next on the button and guessChange as the learner types`
  - `has no Next hint button at rung 3`
  - `uses English labels and lang/dir when english is true` — Review Focus 1
- [ ] **Step 2: Run**; expect FAIL.
- [ ] **Step 3: Implement** `HintLadderComponent` (OnPush, signal inputs, the same panel classes as today's hint panel: `rounded-xl border border-stone-800 bg-stone-950 p-3 text-sm text-stone-300`). Order top to bottom: rung 1 link, guess box (`<textarea>` with a visible `<label>`, 3 rows), rung 2 question, rung 3 "Start with" line plus hint.
- [ ] **Step 4: Wire the task page:**
  - Replace the hint panel body with `<app-hint-ladder>`; `nudge` from `arabicCopy()?.nudge ?? task()?.nudge`, English when `pinEnglish()`; `lessonLink = ['/learn', topicId(), task().lessonSection]`; `lessonTitle` from the topic's section title (through the existing `topicText` pipe for Arabic).
  - `(next)` → `ladder.openNext(id)` and, when the returned rung is higher than before, `analytics.track('hint_step', id, undefined, String(rung))` (Task 6's signature).
  - When rung 2 is opened and `ladder.guess(id).trim()` is not empty, also `analytics.track('guess_written', id)`.
  - Solution and Compare buttons: `[disabled]` is not used; when `!ladder.solutionUnlocked(id)` the click does nothing, the button gets `aria-disabled="true"` and `opacity-60`, and a line under the buttons shows `ladder.solutionLocked` (`data-testid="solution-locked"`).
  - First time the solution is shown on this page load: `analytics.track('solution_revealed', id)`; each time Compare is turned on: `analytics.track('compare_used', id)`.
- [ ] **Step 5: Run** the whole unit suite and `npm run build -- --configuration production`; expect PASS. Then run `npm run e2e`; if a smoke test pressed "Show the solution" on a locked task, update it to open three hints first.
- [ ] **Step 6: Commit** `feat(workspace): a four-rung hint ladder on every Build it task`.

### Task 6: Analytics client: new events, `detail`, `check_failed`

**Files:**
- Modify: `src/app/core/analytics/analytics.service.ts`
- Modify: `src/app/workspace/task-page.component.ts` (`run()`, lines ~297–305)
- Test: `src/app/core/analytics/analytics.service.spec.ts`

**Interfaces:**
- Produces:
  - `AnalyticsEventType` adds `'hint_step' | 'guess_written' | 'solution_revealed' | 'compare_used' | 'check_failed'`.
  - `AnalyticsEvent.detail?: string`.
  - `track(type, topicId: string, sectionId?: string, detail?: string): void` — adds `detail` to the event only when given.
  - `checkFailed(topicId: string, checkIndex: number): void` — sends `check_failed` with `detail: String(checkIndex)` once per `topicId#index` per page load (its own `Set`, like `editorRun`).

- [ ] **Step 1: Write failing tests:** `sends hint_step with its rung as detail`; `sends check_failed once per check and lesson however often Run is pressed` (call 3× for `('signals', 1)`, 1× for `('signals', 2)`, expect two events with details `'1'` and `'2'`); `never puts a detail on an event that was not given one`.
- [ ] **Step 2: Run**; expect FAIL. **Step 3: Implement.**
- [ ] **Step 4:** In `TaskPageComponent.run(byLearner)`, only when `byLearner` is true, after `pane.run(...)`: if `nextIndex() >= 0`, call `analytics.checkFailed(topicId(), nextIndex())`. (The automatic run on opening never sends it.)
- [ ] **Step 5: Run** unit suite; expect PASS. **Step 6: Commit** `feat(analytics): hint, solution, compare and failing-check events`.

### Task 7: Server: store `detail`, the new types, first week, failing checks, help per task

**Files:**
- Create: `server/src/main/resources/db/migration/V12__analytics_detail.sql`
- Modify: `server/src/main/java/com/angularlab/server/analytics/AnalyticsDtos.java`, `AnalyticsService.java`
- Test: `server/src/test/java/com/angularlab/server/ApiIntegrationTests.java` (replace `aLearnerCountsAsReturnedOnlyWhenTheyCameBackOnAnotherDayWithinAWeek` and the `retention(...)` helper, lines ~561–584)

**Interfaces:**
- `V12`: `ALTER TABLE analytics_events ADD COLUMN detail TEXT;` and the type check constraint rebuilt as in `V7__exam.sql` lines 62–65 with the five new types added.
- `AnalyticsDtos.TYPES` gains `|hint_step|guess_written|solution_revealed|compare_used|check_failed`.
- `EventDto` gains `@Pattern(regexp = "[0-9]{1,2}") String detail` (last component).
- `record(...)`: inserts `detail` only for `hint_step` and `check_failed`, otherwise `null`.
- `EVENTS` CTE selects `e.detail` too.
- Records (replacing `Retention`):
  - `public record FirstWeek(long cohort, long active)` — doc comment with the spec's definition.
  - `public record CheckStats(String topicId, int checkIndex, long people)`
  - `public record HelpStats(String topicId, long firstHint, long thirdHint, long solution, long guesses)`
- `Summary`: the `Retention retention` component becomes `FirstWeek firstWeek`, and `List<CheckStats> failingChecks, List<HelpStats> help` are added after it.
- Queries (all through `EVENTS`, `:d` = days):
  - `firstWeek`: firsts = `person`, `date_trunc('day', min(created_at) AT TIME ZONE 'UTC')` over `type = 'section_completed'`, `HAVING min(created_at) < now() - interval '7 days'`; active = count of firsts with `count(DISTINCT date_trunc('day', created_at AT TIME ZONE 'UTC')) >= 3` among that person's events (any type, `visit` included) with UTC time in `[first_day, first_day + 7 days)`.
  - `failingChecks`: `type = 'check_failed'`, group by `topic_id, detail`, `count(DISTINCT person)`, order desc then `topic_id, detail`, limit 10; `checkIndex` = `detail::int`.
  - `help`: per `topic_id`, `count(DISTINCT person) FILTER (...)` for `hint_step` detail `'1'`, `hint_step` detail `'3'`, `solution_revealed`, `guess_written`; only topics with any of those; order by solution desc, then `topic_id`; limit 10.

- [ ] **Step 1: Write failing integration tests:**
  - `aLearnerIsActiveInTheFirstWeekOnlyWithThreeDaysOutOfSeven` — person A: `section_completed` 12 days ago, `visit` 11 and 10 days ago → active; person B: `section_completed` 15 days ago, one more event 14 days ago, one 3 days ago → cohort only; person C: `section_completed` 3 days ago → not in cohort. Expect cohort +2, active +1 (read `$.firstWeek.cohort` / `$.firstWeek.active` with `days=30`).
  - `theChecksThatFailMostCountPeopleNotPresses` — one person sends `check_failed` detail `"0"` for `signals` three times, a second person once → `{topicId: signals, checkIndex: 0, people: 2}` present.
  - `helpPerTaskCountsHintsSolutionsAndGuesses` — post a batch with `hint_step` `"1"` and `"3"`, `guess_written`, `solution_revealed` for `di` → the `di` row has 1 in each.
  - `aDetailThatIsNotASmallNumberIsRefused` — `detail: "abc"` → 400.
- [ ] **Step 2: Run** `cd server && ./mvnw -q test -Dtest=ApiIntegrationTests`; expect FAIL.
- [ ] **Step 3: Implement** the migration, DTOs and queries.
- [ ] **Step 4: Run** the full server suite `cd server && ./mvnw -q test`; expect PASS.
- [ ] **Step 5: Commit** `feat(server): store event details; first week, failing checks and help per task on the admin API`.

### Task 8: The admin page

**Files:**
- Modify: `src/app/pages/admin/admin-funnel.ts` (`AnalyticsSummary`, lines ~34–56)
- Modify: `src/app/pages/admin/admin.component.ts` (`outcomes`, lines ~391–410; template: two new sections in the same card style as `examQuestions`)
- Modify: `src/app/pages/admin/admin.en.ts`, `admin.ar.ts`
- Test: `src/app/pages/admin/admin.component.spec.ts`

**Interfaces:**
- `AnalyticsSummary`: remove `retention`; add `firstWeek?: { cohort: number; active: number }`, `failingChecks?: { topicId: string; checkIndex: number; people: number }[]`, `help?: { topicId: string; firstHint: number; thirdHint: number; solution: number; guesses: number }[]`.
- i18n: `outcome.returned*` keys become `outcome.firstWeek: 'Active 3 of their first 7 days'`, `outcome.firstWeekNote: '{{active}} of {{cohort}} learners who finished their first section 7 or more days ago'`, `outcome.firstWeekTooSoon: 'Needs learners who finished their first section 7 or more days ago. Pick a longer period.'`; new `checks.title: 'Checks that fail most'`, `checks.sub: 'People whose first failing check after pressing Run was this one.'`, `checks.empty: 'No failing checks recorded in this period.'`, `help.title: 'Help used per task'`, `help.cols: { firstHint: 'Hint 1', thirdHint: 'Hint 3', solution: 'Solution', guesses: 'Guesses' }`, `help.empty: 'No hints opened in this period.'`. Arabic in the same structure.
- Check labels: look up `taskFor(topicId)?.checks[checkIndex]?.label` (Arabic: `ARABIC_TASKS[topicId]?.checks[checkIndex]`), falling back to `#<index + 1>`; lesson names through the existing topic title lookup the page already uses for funnels.

- [ ] **Step 1: Update and add tests:** change `SUMMARY` in the spec to `firstWeek: { cohort: 8, active: 2 }` plus sample `failingChecks` and `help`; rename the retention tests to `shows how many learners were active 3 of their first 7 days and the exam pass rate` and `says a week is too short to judge the first week…`; add `lists the checks that fail most with their labels and the help used per task`; add `shows dashes and empty notes when the API has no first week, checks or help yet` (Review Focus 4); add `shows #n for a check index the task no longer has` (Review Focus 5).
- [ ] **Step 2: Run**; expect FAIL. **Step 3: Implement.** **Step 4: Run** the full unit suite and the build; expect PASS.
- [ ] **Step 5: Commit** `feat(admin): first week, the checks that fail most and the help used per task`.

### Task 9: Docs and the whole branch check

**Files:**
- Modify: `docs/PLAN.md` (under "After the launch: the December 2026 roadmap", add one bullet for Phase 10A: what shipped, and "first-week baseline: to be written here after 4 weeks of data").

- [ ] **Step 1:** Add the bullet.
- [ ] **Step 2: Run everything:** unit suite, production build, e2e, `cd server && ./mvnw -q test`. All must pass; paste the summary lines (`TOTAL: N SUCCESS`, the e2e `pass/fail` lines, Maven `BUILD SUCCESS`).
- [ ] **Step 3: Commit** `docs: Phase 10A in the plan`.
