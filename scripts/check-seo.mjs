// Fails the build when a page that is meant to be found is missing what a search engine needs: one h1, a title and a
// description that no other page has, a canonical link to its own address, "index" robots, structured data that
// matches the kind of page, and no leftovers from the
// first-visit dialog. Runs after the sitemap (npm "postbuild").
import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { dist, pagePaths, readPage, site } from './dist-pages.mjs';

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
  const image = attr(html, /<meta property="og:image" content="([^"]+)"/);
  if (!image?.startsWith(site) || !existsSync(join(dist, image.slice(site.length)))) fail(`og:image ${image} is not a file of the build`);
  const jsonLd = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/.exec(html)?.[1];
  if (!jsonLd) fail('no structured data');
  else {
    try {
      const types = JSON.parse(jsonLd).map((d) => d['@type']);
      const english = path === '/ar' ? '/' : path.startsWith('/ar/') ? path.slice(3) : path;
      const depth = english === '/' ? 0 : english.split('/').length - 2; // 0 home, 1 lesson, 2 section
      // The error pages: the index is a collection, each error an article. Everything else goes by depth.
      const expected = english === '/errors'
        ? ['CollectionPage', 'BreadcrumbList']
        : /^\/errors\/[a-z0-9]+$/.test(english)
          ? ['TechArticle', 'BreadcrumbList']
          : [['WebSite'], ['Course', 'BreadcrumbList'], ['LearningResource', 'BreadcrumbList']][depth];
      if (JSON.stringify(types) !== JSON.stringify(expected)) fail(`structured data is ${types}, expected ${expected}`);
      if (!jsonLd.includes(`"url":"${site}${path === '/' ? '/' : path}"`)) fail('structured data does not name the page address');
    } catch {
      fail('structured data is not valid JSON');
    }
  }
  if (html.includes('onboarding-title')) fail('the first-visit dialog was written into the page');
  // Arabic twins are written in Arabic, right to left; every public page links to both of its versions.
  const isArabic = path === '/ar' || path.startsWith('/ar/');
  if (isArabic && !/<html[^>]*\blang="ar"[^>]*\bdir="rtl"|<html[^>]*\bdir="rtl"[^>]*\blang="ar"/.test(html)) fail('an Arabic page is not lang="ar" dir="rtl"');
  for (const lang of ['en', 'ar', 'x-default']) {
    if (!new RegExp(`<link rel="alternate" hreflang="${lang}" href="${site}`).test(html)) fail(`no hreflang="${lang}" link`);
  }
}

if (problems.length) {
  console.error(`SEO check failed for ${problems.length} problem(s):\n  ${problems.slice(0, 30).join('\n  ')}`);
  process.exit(1);
}
console.log(`SEO check: ${titles.size} pages, each with one h1, its own title, description and canonical link, and structured data`);
