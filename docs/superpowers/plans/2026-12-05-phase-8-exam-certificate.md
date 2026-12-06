# Phase 8: Final Exam and Certificate. Implementation Plan

> **For agentic workers (Cursor, Claude):** work task by task, in order. Each task is test-first: write the failing
> test, see it fail, implement, see it pass, commit. Steps use checkbox (`- [ ]`) syntax for tracking. Do not skip the
> "see it fail" step. Do not merge to `main` or push without the owner's explicit "Merge and push".

**Goal:** a timed 50-question final exam graded only on the server from a large private bank, with a study-advice
result, retake waits, and a verifiable, formal PDF certificate.

**Architecture:** questions are written as JSON in a separate private repo (`angular-lab-exam-bank`), validated, and
imported into Neon. The Spring server (`com.angularlab.server.exam`) picks questions, owns the deadline, stores answers
as positions, grades, issues certificates and renders the PDF (OpenPDF). The Angular app adds four client-rendered
pages (`/exam`, `/exam/attempt/:id`, `/exam/result/:id`, `/certificate/:id`) that never receive a correct answer.

**Tech Stack:** Spring Boot 4.2, Java 25, `JdbcClient`, Flyway, PostgreSQL (Neon), Testcontainers, OpenPDF, ZXing;
Angular 22 (zoneless, standalone, signals, OnPush), Tailwind 3.4, Karma/Jasmine, `node:test` + `playwright-core` E2E;
Node 22 + `pg` in the bank repo.

**Spec:** `docs/superpowers/specs/2026-12-05-phase-8-exam-certificate-design.md` (read it first; section numbers below
refer to it).

## Start here

Everything is ready; begin with Task 1 without further questions. Ask the owner only when a step is impossible as
written (a command fails for a reason outside the code, or two parts of this plan contradict each other).

**Folders (side by side):**
- App: `/Users/test/Desktop/Projects/angular lab` (note the space; quote the path). Branch `phase-8/exam-certificate`
  (already checked out, holds the spec and this plan). Never switch to `main`.
- Bank: `/Users/test/Desktop/Projects/angular-lab-exam-bank` (private, cloned, empty, branch `main`). Tasks 1 to 4
  commit to its `main`; Task 22 uses one branch and pull request per batch.

**Tools already installed:** Node 22+, npm, JDK 25, Docker (running; the server tests start PostgreSQL with
Testcontainers), Google Chrome (for Karma and the E2E tests).

**Commands:**

| What | Where | Command |
|---|---|---|
| Server tests | `angular lab/server` | `./mvnw test` (one class: `./mvnw test -Dtest=ClassName`) |
| Frontend unit tests | `angular lab` | `npx ng test --watch=false --browsers=ChromeHeadless` |
| Production build | `angular lab` | `npm run build` (also generates the sitemap, checks SEO and adds the CSP) |
| E2E | `angular lab` | `npm run build && npm run e2e` |
| Bank tests / checks | `angular-lab-exam-bank` | `npm test`, `npm run validate`, `npm run stats` |

**Working rules:**
1. Do the tasks in order, 1 to 21. Task 22 (content) starts after Task 4 and can run alongside Part B and C. Task 23
   is the owner's launch with you.
2. Each task: write the failing tests, run them and see them fail, implement, run them and see them pass, run the
   whole suite of that project, commit with the message given. One commit per task (more is fine; never fewer).
3. Read the files a task modifies before changing them, and match their style (comments, naming, Tailwind classes).
4. Never commit real exam questions, answers or a `DATABASE_URL` to `angular lab` (it is public). Fixtures are
   generated.
5. Never push, merge or open a pull request in `angular lab` unless the owner says "Merge and push". In the bank repo,
   push only the branches Task 4 and Task 22 ask for.
6. After each part (A, B, C), stop and report: what was built, test counts, anything that differed from this plan.

## Global Constraints

- `angular-lab` is a **public** repository. Never commit real exam questions, answers or a `DATABASE_URL` to it. Server
  and frontend tests use generated fixture questions only.
- Exam rules, exactly: 50 questions, 75 minutes, pass `percent >= 70`, distinction `percent >= 90`, 15 s save grace,
  bank ready at 350 active questions with every (group, difficulty) cell non-empty.
- Difficulty split per exam: 20 `medium`, 20 `hard`, 10 `very-hard`. Group quotas by largest remainder over topics per
  group (today: fundamentals 13, forms-navigation 5, reactivity 5, services-data 7, performance 6, quality 7, advanced 7).
- Retake wait after a failed attempt, by consecutive fails since the last pass: 1 to 3 → 1 day, 4 to 5 → 3 days,
  6 or more → 7 days. No wait after a pass. Holding a distinction certificate blocks new attempts.
- The browser never receives `correct`, choice ids, or explanations. It sends and receives choice **positions**.
- Server style: `JdbcClient` (as `ProgressService`), records for DTOs, the user from
  `@AuthenticationPrincipal AppUserPrincipal`, errors as `ApiExceptionHandler.ApiError(message, fields)` where
  `message` is the machine code (`cooldown`, `open_attempt`, …) and `fields` carries extras (`cooldownUntil`,
  `attemptId`).
- Frontend style: standalone, `ChangeDetectionStrategy.OnPush`, signals, `inject()`, Tailwind classes matching nearby
  pages, motion tokens from `src/app/shared/motion.ts`, translations through `translator('exam', examEn)`, code blocks
  `dir="ltr"`, Arabic text through `isolateLatin` (`src/app/core/i18n/bidi.ts`). No new npm dependency in `angular-lab`.
- Certificate: English, A4 landscape; fonts (OFL, embedded): Playfair Display Bold (holder's name), Cormorant Garamond
  500/600 (title, headings), Inter (text), Mrs Saint Delafield (the founder's signature "Youssef Ezzat"). Colours:
  paper `#FBF8F1`, ink `#1C1917`, gold `#C9A263`. Holder's name: Latin letters, 2 to 60 characters.
- Certificate ID: `AL-XXXX-XXXX`, alphabet `0123456789ABCDEFGHJKMNPQRSTVWXYZ` (Crockford, no I L O U), `SecureRandom`.
- Site URL for links and the QR code: server property `app.site-url=${SITE_URL:https://angular-lab-omega.vercel.app}`;
  frontend `SITE_URL` from `src/app/core/services/page-seo.ts`.
- Question types: `single`, `multi`, `predict`, `bug`, `refactor` (Task 22a). Every question is multiple choice; there
  is no `write` type. Bank type mix about 45% `single`/`multi`, 20% `predict`, 20% `bug`, 15% `refactor`.
- Questions use current Angular 22 APIs only; `NgModule`, `*ngIf`/`*ngFor`, decorator `@Input()`/`@Output()` and
  `standalone: true` appear only as wrong choices.
- Branch: `phase-8/exam-certificate` (already created; the design is committed there).

## Review Focus

1. **Two tabs or a double click on Start** must yield one attempt, not two and not a 500. Test: Task 8, step 1.
2. **Someone else's attempt id** (guessed or shared) must look like a missing attempt (404) for view, save, submit and
   result. Test: Task 9, step 1.
3. **A device clock 10 minutes wrong** must still show the right time left. Test: Task 15, step 1.
4. **A learner who closes the tab and never returns** must still get graded, so their wait and certificate are right.
   Test: Task 10, step 1 (`gradeExpired`).
5. **An Arabic account name** must not reach the PDF as missing glyphs: the confirm step requires Latin letters and the
   server rejects others. Test: Task 8, step 1 (`start_rejects_non_latin_name`) and Task 16, step 1.

---

## Part A: the bank repository (`angular-lab-exam-bank`, private)

The owner creates the empty private repo on GitHub and clones it next to `angular-lab`
(`~/Desktop/Projects/angular-lab-exam-bank`). Tasks 1 to 4 run there, except where a file in `angular-lab` is named.

### Task 1: Scaffold and the topic list

**Files:**
- Create (angular-lab): `scripts/export-topics.mjs`
- Create (bank): `package.json`, `.gitignore`, `.nvmrc` (`22`), `topics.json`, `questions/<group>/<topicId>.json` (34 files, each `[]`)

**Interfaces:**
- Produces: `topics.json` = `{ "groups": [{ "id": "fundamentals", "topics": [{ "id": "getting-started", "sections": ["what-is", …] }, …] }, …] }`, in `TOPIC_GROUPS` / `TOPICS` order.

- [ ] **Step 1:** In angular-lab, write `scripts/export-topics.mjs`: read `src/app/core/data/topics.ts` as text, extract
  each topic's `id`, `group` and section `id`s with regexes (the file is plain object literals), print the JSON above.
  Run: `node scripts/export-topics.mjs > ../angular-lab-exam-bank/topics.json`. Expected: 7 groups, 34 topics.
- [ ] **Step 2:** In the bank repo, `package.json`: `"type": "module"`, scripts `validate` (`node scripts/validate.mjs`),
  `import` (`node scripts/import.mjs`), `stats` (`node scripts/validate.mjs --stats`), `test` (`node --test`), dependency
  `pg`. `.gitignore`: `node_modules`, `.env`. Create the 34 empty files under `questions/<groupId>/<topicId>.json`.
- [ ] **Step 3:** Commit both repos: `chore: topic list for the exam bank`.

### Task 2: Schema and validator

**Files:**
- Create (bank): `schema/question.schema.json`, `scripts/validate.mjs`, `scripts/lib/bank.mjs`, `test/validate.test.mjs`, `test/fixtures/good/*.json`, `test/fixtures/bad/*.json`

**Interfaces:**
- Produces: `loadBank(dir: string, topics: Topics): { questions: Question[], errors: string[], warnings: string[] }` and
  `stats(questions): { byGroup, byDifficulty, byType, byTopic }` in `scripts/lib/bank.mjs`. `Question` is the spec 4.2
  shape plus `groupId` (looked up from `topics.json`).

- [ ] **Step 1: Failing tests** in `test/validate.test.mjs` (fixtures are made-up questions about made-up APIs):
  - `accepts the good fixtures` → `errors.length === 0`.
  - One test per rule, each loading one bad fixture and asserting the error mentions the question id and the rule:
    duplicate id; id prefix ≠ `topicId`; unknown `topicId`; unknown `sectionId`; `correct` id not in `choices`; choice
    text missing in `ar`; empty `ar.prompt`; `predict` without `en.code`; `bug` without `en.code`; same choice text twice;
    `single` with 2 correct; `multi` with 1 correct; fewer than 3 or more than 5 choices; type `write`.
  - `flags a skewed answer position`: 10 questions all correct on `a` → error "correct answers on 'a' exceed 40%".
  - `warns on thin topics`: a topic with 11 questions → warning, not error.
- [ ] **Step 2:** `npm test` → the new tests fail.
- [ ] **Step 3:** Implement `loadBank` and `stats`; `validate.mjs` prints errors and warnings, exits 1 on errors, and with
  `--stats` prints counts per group, difficulty, type, and topic.
- [ ] **Step 4:** `npm test` → pass; `npm run validate` → passes on the empty bank with 34 thin-topic warnings.
- [ ] **Step 5:** Commit: `feat: question schema and validator`.

### Task 3: Import into Neon

**Files:**
- Create (bank): `scripts/import.mjs`, `scripts/lib/plan.mjs`, `test/plan.test.mjs`

**Interfaces:**
- Consumes: `loadBank` (Task 2); the table `exam_questions` (Task 5, spec section 5).
- Produces: `planImport(fileQuestions: Question[], dbRows: { id: string, retired: boolean }[]): { insert: Question[], update: Question[], retire: string[], unretire: string[] }`.

- [ ] **Step 1: Failing tests** for `planImport`: new id → `insert`; known id → `update`; id only in DB and not retired →
  `retire`; retired id back in files → `unretire` and `update`; nothing is ever deleted.
- [ ] **Step 2:** `npm test` → fail.
- [ ] **Step 3:** Implement `planImport`. `import.mjs`: refuse to run without `DATABASE_URL`; run `loadBank` and stop on
  errors; read `id, retired` from `exam_questions`; in one transaction insert/update (columns `id, topic_id, group_id,
  section_id, difficulty, type, content, correct, retired=false, updated_at=now()`, where `content` is
  `{ code?, choices, en: {prompt, choices, explanation}, ar: {…} }` without `correct`) and set `retired=true` for
  `retire`; print the plan counts and the new totals by group and difficulty. `--dry-run` prints the plan only.
- [ ] **Step 4:** `npm test` → pass. After Task 5 is deployed, the owner runs `DATABASE_URL=… npm run import -- --dry-run`
  against Neon. Expected: "0 to insert" on the empty bank.
- [ ] **Step 5:** Commit: `feat: import the bank into Neon`.

### Task 4: Writing guide and the bank's CI

**Files:**
- Create (bank): `README.md`, `.github/workflows/validate.yml`

- [ ] **Step 1:** `README.md`: what the repo is (private source of the exam; Neon holds the working copy); the question
  format (spec 4.2) with one full example per type; the writing guide (spec 4.6) as a checklist; targets per topic
  (about 20, mix 40/40/20 by difficulty, 60/20/20 by type); the batch workflow (branch → PR → owner review → merge →
  `npm run import`); "never edit Neon by hand".
- [ ] **Step 2:** `validate.yml`: on pull request and push, Node 22, `npm ci`, `npm test`, `npm run validate`.
- [ ] **Step 3:** Commit and push a branch; open a PR; the check passes. Commit: `docs: writing guide and CI`.

---

## Part B: server (`angular-lab/server`)

All server tasks: run `./mvnw test` from `server/`. Integration tests extend the existing Testcontainers setup.

### Task 5: Schema and a shared test browser

**Files:**
- Create: `server/src/main/resources/db/migration/V7__exam.sql`
- Create: `server/src/test/java/com/angularlab/server/TestBrowser.java`
- Modify: `server/src/test/java/com/angularlab/server/ApiIntegrationTests.java` (use `TestBrowser`)
- Create: `server/src/test/java/com/angularlab/server/exam/ExamFixtures.java`
- Create: `server/src/test/java/com/angularlab/server/exam/ExamSchemaTests.java`

**Interfaces:**
- Produces: tables per spec section 5 (with `exam_attempts.holder_name TEXT NOT NULL`); `TestBrowser` (moved from the
  inner `Browser` class: cookies, `csrfToken()`, `send(method, path, json)`, `register(email)`, returning
  `Reply(status, body)`); `ExamFixtures.seedBank(JdbcClient jdbc, int perCell)` inserting generated questions
  (`fx-<group>-<difficulty>-<n>`, 4 choices `a..d`, correct `a` or rotated) for every group and difficulty, topic ids
  `<group>-t1..tN` matching today's topic counts per group.
- Also in V7: replace the `analytics_events.type` CHECK to add `'exam_started', 'exam_submitted', 'certificate_viewed'`.

- [ ] **Step 1: Failing test** `ExamSchemaTests.second_open_attempt_is_rejected`: insert a user, then two
  `exam_attempts` rows with `status='in_progress'` for that user → the second throws a unique-violation.
- [ ] **Step 2:** `./mvnw test -Dtest=ExamSchemaTests` → fails (no table).
- [ ] **Step 3:** Write `V7__exam.sql` exactly as spec section 5 (+ `holder_name`, + analytics CHECK). Move `Browser` to
  `TestBrowser`; `ApiIntegrationTests` keeps passing unchanged in behaviour.
- [ ] **Step 4:** `./mvnw test` → all pass (45 existing + 1).
- [ ] **Step 5:** Commit: `feat(exam): schema`.

### Task 6: Rules and quotas

**Files:**
- Create: `server/src/main/java/com/angularlab/server/exam/ExamRules.java`, `Apportion.java`
- Test: `server/src/test/java/com/angularlab/server/exam/ApportionTests.java`

**Interfaces:**
- Produces: `final class ExamRules` with `QUESTIONS=50`, `MINUTES=75`, `PASS_PERCENT=70`, `DISTINCTION_PERCENT=90`,
  `GRACE=Duration.ofSeconds(15)`, `MIN_BANK=350`, `DIFFICULTIES=List.of("medium","hard","very-hard")`,
  `DIFFICULTY_SPLIT=Map.of("medium",20,"hard",20,"very-hard",10)`,
  `GROUP_ORDER=List.of("fundamentals","forms-navigation","reactivity","services-data","performance","quality","advanced")`.
  `static Map<String,Integer> Apportion.largestRemainder(LinkedHashMap<String,Integer> weights, int total)`: floor of
  each share, then +1 to the largest remainders, ties to the earlier key; keys keep their order.

- [ ] **Step 1: Failing tests:** today's topic counts `{fundamentals:9, forms-navigation:3, reactivity:3,
  services-data:5, performance:4, quality:5, advanced:5}` with total 50 → `{13,5,5,7,6,7,7}`; sums always equal
  `total`; a zero weight gets 0; equal remainders go to the earlier key.
- [ ] **Step 2:** run → fail. **Step 3:** implement. **Step 4:** run → pass.
- [ ] **Step 5:** Commit: `feat(exam): rules and quotas`.

### Task 7: The bank reader and the picker

**Files:**
- Create: `exam/BankQuestion.java`, `exam/QuestionBank.java`, `exam/QuestionPicker.java`
- Test: `exam/QuestionPickerTests.java` (unit, no DB), `exam/QuestionBankTests.java` (Testcontainers)

**Interfaces:**
- Produces:
  - `record BankQuestion(String id, String topicId, String groupId, String sectionId, String difficulty, String type, JsonNode content, List<String> correct)`; `List<String> choiceIds()` reads `content.choices`.
  - `QuestionBank`: `List<BankQuestion> active()`; `Map<String,Integer> topicsPerGroup()` (distinct topics per group
    among active questions, in `ExamRules.GROUP_ORDER`); `boolean ready()` (≥ `MIN_BANK` active and every group × difficulty
    non-empty); `Map<String,Instant> seenBy(UUID userId)` (question id → latest `started_at` of attempts containing it).
  - `QuestionPicker.pick(List<BankQuestion> bank, Map<String,Integer> topicsPerGroup, Map<String,Instant> seen, RandomGenerator random): List<BankQuestion>` (size 50, shuffled), algorithm per spec 6.3.

- [ ] **Step 1: Failing tests** (`QuestionPickerTests`, bank built in memory, `new SplittableRandom(42)`):
  - `picks_fifty_with_group_quotas`: counts per group = `{13,5,5,7,6,7,7}`.
  - `picks_difficulty_split`: 20/20/10.
  - `prefers_unseen`: bank of 100 per cell, `seen` holds 60 of a cell → none of the 60 chosen.
  - `falls_back_to_least_recently_seen` when a cell is all seen: chosen ones have the oldest `seen` instants.
  - `borrows_a_neighbour_difficulty` when a cell is empty: still 50, group quota kept.
  - `spreads_topics`: with enough questions, no topic more than 3 times.
  - `no_duplicates`, `same_seed_same_pick`.
  `QuestionBankTests`: `ready_needs_350_and_every_cell` (349 → false; 350 with one empty cell → false; full → true);
  `retired_questions_are_not_active`.
- [ ] **Step 2:** run → fail. **Step 3:** implement (group quotas via `Apportion`; difficulty quotas: apportion each
  difficulty's total across groups in proportion to group quotas, then fix each group's row sum with largest remainder;
  fill each cell unseen-first in random order, then least recently seen; topic spread as a tie-break). **Step 4:** pass.
- [ ] **Step 5:** Commit: `feat(exam): bank reader and picker`.

### Task 8: Start, view and resume

**Files:**
- Create: `exam/ExamDtos.java`, `exam/ExamException.java`, `exam/ExamService.java`, `exam/ExamController.java`
- Modify: `web/ApiExceptionHandler.java` (map `ExamException`)
- Test: `exam/ExamApiTests.java` (Testcontainers, `TestBrowser`, `ExamFixtures.seedBank(jdbc, 20)`)

**Interfaces:**
- Produces:
  - `record StartRequest(@NotBlank String confirmedName)`.
  - `record QuestionView(int position, String type, boolean multi, String topicId, String code, LocalizedView en, LocalizedView ar)`; `record LocalizedView(String prompt, List<String> choices)`.
  - `record AttemptView(UUID id, Instant deadline, Instant serverNow, List<QuestionView> questions, Map<Integer,List<Integer>> answers)`.
  - `class ExamException extends RuntimeException` with `HttpStatus status`, `String code`, `Map<String,String> fields`; handler returns `ApiError(code, fields)`.
  - `ExamService.start(UUID userId, String confirmedName): AttemptView`; `ExamService.view(UUID userId, UUID attemptId): AttemptView`.
  - `POST /api/exam/attempts` (201 + view), `GET /api/exam/attempts/{id}`.
- Name rule: `^[\p{IsLatin}][\p{IsLatin} .'\-]{1,59}$` after trim.

- [ ] **Step 1: Failing tests:**
  - `guest_cannot_start` → 401.
  - `start_returns_fifty_questions_and_a_75_minute_deadline` (deadline − serverNow within 75 min ± 5 s).
  - `view_never_contains_answers`: the raw JSON body contains none of `"correct"`, `"explanation"`, and none of the
    fixture choice ids as values of an `id` key; choices are text arrays.
  - `start_twice_returns_the_open_attempt`: second POST → 409, `message="open_attempt"`, `fields.attemptId` = first id;
    two concurrent POSTs (two threads) → exactly one row `in_progress`.
  - `start_rejects_non_latin_name`: `"يوسف"` → 400; `"Y"` → 400; `"Youssef Ezzat"` → 201.
  - `bank_not_ready`: with an empty bank → 503, `message="bank_not_ready"`.
  - `resume_keeps_order_and_deadline`: GET after start equals the start view (same positions, choices, deadline).
- [ ] **Step 2:** run → fail. **Step 3:** implement (one transaction; shuffle each question's choice ids into
  `choice_order`; catch the unique violation and return 409 `open_attempt`). **Step 4:** pass.
- [ ] **Step 5:** Commit: `feat(exam): start and resume an attempt`.

### Task 9: Saving answers

**Files:**
- Modify: `exam/ExamService.java`, `exam/ExamController.java`
- Test: `exam/ExamApiTests.java`

**Interfaces:**
- Produces: `ExamService.saveAnswer(UUID userId, UUID attemptId, int position, List<Integer> choices): void`;
  `PUT /api/exam/attempts/{id}/answers/{position}` body `{ "choices": [int] }` → 204.

- [ ] **Step 1: Failing tests:**
  - `saves_and_returns_answers`: PUT `[2]` at 0, `[0,3]` at 5 → GET shows `{0:[2],5:[0,3]}`; PUT `[]` clears.
  - `rejects_bad_positions`: position 50 → 400; choice index ≥ choice count → 400; two choices on a non-`multi` → 400.
  - `other_users_attempt_is_404` for GET, PUT, submit and result.
  - `rejects_after_deadline_plus_grace`: set `deadline = now() - 20s` in the DB → 409 `expired`;
    `deadline = now() - 10s` → 204 (grace).
- [ ] **Step 2:** fail. **Step 3:** implement. **Step 4:** pass. **Step 5:** Commit: `feat(exam): save answers`.

### Task 10: Grading, expiry and results

**Files:**
- Create: `exam/Grader.java`
- Modify: `exam/ExamService.java`, `exam/ExamController.java`
- Test: `exam/GraderTests.java` (unit), `exam/ExamApiTests.java`

**Interfaces:**
- Produces:
  - `record GroupScore(String groupId, int correct, int total, int percent)`; `record StudyTopic(String topicId, List<String> sectionIds, int missed)`; `record Breakdown(List<GroupScore> groups, List<StudyTopic> study)` (study: most missed first, at most 5).
  - `record Grade(int correctCount, int total, int percent, boolean passed, boolean distinction, Breakdown breakdown)`.
  - `Grader.grade(List<AttemptRow> rows, Map<String,BankQuestion> questions): Grade` where `record AttemptRow(int position, String questionId, List<String> choiceOrder, List<Integer> answer)`.
  - `record ResultView(UUID attemptId, int percent, int correctCount, int total, boolean passed, boolean distinction, Breakdown breakdown, Instant submittedAt, Instant nextAttemptAt, String certificateId)`.
  - `ExamService.submit(UUID userId, UUID attemptId): ResultView` (idempotent); `ExamService.result(...)`;
    `int gradeExpired()` annotated `@Scheduled(fixedDelayString = "${app.exam.expiry-sweep:PT5M}")`.
  - `POST /api/exam/attempts/{id}/submit`, `GET /api/exam/attempts/{id}/result`.

- [ ] **Step 1: Failing tests:**
  - `GraderTests`: single right/wrong; `multi` exact set only (subset → wrong); unanswered → wrong; percent rounds
    (35/50 → 70 → passed; 34/50 → 68 → not); 45/50 → 90 → distinction; breakdown per group; study topics most missed
    first, max 5, section ids of the wrong questions, no question ids or answers in the output.
  - `ExamApiTests.submit_grades_once`: answer all correctly via positions read from the DB, submit twice → same result,
    `percent=100`, one `graded` row.
  - `view_after_deadline_grades_and_returns_409_graded` with `fields.attemptId`.
  - `gradeExpired_grades_abandoned_attempts`: deadline 1 min ago, call `examService.gradeExpired()` → status `graded`.
  - `result_never_contains_answers` (same JSON check as Task 8).
- [ ] **Step 2:** fail. **Step 3:** implement (grading and Task 12's certificate issue share one transaction; leave a
  `CertificateService` hook that returns `null` until Task 12). **Step 4:** pass.
- [ ] **Step 5:** Commit: `feat(exam): grading, expiry and results`.

### Task 11: Cooldown and status

**Files:**
- Create: `exam/CooldownPolicy.java`
- Modify: `exam/ExamService.java`, `exam/ExamController.java`
- Test: `exam/CooldownPolicyTests.java`, `exam/ExamApiTests.java`

**Interfaces:**
- Produces:
  - `record GradedAttempt(Instant submittedAt, boolean passed)`; `CooldownPolicy.nextStart(List<GradedAttempt> newestFirst): Optional<Instant>`.
  - `record StatusView(boolean available, boolean canStart, Instant cooldownUntil, OpenAttempt openAttempt, LastResult lastResult, List<CertificateSummary> certificates, Instant serverNow, Rules rules)` with `OpenAttempt(UUID id, Instant deadline)`, `LastResult(UUID attemptId, int percent, boolean passed, Instant submittedAt)`, `CertificateSummary(String id, int percent, boolean distinction, Instant issuedAt)`, `Rules(int questions, int minutes, int passPercent, int distinctionPercent)`.
  - `GET /api/exam/status`. `start` now also throws 409 `cooldown` (`fields.cooldownUntil`, ISO-8601) and 409 `has_distinction`.

- [ ] **Step 1: Failing tests:**
  - `CooldownPolicyTests`: no attempts → empty; one fail at T → T+1d; three fails → last+1d; four → +3d; five → +3d;
    six → +7d; fail, fail, pass, fail → last+1d (reset); last attempt passed → empty.
  - `status_for_a_new_user`: `available=true, canStart=true`, rules 50/75/70/90.
  - `start_during_cooldown_is_409`; `status_shows_open_attempt`; `distinction_holder_cannot_start` (after Task 12 lands,
    keep this test `@Disabled` with a note until then, or seed a certificate row directly).
- [ ] **Step 2:** fail. **Step 3:** implement. **Step 4:** pass. **Step 5:** Commit: `feat(exam): retake waits and status`.

### Task 12: Certificates (issue and public view)

**Files:**
- Create: `exam/CertificateIds.java`, `exam/CertificateService.java`, `exam/CertificateController.java`
- Modify: `auth/SecurityConfig.java` (permit `GET /api/certificates/**`), `exam/ExamService.java` (issue on pass), `src/main/resources/application.properties` (`app.site-url`)
- Test: `exam/CertificateIdsTests.java`, `exam/CertificateApiTests.java`

**Interfaces:**
- Produces:
  - `CertificateIds.next(RandomGenerator random): String` → matches `^AL-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$`.
  - `record CertificateView(String id, String holderName, int percent, boolean distinction, Instant issuedAt)`.
  - `CertificateService.issueIfEarned(UUID userId, UUID attemptId, Grade grade, String holderName): String /* id or null */`; `Optional<CertificateView> find(String id)`.
  - `GET /api/certificates/{id}` (public).

- [ ] **Step 1: Failing tests:** id format over 1,000 draws, no I/L/O/U; first pass issues one; a second plain pass
  issues none; a later distinction pass issues a new one and the first stays; a fail issues none; `GET` works without
  login, returns `holderName` from the attempt, and the JSON has no `email` key; unknown id → 404; the result of a
  passing attempt carries `certificateId`.
- [ ] **Step 2:** fail. **Step 3:** implement (retry `next` on primary-key collision). **Step 4:** pass; re-enable the
  Task 11 distinction test.
- [ ] **Step 5:** Commit: `feat(exam): certificates`.

### Task 13: The certificate PDF

**Files:**
- Modify: `server/pom.xml` (`com.github.librepdf:openpdf`, `com.google.zxing:core`, latest stable)
- Create: `server/src/main/resources/fonts/` (`PlayfairDisplay-Bold.ttf`, `CormorantGaramond-Medium.ttf`, `CormorantGaramond-SemiBold.ttf`, `Inter-Regular.ttf`, `Inter-Medium.ttf`, `MrsSaintDelafield-Regular.ttf`, and each family's `OFL.txt`, downloaded from Google Fonts / the projects' GitHub)
- Create: `exam/CertificatePdf.java`; Modify: `exam/CertificateController.java`
- Test: `exam/CertificatePdfTests.java`

**Interfaces:**
- Produces: `CertificatePdf.render(CertificateView certificate, String verifyUrl): byte[]`;
  `GET /api/certificates/{id}/pdf` → `application/pdf`, `Content-Disposition: attachment; filename="Angular-Lab-Certificate-<id>.pdf"`, `Cache-Control: public, max-age=86400`.

- [ ] **Step 1: Failing tests:** the PDF starts with `%PDF`; one page; A4 landscape (842 × 595 pt); extracted text
  (OpenPDF `PdfTextExtractor`) contains the holder's name, the id, "Certificate", the score, "WITH DISTINCTION" only
  when distinction, "Youssef Ezzat" and "Founder, Angular Lab"; metadata title "Angular Lab Certificate"; renders under
  200 ms after the first call; the endpoint works without login.
- [ ] **Step 2:** fail.
- [ ] **Step 3:** implement the layout of spec section 8.2 with `PdfContentByte` (absolute positions, centred text):
  paper fill; double gold border (outer 0.75 pt, inner 2.5 pt, 18 pt apart) with small diamond corner ornaments;
  `‹ Angular Lab ›` (gold brackets); "CERTIFICATE" letter-spaced and "of Completion" in Cormorant; a gold rule with a
  diamond; "This is to certify that"; the name in Playfair Display Bold (shrink from 44 pt until it fits 70% of the
  width); a gold rule; the two-line statement in Inter; a rosette seal (concentric gold circles, "WITH DISTINCTION" or
  "PASSED" on a quieter outline seal); "Score NN%"; bottom row: date of issue (left), the signature block (centre: "Youssef
  Ezzat" in Mrs Saint Delafield 34 pt, gold line, "Youssef Ezzat" in Inter, "Founder, Angular Lab"), the QR code
  (right, ZXing `QRCodeWriter`, drawn as filled squares, linking `verifyUrl`); footer "Certificate ID AL-… · <verifyUrl>".
- [ ] **Step 4:** pass. Save one sample to `server/target/sample-certificate.pdf` in the test and attach a screenshot
  of it to the PR for the owner to review.
- [ ] **Step 5:** Commit: `feat(exam): certificate PDF`.

### Task 14: Analytics events (both sides)

**Files:**
- Modify: `server/.../analytics/AnalyticsDtos.java` (`TYPES` + `exam_started|exam_submitted|certificate_viewed`)
- Modify: `src/app/core/analytics/analytics.service.ts` (`AnalyticsEventType`)
- Test: existing analytics tests + one new case each side

- [ ] **Step 1:** Failing tests: the server accepts an `exam_started` event with `topicId: "final-exam"`; the frontend
  type accepts the three names (a spec calling `track('exam_started', 'final-exam')`).
- [ ] **Step 2–4:** fail → implement → pass. The three events always use `topicId` `"final-exam"` (the column is
  NOT NULL).
- [ ] **Step 5:** Commit: `feat(exam): analytics events`.

---

## Part C: frontend (`angular-lab/src/app/exam`)

All frontend tasks: `npx ng test --watch=false --browsers=ChromeHeadless`.

### Task 15: Models, API, clock and translations

**Files:**
- Create: `src/app/exam/exam.models.ts`, `exam-api.service.ts`, `exam-clock.ts`, `exam.en.ts`, `exam.ar.ts`
- Modify: `src/app/core/i18n/types.ts` (`Area` += `'exam'`), `src/app/core/i18n/arabic.ts` (`exam: examAr as Dict`)
- Test: `exam-api.service.spec.ts`, `exam-clock.spec.ts`

**Interfaces:**
- Produces:
  - In `exam.models.ts`, TypeScript mirrors of the server records, named: `ExamStatus` (= `StatusView`),
    `AttemptView`, `QuestionView`, `LocalizedView`, `ExamResult` (= `ResultView`), `Breakdown`, `GroupScore`,
    `StudyTopic`, `CertificateView` (dates as ISO strings).
  - `ExamApiService`: `status(): Promise<ExamStatus>`, `start(confirmedName: string): Promise<AttemptView>`,
    `attempt(id: string): Promise<AttemptView>`, `saveAnswer(id: string, position: number, choices: number[]): Promise<void>`,
    `submit(id: string): Promise<ExamResult>`, `result(id: string): Promise<ExamResult>`,
    `certificate(id: string): Promise<CertificateView>`, `pdfUrl(id: string): string`. Failures reject with
    `ExamApiError { status: number; code: string; fields: Record<string,string> }` (from `ApiError.message/fields`).
  - `createExamClock(deadline: string, serverNow: string, now?: () => number): { remainingMs: Signal<number>; expired: Signal<boolean>; destroy(): void }` ticking every 250 ms.
  - `examEn`: every string the four pages use (rules, buttons, states, errors, result, certificate page).

- [ ] **Step 1: Failing tests:** clock with `serverNow` 10 minutes ahead of `now()` and deadline 75 min after
  `serverNow` → `remainingMs` ≈ 75 min, not 85 or 65; clock reaches 0 and `expired()` becomes true (fake timers);
  API maps a 409 `{message:"cooldown", fields:{cooldownUntil:"…"}}` to `ExamApiError` with `code="cooldown"`;
  `saveAnswer` sends `PUT /api/exam/attempts/x/answers/3` with `{choices:[1]}`; Arabic keys exist for every English key
  (follow the existing `translations.spec.ts` pattern).
- [ ] **Step 2–4:** fail → implement → pass. **Step 5:** Commit: `feat(exam): models, API and clock`.

### Task 16: `/exam` page

**Files:**
- Create: `src/app/exam/exam-page.component.ts` (+ spec)
- Modify: `src/app/app.routes.ts` (in the learn layout children: `{ path: 'exam', loadComponent: …, title: 'Final exam' }`)

**Interfaces:**
- Consumes: `ExamApiService.status/start`, `AccountService.signedIn/name`.
- Produces: route `/exam`; on start success navigates to `/exam/attempt/<id>`; on `open_attempt` navigates there too.

- [ ] **Step 1: Failing tests (one per state):** guest → rules + link to `/login?returnUrl=/exam`; `available:false` →
  "coming soon", no Start; can start → Start opens the name step pre-filled with the account name if Latin, empty if
  Arabic; submitting `يوسف` shows the Latin-letters error and does not call `start`; cooldown → countdown to
  `cooldownUntil` and no Start; open attempt → Resume with time left; certificates listed with links to
  `/certificate/<id>`; server waking (status slower than the existing `SLOW_AFTER_MS`) → the existing waking message.
- [ ] **Step 2–4:** fail → implement (layout in the style of the Dashboard: page header, rules card, action card,
  certificates list) → pass. **Step 5:** Commit: `feat(exam): exam page`.

### Task 17: Taking the exam

**Files:**
- Create: `src/app/exam/attempt-store.ts`, `src/app/exam/attempt-page.component.ts`, `src/app/exam/question-card.component.ts` (+ specs)
- Modify: `src/app/app.routes.ts` (top level, beside `workspace`: `{ path: 'exam/attempt/:id', loadComponent: …, title: 'Final exam' }`)

**Interfaces:**
- Consumes: `ExamApiService.attempt/saveAnswer/submit`, `createExamClock`.
- Produces: `ExamAttemptStore` (provided by the page): `load(id: string): Promise<void>`, `questions: Signal<QuestionView[]>`,
  `answers: Signal<Map<number, number[]>>`, `saveState: Signal<Map<number, 'saving' | 'saved' | 'retrying'>>`,
  `answer(position: number, choices: number[]): void` (optimistic, queued, retried at 1 s, 2 s, 4 s, then every 8 s;
  re-sent on `online`), `flagged: Signal<Set<number>>` (sessionStorage key `angular-lab:exam-flags:<id>`),
  `current: WritableSignal<number>`, `submit(): Promise<ExamResult>`.

- [ ] **Step 1: Failing tests:** load shows question 1 of 50 with its group label and type; choosing saves (one PUT,
  "Saved"); a failed PUT shows "Not saved, retrying" and succeeds on retry; `multi` shows checkboxes and "choose all
  that apply"; `bug` code shows line numbers; navigator marks answered and flagged; the language switch swaps prompt and
  choices to Arabic from the same payload without a request; at `remainingMs` 0 the page submits once and routes to
  `/exam/result/<id>`; Submit shows a confirm with the unanswered and flagged counts; a 409 `graded` on load routes to
  the result; the timer is amber under 10 min and red under 1 min.
- [ ] **Step 2–4:** fail → implement (full-screen layout like `workspace-page`: header with `<app-logo-mark>`, "Final
  exam", timer and Submit; navigator column; question column; layout per spec 7.2; on phones the navigator becomes a
  horizontal strip) → pass. **Step 5:** Commit: `feat(exam): taking the exam`.

### Task 18: Result page

**Files:**
- Create: `src/app/exam/result-page.component.ts` (+ spec)
- Modify: `src/app/app.routes.ts` (learn layout: `exam/result/:id`)

- [ ] **Step 1: Failing tests:** pass with distinction → score, "with distinction", "View certificate" to
  `/certificate/<id>`; fail → per-group bars (`scaleX`, as the Dashboard bars), up to 5 study topics with links to
  `/learn/<topic>/<section>` and titles through `topicText`, and "Next attempt in …"; no element shows a question
  prompt or a choice.
- [ ] **Step 2–4:** fail → implement → pass. **Step 5:** Commit: `feat(exam): result page`.

### Task 19: Certificate page

**Files:**
- Create: `src/app/exam/certificate-page.component.ts`, `src/app/exam/certificate-sheet.component.ts` (+ specs)
- Create: `public/fonts/` WOFF2 files for Playfair Display Bold, Cormorant Garamond 500/600 and Mrs Saint Delafield (Latin subset), with `@font-face` in the component styles
- Modify: `src/app/app.routes.ts` (site layout: `certificate/:id`, `data: { savePrompt: false }`)

**Interfaces:**
- Consumes: `ExamApiService.certificate/pdfUrl`; `SITE_URL`.
- Produces: `CertificateSheetComponent` input `certificate: CertificateView` (the HTML twin of the PDF, spec 8.2,
  scaled with CSS `aspect-ratio: 842 / 595`).

- [ ] **Step 1: Failing tests:** found → the sheet shows the name, score, date (`Intl.DateTimeFormat('en-GB',
  {day:'numeric', month:'long', year:'numeric'})`), id and "Verified certificate"; Download links to
  `/api/certificates/<id>/pdf`; Add to LinkedIn links to
  `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=Angular%20Lab%20Certificate&organizationName=Angular%20Lab&issueYear=<yyyy>&issueMonth=<m>&certUrl=<encoded SITE_URL/certificate/id>&certId=<id>`;
  Copy link copies `SITE_URL + '/certificate/' + id`; not found → the not-found message; the page sets
  `<meta name="robots" content="noindex">`; tracks `certificate_viewed` once.
- [ ] **Step 2–4:** fail → implement → pass. Check the CSP: no new origin is needed (fonts are self-hosted).
- [ ] **Step 5:** Commit: `feat(exam): certificate page`.

### Task 20: Entry points (owner-approved, spec 7.1)

**Files:**
- Modify: `src/app/learn/layout/top-navbar.component.ts` (+ spec): the "Final exam" link
- Modify: `src/app/shared/mobile-nav.component.ts` (+ spec): "Exam" replaces "Saved"
- Modify: `src/app/pages/home/home.component.ts`, `home.en.ts`, `home.ar.ts` (+ spec): the exam section
- Modify: `src/app/pages/dashboard/dashboard.component.ts` (+ en/ar, spec): exam card and "Saved topics" link
- Modify: `src/app/pages/journey/journey.component.ts` (+ en/ar, spec): last milestone
- Modify: `src/app/learn/quiz/topic-complete.component.ts` (+ en/ar, spec): the "Ready for the final exam?" line
- Modify: `src/app/shared/icon.component.ts`: add an `award` icon (outline medal) to `ICON_NAMES`
- Modify: `src/app/core/i18n/en.ts`, `ar.ts`: `nav.exam` ("Final exam" / "الامتحان النهائي"), `mobileNav.exam` ("Exam" / "الامتحان")

- [ ] **Step 1: Failing tests:**
  - Navbar: a link to `/exam` labelled `nav.exam`, after the Dashboard link, with the `award` icon and the class
    `nav-exam` (gold outline: `border border-gold-400/60 bg-gold-500/10 text-gold-300`); `routerLinkActive` like the others.
  - Mobile bar: five items, in order home, topics, journey, dashboard, exam; no `/bookmarks` link; the exam item links
    to `/exam` with `aria-label` `mobileNav.exam`.
  - Home: a `section[data-testid="home-exam"]` after the curriculum section, with the heading, the three facts
    (50 questions, 75 minutes, a shareable verified certificate), a `<app-certificate-sheet>`-like static preview (a
    small CSS miniature, sample name "Your Name", no API call), and a link to `/exam`; the prerendered `/` HTML
    contains `data-testid="home-exam"` (check in `scripts/check-seo.mjs` style or a spec on the component).
  - Dashboard: a card `data-testid="dashboard-exam"` linking to `/exam`; for a signed-in user with a certificate it
    says "Certificate earned" and links to `/certificate/<id>` too (status fetched once); for a guest it markets the exam
    without calling the API; a link to `/bookmarks` labelled "Saved topics".
  - Journey: the last item is the exam milestone linking to `/exam`.
  - Topic complete: when the finished topic is the last of its group, a line linking to `/exam`.
- [ ] **Step 2:** run → fail.
- [ ] **Step 3:** implement. Home section design: full-width band on `bg-stone-900` with a gold top rule, two columns
  from `lg` (text left, the tilted certificate miniature right, `appReveal="tilt"` with sheen), one column on phones;
  heading "Finish with a certificate you can share" / "اختم الكورس بشهادة تقدر تشاركها"; primary button "See the exam"
  / "شوف الامتحان". Dashboard card: the same gold accent as the hero card, award icon, one line of pitch, one button.
- [ ] **Step 4:** run → pass; `npm run build` → the home page still prerenders, `scripts/check-seo.mjs` passes.
- [ ] **Step 5:** Commit: `feat(exam): entry points in the navbar, home, mobile bar, dashboard and journey`.

### Task 21: E2E

**Files:**
- Create: `e2e/exam.e2e.mjs` (same harness as `e2e/smoke.e2e.mjs`)

- [ ] **Step 1:** Tests with `page.route('**/api/**', …)` serving a mocked signed-in user, a status, a 3-question
  attempt (mock exam), save, submit and result, and a certificate:
  - `takes_a_mocked_exam_end_to_end`: start → answer 3 → submit → result shows the score.
  - `resumes_after_refresh_with_the_clock_running`: reload mid-exam → same question and answers, timer lower.
  - `shows_a_certificate`: `/certificate/AL-TEST-0001` shows the name; no CSP violations on any page.
- [ ] **Step 2:** `npm run build && npm run e2e` → pass. **Step 3:** Commit: `test(exam): end-to-end`.

---

## Part D: content and launch

### Task 22: Bank content, in batches

Run in the bank repo, one PR per batch, by group. Each PR: questions for every topic of the group, about 20 per topic,
mix 40/40/20 by difficulty and about 45/20/20/15 by type (`single`+`multi`/`predict`/`bug`/`refactor`), both languages, `npm run validate` green, `npm run stats` output
pasted in the PR description. The owner reviews and merges, then runs `npm run import`.

| Batch | Group | Topics | Target | Status (6 Dec 2026) |
|---|---|---|---|---|
| 1 | reactivity | 3 | 60 | done, in bank `main` |
| 2 | fundamentals | 9 | 180 | done, branch `batch/fundamentals` |
| 3 | forms-navigation | 3 | 60 | done, branch `batch/forms-navigation` |
| 4 | services-data | 5 | 100 | done, in bank `main` |
| 5 | performance | 4 | 80 | done, branch `batch/performance` |
| 6 | quality | 5 | 100 | `accessibility` done (20); animations, error-handling, security, testing to write (80) |
| 7 | advanced | 5 | 100 | to write: devtools, drag-drop, dynamic-components, i18n, ssr |
| 8 | signal-forms | 1 | 20 | to write (group `reactivity`, so it goes to `questions/reactivity/signal-forms.json`) |

Bank state: 480 questions. The branches are stacked (`fundamentals` → `forms-navigation` → `performance` → `quality`) and
unmerged; `batch/quality` holds everything. Merging them into the bank's `main` waits for the owner's "Merge and push bank".

The exam opens on its own (`ready()`) once the bank reaches 350 with every cell covered, which happens during batch 4
or 5. Writers read the matching lessons in `src/app/learn/...` first and stay within what the course teaches plus
widely used Angular 22 APIs.

### Task 22a: The "improve the code" type (`refactor`), added 2026-12-06 (DONE 2026-12-06: lab commit `ffea695`, bank commit `89d48a6`)

The owner asked for a fifth question form: working code, and the learner chooses the change that improves it most. It
is still multiple choice with exactly one correct answer. It must land before the launch check (Task 23), so that `V8`
deploys with `V7`.

**Files:**
- Bank repo: `scripts/lib/bank.mjs` (`TYPES`; one correct answer for `refactor`; code required for `refactor`),
  `scripts/lib/verify.mjs` (`NEEDS_A_CHECK` gains `refactor`), `schema/` (type enum), `test/` (validator cases),
  `README.md` (type table and the writing guide).
- Server: create `server/src/main/resources/db/migration/V8__exam_refactor_type.sql`; modify
  `server/src/test/java/com/angularlab/server/exam/ExamFixtures.java` (rotate five types; `refactor` carries code) and
  `ExamApiTests.java` (`predict_and_bug_questions_carry_code_and_the_others_do_not` covers `refactor`).
- Frontend: `src/app/exam/exam.models.ts` (`QuestionType`), `exam.en.ts` (`refactor: 'Improve the code'`), `exam.ar.ts`
  (`refactor: 'حسِّن الكود'`), `question-card.component.ts` (line numbers for `refactor` as for `bug`) and its spec.

**Interfaces:**
- Produces: `type = 'refactor'` in Neon, the attempt view and `QuestionType`; `code` present on every `refactor` question.

- [ ] **Step 1: Bank tests first.** In the bank's validator tests: a `refactor` question without `en.code` fails; a
  `refactor` with two correct choices fails; a valid `refactor` passes; a `refactor` without a check fails coverage. Run
  `npm test`: the new cases fail.
- [ ] **Step 2: Bank change.** Add `refactor` to `TYPES`, to the one-correct rule and the code-required rule, and to
  `NEEDS_A_CHECK`. A `refactor` check runs the original code and the correct choice's version and returns
  `{ same: true }` when both produce the same output or DOM (the improvement keeps behaviour). Run `npm test`,
  `npm run validate`, `npm run verify`: all green.
- [ ] **Step 3: Server test first.** `ExamFixtures` rotates `single, multi, predict, bug, refactor`; the code test expects
  code on `predict`, `bug` and `refactor`. Run `./mvnw test -Dtest=ExamApiTests`: fails on the CHECK constraint.
- [ ] **Step 4: `V8__exam_refactor_type.sql`.** Drop the type CHECK on `exam_questions` and add it again with
  `'refactor'`. Do not edit `V7` (local and test databases have already applied it). Run `./mvnw test`: green.
- [ ] **Step 5: Frontend test first.** In `question-card.component.spec.ts`, add `['refactor', 'Improve the code']` to
  the label loop and a case "refactor: shows the code with line numbers, left to right". Run the spec: fails.
- [ ] **Step 6: Frontend change.** Widen `QuestionType`, add both labels, show line numbers for `bug` and `refactor`.
  Run `npm test` and `npm run build`: green.
- [ ] **Step 7: Commit** each repo separately: bank `feat: refactor question type`; lab
  `feat(exam): improve-the-code question type`.

### Task 23: Launch check

- [ ] Merge `phase-8/exam-certificate` (owner: "Merge and push"); Render deploys and runs `V7` and `V8`.
- [ ] `npm run import` from the bank repo; `GET /api/exam/status` → `available: true`.
- [ ] On the live site with a test account: take the exam, refresh mid-exam, fail once (see study advice and the
  1-day wait), pass with a second test account, open `/certificate/<id>` logged out, download the PDF on desktop and on a
  phone, scan the QR code, try Add to LinkedIn.
- [ ] Check the CSP on the four pages (no violations in the console) and Lighthouse on `/certificate/<id>`.
- [ ] Update `docs/PLAN.md` Phase 8 with "Status: done" and the numbers (questions in the bank, tests).
