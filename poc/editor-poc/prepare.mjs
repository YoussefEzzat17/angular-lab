// Copies the browser-ready ESM builds this proof of concept needs out of node_modules into ./vendor (git-ignored).
import { cpSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const nm = join(here, '../../node_modules');
const out = join(here, 'vendor');

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const pkg of ['core', 'compiler', 'common', 'platform-browser', 'router', 'forms']) {
  cpSync(join(nm, '@angular', pkg, 'fesm2022'), join(out, '@angular', pkg), { recursive: true, filter: (s) => !s.endsWith('.map') });
}
cpSync(join(nm, 'rxjs/dist/esm'), join(out, 'rxjs'), { recursive: true, filter: (s) => !s.endsWith('.map') });
cpSync(join(nm, 'tslib/tslib.es6.mjs'), join(out, 'tslib.mjs'));
cpSync(join(nm, 'typescript/lib/typescript.js'), join(out, 'typescript.js'));
for (const f of ['@angular/core/core.mjs', '@angular/forms/signals.mjs', 'rxjs/index.js', 'typescript.js']) {
  if (!existsSync(join(out, f))) throw new Error(`missing ${f}`);
}
console.log('vendor ready');
