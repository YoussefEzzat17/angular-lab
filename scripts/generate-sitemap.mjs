// Writes sitemap.xml from the pages the build really wrote as HTML, so the sitemap can never list a page that does not
// exist or miss one that does. Runs after `ng build` (npm "postbuild").
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { dist, pagePaths, site } from './dist-pages.mjs';

const paths = pagePaths();
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${site}${path}</loc></url>`).join('\n')}
</urlset>
`;
writeFileSync(join(dist, 'sitemap.xml'), xml);
console.log(`sitemap.xml: ${paths.length} pages`);
