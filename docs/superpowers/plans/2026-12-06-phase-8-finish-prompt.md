# Phase 8 hand-off prompt (for Cursor)

Paste everything below the line into Cursor. It is self-contained.

---

You are finishing **Phase 8 (final exam and certificate)** of Angular Lab, then the queued post-launch items. Work inside
the two repositories below and follow the rules at the end. Ask the owner only when a step is impossible as written.

## 1. The project

Angular Lab is a bilingual (English and Arabic) Angular 22 course: zoneless, signals, standalone, SSG, a Spring Boot
server with PostgreSQL (Neon). Phase 8 adds a timed 50-question multiple-choice exam, graded only on the server, and a
verifiable PDF certificate.

| What | Where |
|---|---|
| App (public) | `/Users/test/Desktop/Projects/angular lab` (the path has a space; quote it). Branch `phase-8/exam-certificate`, local and unpushed. Never switch to `main`. |
| Question bank (private) | `/Users/test/Desktop/Projects/angular-lab-exam-bank`. Branch `batch/quality` holds all unmerged work. |
| Read first | `docs/PLAN.md` (Phase 8 and the queued list), `docs/superpowers/specs/2026-12-05-phase-8-exam-certificate-design.md`, `docs/superpowers/plans/2026-12-05-phase-8-exam-certificate.md` (Tasks 22 and 23), and the bank's `README.md` (format and writing guide). |

## 2. What is done

- **Tasks 1 to 21 and 22a** of the plan: bank scaffold and tooling, the server (`V7` schema, picker, attempts, grading,
  cooldown, certificates, PDF, analytics events), the frontend (`/exam`, taking the exam, result, certificate page,
  entry points in the navbar, home, dashboard and journey), and the E2E test. The `refactor` type ("Improve the code") is in the bank, in server migration
  `V8__exam_refactor_type.sql` and in the frontend.
- **Decisions already made** (do not reopen): the exam is multiple choice only, with five types (`single`, `multi`,
  `predict`, `bug`, `refactor`; mix about 45/20/20/15); "write code" is not an exam type; every question is about current
  Angular 22 (old APIs such as `NgModule`, `*ngIf`, decorator inputs appear only as wrong choices); open to anyone signed
  in; the certificate needs a login; the site stays on the Vercel domain for now.
- **The bank** has 480 questions, with a check against real Angular 22.2.7 for every `predict`, `bug` and `refactor`:

| Group | Topics | State |
|---|---|---|
| fundamentals | 9 | done (180) |
| reactivity | signals, rxjs done; **signal-forms missing** | 40 of 60 |
| services-data | 5 | done (100) |
| forms-navigation | forms, routing, guards | done (60) |
| performance | change-detection, defer, images, lazy-loading | done (80) |
| quality | accessibility done; **animations, error-handling, security, testing missing** | 20 of 100 |
| advanced | **devtools, drag-drop, dynamic-components, i18n, ssr: all missing** | 0 of 100 |

The bank's branches are stacked and unmerged (`batch/fundamentals` → `batch/forms-navigation` → `batch/performance` →
`batch/quality`); `main` holds only reactivity and services-data. Continue on `batch/quality`.

## 3. What is left of Phase 8

### 3.1 Finish the bank (Task 22) — about 200 questions

Write: animations, error-handling, security, testing (20 each); devtools, drag-drop, dynamic-components, i18n, ssr
(20 each); signal-forms (20, in `questions/reactivity/`). The exam opens on its own only when the bank has 350+ active
questions **and** every (group × difficulty) cell is non-empty. **`advanced` is the blocker**: until it has a question in
`medium`, `hard` and `very-hard`, the exam stays on "Coming soon". If the owner wants to test the UI early, write one
`advanced` topic first (`ssr`).

Per topic (20 questions): 8 `medium`, 8 `hard`, 4 `very-hard`; 9 `single`/`multi`, 4 `predict`, 4 `bug`, 3 `refactor`.
Read the matching lesson in `angular lab/src/app/pages/<topic>/` first. Both languages (`en`, `ar`); Arabic is formal
Modern Standard Arabic with English technical terms kept. Follow the bank README's format and writing guide.

**Every question must be true in Angular 22.** For each `predict`, `bug` and `refactor` write a check in
`scripts/verify/checks/<topic>.mjs` (see the existing ones, and the helpers `scripts/verify/components.mjs` and
`scripts/verify/router.mjs`). A `predict` check returns `{ output }` equal to the correct choice text; a `refactor` check
asserts the two versions behave the same and returns `{ same: true }`; a `bug` check shows the bug, the fix, and that the
wrong choices still fail. If a probe contradicts what you believed, fix the question, never the check. Facts to know:
the server renderer never runs `@defer` triggers; a string returned from a guard is not a redirect; `[role]` fails with
NG0303 while `[aria-label]` works in 22; use `element.click()` in server-DOM checks.

**Avoid tells.** The correct choice must not be the longest or the shortest too often (aim for about 3 to 4 of each per
20, in each language); choices are parallel, with no reason clauses ("because", "لأن") on wrong ones; no letter holds more
than 40% of the correct answers; the validator warns about these. Choice order is shuffled by the server, so balance the
letters in the file.

**Per topic, before each commit:** `npm test`, `npm run validate` (0 errors), `npm run verify <topic>`; then commit
(`feat: <topic> questions (20) with checks`). Do not merge or push the bank without the owner's "Merge and push bank".

### 3.2 Launch check (Task 23), together with the owner, after "Merge and push"

Merge `phase-8/exam-certificate`; Render runs `V7` and `V8`; `npm run import` from the bank repo (the `DATABASE_URL`
comes only from the shell, never from a file); `GET /api/exam/status` returns `available: true`; then on the live site
with test accounts: take the exam, refresh mid-exam, fail once (study advice and the 1-day wait), pass with a second
account, open `/certificate/<id>` logged out, download the PDF on desktop and phone, scan the QR code, try Add to
LinkedIn. Check the CSP on the four pages and Lighthouse on `/certificate/<id>`. Then update `docs/PLAN.md` ("Status:
done", with the numbers).

## 4. What is left after Phase 8 (do in this order, only after the launch)

1. `LICENSE` ("All rights reserved", the owner's name) and one line in the README; add at the merge.
2. A professional README with real screenshots of the finished app (`docs/screenshots` has the current ones; retake the
   exam, certificate and dashboard ones), the stack, how to run it, and the architecture.
3. A custom dark "Continue with Google" button that matches the theme (keep the ID-token flow; follow Google's branding
   rules).
4. A one-time scan of the lab repo's git history for secrets, and GitHub secret scanning turned on. Report findings; do
   not rewrite history without the owner.
5. Refresh `.impeccable/design.json`.
6. Search Console follow-up around 12 Dec 2026 (indexing and the sitemap).
7. Delete-account (deferred by the owner; plan it with the owner first). Forgot-password was dropped by the owner on 6 Dec 2026.
8. Phase 9, the lesson assistant: only the proposal in `docs/PLAN.md`; agree the scope before building.

## 5. Rules

1. Read the files a task changes first and match their style. Small, clear commits (Conventional Commits).
2. Tests first, see them fail, implement, see them pass. Commands: server `./mvnw test`; frontend
   `npx ng test --watch=false --browsers=ChromeHeadless`, `npm run build`, `npm run e2e`; bank `npm test`,
   `npm run validate`, `npm run verify`.
3. **Never commit real exam questions, answers or a `DATABASE_URL` to the lab repo (it is public).** The bank stays
   private.
4. **Never push, merge or open a pull request** unless the owner says "Merge and push" (lab) or "Merge and push bank"
   (bank).
5. Never enter or print the Google client secret, passwords or tokens. Ask before installing any third-party package.
6. Leave `.impeccable/config.json` uncommitted; do not stop the owner's `npm start` dev server (never kill every `ng`
   process).
7. After each topic or task, report what was built, the counts, and anything that differed from this prompt.
