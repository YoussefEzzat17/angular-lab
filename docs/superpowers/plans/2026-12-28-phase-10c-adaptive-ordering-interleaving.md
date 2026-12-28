# Phase 10C: adaptive ordering and interleaved review Implementation Plan

> **For agentic workers:** Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The ordering exercise places one right step for a stuck learner, and today's review alternates lessons.

**Spec:** `docs/superpowers/specs/2026-12-28-phase-10c-adaptive-ordering-interleaving-design.md`

## Global Constraints

- Branch `feat/phase-10c-adaptive-practice` (checked out). Never merge or push.
- Commit trailer: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- Angular 22 standalone, signals, OnPush, existing Tailwind classes. Arabic in formal MSA, passed by the Arabic lesson files.
- Commands: unit `npm test -- --watch=false --browsers=ChromeHeadlessNoSandbox`; build `npm run build -- --configuration production`; e2e `npm run e2e`.

## Review Focus

1. A 2-step exercise: nothing is ever placed (2 rows always stay free). Test in Task 1.
2. Moving a step next to a locked row: the move skips the locked row and never changes it. Test in Task 1.
3. "Start over" after help: no locks, failed count back to 0. Test in Task 1.
4. Review items all from one lesson: the order stays as before. Test in Task 2.
5. The Arabic lesson pages show the Arabic helped line. Test in Task 1 (render with the Arabic label input).

### Task 1: adaptive `OrderStepsComponent`

**Files:** `src/app/shared/order-steps.component.ts`, `src/app/shared/order-steps.component.spec.ts`, the 18 `src/app/pages/**/**.component.ar.ts` files that use `<app-order-steps>` (add `orderHelped: 'رتّبنا خطوة واحدة لك. رتّب الباقي.'` to each file's `UI` constant and `[helpedLabel]="ui.orderHelped"` to each `<app-order-steps>`).

**Interfaces:** new input `helpedLabel = input('We placed one step for you. Order the rest.')`; internal `failedChecks = signal(0)`, `locked = signal<ReadonlySet<number>>(new Set())` (positions). `check()`: when not solved, increments `failedChecks`; when `failedChecks() >= 2` and the number of wrong positions is greater than 2, place the topmost wrong position (swap the right step into it) and add it to `locked`. `move(position, delta)`: if `position` is locked do nothing; the target is the nearest unlocked position in that direction (skip locked ones); if none, do nothing. `reset()` clears both. Locked rows show a lock icon (`app-icon name="lock"` if it exists in the icon set, otherwise a small 🔒 with `aria-hidden`) and their arrow buttons are not rendered; a `data-testid="order-locked-<i>"` marker; the helped line has `data-testid="order-helped"` and `role="status"`.

- [ ] Step 1: failing tests: `places one right step after the second failed check and locks it`; `places one more after each later failed check`; `never places a step when only two are wrong` (Review Focus 1, also a 2-step exercise); `moves skip a locked row` (Review Focus 2); `start over clears the help` (Review Focus 3); `shows the helped line once help was given, in the label it is given` (Review Focus 5).
- [ ] Step 2: run, expect FAIL. Step 3: implement. Step 4: wire the 18 Arabic files. Step 5: run the unit suite, expect PASS. Step 6: commit `feat(shared): the ordering exercise places one step for a stuck learner`.

### Task 2: interleave today's review

**Files:** `src/app/core/review/review-schedule.ts` (`dueToday`, line ~49), its spec `src/app/core/review/review-schedule.spec.ts`.

**Interfaces:** `dueToday(items, today, limit = SESSION_SIZE): ReviewItem[]` keeps its signature. After the existing filter, sort and `slice(0, limit)`, reorder with a new exported `interleaveByTopic(items: readonly ReviewItem[]): ReviewItem[]` (round-robin by `topicId`; lessons in order of first appearance; inside a lesson the incoming order is kept).

- [ ] Step 1: failing tests: `interleaveByTopic alternates lessons and keeps each lesson's order` (input a1,a2,a3,b1,c1,c2 → a1,b1,c1,a2,c2,a3); `dueToday picks the same items as before, only in a mixed order`; `items from one lesson keep their order` (Review Focus 4).
- [ ] Step 2: run, expect FAIL. Step 3: implement. Step 4: run the unit suite, expect PASS. Step 5: commit `feat(review): today's review alternates lessons`.

### Task 3: whole-branch check

- [ ] Run unit, build and e2e; all pass. Add one bullet for Phase 10C to `docs/PLAN.md` (after the Phase 10B bullet, "on branch, not merged yet"). Commit `docs: Phase 10C in the plan`.
