// Copies the editor assets out of node_modules into public/editor (git-ignored), so they ship with the site as static
// files: Monaco, and the browser builds of Angular the sandbox page runs learner code against. They come from the
// installed packages, so the preview always runs the same Angular version the lessons teach.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const nm = join(root, 'node_modules');
const monaco = join(root, 'public/editor/monaco');
const vendor = join(root, 'public/editor/runner/vendor');
const skipMaps = (src) => !src.endsWith('.map');

rmSync(monaco, { recursive: true, force: true });
rmSync(vendor, { recursive: true, force: true });
mkdirSync(vendor, { recursive: true });

cpSync(join(nm, 'monaco-editor/min/vs'), join(monaco, 'vs'), { recursive: true, filter: skipMaps });
for (const pkg of ['core', 'compiler', 'common', 'platform-browser', 'router', 'forms', 'cdk']) {
  cpSync(join(nm, '@angular', pkg, 'fesm2022'), join(vendor, '@angular', pkg), { recursive: true, filter: skipMaps });
}
// A few locales for the internationalization lesson. Angular ships them as ES modules named .js; the preview's import map
// points at .mjs files, so copy them under that name.
for (const code of ['de', 'fr', 'es', 'it', 'ar', 'ja', 'he']) {
  mkdirSync(join(vendor, '@angular/common/locales'), { recursive: true });
  cpSync(join(nm, '@angular/common/locales', `${code}.js`), join(vendor, '@angular/common/locales', `${code}.mjs`));
}
cpSync(join(nm, 'rxjs/dist/esm'), join(vendor, 'rxjs'), { recursive: true, filter: skipMaps });

// rxjs's ESM build imports without file extensions, which only a bundler can resolve. Static hosting (and the dev server's
// single-page fallback) would answer those with index.html, so spell the extensions out.
function addExtensions(dir) {
  for (const name of readdirSync(dir)) {
    const file = join(dir, name);
    if (statSync(file).isDirectory()) { addExtensions(file); continue; }
    if (!name.endsWith('.js')) continue;
    const source = readFileSync(file, 'utf8');
    const fixed = source.replace(/(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])(\.{1,2}\/[^'"]*)\2/g, (whole, before, quote, spec) => {
      const target = join(dir, spec);
      if (existsSync(target + '.js')) return `${before}${quote}${spec}.js${quote}`;
      if (existsSync(join(target, 'index.js'))) return `${before}${quote}${spec}/index.js${quote}`;
      return whole;
    });
    if (fixed !== source) writeFileSync(file, fixed);
  }
}
addExtensions(join(vendor, 'rxjs'));

cpSync(join(nm, 'tslib/tslib.es6.mjs'), join(vendor, 'tslib.mjs'));
// Jasmine, for the testing lesson: the preview can run the learner's .spec.ts files.
cpSync(join(nm, 'jasmine-core/lib/jasmine-core/jasmine.js'), join(vendor, 'jasmine.js'));
cpSync(join(nm, 'typescript/lib/typescript.js'), join(vendor, 'typescript.js'));

// Type definitions for the editor, so it can complete names, show signatures and underline mistakes. One JSON file maps
// a virtual node_modules path to each .d.ts; the editor loads it only when it opens. For every entry point in a
// package's "exports" it also writes a small index.d.ts that re-exports the real file, because the editor resolves
// modules the classic node way and does not read "exports".
const TYPED_PACKAGES = ['@angular/core', '@angular/common', '@angular/router', '@angular/forms', '@angular/platform-browser', '@angular/cdk', 'rxjs'];
const LOCALES = ['de', 'fr', 'es', 'it', 'ar', 'ja', 'he'];
const types = {};
function addDts(dir, base) {
  for (const name of readdirSync(dir)) {
    const file = join(dir, name);
    if (statSync(file).isDirectory()) addDts(file, `${base}/${name}`);
    else if (name.endsWith('.d.ts')) types[`${base}/${name}`] = readFileSync(file, 'utf8');
  }
}
for (const pkg of TYPED_PACKAGES) {
  const dir = join(nm, pkg);
  const manifest = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  const typesDir = pkg === 'rxjs' ? 'dist/types' : 'types';
  addDts(join(dir, typesDir), `file:///node_modules/${pkg}/${typesDir}`);
  for (const [subpath, target] of Object.entries(manifest.exports ?? {})) {
    if (!target?.types || subpath.includes('*')) continue;
    const at = subpath === '.' ? '' : subpath.slice(2) + '/';
    const depth = at.split('/').length - 1;
    const relative = (depth ? '../'.repeat(depth) : './') + target.types.replace(/^\.\//, '').replace(/\.d\.ts$/, '');
    types[`file:///node_modules/${pkg}/${at}index.d.ts`] = `export * from '${relative}';\n`;
  }
}
for (const code of LOCALES) {
  types[`file:///node_modules/@angular/common/locales/${code}.d.ts`] = readFileSync(join(nm, '@angular/common/locales', `${code}.d.ts`), 'utf8');
}
// Jasmine's globals (describe, it, expect) for the testing lesson's .spec.ts files.
types['file:///node_modules/@types/jasmine/index.d.ts'] = readFileSync(join(nm, '@types/jasmine/index.d.ts'), 'utf8');
mkdirSync(join(root, 'public/editor/types'), { recursive: true });
writeFileSync(join(root, 'public/editor/types/angular.json'), JSON.stringify(types));

for (const f of ['public/editor/types/angular.json', 'public/editor/monaco/vs/loader.js', 'public/editor/runner/vendor/@angular/core/core.mjs', 'public/editor/runner/vendor/typescript.js']) {
  if (!existsSync(join(root, f))) throw new Error(`editor assets incomplete: ${f} is missing`);
}
console.log('editor assets ready');
