// Writes 404.html (the app's own shell, which shows the Not Found page) and fails the build when vercel.json and the
// app's routes disagree: every address the app answers must reach a page, a client rewrite or a redirect, and
// addresses nobody answers must get 404. Runs after the SEO check (npm "postbuild"), before the CSP is added.
import { copyFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { dist, resolve } from './vercel-routes.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
copyFileSync(join(dist, 'index.csr.html'), join(dist, '404.html'));

const source = (path) => readFileSync(join(root, path), 'utf8');
const sample = (path) => '/' + path.replace(/:\w+/g, 'sample');
const problems = [];
const expect = (path, ok, what) => { if (!ok(resolve(path))) problems.push(`${path}: ${what}`); };

// Top-level routes, including the old demo links in the ...[...].map(...) list.
const routes = source('src/app/app.routes.ts');
const listed = [...routes.matchAll(/\.\.\.\[([^\]]+)\]\.map/g)].flatMap((m) => [...m[1].matchAll(/'([^']+)'/g)].map((n) => n[1]));
const paths = [...routes.matchAll(/path: '([^']+)'/g)].map((m) => m[1]).filter((path) => path !== '**');
for (const path of [...paths, ...listed]) expect(sample(path), (a) => !a.status, 'the app answers it, but Vercel sends 404');

// Old lesson addresses redirect to their lesson; each lesson's own state pages reach the app.
const topics = [...source('src/app/core/data/topics.ts').matchAll(/id: '([^']+)', group: '[^']+', legacyPath: '([^']+)'/g)];
if (topics.length < 30) problems.push(`only ${topics.length} topics read from topics.ts`);
for (const [, id, legacy] of topics) {
  expect(legacy, (a) => a.redirect === `/learn/${id}`, `should redirect to /learn/${id}`);
  for (const page of ['quiz', 'complete']) expect(`/learn/${id}/${page}`, (a) => !a.status, 'should reach the app');
}

for (const path of ['/does-not-exist', '/learn/not-a-lesson', '/learn/signals/not-a-section', '/dashboard/extra']) {
  expect(path, (a) => a.status === 404, 'should be 404');
}

if (problems.length) {
  console.error(`vercel.json and the routes disagree:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`Routes check passed: ${paths.length + listed.length} routes, ${topics.length} lessons, 404.html written.`);
