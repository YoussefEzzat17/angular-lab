# Align nine lessons with the question bank (prompt for Cursor)

Paste everything below the line into Cursor. It is self-contained.

---

You are making nine Angular Lab lessons match the exam question bank, so that nothing taught is wrong and nothing the
exam asks about at medium or hard level is missing from its lesson. Two lessons are already done and are your
examples: `signal-forms` (commit `b1ab679`) and `animations` (commit `431474e`). Read both diffs first
(`git show b1ab679 431474e`) and copy their style.

## 1. Where things are

| What | Where |
|---|---|
| App (public repo) | `/Users/test/Desktop/Projects/angular lab` (quote the path). Branch `phase-8/exam-certificate`. Never switch branch. |
| Question bank (private) | `/Users/test/Desktop/Projects/angular-lab-exam-bank`, branch `batch/quality`. **Read only: never edit it from this task.** |
| Questions of a topic | `questions/<group>/<topic>.json` (find the group in `topics.json`) |
| What was checked for real | `scripts/verify/checks/<topic>.mjs`: each check ran the question's code on Angular 22.2.7. Its comments and assertions are the verified facts. |
| A lesson | `src/app/pages/<topic>/<topic>.component.ts` (English) and `<topic>.component.ar.ts` (Arabic: a full copy of the template that extends the English class and overrides recaps and some strings). **Every change goes into both files.** |

## 2. The nine lessons

| Lesson folder | Bank file | Known hints from the person who wrote the questions |
|---|---|---|
| `i18n` | `advanced/i18n.json` | `ngPluralCase` "1" means "=1"; locales `ar` and `ar-EG` give Latin digits; `$localize` cannot run in the checks (`@angular/localize` is not installed) |
| `devtools` | `advanced/devtools.json` | ngtsc allows private members in templates; there is no `ng.profiler` |
| `drag-drop` | `advanced/drag-drop.json` | mutating an array in place inside a template listener still redraws |
| `dynamic-components` | `advanced/dynamic-components.json` | |
| `ssr` | `advanced/ssr.json` | |
| `testing` | `quality/testing.json` | TestBed is zoneless, animations are off by default |
| `security` | `quality/security.json` | |
| `error-handling` | `quality/error-handling.json` | |
| `accessibility` | `quality/accessibility.json` | `[role]` fails with NG0303 while `[aria-label]` works in 22; `[attr.disabled]="false"` still disables; `[alt]="null"` gives `alt="null"`; `[attr.x]="null"` removes the attribute and `false` writes "false" |

The hints are leads, not a full list. Find the rest yourself.

## 3. The method, per lesson

1. Read the lesson (both files) and every question of its topic with its explanation and its check.
2. For each question, find the fact it depends on and ask two things: **is it in the lesson?** and **does the lesson
   say anything that contradicts it?**
3. Classify each finding:
   - **Wrong** (the lesson contradicts a verified fact): fix it, always.
   - **Missing, medium or hard question**: add it. A learner is expected to have met it.
   - **Missing, very-hard question**: add it only if it fits in a sentence or a list item; otherwise leave it and
     list it in your report. A very-hard question may test knowledge beyond the course.
   - **The question asks beyond Angular 22 or the course scope**: do not change the lesson and do not touch the bank;
     list it in your report for the owner.
4. Verify every new claim. Prefer the bank's check (it already ran the code). If you add a fact no check covers,
   prove it first with a small script against the installed Angular (`/Users/test/Desktop/Projects/angular-lab-exam-bank`
   has the runner: `scripts/verify/env.mjs`, `components.mjs`, `router.mjs`, `ngc.mjs`, `jasmine.mjs`). Never write a
   lesson claim from memory.
5. Write it the way the existing lesson does: a `app-lesson-card` or `app-common-mistake`, a short code string as a
   `protected readonly ...Code` property on the English class (the Arabic class inherits it), and one line added to the
   section's recap in both files. Match the existing wording level; do not turn a lesson into a reference page.

## 4. Writing rules

- English lesson text in plain English; Arabic in formal Modern Standard Arabic, with English technical terms kept as they are.
  Wrap code and identifiers in `<code class="text-gold-300" dir="ltr">` in the Arabic file. Check `docs/arabic-glossary.md` for terms.
- In a template, do not write a bare `{`, `}`, `@` or `{{` in prose. Use `&#64;` for `@`; put code with braces in a
  string property and show it with `[appCode]`.
- Keep the sections' structure and the knowledge-check items. Do not rename routes or section ids.
- Do not add libraries. Do not change the bank, the server, or any file outside `src/app/pages/<topic>/`.

## 5. Checks before each commit

```bash
npx ng test --watch=false --browsers=ChromeHeadless --include='src/app/pages/all-lessons.spec.ts'
npm run build
```

Also run the lesson's own spec if it has one. All green, then one commit per lesson:

```text
docs(<topic>): <what the lesson now covers>
```

with the trailer your tooling adds. Leave `.impeccable/config.json` uncommitted.

## 6. Rules

1. **Do not push, merge or open a pull request.** Commit locally only.
2. Do not edit the question bank, and do not copy question text, answers or choices into the lesson (this repo is
   public). State the fact, not the exam question.
3. Do not stop the owner's dev server (never kill every `ng` process).
4. Do the lessons in the table's order. Do not skip one because it looks fine: write "no gaps found" with what you compared.

## 7. What to report when you are done

One short report, and it is what the owner will review:

| Lesson | Wrong text fixed | Facts added | Left out (very-hard) | Beyond the course (owner decides) | Commit |
|---|---|---|---|---|---|

Then, for each lesson, one line per change in the form "question id → fact → where it now lives in the lesson". Say plainly
what you could not verify. Do not claim a test passed unless you ran it.
