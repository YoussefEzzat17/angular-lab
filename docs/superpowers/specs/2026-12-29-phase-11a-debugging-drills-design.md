# Phase 11, part A: "Fix the broken app" drills: design

Phase 11 of the 2027 roadmap (`/Users/test/Desktop/Backend Learning/reports/Angular Lab distinctive roadmap 2027.md`, item A1). Order agreed with the owner on 29 Dec 2026: drills (A1) first, then the `/errors/<code>` pages (F3), then search-friendly Arabic titles (R3), then the community (R1).

## Intent

Learners do not quit on the concept; they quit on the moment an error shows up far from its cause, in English, with nobody to ask. The site teaches how to write each feature but never lets the learner practise finding a fault. A drill is a short exercise (5 to 10 minutes): a copy of the Task Board with exactly one fault, a report of what went wrong (an error or a behaviour), and the job "read it, find the cause, fix it". No competitor found by the research offers this for Angular. The `/errors` pages (F3) will later link to these drills.

## Decisions taken with the owner (29 Dec 2026)

| Decision | Choice |
|---|---|
| Where a drill sits in the path | **(a) Optional.** A solved drill gives XP. It never changes lesson completion, the Journey, the exam or the certificate. |
| How drills come back in "Today's review" | **(a) One question about the cause**, with *different code* from the drill (same fault), so it tests understanding, not memory of the fix. It follows the quiz intervals. |
| How it is built | **A page per drill in its own copy of the app**, like the Capstone (own `WORKSPACE_CONFIG` storage key), so the learner's lesson project is never touched. |

## What the learner sees

### `/drills` (the list) and the Dashboard

- `/drills`: the 12 drills in lesson order, each row with its title, its lesson ("After: Dependency Injection"), about how long it takes, and ✓ when solved. Nothing is locked: a drill whose lesson is not completed shows "Best after the X lesson" but opens. *(My call: matches "optional" and the site's no-locks rule.)*
- Dashboard: a "Fix a broken app" card: "3 of 12 solved" and one suggested drill (the first unsolved drill whose lesson is completed; if none, the first unsolved one). Hidden when all 12 are solved.
- End of a lesson that has a drill: one link "Try a drill: fix a broken app" next to where the lesson already points to its Build-it task.

### `/drills/<id>` (one drill)

Layout follows the Build-it task page (`task-page.component.ts`): the brief on top, the editor and the preview below.

1. **The report** (top): a one-line story ("A teammate says: the board shows nothing and the console has this:") and then either
   - the error exactly as **this editor** shows it (copied from a real run in the site's preview), or
   - the behaviour, for faults with no message ("Pressing Add does not add a row.").
2. **The editor and the preview**, the drill's files in tabs, Run as usual.
3. **The hint ladder** (the existing `hint-ladder` component): rung 1 links to the lesson section, rung 2 a question that points at the idea, rung 3 the hint, then the solution diff. Same rules as Build-it.
4. **The checks** (the existing `TaskCheck` list).
5. **Start over**: puts the broken files back (asks first, the existing `confirm-dialog`).
6. **Solved**: a short "What happened" box: the cause in two lines and the rule to remember, plus a line that the question will come back in review in a week.

**The error explainer under the preview is turned off in a drill** (it would name the cause and give the answer away); its text for that code is shown inside "What happened" after the drill is solved. For the same reason the preview pane, in drill mode, **drops the extra hint line the runner adds to `NG0950`** (`HINTS` in `runner.html`, the only code it covers today); Angular's own message stays word for word, and the runner itself is not changed. *(My calls.)*

### When is a drill solved

*(My calls, settled after the builder check.)* The preview does not report a clean app: the runner sends `done` once the entry module is imported, before bootstrap ends, and the starter's `main.ts` catches bootstrap failures with `console.error`. So the rule is:

- **every check passes** on the current files, **and**
- the latest Run **compiled and started** (the preview is not in its error state, so no compile error), **and**
- for the six error drills, **the drill's own error code** (`NG0201`, `NG0203`, `NG0304`, `NG0950`, `NG0303`, `NG04002`) **has not appeared in that run's console**. Other console errors do not block: `catchError(err => { console.error(err); … })` is a valid fix for drill 12.

It is evaluated whenever the checks or the preview's state change, and the drill is marked solved the first time all three hold. The checks carry the proof; the console rule is a safety net. For the behaviour drills the checks alone decide. Drills 3 and 10 only show their error after a click, so their report says which click shows it. Solved stays solved, like a Build-it ✓, even if the learner edits again. Opening the solution diff does not stop it counting (same as Build-it).

## The 12 drills

Each one is verified in **this site's preview** before it ships. The preview runs the code with `ts.transpileModule` and the JIT compiler (`public/editor/runner/runner.html`): there is **no type checking and no template compile step**, so some faults look different here than under `ng serve` (noted below). Messages in the drill text are copied from a real run, never written from memory.

| # | id | Lesson | The fault | What the learner meets in this editor |
|---|---|---|---|---|
| 1 | `drill-no-provider` | `di` | `TaskStore` has `@Injectable()` with no `providedIn` and no provider | `NG0201` No provider found |
| 2 | `drill-two-stores` | `di` | `TaskStore` listed in a component's `providers`, so the header and the list get different stores | Behaviour: marking a task done never changes the header's count |
| 3 | `drill-inject-outside` | `di` | `inject()` called inside a click handler | `NG0203` |
| 4 | `drill-unknown-element` | `components` | `TaskCard` missing from the parent's `imports` | `NG0304` "is not a known element" (under `ng serve` it is `NG8001`; the F3 page will show both) |
| 5 | `drill-typo-property` | `binding` | the template reads `{{ titel }}` | Behaviour: the card titles are empty (no `TS2551` here: no type check) |
| 6 | `drill-required-input` | `communication` | a required `input.required()` not passed by the parent | `NG0950` |
| 7 | `drill-ngmodel-import` | `forms` | `[(ngModel)]` used without `FormsModule` | `NG0303` Can't bind to 'ngModel' |
| 8 | `drill-mutated-signal` | `signals` | `this.tasks().push(task)` instead of `update` | Behaviour: pressing Add does not add a row |
| 9 | `drill-bad-track` | the lesson that teaches `@for` | `track $index` on a list whose rows keep their own state | Behaviour: after deleting a row, the "editing" state jumps to the wrong task |
| 10 | `drill-wrong-route` | `routing` | a link points to a path the routes do not have | `NG04002` Cannot match any routes |
| 11 | `drill-leak` | `rxjs` | a `subscribe` with no `takeUntilDestroyed` in a component that is shown and hidden | Behaviour: after toggling the panel 3 times, each tick is counted 3 times |
| 12 | `drill-http-error` | `http` | the request's error is not handled | Behaviour: when the server answers 404 the board stays on "Loading…" forever |

`NG0100` is left out: the site is zoneless, where it only appears with the exhaustive check config. If a row cannot be reproduced in the preview as written (for example the HTTP or leak drill), the builder swaps the fault for another one from the same lesson and says so; the count stays 12.

## The review question

When a drill is solved, one review item is added: `questionId` = the drill id (it already matches the review id pattern `^[a-z0-9][a-z0-9-]{0,63}$`), `topicId` = the drill's lesson, `level` 0, **first due = the solved day + 7**. After that the normal rules apply (`afterReview`): right → level 1 → +3 days, then +7, then +21; wrong → back to level 0 → tomorrow. Solving the same drill again adds nothing.

The question (one per drill, written in both languages next to the drill):
- the error message, or the behaviour, and a short code snippet with **the same fault in different code** (the drill has `TaskStore`; the question has `CartService`);
- three choices for the cause, one right, the other two causes a learner would plausibly guess;
- the "why" line shown after answering, and a link "Open the drill again".

**Today the review page looks every question up in its lesson's quiz bank and retires any id it cannot find** (`review-page.component.ts`, `this.reviews.retire`). It must learn to resolve `drill-` ids from the drills' own questions first, or every drill question would be deleted on the first review. Unit test required.

## Data, sync and XP

- **Drill code**: in the browser only, like the Capstone: one `WorkspaceService` per drill page with storage key `angular-lab:drill:<id>:v1` and the drill's broken project as the starter. Not synced. *(My call: a drill is minutes long.)*
- **Solved drills**: kept with the progress, so XP agrees on every device.
  - Client: a `DrillProgressService` (browser key `angular-lab:drills:v1`), a set of solved ids with the day solved.
  - Signed in: the merge request and the `Snapshot` (`src/app/core/auth/progress-mapping.ts`) gain an optional `drillsSolved: string[]`. Merge rule: **union** (a drill solved on any device stays solved). A server that predates it simply has none.
  - Server: Flyway `V14__drills.sql`: `ALTER TABLE users ADD COLUMN drills_solved JSONB` (nullable, an array of ids). `ProgressDtos` validates each id (`drill-` plus the review id pattern) and at most 50. `ProgressService` returns it in the snapshot, unions it on merge, and **`reset` sets it to null** (Reset progress clears the drills like everything else; the review items are already cleared).
  - Signing out follows the same rule as the rest of the progress (cleared from this browser only when the account holds it).
- **XP**: `XP.drill = 30` per solved drill (a section is 10, a passed quiz 50). `GamificationService.xp` becomes the topics' XP plus the drills'. No new badge. *(My call.)*

## Analytics

Two new event types: `drill_opened` and `drill_solved`. The event's topic field carries the drill id (as `study-plan` does for the plan events); `drill_solved`'s detail is the number of Runs before it was solved (capped at 99). That gives the roadmap's "completion rate and average attempts". *(My calls, after the builder check:)* the Run count is kept per drill in the browser with the drill's code, so it survives leaving and coming back, and "Start over" does not reset it; the automatic run when the page opens does not count (the Build-it page's `run(false)`). `drill_opened` is sent once per visit to a drill page. Drill pages send **only** these two events, none of the Build-it page's (`editor_run`, `hint_step`, `check_failed`, `solution_revealed`, `compare_used`), so the `/admin` lesson cards stay about lessons. V14 also updates `analytics_events_type_check`; `AnalyticsDtos.TYPES`, `AnalyticsService.DETAIL_TYPES` and the client `AnalyticsEventType` add both. No `/admin` card yet (same rule as the plan events: a month of data first).

## Copy and languages

- English and Arabic for every string: the drill text (story, report, hint ladder, "What happened", review question) lives with the drill data, following how `topic-tasks*.ts` and `arabic-tasks.ts` keep the Build-it text; page and card strings go in the existing i18n files with `Translations` parity.
- Arabic is the site's formal MSA, English terms kept as code (`inject()`, `providers`, `signal`). The error messages themselves stay in English, exactly as Angular prints them.
- Code inside drills, snippets and solutions is English only, like every Build-it task.

## Accessibility

The report is a `section` with a heading; the error is in a `<pre>` with a label ("The error"); the solved box is `role="status"`; the Dashboard card is a `section` with a heading; the list uses real links. No new motion.

## Goals, non-goals, anti-goals

- **Goals:** 12 drills that open, can be solved, and are verified in the site's preview; a `/drills` list, a Dashboard card and a link at the end of each drill's lesson; one review question per solved drill; solved drills and XP on every signed-in device; two events for completion and attempts.
- **Non-goals:** the `/errors/<code>` pages (part B); a weekly challenge or Discord (part D); an `/admin` card; drills in the exam; new badges; drills with more than one fault; a timer.
- **Anti-goals:** a drill that touches the learner's lesson project; a drill that names its own cause before it is solved; an error text that is not what this editor really shows; locking or gating anything behind drills.

## Constraints

- Angular 22 standalone, signals, OnPush, existing Tailwind tokens; i18n with `Translations` parity; the Arabic content gates pass.
- Spring Boot + JdbcClient + Flyway; Testcontainers integration tests for the union merge and the reset.
- The editor runner (`public/editor/runner/`) is not changed.
- Unit tests: every drill's start files fail at least one check and its solution passes all of them (one spec over all 12, like `topic-tasks.spec.ts`); the solved rule; the review item's first due; the review page keeps `drill-` items; the merge mapping; XP. The existing e2e stays green; one new e2e opens a drill, applies the fix and sees "What happened".
- No real exam questions or answers in the repo (unchanged rule).
- Branch `feat/phase-11a-drills`; merge only after "Merge and push". Implementation by Sonnet 5.5 medium, final review on Opus.

## Approaches considered

| Approach | Trade-off | Chosen? |
|---|---|---|
| **A drill page with its own copy of the app** | Reuses the editor, preview, checks and hint ladder; the lesson project is never touched | **Yes** |
| Put the fault inside the learner's own project | No new page, but a drill left half way breaks their project | No |
| Open the drill on StackBlitz | No build work, but no checks, no XP, nothing recorded | No |
| **Optional drills with XP** | Adds without changing anyone's progress | **Yes (owner)** |
| A drill as a required lesson step | Everyone meets it, but finished lessons lose their ✓ | No |
| **One cause question in review** | About 20 seconds, tests understanding | **Yes (owner)** |
| The whole drill again in review | 5 to 10 minutes, tests memory of the fix | No |

## Left to the builder

- The exact drill text and code in both languages, within the table above, and the start project of each drill (the Task Board as it stands after the drill's lesson, plus the fault).
- Which lesson teaches `@for` for drill 9, and the closest existing place at the end of a lesson for the drill link.
- The card and list layout within the states above.
