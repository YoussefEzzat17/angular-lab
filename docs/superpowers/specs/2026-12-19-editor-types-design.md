# Editor with Angular types: design

This is Phase 4, item 4. The owner asked for the whole plan to be built without stopping for approval on each design (2026-12-18).

## Intent

Until now the Monaco editor only coloured the code. A typo such as `lenght` went unnoticed until the preview failed. The learner also got no help with names: no completions, no signatures and nothing on hover. The editor should help the way VS Code does in a real Angular project.

## What changes

### The type bundle

`scripts/prepare-editor.mjs` writes `public/editor/types/angular.json`. The file is git-ignored and rebuilt at `prestart` and `prebuild`.

- **Contents:** every `.d.ts` file of `@angular/core`, `@angular/common`, `@angular/router`, `@angular/forms`, `@angular/platform-browser`, `@angular/cdk` and `rxjs`, plus the copied locales and `@types/jasmine`.
- **Paths:** each file is stored under its `file:///node_modules/...` path.
- **Entry points:** for each entry in a package's `exports`, the script also writes a small `index.d.ts` that re-exports the real file. Monaco resolves modules the classic node way and does not read `exports`.
- **Size:** about 2.8 MB, or about 580 KB gzipped.

### The editor

`CodeEditorComponent` loads the bundle once per page, when the editor opens, and passes it to Monaco's TypeScript service.

- **Before the types arrive:** only colouring runs, so the learner never sees "cannot find module".
- **After the types arrive:** type checking turns on.
- **Turned on:** completions, hovers, signature help, highlights and diagnostics. Definitions and rename stay off, because they would need other files open in the same editor.
- **Compiler options:** the same as a new Angular project: `strict`, ES2022, node module resolution and experimental decorators.

### Files and imports

- Every project file gets a model under `file:///workspace/<path>`, so imports between files resolve.
- `setEagerModelSync(true)` sends all models to the worker, not only the open one.
- A file checked before the file it imports had a model would keep a stale error. When new models are added, the options are set again, which makes Monaco check every file again.

## Verified

- **No false errors:** in all 38 Build it tasks, neither the starter nor the solution shows any TypeScript error.
- **Real errors are caught:** a typo is underlined. For `lenght` the message is "Property 'lenght' does not exist … Did you mean 'length'?".
- **Completions use the real types:** for example `filter` and `fill` on an `Order[]`.
