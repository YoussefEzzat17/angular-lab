# Migration Lesson Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the 37th lesson, "Migrating to Modern Angular", in English and Arabic, with a quiz and a Build it task.

**Architecture:** This follows commit `4868b8c` (State Management). The English component holds the logic and demos. The Arabic component extends it and overrides the template and copy. Both are registered through the same wiring files.

**Tech Stack:** Angular 22 (zoneless, standalone, signals), Karma and Jasmine, Tailwind.

**Spec:** `docs/superpowers/specs/2026-12-18-migration-lesson-design.md`

## Global Constraints

- The topic id is `migration`, in group `advanced`, at level `advanced`, with prerequisites `['signals', 'change-detection']`.
- The sections are `why`, `update`, `patterns`, `zoneless` and `plan`, in that order.
- The version facts come only from the spec's "Facts to keep exact" table.
- The Arabic screens must pass `npm run audit:arabic`: no untranslated English prose, and code wrapped in `dir="ltr"`.
- The lesson count changes from 36 to 37 everywhere it appears.

## Review Focus

- **Skipping a major version.** Choosing from 15 to 18 in the `ng update` simulator must refuse the jump and list 16, 17 and 18 as separate runs. Owner: Task 1.
- **The zone toggle.** With zone.js off, the plain-field counter stays at 0 while the signal counter updates. Owner: Task 1.
- **The Build it checks on the starting code.** None of them may pass on the checkpoint. Owner: Task 3 (the `topic-tasks.spec.ts` pattern).
- **The Arabic lesson.** It renders every section with the same `data-testid`s as the English one. Owner: Task 2.
- **The quiz pair.** The Arabic quiz must have the same number of questions and the same choice ids as the English one. Owner: Task 2, covered by the existing quiz specs.

---

### Task 1: English lesson component

**Files:**
- Create: `src/app/pages/migration/migration.component.ts`
- Create: `src/app/pages/migration/migration.component.spec.ts`

**Interfaces:**
- Produces: `MigrationComponent`.
- Produces these exported types: `Era = 'old' | 'modern'`, `EraSnippet { id; code; answer: Era; why }`, `Pattern { id; title; before; after; schematic; note }` and `Candidate { id; text; real; why }`.
- Produces a `protected ui` object, plus copy fields that the Arabic class overrides.

- [ ] Write the spec. It must cover these cases:
  - Era picks mark right or wrong and keep a score.
  - `planUpdate(15, 18)` lists three commands, and the `data-testid="update-skip"` warning appears.
  - Switching patterns changes `data-testid="pattern-schematic"` to `ng generate @angular/core:control-flow` for `control-flow`.
  - With zone off, `data-testid="plain-count"` stays at `0` after the timer, while `signal-count` shows `1`.
  - With zone on, both show `1`.
  - The plan review scores the real problems it finds.
- [ ] Run the spec and confirm it fails.
- [ ] Implement the component: five sections, the four demos, predict challenges, recaps and the knowledge check.
- [ ] Run the spec and confirm it passes.

### Task 2: Arabic lesson, quiz, objectives and wiring

**Files:**
- Create: `migration.component.ar.ts`, `migration.quiz.ts` and `migration.quiz.ar.ts`.
- Modify every wiring file that `4868b8c` touched:
  - `learning.models.ts`, `topics.ts`, `ar-topics.ts`, `topic-objectives(.ar).ts`
  - `quiz.service.ts`, `arabic-quizzes.ts`, `topic-loaders.ts`, `arabic-lessons.ts`
  - `learning-icons.ts`, `topic-illustration.component.ts`, `page-header.component.spec.ts`
  - `README.md`, `public/llms.txt`, `src/index.html`, `vercel.json`

**Steps:**
- [ ] Add Arabic tests to the spec: the era score text and the zoneless demo, both in Arabic.
- [ ] Implement the Arabic component and the 14-question quiz in both languages.
- [ ] Do the wiring.
- [ ] Run the unit tests (`npm test -- --watch=false --browsers=ChromeHeadless`). All must pass.

### Task 3: Build it task

**Files:**
- Modify: `src/app/workspace/topic-tasks-advanced.ts` (the `migration` entry), `task-topics.ts`, `arabic-tasks.ts`.

**Steps:**
- [ ] Add the `order-status.ts` checkpoint, the six checks from the spec, a hint and a solution.
- [ ] Run `topic-tasks.spec.ts`. It confirms that the checks fail on the checkpoint and pass on the solution.

### Task 4: Verify and finish

- [ ] Run `npm run build -- --configuration production`. It must report 37 lessons and 416 pages.
- [ ] Run `npm run audit:arabic`. It must report PASS.
- [ ] Run `node scripts/make-og-images.mjs` and commit the images in `public/og`.
- [ ] Check the lesson in the browser, in both languages, on desktop and on mobile.
- [ ] Make one commit, `feat(lesson): Migration, the 37th lesson`, then wait for "Merge and push".
