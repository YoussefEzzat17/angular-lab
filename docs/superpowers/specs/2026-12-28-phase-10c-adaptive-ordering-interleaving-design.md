# Phase 10, part C: adaptive ordering and interleaved review: design (short)

Roadmap item F5 (`/Users/test/Desktop/Backend Learning/reports/Angular Lab distinctive roadmap 2027.md`). Parts (a) and (c) only; (b) "a challenge before the explanation" waits for a month of Phase 10A numbers to pick the lessons by data (owner, 28 Dec 2026, on Claude's recommendation).

## (a) The ordering exercise gets easier when a learner is stuck

`OrderStepsComponent` (`src/app/shared/order-steps.component.ts`, used in 36 lesson files, 18 English and 18 Arabic) has no distractor lines, so "drop a distractor" from adaptive Parsons problems does not apply. Instead:

- After the **2nd** failed check, and after each failed check after that, the component **places one step for the learner**: the topmost position holding a wrong step gets its right step (swapped in) and becomes **locked**.
- A locked row shows a small lock icon and cannot be moved; the arrow buttons of its neighbours never move a step into or out of a locked row (moves skip locked rows).
- At least 2 rows always stay unlocked: when only 2 wrong rows are left, nothing more is placed.
- A short line appears under the list the first time a step is placed: "We placed one step for you. Order the rest." (EN) / "رتّبنا خطوة واحدة لك. رتّب الباقي." (AR).
- "Start over" clears the locks and the failed count.
- Nothing is saved or sent.

New input on the component: `helpedLabel` with the English default. The 18 Arabic lesson files pass the Arabic text through their existing `UI` constant (`UI.orderHelped`), like the other order labels.

## (c) Today's review mixes lessons

`dueToday` (`src/app/core/review/review-schedule.ts:49`) picks the items due (by due date, then id) and returns them in that order, so questions of one lesson come one after another.

- **Which** items are picked does not change (same filter, sort and `limit`).
- Only their **order** changes: round-robin by `topicId` — the first item of each lesson in turn, then the second of each, and so on. Lessons take turns in the order of their earliest due item; inside a lesson the existing order is kept.

## Non-goals

(b) the challenge before explanation; distractor lines; any analytics for these.

## Approaches considered

| Approach | Chosen? |
|---|---|
| Lock one right step after each failed check from the 2nd (no content change) | **Yes** |
| Add distractor lines and drop one when stuck | No: needs new content for 36 exercises |
| Interleave only the order of the picked items | **Yes**: no change to what is reviewed |
| Pick items per lesson quota | No: could skip overdue items |
