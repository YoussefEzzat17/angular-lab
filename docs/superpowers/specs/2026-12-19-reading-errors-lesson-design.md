# Reading errors lesson: design

The owner approved this on 2026-12-18. They asked to build the whole plan without stopping for approval on each design.

## Intent

A beginner sees a long red message and stops. This lesson teaches them to:
- read an error part by part,
- tell what kind of error it is,
- find the line,
- fix it without help.

It differs from Error Handling, which is about code that catches errors (`catchError`, `ErrorHandler`). This lesson is about reading the message.

## The lesson

| Field | Value |
|---|---|
| Id | `reading-errors` |
| Group | `quality` |
| Level | `beginner` |
| Prerequisites | `components`, `di` |

| Section | Kind | Content | Demo |
|---|---|---|---|
| `anatomy`: The parts of an error | try-it | Where it came from and its code, the message, the hint, `file:line:col`, the code frame and the stack. Read the first error first. | Click a part of a real error and get its name and meaning |
| `compile`: Build errors | try-it | TypeScript `TS2339`, `TS2322`, `TS2304` and `TS2345`. Template errors `NG8001`, `NG8002` and `NG8004`. In the browser (JIT), the same problems appear as `NG0304`, `NG0303` and `NG0302`. | Read an error and pick the fix |
| `runtime`: Errors in the console | try-it | `NullInjectorError` / `NG0201`, `TypeError: Cannot read properties of undefined`, `NG0100` (development mode only), `NG04002`, `NG0304`. Each code has a page at `angular.dev/errors`. | Error decoder: what it means, where to look, the fix |
| `http`: HTTP errors | try-it | What `HttpErrorResponse` holds, status codes `0`, `400`, `401`, `403`, `404` and `500`, and the Network tab. Explains which side fixes the problem. | Pick a status to see the message Angular logs and which side fixes it |
| `method`: A routine for any error | reference | Read the first error, go to the line, reproduce it, change one thing, and ask for help with the full text. | "Find the problems in this approach" review |

The lesson also has:
- a 14-question quiz in English and in Arabic,
- recaps and a knowledge check.

## Build it: "Fix the app by reading its errors"

Files: `order-page.ts`, `order-card.ts`, `app.ts`. The starter project has three bugs, and the editor's console reports each one:

| Bug | Error |
|---|---|
| `OrderCard` is missing from the page's `imports` | `NG0304` / `NG0303` |
| `CurrencyPipe` is missing from the card's `imports` | `NG0302` |
| The template calls `totl()` instead of `total()` | `TypeError: ctx.totl is not a function` |

There are three static checks, one for each fix. The task also has a hint and a solution.

## Facts kept exact

- **Angular's HTTP message:** `Http failure response for <url>: <status> <statusText>`. For status 0, the status text is `Unknown Error`.
- **Development mode only:** `NG0100` is reported only in development mode.
- **JIT and AOT codes:** they differ only in the code. `NG8001` corresponds to `NG0304`, `NG8002` to `NG0303`, and `NG8004` to `NG0302`.
