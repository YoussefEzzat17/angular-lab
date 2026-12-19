# Capstone: design

Phase 4, item 5. The owner approved building it on 2026-12-19 ("Yes, build it"), after it was explained as one project that joins the lessons.

## Intent

Each lesson teaches one thing in a small task. A learner can pass all of them and still not know how to build an app, because nobody told them to "use a signal". They are asked for "a page of books with a form, loaded from an API". The Capstone is that: one project, built in six steps, where each step uses something the lessons taught.

## The project: My Library

A small app that lists books, adds a book from a form, shows one book on its own page, and loads the list from a server.

| Step | Builds | Uses lessons |
|---|---|---|
| 1. A book card | `BookCard` with a required `input()` for the book and an `output()` when it is picked | components, communication |
| 2. A store | `LibraryStore`: one private signal, computed `books` and `count`, `add()` and `remove()` that make new arrays | signals, state management |
| 3. A form | `BookForm`: a reactive form with required title and author, and a Add button that is off while the form is invalid | forms |
| 4. Pages | Routes `''` (the list) and `books/:id` (one book), a link on each card, and a `**` route | routing |
| 5. From a server | The store loads the books through `HttpClient`, with one `status` (idle, loading, loaded, error) | http, error handling |
| 6. A test | A Jasmine spec for the store: add, remove, and count | testing |

## What is not changed

- The lessons' project, and `/workspace`, are untouched. The Capstone has its own project in its own storage key, `angular-lab:capstone:v1`.
- It is not a lesson: it is not in `TOPICS`, so the lesson count stays 38, and it does not count toward progress, the quiz unlock or the certificate.
- It is not synced to the account. The project is saved in this browser. Syncing it is a later job.

## Parts

- `WorkspaceService` takes its storage key and starter project from an injection token. The default is what it uses today, so every existing page behaves the same. The Capstone page provides its own instance with its own key.
- `src/app/capstone/capstone-steps.ts`: the six steps as data. Each step has English and Arabic copy, a starter, a solution, checks and a hint. The starter of step N is the solutions of steps 1 to N-1 plus the new files of step N.
- `src/app/capstone/capstone-page.component.ts`: the page at `/capstone`, in the learn layout. Steps in a row, the checks, hint and solution, then the editor and the preview. Step 6 runs as tests.
- Opening a step applies its starter with `mergeCheckpoint`, so files the learner edited are kept and files they never touched move forward.
- The server side of step 5 is a fake backend interceptor written for the project, like the lessons' tasks.

## Done when

- Every step's starter passes none of its checks and its solution passes all of them (a spec, like the lessons' tasks).
- Every step's solution is run in Chrome, and the preview shows the right thing. Step 6's run reports its tests as passed.
- The page works in English and Arabic, on a phone, and the Arabic audit passes.
- The page is reachable from the dashboard and the journey.
