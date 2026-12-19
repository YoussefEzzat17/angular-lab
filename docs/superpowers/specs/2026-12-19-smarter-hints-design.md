# Smarter Build it hints: design

Phase 4, item 3. The owner asked for the whole plan to be built without stopping for approval on each design (2026-12-18).

## Intent

Today a Build it task has one fixed hint and a full solution, nothing in between. When the preview shows an error, a beginner sees raw red text. The goal is to give help that fits the moment, and to do it without writing new content for each of the 38 tasks.

## What changes

1. **Next step.** The first check that does not pass yet is marked "Next". The hint panel opens with "Start with: <that check>" above the task's own hint.
2. **Error help in the preview.** When the preview shows an error the explainer knows, a small card under it says what the error means and where to look. It also links to the Reading Error Messages lesson.
   - This works on the task pages and on the free workspace page, because the card lives in `PreviewPaneComponent`.
   - It is written in English and in Arabic.
3. **Solution and compare** stay as they are. They are the last level of help.

## The explainer (`src/app/workspace/error-explainer.ts`)

- `explainError(text, lang)` returns `{ code, means, look }`, or `null` for an error it does not know.
- `firstError(stopped, lines)` picks the error to explain: the one that stopped the preview, otherwise the first error that was logged.
- Its rules are ordered from specific to general:

| Order | Error |
|---|---|
| 1 | `ngModel` and `formGroup` bindings (`NG0303`) |
| 2 | `NG0304`, unknown element |
| 3 | `NG0303`, unknown property |
| 4 | `NG0302`, missing pipe |
| 5 | No provider (`NullInjectorError`) |
| 6 | `x is not a function` |
| 7 | `Cannot read properties of undefined` |
| 8 | `x is not defined` |
| 9 | `NG04002`, no route matches |
| 10 | `NG0100`, expression changed after check |
| 11 | `NG0200`, circular dependency |
| 12 | `NG0950`, required input read too early |
| 13 | Syntax errors reported by the preview compiler |

## Non-goals

- Hints written by hand for each step of each task.
- Calling an AI. Phase 9 decides that.

## Found and fixed on the way

Three specs replaced `matchMedia` with a stub that had `matches` only. Code that ran during the stub and called `addEventListener` on the result failed now and then, so the whole suite sometimes failed. The stubs now return a complete `MediaQueryList`.
