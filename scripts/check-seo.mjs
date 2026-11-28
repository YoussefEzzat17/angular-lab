// Fails the build when a page that is meant to be found is missing what a search engine needs: one h1, a title and a
// description that no other page has, a canonical link to its own address, "index" robots, and no leftovers from the
// first-visit dialog. Runs after the sitemap (npm "postbuild").
import { pagePaths, readPage, site } from './dist-pages.mjs';

const problems = [];
const titles = new Map();
const descriptions = new Map();
const attr = (html, pattern) => pattern.exec(html)?.[1];

for (const path of pagePaths()) {
  const html = readPage(path);
  const fail = (message) => problems.push(`${path}: ${message}`);

  const h1s = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1s !== 1) fail(`${h1s} h1 elements, expected 1`);

  const title = attr(html, /<title>([^<]+)<\/title>/);
  if (!title) fail('no title');
  else if (titles.has(title)) fail(`same title as ${titles.get(title)}`);
  else titles.set(title, path);

  const description = attr(html, /<meta name="description" content="([^"]+)"/);
  if (!description) fail('no description');
  else if (descriptions.has(description)) fail(`same description as ${descriptions.get(description)}`);
  else descriptions.set(description, path);

  if (attr(html, /<link rel="canonical" href="([^"]+)"/) !== site + path) fail('canonical link is missing or points elsewhere');
  if (attr(html, /<meta name="robots" content="([^"]+)"/) !== 'index, follow') fail('robots is not "index, follow"');
  if (!attr(html, /<meta property="og:title" content="([^"]+)"/)) fail('no og:title');
  if (html.includes('onboarding-title')) fail('the first-visit dialog was written into the page');
}

if (problems.length) {
  console.error(`SEO check failed for ${problems.length} problem(s):\n  ${problems.slice(0, 30).join('\n  ')}`);
  process.exit(1);
}
console.log(`SEO check: ${titles.size} pages, each with one h1 and its own title, description and canonical link`);
