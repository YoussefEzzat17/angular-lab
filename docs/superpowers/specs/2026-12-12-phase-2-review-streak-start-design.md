# Phase 2: today's review, a forgiving streak, a faster start

Approved by the owner on 12 Dec 2026 (option A: review items and the streak's days sync with the account).

## Why

Learners finish a lesson and forget it, and nothing brings them back. Retrieval practice spaced over days is the
best-supported way to remember (Dunlosky et al. 2013; Adesope et al. 2017). A streak that breaks on one missed day
makes people quit. A blocking welcome dialog and a forced tour delay the first win (NN/g: skip onboarding tutorials
where possible).

## Goals

1. **Today's review.** Questions the learner already met in lesson quizzes come back after 1, 3, 7 and 21 days.
2. **Forgiving streak.** One missed day in any 7 days does not break the streak.
3. **Faster start.** No dialog or tour on the first visit; "Start here" goes straight into the first section; the tour
   and a placement check are offered, never forced.
4. Signed-in learners keep their review queue and streak on every device.

Non-goals: new questions, a review of exam questions (the exam bank stays private), email or push reminders,
marking lessons done from the placement check.

## Approaches considered

- **A. Sync with the account (chosen).** Review items and active days join the existing progress merge
  (`POST /api/progress/merge`), stored in two new tables. Guests keep them in localStorage, like all their progress.
- B. Device only. Half the work, but a learner who switches device loses the queue and the streak (the streak already
  has this bug today: `activeDays` never leaves the browser).

## Design

### Review items

- One item per quiz question the learner has answered: `{ questionId, topicId, level, due, updatedAt }`.
- `level` 0 to 4; 4 means mastered and is never due again. `due` is a local calendar day `YYYY-MM-DD`.
- After a lesson quiz: a wrong answer sets level 0, due tomorrow. A right answer on a new item sets level 1, due in
  3 days; a right answer on a known item leaves its schedule alone.
- In a review: right moves the level up one, due after 3 / 7 / 21 days for levels 1 / 2 / 3, and level 4 is mastered;
  wrong sets level 0, due tomorrow.
- Learners with quiz history but no items get items from their latest attempt of each lesson, once.
- A session takes up to 10 due items, oldest due first.
- The `/review` page shows one question at a time with the existing question component, then right or wrong, the
  explanation and a link to the section. Answering counts as an active day.
- A "Today's review" card on the dashboard, and on the home page when something is due.

### Streak

- Walk back over calendar days from today (or from yesterday when today has no activity yet). A single missed day is
  bridged when the next older day was active and no other day was bridged in the 7 days before it. Bridged days do
  not add to the count.
- The dashboard shows ❄️ when the current streak used a grace day in the last 7 days.

### Sync

- `MergeRequest` and `Snapshot` gain `activeDays` (up to 400 dates) and `reviews` (up to 1000 items).
- Days merge as a union. Items merge by `updatedAt`: the newer write wins. Reset deletes both.
- Flyway `V9__review_and_days.sql`: `active_days (user_id, day)` and `review_items (user_id, question_id, topic_id,
  level, due_on, updated_at)`.

### Faster start

- The welcome dialog no longer opens by itself; the name comes from the account, and a guest without a name gets a
  generic greeting.
- The tour becomes a small card on the first lesson visit, "Take a 30-second tour", with Start and No thanks.
- The home page's main button for a new learner is "Start here" and opens the first section of the first lesson.

### Placement check

- `/placement`: 7 questions, one per lesson group, picked from the existing banks. The result lists each group as
  known or not, and suggests starting at the first group missed. Nothing is marked done.

## Left to the builder

Copy, exact question picks for the placement check, card placement within the existing layouts.
