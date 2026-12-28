# Phase 10, part D: the study plan in the Journey: design

Phase 10 of the 2027 roadmap (`/Users/test/Desktop/Backend Learning/reports/Angular Lab distinctive roadmap 2027.md`, item A6). Parts A, B and C shipped on 28 Dec 2026.

## Intent

Angular Lab is self-paced: nothing has a date, so nothing is ever late, and learners drift away. A fixed schedule raises completion (the roadmap cites cohort vs self-paced studies). The owner wants an optional plan, "8 weeks" or "4 weeks for the hurried", that puts dates on the existing path and reminds the learner inside the site (there is no email, and that is fine). The monthly cohort with a Discord channel from A6 moves to Phase 11 with the Discord itself.

## Decisions taken with the owner (28 Dec 2026)

| Decision | Choice |
|---|---|
| A learner falls behind | **(a) Fixed dates, plus a "Push my plan back" button.** The dates mean something; the button keeps a late learner from quitting (one press catches up, see The schedule). |
| Where the plan is kept | **(a) With the account**, like progress, so the phone and the laptop show the same plan (browser storage for guests, merged on sign-in). |
| What is stored | **(1) Settings only:** the pace, the start day, the world it starts from and when it was last changed. The schedule is worked out in the browser from the lesson order and minutes. |
| A learner who knows some Angular (for example after the placement check) | **(a) "Start from" a world.** The lessons before it stay open and without a tick, but they are outside the plan: no dates, never counted as behind. |

## What the learner sees

### No plan (the default)

The Journey looks exactly as today, plus one card under the level card: "Study with a plan" with two buttons, **8 weeks** and **4 weeks**, a **Start from** choice of world (default: the first world with a lesson not completed), and one line saying what it does ("Dates for each week on this path and a reminder here. You can change or stop it any time."). The plan starts today. *(My call: no date picker; "today" covers almost everyone.)*

### With a plan

1. **The plan card** (top of the Journey, and the same card on the Dashboard):
   - "Your plan: 8 weeks · Week 3 of 8 · 12–18 Jan"
   - a bar: lessons of this week done / lessons of this week;
   - the next lesson of the plan with a Continue link (the first not-completed lesson in path order);
   - **behind** (see below): "You are 2 lessons behind." and the button **Push my plan back**;
   - a small "Change plan" (switch 8 ↔ 4: a new plan from today over the lessons still open) and "Stop plan" (asks nothing; it is one click to start again).
2. **Week labels in the path:** before the first lesson of each week, a small row "Week 3 · 12–18 Jan" inside the world's list. A week can cross from one world to the next; the label then appears in both worlds, before the first lesson of that week in each.
3. **After the last week:** all lessons done → "You finished your plan. Time for the Capstone and the exam." Otherwise → "Your plan ended with 3 lessons left." with the push button.

Nothing is locked or hidden by the plan, and progress, XP, badges and the exam do not change. With an active plan, the Journey's "You are here" follows the plan's next lesson, so the card and the path never point to different lessons. *(My call.)*

## The schedule

- **Lessons:** the topics in `TOPICS` order (38 today), from the first topic of the `from` world on, that were not completed before the plan's start day (a topic whose `completedAt` day is earlier than `start` is left out; one completed on or after it stays in the plan and counts as done). Each lesson weighs the sum of its sections' `minutes`. *(My call: a learner half way through gets 8 real weeks, not 4 finished ones.)*
- **Weeks:** `W` = 8 or 4. Week `k` (1-based) runs from `start + 7(k-1)` to `start + 7(k-1) + 6`, as local day keys (`dayKey`, `addDays` in `src/app/core/services/clock.ts`).
- **Split:** `n` lessons in order, `total` their minutes. Week `k` holds lessons `[b(k−1), b(k))` with `b(0) = 0`, `b(W) = n`, and for `k = 1 … W−1`: `b(k)` = the smallest index whose running minutes (lessons `0 … b(k)−1`) reach `total × k / W`, then clamped to `[b(k−1) + 1, n − (W − k)]`. The clamp keeps every week non-empty; unit tests pin that for both paces with all 38 lessons and with exactly `W` lessons.
- **Too few lessons:** a pace is offered only when at least `W` lessons are open (so with 4–7 open only "4 weeks"); with fewer than 4 open the plan card is not shown at all (the learner is nearly done). The Capstone and the exam belong to the last week (shown in its label, not counted in its bar). *(My call: deterministic, needs no stored schedule, and the phone and the laptop always agree.)*
- **Current week:** `k = floor(days(start → today) / 7) + 1` (never below 1, because the start is never in the future); `k > W` → ended.
- **Behind:** the number of not-completed lessons scheduled in weeks `< k` (so it can only appear from week 2 on, and only at a week boundary). Lessons of the current week never count as behind.
- **Push back:** one press catches up however late the learner is. With `j` = the week (under the current start) of the first plan lesson not completed, `shiftWeeks` grows by `k − j` (the dated schedule begins on `start + 7 × shiftWeeks`; `start` itself never moves, so the lessons left out stay the same), so this week becomes week `j` and every later week moves by the same amount. Shown only when behind > 0 or the plan ended with lessons left; so `k > j` always holds and the start never moves past today. *(My call: a learner back after five weeks presses once, not five times, and the button never looks broken after the plan ended.)*
- **Change plan** starts a new plan from today with the other pace and the same `from` world (a `plan_started` event), over the lessons still open. **Stop plan** sets `stopped`.
- **Reset progress** also stops the plan, and **signing out** treats the plan like the rest of the progress (cleared from this browser only when the account holds it). *(My call: a reset in week 5 must not leave 20 lessons "behind".)*

A lesson added later lands in its place by order; past weeks can shift slightly. Accepted (owner, option 1).

## Data and sync

- Client type (in `src/app/core/models/` next to the progress models):
  ```ts
  export interface StudyPlan { pace: 4 | 8; start: string /* YYYY-MM-DD */; from: TopicGroup; shiftWeeks?: number /* weeks pushed, 0–520 */; updatedAt: string /* ISO time */; stopped?: boolean }
  ```
  "Stop plan" keeps the object with `stopped: true` and a new `updatedAt`, so a stop on one device wins over an older plan on another.
- **Guests:** kept in the browser with the rest of the progress profile.
- **Signed in:** `Snapshot` (`src/app/core/auth/progress-mapping.ts`) and the server's merge request gain an optional `plan`. Merge rule: **the newer `updatedAt` wins** (like review items); a server that predates it simply has none.
- **Server:** Flyway `V13__study_plan.sql`: `ALTER TABLE users ADD COLUMN study_plan JSONB` (nullable). `ProgressDtos` gets a validated `StudyPlanDto` (`pace` 4 or 8, `start` matching the day pattern, `from` one of the seven group ids, `shiftWeeks` 0–520 or missing, `updatedAt` an ISO instant, `stopped` boolean), `ProgressService` reads it in the snapshot and writes it on merge only when the incoming `updatedAt` is newer. `ProgressService.reset` also sets `study_plan` to null.
- **Analytics:** two new event types, `plan_started` (detail `4` or `8`) and `plan_pushed` (detail = the number of weeks it moved, 1–2 digits). Same V13 migration updates `analytics_events_type_check`; `AnalyticsDtos.TYPES` and the client `AnalyticsEventType` add both. No `/admin` card yet: after a month of data we decide what to show. *(My call.)*

## Copy

All strings in `src/app/pages/progress.en.ts` / `progress.ar.ts` under a new `plan` key (typed, both change together); the Dashboard reuses them. Arabic is the site's formal MSA. Dates: `Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', numberingSystem: 'latn' })` like the exam pages; a range shows as "12–18 Jan" (both months when it crosses one).

## Accessibility

The plan card is a `section` with a heading; the bar is a `role="progressbar"` with a label like the level bar; the behind line is plain text (not an alert: it is not urgent); week labels are real text inside the list, not `aria-hidden`. No new motion.

## Goals, non-goals, anti-goals

- **Goals:** start, change, stop and push a plan; see this week, the next lesson and how far behind; the same plan on every signed-in device; two events to measure later.
- **Non-goals:** email or push notifications; choosing a start date; custom paces; per-week topic editing; the monthly cohort and Discord (Phase 11); an `/admin` card.
- **Anti-goals:** guilt or alarm (no red, no "you failed"); locking or hiding lessons; changing progress or XP; a plan that silently drifts so its dates mean nothing.

## Constraints

- Angular 22 standalone, signals, OnPush, existing Tailwind tokens; i18n with `Translations` parity; the Arabic content gates pass.
- Spring Boot + JdbcClient + Flyway; Testcontainers integration test for the merge rule.
- Unit tests for the schedule (both paces, every week non-empty, current week, behind, push, ended, too few lessons, lessons completed before the start), the merge rule, the Journey labels and the card states; the existing e2e stays green.
- Branch `feat/phase-10d-study-plan`; merge only after "Merge and push". Implementation by Sonnet 5.5 medium, final review on Opus.

## Approaches considered

| Approach | Trade-off | Chosen? |
|---|---|---|
| **Fixed dates + push a week** | Dates stay real; one button against quitting | **Yes (owner)** |
| Silent re-plan of the remaining lessons | No pressure, but the dates stop meaning anything | No |
| No dates, a weekly lesson target | Simplest, loses the fixed-schedule effect | No |
| **Plan with the account** | Same plan on every device; small server change | **Yes (owner)** |
| Plan in the browser only | No server work; lost on another device | No |
| **Store settings, compute the schedule** | Tiny storage, devices agree; a new lesson can shift later weeks | **Yes (owner)** |
| Store the whole schedule | Never shifts; heavier, needs fixing when lessons change | No |

## Left to the builder

- The card's exact layout and wording polish in both languages, within the states above.
- Where the plan service lives and how it reads topic status (the `LearningFacade` already exposes the groups with status).
