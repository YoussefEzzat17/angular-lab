# Phase 10, part A: hint ladder and first-week measurement: design

Phase 10 of the 2027 roadmap (`/Users/test/Desktop/Backend Learning/reports/Angular Lab distinctive roadmap 2027.md`, outside this repo; items F1 and F2). Parts B to E of Phase 10 (priority tags and the Signal/Observable map, Parsons and interleaving, the 8-week plan) get their own designs later.

## Intent

Today a Build it task has one long hint that nearly gives the code, then the full solution and Compare. A learner who is stuck jumps straight to the answer, and we cannot see where anyone gets stuck: no event records a hint, a revealed solution or a failing check.

The owner wants two things (28 Dec 2026):
1. The learner thinks and guesses before getting the answer, one small step at a time.
2. We learn where learners stop, so Phase 11 (broken-app drills) and the Phase 9 assistant are built on real numbers.

## Decisions taken with the owner

| Decision | Choice |
|---|---|
| Ladder granularity | **One ladder per Build it task**, not per check. |
| When the solution opens | **(b) After rung 3 has been opened.** Rungs 1 to 3 cost one click each; the solution and Compare stay locked until then. |
| Order | Measurement and the ladder ship together (the ladder produces the most important events). |

## The ladder (per task, 4 rungs)

```
Need help?
 ① Back to the lesson   → link to the section that teaches this task      (new: one section id per task)
 ✍  What do you think is wrong?  [optional text box]                       (new UI, shown before rung ②)
 ② A guiding question   "What is this value calculated from?"              (new: one question per task, EN + AR)
 ③ The current hint     (the existing `hint`, already written in EN + AR)  (existing)
 ④ Solution + Compare   (existing), unlocked once ③ has been opened
```

- The existing "Start with: <first failing check>" line stays at the top of the panel; it is part of rung ③'s area today and keeps working the same way.
- Each rung opens with one click ("Next hint"), in order; a rung cannot be skipped. Opened rungs stay open.
- The guess box is optional: rung ② opens whether or not the box is filled. Its text never leaves the browser.
- **Persistence:** the highest rung reached and the guess text are kept per task in browser storage (`safe-storage`), so a reload keeps them. They are not synced to the account (same rule as the Capstone project).
- **Rung ④ lock:** the "Show solution" button is disabled-looking but still visible until rung ③ is open, with a one-line reason under it ("Open hint 3 first"). Once unlocked it behaves exactly as today, including Compare.
- **Tasks already solved:** a shown solution is not saved today (`showSolution` resets on every load), so nobody loses a stored state. A task already marked built in `BuildProgressService` (`isBuilt`) opens with rung ④ unlocked, because the learner has solved it once. *(Builder's call, accepted.)*

## New content

| Field | Where | Count |
|---|---|---|
| `lessonSection: string` (a section id of the task's topic) | `TopicTask` in `src/app/workspace/task-kit.ts`, filled in the `topic-tasks*.ts` files | one per task |
| `nudge: string` (the guiding question, English) | `TopicTask` | one per task |
| `nudge: string` (Arabic) | `ArabicTaskCopy` in `src/app/workspace/arabic-tasks.ts` | one per task |

There are 38 tasks (`TASK_TOPIC_IDS` in `src/app/workspace/task-topics.ts`); every one gets both fields, so 38 × 3 = 114 new texts. A `topic-tasks.spec.ts` test fails if any task lacks them, if `lessonSection` is not a real section id of that topic (from `TOPICS` in `src/app/core/data/topics.ts`), or if an Arabic copy lacks `nudge`.

**Writing rule for `nudge`:** a question, never code, never the answer; it points the learner at the idea the first failing check needs. Arabic follows the site's existing Arabic style (formal MSA like the rest of `arabic-tasks.ts`).

## Measurement

### New events (client `AnalyticsEventType` and server `AnalyticsDtos.TYPES` and the DB check constraint)

| Event | When | `topicId` | `detail` |
|---|---|---|---|
| `hint_step` | a rung is opened for the first time on this task | task topic | `"1"`…`"3"` |
| `guess_written` | rung ② is opened while the guess box is not empty | task topic | none |
| `solution_revealed` | the solution is shown for the first time on this task | task topic | none |
| `compare_used` | Compare is turned on | task topic | none |
| `check_failed` | after a Run the learner pressed (not the automatic run when the page opens), the **first** failing check only (the "Start with" check, `nextIndex()`); once per check per task per page load | task topic | check index, `"0"`… |

- Never send the guess text, file contents or anything typed.
- `check_failed` is deduplicated in the client (a `Set` of `topic#index` per page load) so a learner pressing Run ten times sends it once. Only the first failing check is sent because checks are static tests on the files: sending every failing check would rank the last checks of each task (not yet reached) as the hardest. *(My call.)*

### Storage (server)

- Flyway `V12__analytics_detail.sql`: add `detail TEXT` (nullable, max 20 chars enforced by the DTO) to `analytics_events`, and replace the type check constraint with the old list plus the five new types (same pattern as `V7__exam.sql` lines 62–63).
- `EventDto` gains `@Size(max = 20) String detail`; `AnalyticsService.record` writes it. `section_id` keeps its current meaning.
- The 90-day deletion already covers the new rows.

### The admin page (`/admin`, `src/app/pages/admin/admin.component.ts`)

`Summary` (server `AnalyticsService.summary(days)`) gains three blocks, shown as cards in the same style as the existing ones, in English and Arabic. **The First week block replaces the existing retention block** (`Retention(cohort, returned)` in `AnalyticsDtos.java`, its query in `AnalyticsService`, its card in `admin.component.ts`, its i18n keys and tests): one "came back" number, not two with different denominators *(owner, 28 Dec 2026)*.

1. **First week.** Denominator: people whose first `section_completed` is between `days` days ago and 7 days ago (so they had a full week). Numerator: those of them active on at least 3 distinct UTC calendar days out of the 7 days starting with the day of that first section (that day counts as day 1). Any event counts as activity, a `visit` included, as in the existing retention query. Shown as "X of Y (Z%)" with the denominator named in words. With the 7-day period selected the card shows the existing "too soon" style note. *(My call: the roadmap's wording, "active on 3 of the first 7 days".)*
2. **Checks that fail most.** Top 10 `(topic, check index)` by distinct visitors with `check_failed`, showing the check's label (looked up in the client from the task data) and the count.
3. **Help used per task.** Per topic: visitors who opened rung 1, reached rung 3, revealed the solution, wrote a guess. Sorted by revealed solutions, top 10.

Numbers count distinct `person` (a signed-in account is one person on all its browsers, as in every existing summary query in `AnalyticsService`), never raw event counts, so one learner cannot dominate a table.

## Goals, non-goals, anti-goals

- **Goals:** every Build it task has the 4-rung ladder in both languages; the five events reach the server; `/admin` shows the three new blocks; a written first-week baseline goes into `docs/PLAN.md` after 4 weeks of data (owner's step later).
- **Non-goals:** a ladder per check; AI help (Phase 9); the Capstone steps (they have their own hints, left as they are); priority tags, Parsons and the study plan (Phase 10 parts B to E).
- **Anti-goals:** a hint that hands over code before rung ③; sending anything a learner typed to the server; a ladder that traps someone (rungs are one click each, no timers, no "run first" rule).

## Constraints

- Angular 22, standalone, signals, `ChangeDetectionStrategy.OnPush`, the site's existing Tailwind classes and i18n (`workspace.en.ts` / `workspace.ar.ts` with `Translations` parity).
- Every new UI string in English and Arabic; Arabic plural forms where a count is shown.
- Unit tests for the ladder logic, the content completeness, the analytics client (dedup) and the server (DTO validation, migration, summary queries); existing e2e must stay green. CI runs on Node 24 / npm 11.
- One branch from `main`, merged only after the owner says "Merge and push".

## Approaches considered

| Approach | Trade-off | Chosen? |
|---|---|---|
| Ladder per check | Most precise; about 4× the writing (~1200 texts) | No |
| **Ladder per task, reusing the current hint as rung ③** | 114 new texts (a section id plus a question per task in two languages); "Start with" already points at the failing check | **Yes** |
| Solution always open | No friction, but learners skip straight to the answer | No |
| **Solution after rung ③** | Two or three extra clicks; encourages a guess | **Yes (owner)** |
| Solution after rung ③ and a failed Run | Strongest practice, risks stalling a beginner who cannot start | No |
| Guess text sent to the server | Would show what learners think; privacy cost | No: only "a guess was written" is recorded |

## Left to the builder

- Exact layout of the ladder inside the existing hint panel, as long as it matches the panel's current look and reads top to bottom (right to left in Arabic).
- Wording of the new UI labels, following the site's voice (verb first, sentence case, no "please").
- Which section id fits each task, chosen by reading the task and the topic's sections.
