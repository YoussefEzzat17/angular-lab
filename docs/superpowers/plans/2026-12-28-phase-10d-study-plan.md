# Phase 10D: the study plan in the Journey Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A learner can start an optional 8- or 4-week plan from a chosen world. The Journey and the Dashboard then show this week's lessons with dates, how far behind they are, and a one-press "push back". The plan follows the account like progress does.

**Architecture:**
- Pure schedule functions (`src/app/core/plan/study-plan.ts`) turn three stored settings and the progress into weeks and states.
- A root `StudyPlanService` keeps the plan in browser storage, syncs it through the existing progress merge, and sends two analytics events.
- The server stores the plan as one JSONB column on `users` (newer `updatedAt` wins).
- One `StudyPlanCardComponent` is used by the Journey and the Dashboard.

**Tech Stack:**
- Client: Angular 22 (standalone, signals, OnPush, Tailwind, Karma/Jasmine), Node 24 / npm 11.
- Server: Spring Boot, JdbcClient, Flyway, PostgreSQL, Testcontainers.

**Spec:** `docs/superpowers/specs/2026-12-28-phase-10d-study-plan-design.md` (approved by the owner; read it first, it holds every rule this plan implements).

## Global Constraints

- **Branch:** `feat/phase-10d-study-plan` is already checked out, and the spec is committed on it. Never merge or push. Never commit `.impeccable/config.json`. Never `pkill -f "ng.js"`.
- **Commit trailer:** `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- **What the plan never changes:** it never locks, hides or changes progress, XP, badges or the exam.
- **Colours:** no red. The "behind" line is plain text, not an alert.
- **Strings:**
  - They live in `src/app/pages/progress.en.ts` and `progress.ar.ts` under a new `plan` key. Both files are typed and change together.
  - Plural strings use the translator's object form with a `count` param, as `journey.worldComplete` and `capstone.buildCount` do. Arabic needs `zero/one/two/few/many/other`.
- **Dates:**
  - Day keys use `dayKey` and `addDays` from `src/app/core/services/clock.ts`.
  - Today comes from the `CLOCK` token, so tests can freeze it.
  - Display uses `Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', numberingSystem: 'latn' })`.
- **Analytics:**
  - The events are `plan_started` (detail `'4'` or `'8'`) and `plan_pushed` (detail = weeks moved as text, capped at 99).
  - Both use the topic id `'study-plan'`, the way the exam events use `'final-exam'`.
- **Commands:**
  - Unit: `npm test -- --watch=false --browsers=ChromeHeadlessNoSandbox`
  - Build: `npm run build -- --configuration production`
  - e2e: `npm run e2e`
  - Server: `cd server && ./mvnw -q test` (Docker is available for Testcontainers)

## Review Focus

1. **A learner who finished lessons before starting.** Those lessons are left out of the plan. A lesson finished on or after the start day stays in the plan and counts as done. Test in Task 1.
2. **A learner back long after the plan ended.** One push makes the current week the week of the first open lesson, and the plan is no longer "ended". Test in Task 1.
3. **"Stop plan" on one device, an older plan on another.** After a merge the stop wins, both in the browser (Task 2) and on the server (Task 3).
4. **"Reset progress".** The plan is gone from the browser (Task 2) and from the account (Task 3), so nobody is suddenly 20 lessons behind.
5. **The Arabic site.** The card and the week labels show the Arabic copy, and dates use Latin digits (`numberingSystem: 'latn'`). Test in Task 5.

---

### Task 1: Schedule functions

**Files:**
- Create: `src/app/core/plan/study-plan.ts`
- Test: `src/app/core/plan/study-plan.spec.ts`

**Interfaces (Produces):**
```ts
export type PlanPace = 4 | 8;
export interface StudyPlan { pace: PlanPace; start: string; from: TopicGroup; updatedAt: string; stopped?: boolean }
/** Per topic, the ISO time it was completed (from ProgressStateV2.topics[id].completedAt). */
export type CompletedAt = Partial<Record<TopicId, string>>;
export interface PlanLesson { topicId: TopicId; week: number }            // week is 1-based
export interface PlanState {
  lessons: PlanLesson[];
  week: number;                 // current week k (≥ 1)
  ended: boolean;               // k > pace
  thisWeek: { done: number; total: number };  // 0/0 when ended
  behind: number;               // open lessons in weeks < min(k, pace + 1)
  left: number;                 // open plan lessons in total
  nextTopicId?: TopicId;        // first open plan lesson in path order
  pushWeeks: number;            // k − j when behind > 0 or (ended && left > 0), else 0
}
export function splitWeeks(minutes: readonly number[], weeks: number): number[];
export function planLessons(plan: Pick<StudyPlan, 'pace' | 'start' | 'from'>, topics: readonly Topic[], completed: CompletedAt): PlanLesson[];
export function planState(plan: StudyPlan, topics: readonly Topic[], completed: CompletedAt, today: string): PlanState;
export function weekRange(start: string, week: number): { from: string; to: string };
export function defaultFrom(topics: readonly Topic[], completed: CompletedAt): TopicGroup;
export function pacesFor(openCount: number): PlanPace[];   // ≥ 8 → [8, 4]; 4–7 → [4]; < 4 → []
export function openLessonCount(from: TopicGroup, topics: readonly Topic[], completed: CompletedAt): number;
export function isStudyPlan(value: unknown): value is StudyPlan;   // shape check for storage and the server
```

**Rules (from the spec):**
- A topic's minutes are the sum of its sections' `minutes`.
- `planLessons` takes the topics in the given order, from the first topic whose `group === from` on. It leaves out a topic whose `completedAt`, read as the local `dayKey(new Date(completedAt))`, is earlier than `start`.
- `splitWeeks` follows the spec's "Split" rule exactly. Week `k` holds `[b(k−1), b(k))`. `b(k)` is the smallest index whose running minutes reach `total × k / W`, clamped to `[b(k−1)+1, n−(W−k)]`. It returns one week number per lesson.
- `k = floor(daysBetween(start, today) / 7) + 1`. Write a small private `daysBetween` over day keys, computed in UTC to avoid DST.
- Pushing:
  - `j` = the week of `nextTopicId`.
  - `pushWeeks = k − j` when `behind > 0` or `(ended && left > 0)`.
- A lesson is "done" when it has a `completedAt`.
- `openLessonCount` counts what `planLessons` would hold for a plan started today: the topics from the first `from` topic on with no `completedAt`.
- `defaultFrom` is the group of the first topic in order with no `completedAt`. If every topic is done, it is the first group.

- [ ] **Step 1: Failing tests** in `study-plan.spec.ts`. Use `TOPICS` from `src/app/core/data/topics.ts` and the fixed day `'2027-01-04'`.
  - `splitWeeks puts every lesson in order into W non-empty weeks`
    - For all 38 real lessons with W = 8 and W = 4: the weeks never decrease, the first is 1, the last is W, and every week 1…W appears.
  - `splitWeeks gives each week one lesson when there are exactly W lessons`
    - `splitWeeks([5, 50, 5, 5], 4)` equals `[1, 2, 3, 4]`.
  - `splitWeeks balances by minutes`
    - `splitWeeks([10, 10, 10, 10], 2)` equals `[1, 1, 2, 2]`.
  - `planLessons starts from the chosen world`
    - With `from: 'reactivity'`, the first lesson is the first `reactivity` topic, and no `fundamentals` topic is in the list.
  - `planLessons leaves out lessons completed before the start and keeps those completed on or after it` (Review Focus 1)
    - `completed = { [TOPICS[0].id]: '2027-01-03T10:00:00', [TOPICS[1].id]: '2027-01-04T09:00:00' }` with start `'2027-01-04'`.
    - TOPICS[0] is absent, TOPICS[1] is present, and `planState` counts TOPICS[1] as done.
  - `planState: week 1 on the start day, week 2 seven days later, ended after pace weeks`
    - Today = start → `week 1`. `addDays(start, 7)` → `week 2`. `addDays(start, 56)` with pace 8 → `ended: true`.
  - `planState: nothing is behind in week 1, and only earlier weeks count`
    - In week 2 with no lesson done, `behind` equals the number of week-1 lessons, and `thisWeek.total` equals the number of week-2 lessons.
  - `planState: a push catches up in one press after a long absence` (Review Focus 2)
    - Pace 8, no lessons done, today = `addDays(start, 7 × 12)`: `ended` is true and `pushWeeks` is 12.
    - A new plan with `start = addDays(start, 7 × 12)` gives `week 1`, `ended: false` and `behind: 0`.
  - `planState: pushWeeks is 0 when nothing is behind`
  - `planState: finished when every plan lesson is done`
    - `left` is 0, `pushWeeks` is 0 and `nextTopicId` is undefined.
  - `pacesFor`
    - `pacesFor(38)` equals `[8, 4]`, `pacesFor(6)` equals `[4]`, and `pacesFor(3)` equals `[]`.
  - `weekRange`
    - `weekRange('2027-01-04', 3)` equals `{ from: '2027-01-18', to: '2027-01-24' }`.
  - `defaultFrom returns the world of the first open lesson`
  - `isStudyPlan rejects a bad pace, a bad day and an unknown world`
- [ ] **Step 2: Run** the unit suite. Expect FAIL (module not found).
- [ ] **Step 3: Implement** in `study-plan.ts`. Import `Topic` and `TopicId` from `../models/learning.models` and `TopicGroup` from `../data/topics`, or from wherever those types are exported.
- [ ] **Step 4: Run**. Expect PASS.
- [ ] **Step 5: Commit** `feat(plan): the study plan schedule`.

### Task 2: `StudyPlanService` and the analytics types

**Files:**
- Create: `src/app/core/plan/study-plan.service.ts`
- Test: `src/app/core/plan/study-plan.service.spec.ts`
- Modify: `src/app/core/analytics/analytics.service.ts` (the `AnalyticsEventType` union: add `'plan_started' | 'plan_pushed'` with a one-line doc comment)

**Interfaces:**
- Consumes: Task 1, plus these existing pieces:
  - `ProgressService.snapshot()` (its `topics[id].completedAt`) and `ProgressService.removals` (`{ kind: 'reset' }`);
  - `AnalyticsService.track(type, topicId, sectionId?, detail?)`;
  - `CLOCK`, `dayKey` and `addDays`;
  - `readStored` / `writeStored` from `src/app/core/services/safe-storage`.
- Produces:
  ```ts
  @Injectable({ providedIn: 'root' }) export class StudyPlanService {
    readonly plan: Signal<StudyPlan | null>;          // stored under 'angular-lab:study-plan:v1', validated with isStudyPlan
    readonly active: Signal<boolean>;                 // plan exists and not stopped
    readonly state: Signal<PlanState | null>;         // planState(...) while active, else null
    readonly paces: Signal<PlanPace[]>;               // pacesFor(openLessonCount(from, ...)) for the default from
    readonly defaultFrom: Signal<TopicGroup>;
    pacesFrom(from: TopicGroup): PlanPace[];
    start(pace: PlanPace, from: TopicGroup): void;    // start = today, updatedAt = now ISO, stopped absent; track plan_started
    change(pace: PlanPace): void;                     // start(pace, current from)
    stop(): void;                                     // { ...plan, stopped: true, updatedAt: now }
    push(): void;                                     // no-op when state().pushWeeks === 0; start = addDays(start, 7 × pushWeeks); track plan_pushed
    adoptRemote(remote: StudyPlan | null): void;      // take remote when valid and (no local or remote.updatedAt > local.updatedAt)
    clearLocal(): void;                               // plan = null, storage removed
  }
  ```
  Use `CLOCK.now()` for today and for `updatedAt`. On `removals` with `kind: 'reset'`, call `clearLocal()`.

- [ ] **Step 1: Failing tests.** Freeze `CLOCK` the way existing service specs do; find one with `grep -rln "provide: CLOCK" src/app`.
  - `starts a plan today from the chosen world, saves it, and sends plan_started with the pace`
  - `stays the same after a reload` (a new TestBed reading the same localStorage)
  - `ignores a stored value that is not a valid plan`
  - `change keeps the world and starts again today`
  - `stop keeps the plan with stopped and a newer updatedAt`, and `active` becomes false
  - `push moves the start by the weeks behind and sends plan_pushed with that number`
  - `push does nothing when nothing is behind`
  - `adoptRemote takes a newer plan and keeps the local one when the remote is older` (Review Focus 3: a remote `stopped` plan with a newer `updatedAt` makes `active` false)
  - `reset progress clears the plan` (call `ProgressService.reset()`; Review Focus 4)
- [ ] **Step 2: Run**, expect FAIL. **Step 3: Implement.** **Step 4: Run** the unit suite, expect PASS.
- [ ] **Step 5: Commit** `feat(plan): keep the study plan and send its two events`.

### Task 3: Server: store, merge and reset the plan; accept the two events

**Files:**
- Create: `server/src/main/resources/db/migration/V13__study_plan.sql`
- Modify:
  - `server/src/main/java/com/angularlab/server/progress/ProgressDtos.java` (`MergeRequest`, `Snapshot`, a new `StudyPlanDto`)
  - `server/src/main/java/com/angularlab/server/progress/ProgressService.java` (`snapshot`, `merge`, `reset`)
  - `server/src/main/java/com/angularlab/server/analytics/AnalyticsDtos.java` (`TYPES`)
- Test: `server/src/test/java/com/angularlab/server/ApiIntegrationTests.java`, next to `theTourAndThePlacementFollowTheAccountAndCanOnlyBeTurnedOn`, following its style

**Interfaces:**
- `V13__study_plan.sql`:
  - Add a leading SQL comment in the style of V11 and V12.
  - `ALTER TABLE users ADD COLUMN study_plan JSONB;`
  - Drop and re-add `analytics_events_type_check` with the full V12 list plus `'plan_started', 'plan_pushed'`.
- The DTO:
  ```java
  public record StudyPlanDto(@NotNull Integer pace, @NotNull LocalDate start, @NotNull @Pattern(regexp = GROUP) String from, @NotNull Instant updatedAt, Boolean stopped)
  ```
  - `GROUP = "fundamentals|forms-navigation|reactivity|services-data|performance|quality|advanced"`.
  - Add an `@AssertTrue` method so a `pace` other than 4 or 8 is a 400.
  - The JSON field names are exactly `pace`, `start`, `from`, `updatedAt`, `stopped`, the same as the client.
- `MergeRequest` gains `@Valid StudyPlanDto plan`, which is optional. `Snapshot` gains `StudyPlanDto plan`, which is null when there is none. Update the `MergeRequest` doc comment.
- `merge`: when `plan != null`, write it with
  `UPDATE users SET study_plan = CAST(:p AS jsonb) WHERE id = :u AND (study_plan IS NULL OR (study_plan->>'updatedAt')::timestamptz < :t)`.
  Serialize `:p` with the injected `JsonMapper`. `:t` is `plan.updatedAt()`.
- `snapshot` reads `study_plan` and deserializes it, or returns null.
- `reset` also runs `UPDATE users SET study_plan = NULL WHERE id = :u`.
- `AnalyticsDtos.TYPES` gains `|plan_started|plan_pushed`.

- [ ] **Step 1: Failing integration tests:**
  - `theStudyPlanFollowsTheAccountAndTheNewerWins`
    1. Merge a plan with updatedAt T1. The snapshot returns it.
    2. Merge an older one (T0). The snapshot still returns T1.
    3. Merge a newer `stopped: true` one (T2). The snapshot returns it (Review Focus 3).
  - `aStudyPlanWithAnUnknownPaceIsRejected` (pace 6 → 400).
  - `resetAlsoClearsTheStudyPlan` (Review Focus 4).
  - `thePlanEventsAreAccepted` (`plan_started` with detail `"8"`, topicId `"study-plan"` → accepted, following the existing analytics test's request).
- [ ] **Step 2: Run** `cd server && ./mvnw -q test`, expect FAIL. **Step 3: Implement.** **Step 4: Run**, expect PASS.
- [ ] **Step 5: Commit** `feat(server): keep the study plan with the account`.

### Task 4: Client sync carries the plan

**Files:**
- Modify:
  - `src/app/core/auth/progress-mapping.ts` (`MergeRequest`, `Snapshot`, `toMergeRequest`, `fromSnapshot`)
  - `src/app/core/auth/progress-sync.service.ts` (the upload effect, `localRequest()`, the adopt block in `merge()`, and the `inAccount` branch of `onSignedOut()`)
- Test: `src/app/core/auth/progress-mapping.spec.ts`, `src/app/core/auth/progress-sync.service.spec.ts`

**Interfaces:**
- Consumes: `StudyPlanService` (Task 2) and `isStudyPlan` (Task 1).
- `MergeRequest.plan: StudyPlan | null`. `Snapshot.plan?: StudyPlan | null`, which is missing from a server that predates it.
- `toMergeRequest(state, bookmarks, activeDays, reviews, flags, plan: StudyPlan | null = null)`: sends the plan only when `isStudyPlan(plan)`, otherwise `null`.
- `fromSnapshot(...)` returns `plan: StudyPlan | null` (an invalid or missing plan → `null`).
- In the sync service:
  - The upload effect also reads `studyPlan.plan()`.
  - `localRequest()` passes `studyPlan.plan()`.
  - After a merge it calls `studyPlan.adoptRemote(remote.plan)`.
  - On a real sign-out where `inAccount` is true it calls `studyPlan.clearLocal()`.
  - Update the doc comments that list what is synced.

- [ ] **Step 1: Failing tests:**
  - Mapping:
    - `sends a valid plan and leaves out an invalid one`
    - `reads the plan from a snapshot, and null when the server has none`
  - Sync, following the existing spec's HTTP-testing setup:
    - `uploads the plan with the rest of the progress`
    - `adopts a newer plan from the account`
    - `clears the plan from this browser on sign-out once the account holds it`
- [ ] **Step 2: Run**, expect FAIL. **Step 3: Implement.** **Step 4: Run** the unit suite, expect PASS.
- [ ] **Step 5: Commit** `feat(sync): the study plan follows the account`.

### Task 5: The plan card, the week labels and the copy

**Files:**
- Create:
  - `src/app/pages/journey/study-plan-card.component.ts`, with an exported `formatRange(from: string, to: string, locale: string): string`
  - `src/app/pages/journey/study-plan-card.component.spec.ts`
- Modify:
  - `src/app/pages/journey/journey.component.ts`: the card under the level card, the week labels in each world's `<ol>`, and the plan's next lesson as "You are here" while a plan is active.
  - `src/app/pages/dashboard/dashboard.component.ts`: the card with `[offer]="false"`, near the top of the page above the review card.
  - `src/app/pages/progress.en.ts` and `progress.ar.ts`: the `plan` key.
- Test: the new spec, and `src/app/pages/journey/journey.component.spec.ts` (extended)

**Interfaces:**
- `@Component({ selector: 'app-study-plan-card' })` with `readonly offer = input(true)`. It reads `StudyPlanService`.
- When there is no active plan, it renders nothing in these cases: `offer()` is false, or `pacesFrom(selected)` is empty.
- `formatRange` output:
  - Same month: `'18–24 Jan'`.
  - Across months: `'29 Jan – 4 Feb'`.
  - It uses `Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', numberingSystem: 'latn' })`, with the year ignored.
- States and `data-testid`s:

  | State | Test ids |
  |---|---|
  | **Offer** | `plan-offer`, a native `<select data-testid="plan-from">` of the seven worlds (titles through the existing `data: 'groups'` pipe, default `defaultFrom()`), one button per available pace `plan-start-8` / `plan-start-4` |
  | **Active, not ended** | `plan-title`, `plan-week-line`, the bar `plan-bar` (`role="progressbar"`, label `plan.barAria`, value done/total × 100, the same fill-bar markup as the level bar) with text `plan-bar-text`, `plan-next` (a `routerLink` to the next lesson's `path`, with the title through `topicText`), `plan-behind` + `plan-push` (only when `pushWeeks > 0`), `plan-change` (the other pace, only if `pacesFrom(from)` holds it), `plan-stop` |
  | **Ended, all done** | `plan-finished` + `plan-stop` |
  | **Ended with lessons left** | `plan-ended` + `plan-push` + `plan-stop` |

- Journey week labels:
  - Before the first plan lesson of each week, inside the world's `<ol>`, add an `<li data-testid="plan-week-<k>">` with `plan.weekLabel`.
  - The label for the last week also gets `plan.lastWeekExtra`.
  - If a week crosses into the next world, add the label again before that week's first lesson in the new world. In that world it uses `data-testid="plan-week-<k>-cont"`.
  - The label is small `text-xs text-stone-400` text and is not `aria-hidden`.
- Copy, exact. English (`progress.en.ts`, `plan: {...}`):

  | key | text |
  |---|---|
  | `offerTitle` | `Study with a plan` |
  | `offerBody` | `Dates for each week on this path and a reminder here. You can change or stop it any time.` |
  | `startFrom` | `Start from` |
  | `pace` | `{ other: '{{count}} weeks' }` |
  | `title` | `{ other: 'Your plan: {{count}} weeks' }` |
  | `weekLine` | `Week {{week}} of {{total}} · {{range}}` |
  | `weekLabel` | `Week {{week}} · {{range}}` |
  | `lastWeekExtra` | ` · then the Capstone and the exam` |
  | `barAria` | `Lessons done this week` |
  | `barText` | `{ one: '{{done}} of {{count}} lesson this week', other: '{{done}} of {{count}} lessons this week' }` |
  | `next` | `Next: {{lesson}}` |
  | `continue` | `Continue` |
  | `behind` | `{ one: 'You are 1 lesson behind.', other: 'You are {{count}} lessons behind.' }` |
  | `push` | `Push my plan back` |
  | `change` | `{ other: 'Switch to {{count}} weeks' }` |
  | `stop` | `Stop plan` |
  | `finished` | `You finished your plan. Time for the Capstone and the exam.` |
  | `ended` | `{ one: 'Your plan ended with 1 lesson left.', other: 'Your plan ended with {{count}} lessons left.' }` |

  Arabic (`progress.ar.ts`, the same keys, formal MSA):
  - `offerTitle` `ذاكِر بخطة`
  - `offerBody` `تواريخ لكل أسبوع على هذا المسار وتذكير هنا. يمكنك تغييرها أو إيقافها في أي وقت.`
  - `startFrom` `ابدأ من`
  - `pace` `{{count}} أسابيع`
  - `title` `خطتك: {{count}} أسابيع`
  - `weekLine` `الأسبوع {{week}} من {{total}} · {{range}}`
  - `weekLabel` `الأسبوع {{week}} · {{range}}`
  - `lastWeekExtra` ` · ثم المشروع الختامي والامتحان`
  - `barAria` `الدروس المنجزة هذا الأسبوع`
  - `barText` `{{done}} من {{count}} دروس هذا الأسبوع`
  - `next` `التالي: {{lesson}}`
  - `continue` `تابِع`
  - `behind` `أنت متأخر بـ{{count}} دروس.`
  - `push` `أجِّل خطتي`
  - `change` `غيِّر إلى {{count}} أسابيع`
  - `stop` `أوقف الخطة`
  - `finished` `أنهيت خطتك. حان وقت المشروع الختامي والامتحان.`
  - `ended` `انتهت خطتك وبقي {{count}} دروس.`

  For every Arabic plural key, write all six forms the Arabic file's existing plurals use. Use correct Arabic number agreement, for example "درس واحد" / "درسان" / "3 دروس" / "11 درسًا", and "أسبوعان" for 2, although 4 and 8 are the only paces.

- [ ] **Step 1: Failing tests:**
  - Card:
    - `offers 8 and 4 weeks and starts a plan from the chosen world`
    - `offers only 4 weeks when 4 to 7 lessons are open, and nothing when fewer than 4`
    - `shows this week, the bar and the next lesson`
    - `shows behind and push only when a lesson of an earlier week is open`
    - `shows the finished line when every plan lesson is done`
    - `shows the ended line with push when the plan ended with lessons left`
    - `renders nothing on the dashboard without a plan` (`offer` false)
    - `formatRange within a month and across months`
    - `uses the Arabic copy and Latin digits on the Arabic site` (Review Focus 5). Follow `src/app/testing/arabic.ts` the way other specs switch language.
  - Journey:
    - `shows no week labels without a plan`
    - `shows a label before the first lesson of each week`
    - `repeats a week's label in the next world when the week crosses into it`
    - `"You are here" follows the plan's next lesson`
- [ ] **Step 2: Run**, expect FAIL. **Step 3: Implement.** **Step 4: Run** the unit suite (including `arabic-content-gates.spec.ts`) and the production build. Both must pass.
- [ ] **Step 5: Commit** `feat(journey): the study plan card and week labels`.

### Task 6: Docs and whole-branch check

- [ ] **Step 1:** In `docs/PLAN.md`, after the Phase 10C bullet, add a Phase 10D bullet:
  - It says "28 Dec, on branch, not merged yet".
  - It describes the plan in one or two sentences.
  - It notes that the monthly cohort and Discord moved to Phase 11, and that an `/admin` card for the two events waits for a month of data.
- [ ] **Step 2:** Run unit, build, e2e and the server tests. Paste:
  - the `TOTAL: N SUCCESS` line;
  - the build result;
  - the e2e pass/fail line;
  - the Maven result.
- [ ] **Step 3: Commit** `docs: Phase 10D in the plan`.
