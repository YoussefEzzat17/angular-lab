// What the build wrote: the folder, the site's address, and the path of every page written as HTML.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
export const dist = join(root, 'dist/angular-lab/browser');
export const site = /SITE_URL\s*=\s*'([^']+)'/.exec(readFileSync(join(root, 'src/app/core/services/page-seo.ts'), 'utf8'))?.[1];
if (!site) throw new Error('SITE_URL not found in src/app/core/services/page-seo.ts');

function folders(dir) {
  const found = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) found.push(...folders(path));
    else if (name === 'index.html') found.push(dir);
  }
  return found;
}

/** Every folder with an index.html is a page; the root one is the home page. Editor files copied from public/ are not pages. */
export function pagePaths() {
  const paths = folders(dist)
    .map((dir) => '/' + relative(dist, dir).split(sep).join('/'))
    .map((path) => (path === '/.' || path === '/' ? '/' : path))
    .filter((path) => !path.startsWith('/editor'))
    .sort();
  if (paths.length < 50) throw new Error(`Only ${paths.length} pages were written; the build did not prerender the site.`);
  return paths;
}

export const readPage = (path) => readFileSync(join(dist, path === '/' ? '' : path, 'index.html'), 'utf8');
