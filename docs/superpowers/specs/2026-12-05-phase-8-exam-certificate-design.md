# Phase 8: Final exam and certificate. Design

Status: approved by the owner on 5 December 2026. Branch `phase-8/exam-certificate`.
Every decision marked **Owner** was made by the project owner in conversation on 5 December 2026. Decisions marked
**Proposed** were made by Claude and are open to correction while this document is reviewed.

**Update, 6 December 2026 (Owner):** the exam stays multiple choice only and "write code" is dropped, not deferred; a
fifth type, "improve the code" (`refactor`), joins the four; the type mix becomes 45/20/20/15; every question is about
current Angular 22, with older APIs only as wrong choices. Sections 1, 2 (D2, D9), 4.2, 4.3, 4.5, 4.6 and 5.1 carry it.

---

## 1. Intent

Angular Lab teaches Angular in 34 topics across 7 groups, with a short quiz per topic. Phase 8 adds the last piece: a
**final exam over the whole course** and a **certificate** for those who pass.

The certificate is meant to be shared (LinkedIn, a CV, an employer), so it has to be **trustworthy**: the exam is graded
only on the server, the browser never sees a correct answer, and anyone can check a certificate on a public page.

### Goals
- A timed exam of 50 questions drawn from a large, varied, server-side bank covering all of Angular.
- Grading, timing and certificate issuing happen only on the server.
- A learner who fails is told which areas were weak and what to study, without learning which answers were right.
- A formal, elegant PDF certificate and a public verification page.
- Arabic and English for every question, with English technical terms kept in the Arabic text, like the rest of the site.

### Non-goals (this phase)
- "Write code" questions, now and later. The certificate exam is multiple choice only; writing code stays in the lesson
  tasks of the editor, which already run and check the learner's code. (2026-12-06, replaces "deferred".) **Owner**
- Proctoring (webcam, screen recording, tab-switch detection).
- An admin page for writing questions. Questions are written as files and reviewed as pull requests (section 4).
- Exam statistics on `/admin`.
- The custom dark "Continue with Google" button. It is its own task, after this phase. **Owner**

### Anti-goals (would make this a failure even if it works)
- Correct answers reaching the browser in any form: in a payload, a choice id pattern, a result screen or the public repo.
- A timer the learner can stop or extend by refreshing, changing the device clock or going offline.
- A certificate that can be forged or whose page leaks the holder's email.
- Losing answers to a refresh, a closed tab or the free server waking up.

---

## 2. Decisions

| # | Decision | Source |
|---|---|---|
| D1 | A signed-in account is required to **start** the exam (and so to get a certificate). There is no lesson-completion condition: anyone signed in may take it. | Owner (certificate needs login; exam open to all). Starting needs login: Proposed, accepted without objection |
| D2 | Every question is multiple choice; what changes is the form of the question. Types: single choice, multiple choice, "predict the output", "find the bug", and "improve the code" (`refactor`, added 2026-12-06). "Write code" is dropped from the exam for good. Every question is about current Angular (22): older APIs appear only as wrong choices. | Owner |
| D3 | A large bank (target about 700 questions) covering all 34 topics, each tagged with a difficulty: medium, hard or very hard. | Owner (target number: Proposed) |
| D4 | Grading only on the server. The browser receives prompts and choices, never which choice is correct. | Owner |
| D5 | The result shows immediately after submitting (there is no email service). | Owner |
| D6 | A failed result shows the score, a per-group breakdown and the topics to study, with links. It never shows correct answers. | Owner |
| D7 | Retakes: no cap on attempts; after a **failed** attempt the learner waits, and the wait grows with consecutive fails: fails 1 to 3, 1 day; fails 4 and 5, 3 days; fail 6 and later, 7 days. | Owner |
| D8 | A question the learner has seen is not shown again until the bank runs out of unseen ones; choice order is shuffled every time. | Owner |
| D9 | 50 questions, 75 minutes, pass at 70%, "with distinction" at 90%. Difficulty mix 40% medium, 40% hard, 20% very hard. Type mix about 45% single or multiple choice, 20% predict the output, 20% find the bug, 15% improve the code (changed 2026-12-06 from 60/20/20). | Proposed, accepted without objection; type mix updated by the owner |
| D10 | Questions are written in Arabic and English, code identical in both, English technical terms kept in the Arabic. | Owner |
| D11 | The bank's source files live in a **separate private GitHub repository** (`angular-lab-exam-bank`). An import script loads them into Neon. The server reads questions only from Neon. `angular-lab` stays public. | Owner |
| D12 | The timer is owned by the server (a fixed deadline). The browser only displays it, corrected for clock skew. An attempt past its deadline is graded with the answers saved so far. | Owner |
| D13 | The certificate PDF is generated on the server with OpenPDF. | Owner |
| D14 | Certificate: English; the holder's name (confirmed before the exam, in Latin letters: Proposed), frozen at issue; a public verification page `/certificate/<ID>` showing name, date, score and distinction, never the email; Download PDF and Add to LinkedIn. The first certificate is kept; a later pass with distinction issues a new, distinction certificate. | Owner |
| D15 | The certificate looks formal, elegant and well organised, like an official certificate (section 8.2). | Owner |
| D16 | The founder's signature is handwritten in style (Mrs Saint Delafield); the holder's name is printed in a clear, bold font. | Owner |

---

## 3. Constraints

- **Repository is public.** `github.com/YoussefEzzat17/angular-lab` is public. Nothing with answers may be committed
  there: no bank files, no test fixtures with real questions, no seed migrations with questions.
- **Server:** Spring Boot 4.2, Java 25, `JdbcClient` (no JPA entities in new code; follow `ProgressService`), Flyway
  migrations in `server/src/main/resources/db/migration` (next is `V7`), session cookie auth with CSRF
  (`CookieCsrfTokenRepository`), current user from `@AuthenticationPrincipal AppUserPrincipal`. Tests with
  Testcontainers PostgreSQL. Hosted on Render free: 512 MB RAM, sleeps after 15 minutes idle, about 50 s to wake.
- **Database:** Neon PostgreSQL free tier, 0.5 GB. The bank is about 2 MB; attempts add about 50 rows each.
- **Frontend:** Angular 22, zoneless, standalone, signals, OnPush, Tailwind 3.4. Pages not listed in
  `app.routes.server.ts` render on the client (`'**'` is `RenderMode.Client`), which is right for every exam page.
  Bilingual UI through `translator(area, en)` with `*.en.ts` / `*.ar.ts` files and the `isolateLatin` helper
  (`src/app/core/i18n/bidi.ts`) for code inside Arabic text.
- **Content-Security-Policy** (`scripts/add-csp.mjs`): scripts only from the site and Google; `connect-src 'self'`
  plus two hosts. Exam pages need nothing new; the PDF is a same-origin `/api` download.
- **Analytics** (Phase 7) has typed events; new event types must be added on both sides.
- **E2E** (`e2e/smoke.e2e.mjs`) runs the build without the server (`/api` answers 503), so exam E2E tests mock `/api`.

---

## 4. The question bank

### 4.1 Where it lives (D11)

```
angular-lab-exam-bank   (private GitHub repo: the source, reviewed in pull requests)
├── README.md            the schema, the writing guide, the review checklist
├── questions/
│   ├── fundamentals/getting-started.json
│   ├── fundamentals/components.json
│   ├── …                one file per topic, 34 files
├── schema/question.schema.json
├── scripts/validate.mjs  checks every file; runs in the repo's CI on every pull request
├── scripts/import.mjs    validates, then upserts into Neon (DATABASE_URL from the environment, never committed)
└── package.json          "validate", "import", "stats"
        │
        │  npm run import  (run by the owner after merging a batch)
        ▼
Neon: exam_questions     (what the server reads during an exam)
```

The private repo is the source of truth, with history, review and backup. Neon holds the working copy. Questions are
never edited in Neon by hand.

### 4.2 Question format

One JSON file per topic, an array of questions:

```json
{
  "id": "signals-0007",
  "topicId": "signals",
  "sectionId": "computed",
  "difficulty": "hard",
  "type": "predict",
  "choices": ["a", "b", "c", "d"],
  "correct": ["c"],
  "en": {
    "prompt": "What does this component log after the button is clicked twice?",
    "code": "const count = signal(0);\nconst doubled = computed(() => count() * 2);\n…",
    "choices": { "a": "0", "b": "2", "c": "4", "d": "Nothing, computed() is lazy" },
    "explanation": "For reviewers only, never sent to learners."
  },
  "ar": {
    "prompt": "ما الذي يُطبع بعد الضغط على الزر مرتين؟",
    "choices": { "a": "0", "b": "2", "c": "4", "d": "لا شيء، لأن computed() كسول" },
    "explanation": "للمراجعة فقط، ولا يُرسل إلى المتعلم أبداً."
  }
}
```

- `id`: `<topicId>-<4 digits>`, stable forever, never reused.
- `type`: `single`, `multi`, `predict` (choose the output of the code), `bug` (choose the line or the fix that is wrong),
  `refactor` (the code works; choose the change that improves it most, for example a manual `subscribe` that should be
  `toSignal`, an `effect` that writes a signal and should be a `computed`, a `@for` with a poor `track`).
  `code` is required for `predict`, `bug` and `refactor`, and optional for `single` and `multi`; for `bug` and `refactor`
  the code shows line numbers in the UI. `refactor` has exactly one correct choice, and the improvement must keep what
  the code does. `write` is not a type and the validator rejects it.
- `code` is shared: it exists only under `en` and is shown unchanged in both languages.
- `multi` has 2 or more correct choices and the UI says "choose all that apply". Others have exactly one.
- 3 to 5 choices.
- `difficulty`: `medium`, `hard`, `very-hard`.

### 4.3 Validation (scripts/validate.mjs)

Fails on: schema errors; duplicate ids; an id that does not start with its `topicId`; an unknown `topicId` or
`sectionId` (the list of topics and sections is copied into the bank repo as `topics.json` from `angular-lab`'s
`src/app/core/data/topics.ts`); a correct id not among choices; a choice missing in either language; an empty Arabic
field; `predict`/`bug`/`refactor` without code; the same choice text twice in one question; and, across the bank, correct answers
that sit on one position letter more than 40% of the time.
Warns on: a topic with fewer than 12 questions; a group missing a difficulty.

### 4.4 Import (scripts/import.mjs)

Validates first; imports nothing if anything fails. Then, in one transaction:
- new id: insert;
- known id: update content, difficulty, type, correct;
- id in Neon but no longer in the files: set `retired = true` (never delete: past attempts point to it).
Prints a summary (added, updated, retired, totals by group and difficulty). Uses `pg`. `DATABASE_URL` comes from the
shell environment.

### 4.5 Size and mix (D3, D9)

Target about 700 questions, about 20 per topic, in proportion across groups. Across the bank: 40% medium, 40% hard,
20% very hard; about 45% `single`/`multi`, 20% `predict`, 20% `bug`, 15% `refactor`. About half of all questions
show code (`predict`, `bug`, `refactor`, and some `single`).
**Proposed:** the exam opens once the bank holds at least 350 validated questions with every group and difficulty
covered (section 6.6), and grows to 700 after launch.

### 4.6 Writing and review

Questions are written in batches of one group (or about 100 questions) by Claude or Cursor, on a branch of the bank
repo, as a pull request. The owner reviews and merges, then runs `npm run import`. The README holds the writing guide:
one unambiguous answer; plausible wrong choices taken from real mistakes; code that compiles under Angular 22 and
matches the lessons' style (signals, standalone, `@if`/`@for`, `inject()`); only current Angular 22 APIs, with
`NgModule`, `*ngIf`/`*ngFor`, `@Input()`/`@Output()` decorators, `standalone: true` and other older forms allowed only as
wrong choices; "find the bug" code with exactly one bug; "improve the code" code that works, with one clearly best
improvement that keeps its behaviour;
no trick questions on trivia; Arabic in clear Modern Standard Arabic (formal, no dialect, like the site) with English terms kept
(see `angular-lab/docs/arabic-glossary.md`).

---

## 5. Data model (Flyway `V7__exam.sql`)

```sql
CREATE TABLE exam_questions (
    id           TEXT PRIMARY KEY,
    topic_id     TEXT NOT NULL,
    group_id     TEXT NOT NULL,
    section_id   TEXT NOT NULL,
    difficulty   TEXT NOT NULL CHECK (difficulty IN ('medium', 'hard', 'very-hard')),
    type         TEXT NOT NULL CHECK (type IN ('single', 'multi', 'predict', 'bug', 'refactor')),  -- 'refactor' via V8
    content      JSONB NOT NULL,          -- { "code"?, "choices": [...ids], "en": {...}, "ar": {...} } without "correct"
    correct      TEXT[] NOT NULL,         -- choice ids
    retired      BOOLEAN NOT NULL DEFAULT false,
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX exam_questions_pick ON exam_questions (group_id, difficulty) WHERE NOT retired;

CREATE TABLE exam_attempts (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    holder_name   TEXT NOT NULL,          -- the name confirmed for the certificate, Latin letters
    started_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    deadline      TIMESTAMPTZ NOT NULL,
    submitted_at  TIMESTAMPTZ,            -- set when graded, by submit or by expiry
    status        TEXT NOT NULL CHECK (status IN ('in_progress', 'graded')),
    correct_count INTEGER,
    total         INTEGER NOT NULL,
    percent       INTEGER,
    passed        BOOLEAN,
    distinction   BOOLEAN,
    breakdown     JSONB                   -- per group and per topic, see section 6.5
);
CREATE UNIQUE INDEX exam_attempts_one_open ON exam_attempts (user_id) WHERE status = 'in_progress';
CREATE INDEX exam_attempts_user ON exam_attempts (user_id, started_at DESC);

CREATE TABLE exam_attempt_questions (
    attempt_id   UUID NOT NULL REFERENCES exam_attempts (id) ON DELETE CASCADE,
    position     INTEGER NOT NULL,        -- 0..49, the order shown
    question_id  TEXT NOT NULL REFERENCES exam_questions (id),
    choice_order TEXT[] NOT NULL,         -- choice ids in the order shown; the browser only sees positions
    answer       INTEGER[],               -- positions the learner chose (into choice_order), null if unanswered
    answered_at  TIMESTAMPTZ,
    is_correct   BOOLEAN,                 -- set at grading
    PRIMARY KEY (attempt_id, position)
);

CREATE TABLE certificates (
    id           TEXT PRIMARY KEY,        -- AL-XXXX-XXXX
    user_id      UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    attempt_id   UUID NOT NULL REFERENCES exam_attempts (id),
    holder_name  TEXT NOT NULL,           -- frozen at issue
    percent      INTEGER NOT NULL,
    distinction  BOOLEAN NOT NULL,
    issued_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX certificates_user ON certificates (user_id);
```

`group_id` comes from the topic's group (the import script reads it from `topics.json`).

---

## 6. Server behaviour (package `com.angularlab.server.exam`)

### 6.1 API

All under `/api/exam` need a signed-in user; the user is always the session's (no user id in URLs), as in
`ProgressController`. Mutating calls need the CSRF header the frontend already sends.

| Method and path | Purpose | Notes |
|---|---|---|
| `GET /api/exam/status` | What the exam page needs | `{ available, canStart, cooldownUntil?, openAttempt?: {id, deadline}, lastResult?: {attemptId, percent, passed, submittedAt}, certificates: [{id, percent, distinction, issuedAt}], serverNow, rules: {questions, minutes, passPercent, distinctionPercent} }` |
| `POST /api/exam/attempts` | Start | Body `{ confirmedName }`. 409 `open_attempt` (returns it), 409 `cooldown` (with `cooldownUntil`), 409 `has_distinction`, 503 `bank_not_ready`. `confirmedName` is trimmed, 2 to 60 characters, Latin letters, spaces, apostrophes, dots and hyphens only (400 otherwise), and stored on the attempt as `holder_name`; the account's display name is not changed. Returns the attempt view |
| `GET /api/exam/attempts/{id}` | Resume | The attempt view (below). 404 if not this user's. If past deadline: grades first, returns 409 `graded` with the result id |
| `PUT /api/exam/attempts/{id}/answers/{position}` | Save one answer | Body `{ choices: [positions] }`, empty array clears. 204. 409 `expired` after deadline plus 15 s grace, 409 `graded` if submitted |
| `POST /api/exam/attempts/{id}/submit` | Finish now | Grades; idempotent (a second call returns the same result). Returns the result |
| `GET /api/exam/attempts/{id}/result` | Result | 409 `in_progress` if not graded and not expired |
| `GET /api/certificates/{id}` | Public verification | No login. `{ id, holderName, percent, distinction, issuedAt }`. 404 unknown |
| `GET /api/certificates/{id}/pdf` | Public PDF | No login. `application/pdf`, `Content-Disposition: attachment; filename="Angular-Lab-Certificate-<id>.pdf"`. Cache 1 day |

Attempt view:
```json
{
  "id": "…", "deadline": "2026-12-05T18:15:00Z", "serverNow": "2026-12-05T17:00:03Z",
  "questions": [
    { "position": 0, "type": "predict", "multi": false, "topicId": "signals",
      "en": { "prompt": "…", "choices": ["4", "0", "Nothing…", "2"] },
      "ar": { "prompt": "…", "choices": ["…"] },
      "code": "…" }
  ],
  "answers": { "0": [2], "5": [0, 3] }
}
```
Choices are sent as text arrays in the shown order. **No choice ids, no `correct`, no explanation** reach the browser.
Both languages are sent so the language switch works mid-exam without another request.

`SecurityConfig`: `GET /api/certificates/**` is `permitAll`. Everything else under `/api/exam` stays authenticated.

### 6.2 Starting an attempt
In one transaction: reject per section 6.1; pick 50 questions (6.3); insert the attempt with
`deadline = now + 75 min`; insert 50 `exam_attempt_questions` rows with a shuffled `choice_order` each; store the
confirmed name. The unique index `exam_attempts_one_open` makes a double click safe (the second insert fails and the
open attempt is returned instead).

### 6.3 Picking questions
1. **Group quotas** (largest remainder, proportional to topics per group, total 50): fundamentals 9 topics → 13,
   forms-navigation 3 → 5, reactivity 3 → 5, services-data 5 → 7, performance 4 → 6, quality 5 → 7, advanced 5 → 7.
   Computed from the topic list, not hard-coded, so adding a topic recomputes them.
2. **Difficulty quotas** over the whole exam: 20 medium, 20 hard, 10 very hard, spread across groups by largest
   remainder in each group's quota.
3. In each (group, difficulty) cell, prefer questions this user has never seen (in any past attempt). If a cell lacks
   unseen questions, fill from the least recently seen; if the cell is empty, borrow from the next difficulty in the
   same group (medium ↔ hard ↔ very hard), then from any group.
4. Within the chosen set, prefer spreading topics (no topic more than 3 times when the bank allows).
5. The type mix (D9) is a soft target: the picker does not force it; the bank's own mix produces it.
6. Shuffle question order and each question's choices.
The picker takes a `RandomGenerator` so tests are deterministic.

### 6.4 Grading
- A question is correct when the chosen positions, mapped through `choice_order` to ids, equal the `correct` set
  exactly. No partial credit for `multi`. Unanswered is wrong.
- `percent = round(correct * 100 / total)`; `passed = percent >= 70`; `distinction = percent >= 90`.
- Grading happens on submit, or lazily when anything reads an attempt past `deadline + 15 s`, and a scheduled job
  every 5 minutes grades expired open attempts (so the cooldown and status are right even if the learner never
  returns).
- Grading and certificate issue run in one transaction and are idempotent.

### 6.5 Result and study advice (D6)
`breakdown` stores, per group: correct, total, percent; and the topics with wrong answers, each with the section ids
of the wrong questions, most-missed first. The result screen shows groups and up to 5 topics to study with links to
`/learn/<topic>/<section>`. It never names which question was wrong or what the right answer was.

### 6.6 Availability
`available` is true when the non-retired bank has at least 350 questions and at least one question in every
(group, difficulty) cell. Otherwise starting returns 503 `bank_not_ready` and the exam page shows "coming soon".

### 6.7 Cooldown (D7)
Count the learner's graded attempts that failed since their last pass (or since the start). After a failed attempt,
the next may start at `submitted_at` of the last failed attempt plus 1 day when that count is 1 to 3, 3 days for 4
and 5, 7 days for 6 or more. A pass resets the count. No cooldown after a pass.
After a pass without distinction, the learner may try again for distinction (same rules). Once they hold a distinction
certificate, starting returns 409 `has_distinction`.

### 6.8 Certificates (D14)
On a graded pass: if the learner has no certificate, issue one; if this pass has distinction and no existing
certificate has distinction, issue a new distinction certificate. Earlier certificates stay valid.
ID: `AL-` + 8 characters from Crockford base32 (no I, L, O, U), split `XXXX-XXXX`, from `SecureRandom`, retried on
collision. `holder_name` is copied from the passing attempt's `holder_name`.
**Proposed:** the name is in Latin letters because the certificate is English and its fonts carry no Arabic glyphs; the confirm step explains this and pre-fills the account name only when it is already Latin.

### 6.9 Clock and grace (D12)
The deadline is the only truth. The browser receives `serverNow` with every attempt view and status, computes
`offset = serverNow - Date.now()` at receipt, and shows `deadline - (Date.now() + offset)`. A refresh repeats this.
Saves arriving up to 15 s after the deadline are accepted (network and cold-start delays); later ones get 409 `expired`.

### 6.10 Analytics
New event types `exam_started`, `exam_submitted` (with passed), `certificate_viewed`, sent by the frontend through
the existing analytics service; added to the server's allowed list.

---

## 7. Frontend

All pages are lazy, standalone, OnPush, signals, client-rendered, bilingual (`exam` translation area: `exam.en.ts`,
`exam.ar.ts`). Code blocks stay left to right; Arabic prompts and choices go through `isolateLatin`.

### 7.1 `/exam`: the exam page (in the learn layout)
- Guest: the rules and "Sign in to take the exam" (to `/login?returnUrl=/exam`).
- Signed in: the rules (50 questions, 75 minutes, pass 70%, distinction 90%, retake waits), the learner's
  certificates, the last result, and one of: **Start** (opens a confirm step: "Your certificate will show this name, in English letters",
  editable, pre-filled with the account name when it is in Latin letters); **Resume** (open attempt, with time left); **Next attempt in …** (cooldown
  countdown); **coming soon** (`available: false`).
- Entry points (**Owner**, 5 December 2026), so learners know there is an exam without opening a topic:
  1. **Desktop navbar:** "Final exam" after Dashboard, the only highlighted link (gold outline, award icon).
  2. **Home page:** an eye-catching section after the curriculum, with a small certificate preview and "See the exam".
     Static content, so the home page stays prerendered.
  3. **Mobile bottom bar:** "Exam" replaces "Saved" (the exam matters more). Saved stays reachable from the Dashboard
     and the desktop navbar.
  4. **Dashboard:** a prominent "Final exam" card that markets the exam (and shows the certificate once earned), plus a
     "Saved topics" link.
  5. **Journey:** the last milestone.
  6. **After the last topic quiz of a group:** one line, "Ready for the final exam?", linking to `/exam`.

### 7.2 `/exam/attempt/:id`: taking the exam (focused full-screen layout, like the workspace)
```
┌──────────────────────────────────────────────────────────────────┐
│ <Angular Lab> › Final exam        ⏱ 61:24        [Submit exam]   │
├──────────────┬───────────────────────────────────────────────────┤
│ 1 2 3 4 5 …  │  Question 12 of 50 · Reactivity · Predict output   │
│ ● answered   │  What does this log after two clicks?              │
│ ○ not yet    │  ┌ code (LTR, line numbers for "find the bug") ┐   │
│ ⚑ flagged    │  └──────────────────────────────────────────────┘   │
│              │  ○ 4   ○ 0   ○ Nothing   ○ 2                       │
│              │  [⚑ Flag]                    [‹ Previous] [Next ›] │
└──────────────┴───────────────────────────────────────────────────┘
```
- Each answer saves immediately (`PUT`), with a small "Saved" / "Saving…" / "Not saved, retrying" state; failed saves
  retry with backoff and are re-sent on reconnect.
- Flags are local only (`sessionStorage`), a review aid.
- Timer: under 10 minutes it turns amber; under 1 minute red; at zero the page calls submit and shows the result.
- Submit opens a confirm dialog with the count of unanswered and flagged questions.
- Leaving the page (closing, navigating) does not stop the timer; the exam page offers Resume.
- No answers or explanations exist on the client, so there is nothing to inspect.
- The server waking up (about 50 s): the start call shows the existing "server is waking up" message; the timer starts
  only when the server creates the attempt.

### 7.3 `/exam/result/:id`
Score, passed or not, distinction, per-group bars, topics to study with links, the retake time, and on a pass
"View certificate". Follows section 6.5: no question-level detail.

### 7.4 `/certificate/:id`: public verification (no login, in the site layout)
An HTML rendering of the certificate that matches the PDF (section 8.2), a green "Verified certificate" line with the
issue date, **Download PDF** (`/api/certificates/:id/pdf`), **Add to LinkedIn** (LinkedIn's add-to-profile URL with
name "Angular Lab Certificate", organisation "Angular Lab", issue month and year, certificate URL and id), and **Copy
link**. Unknown id: "We couldn't find this certificate". The page sets `noindex`.

### 7.5 Shared
- `ExamApiService` (HTTP), `ExamClock` (offset and countdown signal), `ExamAttemptStore` (questions, answers, save
  queue).
- Routes added to `app.routes.ts`: `exam` and `exam/result/:id` in the learn layout; `exam/attempt/:id` as a
  full-screen route like `workspace`; `certificate/:id` in the site layout.

---

## 8. Certificate

### 8.1 PDF generation (D13)
`CertificatePdf` builds an A4 landscape PDF with OpenPDF (`com.github.librepdf:openpdf`, latest stable at
implementation) and draws the QR code from ZXing (`com.google.zxing:core`) as vector squares. Fonts are embedded from
`server/src/main/resources/fonts/` (all under the SIL Open Font License, licence files included):
- **Playfair Display Bold** for the holder's name: clear, bold and formal, the most prominent text on the page. **Owner**
  (clear and bold); the font is Claude's pick.
- **Cormorant Garamond** (500/600) for the title and headings.
- **Inter** for running text, the date, the ID and labels.
- **Mrs Saint Delafield** for the founder's handwritten signature, "Youssef Ezzat". **Owner** (option 1 of four shown). The PDF carries title, author and
subject metadata. Generated on request (it is small and fast); responses cached for a day.

### 8.2 Look (D15)
```
┌───────────────────────────────────────────────────────────────────────────────┐
│ ╔═══════════════════════════════════════════════════════════════════════════╗ │
│ ║                              ‹ Angular Lab ›                              ║ │
│ ║                                                                           ║ │
│ ║                      C E R T I F I C A T E                                ║ │
│ ║                         of Completion                                     ║ │
│ ║                    ─────────── ◆ ───────────                              ║ │
│ ║                     This is to certify that                               ║ │
│ ║                                                                           ║ │
│ ║                           Youssef Ezzat                                   ║ │
│ ║                    ───────────────────────────                            ║ │
│ ║        has successfully passed the Angular Lab Final Exam,                ║ │
│ ║        covering components, reactivity, forms, routing, services,         ║ │
│ ║        performance, testing and security in modern Angular.               ║ │
│ ║                                                                           ║ │
│ ║   ( WITH DISTINCTION seal )            Score 92%                          ║ │
│ ║                                                                           ║ │
│ ║   5 December 2026              Youssef Ezzat                  ▣ QR       ║ │
│ ║   ─────────────────            ──────────────────            verify       ║ │
│ ║   Date of issue                Founder, Angular Lab                       ║ │
│ ║                                                                           ║ │
│ ║   Certificate ID  AL-7K2M-9QXD · angular-lab-omega.vercel.app/certificate/…║ │
│ ╚═══════════════════════════════════════════════════════════════════════════╝ │
└───────────────────────────────────────────────────────────────────────────────┘
```
- Ivory paper (`#FBF8F1`), deep ink (`#1C1917`) text, the site's gold (`#C9A263`) for the double border, rules,
  brackets and seal.
- Double border: a thin outer gold line and a thicker inner one, with small corner ornaments.
- The holder's name is the largest text, in Playfair Display Bold, centred, over a gold rule. It is printed type,
  never a script font, so it reads at a glance. **Owner**
- The distinction seal is a gold circular rosette with "WITH DISTINCTION"; without distinction the space shows
  "PASSED" in a quieter outline seal.
- The signature block is the founder's: "Youssef Ezzat" in Mrs Saint Delafield (handwritten look, about 34 pt, ink
  colour) above a gold line, then "Youssef Ezzat" in Inter and "Founder, Angular Lab" below it. No scanned image. **Owner**
- The QR code links to the verification page.
- The HTML verification page reproduces the same layout in CSS, scaled to the viewport.

---

## 9. Testing

- **Bank repo:** validator unit tests with sample good and bad files (made-up questions only).
- **Server (JUnit + Testcontainers):** picker quotas and fallbacks, no-repeat, deterministic seeds; grading (single,
  multi exact match, unanswered); deadline and grace; lazy and scheduled expiry; cooldown escalation and reset;
  certificate issue rules and id format; the attempt view never contains `correct`, ids or explanations (assert on the
  serialised JSON); public certificate endpoints need no login and never expose email; PDF renders, has one page,
  contains the name and id (text extraction). Test questions are generated fixtures, never real bank content.
- **Frontend (Karma):** each page's states (guest, start, resume, cooldown, coming soon, result pass/fail,
  certificate found/not found), the clock offset, the save queue and retry, auto-submit at zero, Arabic rendering.
- **E2E (`e2e/`):** with `page.route('/api/**')` mocks: take a short mocked exam end to end, refresh mid-exam and
  resume with the time still running, see the result, open a certificate page; CSP stays clean.

---

## 10. Order of work

1. Bank repo: scaffold, schema, validator, import, README, about 10 sample questions; private repo CI.
2. Server: migration, question reader, picker, attempts API, grading and expiry, cooldown, certificates API and PDF,
   security rule, tests.
3. Frontend: API service and clock, `/exam`, the attempt page, the result page, the certificate page, entry points,
   translations, tests, E2E.
4. Bank content in batches by group until at least 350 (launch) and then 700.
5. Launch check: import into Neon, take a real exam on the live site with a test account, verify a certificate,
   download the PDF on desktop and phone.

---

## 11. Left to the builder

- Exact component structure, file names inside the new folders, and styling details beyond section 8.2.
- The backoff timing for saves, and the scheduled-job mechanism (Spring `@Scheduled` is expected).
- Library versions, checked against official sources at implementation.
