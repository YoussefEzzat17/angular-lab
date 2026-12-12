// Writes sitemap.xml from the pages the build really wrote as HTML, so the sitemap can never list a page that does not
// exist or miss one that does. A page with an Arabic twin under /ar lists both, linked with hreflang, so search
// engines show each reader the right language. Runs after `ng build` (npm "postbuild").
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { dist, pagePaths, site } from './dist-pages.mjs';

const paths = pagePaths();
const known = new Set(paths);
const english = (path) => (path === '/ar' ? '/' : path.startsWith('/ar/') ? path.slice(3) : path);
const arabic = (path) => (path === '/' ? '/ar' : `/ar${path}`);
const url = (path) => `${site}${path}`;

const entry = (path) => {
  const en = english(path);
  const ar = arabic(en);
  const links = known.has(en) && known.has(ar)
    ? ['en', 'ar', 'x-default'].map((lang) => `\n    <xhtml:link rel="alternate" hreflang="${lang}" href="${url(lang === 'ar' ? ar : en)}"/>`).join('')
    : '';
  return `  <url><loc>${url(path)}</loc>${links}${links ? '\n  ' : ''}</url>`;
};

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${paths.map(entry).join('\n')}
</urlset>
`;
writeFileSync(join(dist, 'sitemap.xml'), xml);
console.log(`sitemap.xml: ${paths.length} pages (${paths.filter((p) => p === '/ar' || p.startsWith('/ar/')).length} in Arabic)`);
