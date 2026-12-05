// End-to-end smoke tests: the production build, served like Vercel serves it (scripts/serve-dist.mjs), in real Chrome.
// They cover what unit tests cannot: prerendered pages hydrating under the Content-Security-Policy, the security headers,
// Monaco and the sandboxed preview running a project, and the Arabic switch.
// Run with "npm run e2e" after "npm run build". Needs Google Chrome installed (GitHub's Ubuntu runners have it).
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';

import { chromium } from 'playwright-core';

import { serveDist } from '../scripts/serve-dist.mjs';

const PORT = 4310;
const BASE = `http://localhost:${PORT}`;

let server;
let browser;
let page;
/** Content-Security-Policy violations on the current page, collected from the moment it starts loading. */
const violations = () => page.evaluate(() => window.__cspViolations);

before(async () => {
  server = await serveDist(PORT);
  browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--no-sandbox'] });
});

after(async () => {
  await browser?.close();
  server?.close();
});

beforeEach(async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await context.addInitScript(() => {
    window.__cspViolations = [];
    document.addEventListener('securitypolicyviolation', (e) => window.__cspViolations.push(`${e.violatedDirective} ${e.blockedURI}`));
  });
  page = await context.newPage();
});

/** Opens a page and closes the first-visit welcome dialog if it shows. */
async function open(path) {
  await page.goto(BASE + path, { waitUntil: 'networkidle' });
  const skip = page.getByRole('button', { name: 'Skip for now' });
  if (await skip.isVisible().catch(() => false)) await skip.click();
}

describe('public pages', () => {
  test('the home page renders its curriculum with no CSP violation', async () => {
    await open('/');
    assert.match(await page.textContent('h1'), /Learn Angular/);
    assert.equal(await page.locator('article').count(), 7);
    assert.deepEqual(await violations(), []);
  });

  test('a prerendered lesson hydrates: its tabs navigate', async () => {
    await open('/learn/signals/basics');
    await page.click('[data-section-tab="computed"]');
    await page.waitForURL('**/learn/signals/computed');
    assert.deepEqual(await violations(), []);
  });

  test('an unknown address shows the 404 page without the save-progress banner', async () => {
    await open('/no-such-page');
    assert.match(await page.textContent('main'), /404/);
    assert.equal(await page.locator('[data-testid="save-prompt"]').count(), 0);
  });
});

describe('app pages', () => {
  test('the dashboard renders in the browser from the fallback page', async () => {
    await open('/dashboard');
    assert.match(await page.textContent('h1'), /dashboard/i);
    assert.deepEqual(await violations(), []);
  });

  test('the workspace edits and runs the starter project in the sandboxed preview', async () => {
    await open('/workspace');
    await page.waitForSelector('.view-line', { timeout: 30_000 });
    await page.click('[data-testid="run"]');
    const preview = page.frameLocator('[data-testid="preview-frame"] iframe');
    await preview.locator('body').filter({ hasText: /\w/ }).waitFor({ timeout: 60_000 });
    assert.equal(await page.locator('[data-testid="preview-error"]').count(), 0);
    // Monaco probes eval once and falls back when the CSP refuses it; nothing else may be blocked.
    assert.deepEqual((await violations()).filter((v) => !v.startsWith('script-src eval')), []);
  });

  test('switching to Arabic turns the page right to left', async () => {
    await open('/dashboard');
    await page.click('[data-testid="language-switch"]');
    // A selector, not waitForFunction: Playwright evaluates that one as a string, which the page's CSP rightly refuses.
    await page.waitForSelector('html[dir="rtl"]');
    assert.equal(await page.getAttribute('html', 'lang'), 'ar');
  });
});

describe('security headers', () => {
  test('the app refuses to be framed and sends the standard headers', async () => {
    const response = await fetch(BASE + '/');
    assert.equal(response.headers.get('content-security-policy'), "frame-ancestors 'none'");
    assert.equal(response.headers.get('x-frame-options'), 'DENY');
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  });

  test('only this site may frame the preview runner', async () => {
    const response = await fetch(BASE + '/editor/runner/runner.html');
    assert.equal(response.headers.get('content-security-policy'), "frame-ancestors 'self'");
  });

  test('every page carries its own script hashes, and no unsafe-inline for scripts', async () => {
    const html = await (await fetch(BASE + '/learn/signals')).text();
    const policy = /http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html)?.[1] ?? '';
    const scripts = /script-src ([^;]+)/.exec(policy)?.[1] ?? '';
    assert.match(scripts, /'sha256-/);
    assert.doesNotMatch(scripts, /unsafe-inline|unsafe-eval/);
  });
});
