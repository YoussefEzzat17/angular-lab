// Writes dist/angular-lab/browser/sitemap.xml from the pages the build really wrote as HTML, so the sitemap can never
// list a page that does not exist or miss one that does. Runs after `ng build` (npm "postbuild").
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist/angular-lab/browser');
const site = /SITE_URL\s*=\s*'([^']+)'/.exec(readFileSync(join(root, 'src/app/core/services/page-seo.ts'), 'utf8'))?.[1];
if (!site) throw new Error('SITE_URL not found in src/app/core/services/page-seo.ts');

/** Folders that hold a page: every folder with an index.html. The root one is the home page. */
function pages(dir) {
  const found = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) found.push(...pages(path));
    else if (name === 'index.html') found.push(dir);
  }
  return found;
}

const paths = pages(dist)
  .map((dir) => '/' + relative(dist, dir).split(sep).join('/'))
  .map((path) => (path === '/.' || path === '/' ? '/' : path))
  // Editor assets are copied from public/ and are not pages of the site.
  .filter((path) => !path.startsWith('/editor'))
  .sort();

if (paths.length < 50) throw new Error(`Only ${paths.length} pages were written; the build did not prerender the site.`);

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${site}${path === '/' ? '/' : path}</loc></url>`).join('\n')}
</urlset>
`;
writeFileSync(join(dist, 'sitemap.xml'), xml);
console.log(`sitemap.xml: ${paths.length} pages`);
