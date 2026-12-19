#!/usr/bin/env node
/**
 * Real-browser Arabic audit (Playwright). Set CHROME_PATH to override the Chrome binary. Run against a production build:
 *   npm run build && npm run audit:arabic
 *
 * Asserts at 390 px and 1400 px:
 *  - documentElement.scrollWidth <= viewport width
 *  - no clipped text outside intentional overflow-x-auto (tabs, tables, code)
 *  - no lang="en" wrapping Arabic prose; heading/paragraph share direction
 */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const browserDir = join(root, 'dist/angular-lab/browser');
const require = createRequire(import.meta.url);

function loadPlaywright() {
  return require('playwright-core');
}

function parseTopics() {
  const src = readFileSync(join(root, 'src/app/core/data/topics.ts'), 'utf8');
  const groups = new Set(['fundamentals', 'forms-navigation', 'reactivity', 'services-data', 'performance', 'quality', 'advanced']);
  const topics = [];
  // Match each topic object by its route path so group infos are skipped.
  const blockRe = /id: '([^']+)',\s*group:[\s\S]*?sections: \[([\s\S]*?)\]\s*,/g;
  let m;
  while ((m = blockRe.exec(src))) {
    if (groups.has(m[1])) continue;
    const sections = [...m[2].matchAll(/\{\s*id: '([^']+)'/g)].map((x) => x[1]);
    topics.push({ id: m[1], sections });
  }
  return topics;
}

function parseArabicLessons() {
  const src = readFileSync(join(root, 'src/app/learn/arabic-lessons.ts'), 'utf8');
  return [...src.matchAll(/(?:'([a-z0-9-]+)'|([a-z0-9-]+)):\s*\(\)\s*=>/g)].map((m) => m[1] || m[2]);
}

function parseTaskTopics() {
  const src = readFileSync(join(root, 'src/app/workspace/task-topics.ts'), 'utf8');
  const m = src.match(/TASK_TOPIC_IDS[^=]*=\s*\[([^\]]+)\]/);
  if (!m) return [];
  return [...m[1].matchAll(/'([a-z0-9-]+)'/g)].map((x) => x[1]);
}

function buildRoutes(topics, arabicLessons, taskIds) {
  const routes = [
    '/',
    '/journey',
    '/dashboard',
    '/bookmarks',
    '/history',
    '/feedback',
    '/login',
    '/register',
    '/workspace',
    '/capstone',
    '/this-page-does-not-exist-404',
  ];
  for (const t of topics) {
    routes.push(`/learn/${t.id}`);
    if (arabicLessons.includes(t.id)) {
      for (const s of t.sections) routes.push(`/learn/${t.id}/${s}`);
    }
    if (taskIds.includes(t.id)) routes.push(`/learn/${t.id}/build`);
    routes.push(`/learn/${t.id}/quiz`);
  }
  return [...new Set(routes)];
}

function startStaticServer(dir, port) {
  return new Promise((resolve, reject) => {
    const server = createServer((req, res) => {
      let url = decodeURIComponent((req.url || '/').split('?')[0]);
      if (url.endsWith('/')) url += 'index.html';
      let file = join(dir, url);
      if (!existsSync(file) || require('fs').statSync(file).isDirectory()) {
        // SPA / prerender fallback
        const pretty = join(dir, url.replace(/^\//, ''), 'index.html');
        const csr = join(dir, 'index.csr.html');
        const idx = join(dir, 'index.html');
        file = existsSync(pretty) ? pretty : existsSync(csr) ? csr : idx;
      }
      try {
        const data = readFileSync(file);
        const ext = file.split('.').pop();
        const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', json: 'application/json', woff2: 'font/woff2' };
        res.writeHead(200, { 'Content-Type': types[ext] || 'application/octet-stream' });
        res.end(data);
      } catch {
        res.writeHead(404);
        res.end('not found');
      }
    });
    server.listen(port, '127.0.0.1', () => resolve(server));
    server.on('error', reject);
  });
}

async function auditPage(page, route, width) {
  const failures = [];
  const result = await page.evaluate(() => {
    const HAS_ARABIC = /[\u0600-\u06FF]/;
    const vw = window.innerWidth;
    const scrollW = document.documentElement.scrollWidth;
    const pageOverflow = scrollW > vw + 1;

    const intentionalScroll = (el) =>
      !!(
        el.closest(
          'pre, code, .overflow-x-auto, [class*="overflow-x-"], table, .min-w-max, .monaco-editor, [class*="monaco-"], iframe',
        ) || el.closest('nav')?.className?.toString?.().includes?.('overflow-x')
      );

    const clipped = [];
    for (const el of document.querySelectorAll('body *')) {
      if (intentionalScroll(el)) continue;
      if (el.classList?.contains?.('sr-only') || el.closest?.('.sr-only')) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      if (r.right > vw + 2 && (el.textContent || '').trim().length > 0) {
        const sel =
          el.tagName.toLowerCase() +
          (el.className && typeof el.className === 'string'
            ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.')
            : '');
        clipped.push(sel.slice(0, 80));
        if (clipped.length >= 5) break;
      }
    }

    const langEn = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n = walker.nextNode();
    while (n) {
      const t = n.textContent || '';
      if (HAS_ARABIC.test(t)) {
        const parent = n.parentElement;
        if (parent?.closest('.sr-only, pre, code, bdi, .term, .monaco-editor')) {
          n = walker.nextNode();
          continue;
        }
        const pinned = parent?.closest('[lang="en"]');
        if (pinned && !pinned.closest('pre, code, bdi, .term, .monaco-editor')) {
          langEn.push(t.trim().slice(0, 40));
        }
      }
      n = walker.nextNode();
    }

    const dirMix = [];
    for (const h of document.querySelectorAll('h1, h2, h3')) {
      const p = h.nextElementSibling;
      if (!p || p.tagName !== 'P') continue;
      if (h.closest('pre, code') || p.closest('pre, code')) continue;
      const hd = getComputedStyle(h).direction;
      const pd = getComputedStyle(p).direction;
      if (hd !== pd) dirMix.push(`${h.tagName} ${hd} vs P ${pd}: ${(h.textContent || '').trim().slice(0, 30)}`);
    }

    return {
      pageOverflow,
      scrollW,
      vw,
      clipped: [...new Set(clipped)],
      langEn: [...new Set(langEn)].slice(0, 5),
      dirMix: [...new Set(dirMix)].slice(0, 5),
    };
  });

  if (result.pageOverflow) {
    failures.push({ route, width, check: 'page-overflow', detail: `scrollWidth ${result.scrollW} > ${result.vw}` });
  }
  for (const sel of result.clipped) {
    failures.push({ route, width, check: 'clipped-outside-scroll', detail: sel });
  }
  for (const t of result.langEn) {
    failures.push({ route, width, check: 'lang-en-around-arabic', detail: t });
  }
  for (const t of result.dirMix) {
    failures.push({ route, width, check: 'direction-mix', detail: t });
  }
  return failures;
}

async function main() {
  if (!existsSync(join(browserDir, 'index.html'))) {
    console.error('Missing dist/angular-lab/browser. Run npm run build first.');
    process.exit(1);
  }

  const topics = parseTopics();
  const arabicLessons = parseArabicLessons();
  const taskIds = parseTaskTopics();
  const routes = buildRoutes(topics, arabicLessons, taskIds);
  console.log(`Arabic audit: ${routes.length} routes × 2 viewports (lessons with AR body: ${arabicLessons.join(', ') || 'none'})`);

  const port = 4419;
  const server = await startStaticServer(browserDir, port);
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
  });

  const allFailures = [];
  try {
    for (const width of [390, 1400]) {
      for (const route of routes) {
        const ctx = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 } });
        const page = await ctx.newPage();
        const progressTopics = Object.fromEntries(
          topics.map((t) => [t.id, { sectionsDone: t.sections, attempts: [], firstVisitedAt: new Date().toISOString() }]),
        );
        await page.addInitScript(
          ({ progressTopics: topicsProgress }) => {
            localStorage.setItem('angular-lab:lang', JSON.stringify('ar'));
            localStorage.setItem(
              'angular-lab:profile',
              JSON.stringify({
                version: 1,
                name: 'Youssef',
                createdAt: new Date().toISOString(),
                onboardingDone: true,
                tourDone: true,
                placementDone: true,
                activeDays: [],
              }),
            );
            // Unlock every quiz so /learn/:topic/quiz is the real quiz page, not a redirect.
            localStorage.setItem(
              'angular-lab:progress',
              JSON.stringify({ version: 2, topics: topicsProgress, activity: [] }),
            );
          },
          { progressTopics },
        );
        try {
          await page.goto(`http://127.0.0.1:${port}${route}`, { waitUntil: 'networkidle', timeout: 45000 });
          await page.waitForFunction(() => document.documentElement.dir === 'rtl', null, { timeout: 10000 }).catch(() => {});
          await page.waitForTimeout(400);
          allFailures.push(...(await auditPage(page, route, width)));
        } catch (e) {
          allFailures.push({ route, width, check: 'navigation', detail: String(e.message || e).slice(0, 120) });
        }
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  if (allFailures.length === 0) {
    console.log('\nPASS: no Arabic audit failures.\n');
    process.exit(0);
  }

  console.log('\n| route | viewport | check | detail |');
  console.log('|---|---:|---|---|');
  for (const f of allFailures) {
    console.log(`| ${f.route} | ${f.width} | ${f.check} | ${String(f.detail).replace(/\|/g, '/')} |`);
  }
  console.log(`\nFAIL: ${allFailures.length} issue(s).\n`);
  process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
