// End-to-end tests for the /errors pages: the production build, served like Vercel serves it, in real Chrome.
// Run with "npm run e2e" after "npm run build". Needs Google Chrome installed.
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';

import { chromium } from 'playwright-core';

import { serveDist } from '../scripts/serve-dist.mjs';

const PORT = 4313;
const BASE = `http://localhost:${PORT}`;

let server;
let browser;
let page;

before(async () => {
  server = await serveDist(PORT);
  browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--no-sandbox'] });
});

after(async () => {
  await browser?.close();
  server?.close();
});

beforeEach(async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  page = await context.newPage();
});

/** Opens a page and closes the first-visit welcome dialog if it shows. */
async function open(path) {
  await page.goto(BASE + path, { waitUntil: 'networkidle' });
  const skip = page.getByRole('button', { name: 'Skip for now' });
  if (await skip.isVisible().catch(() => false)) await skip.click();
}

describe('error pages', () => {
  test('the Arabic page is Arabic HTML with one h1 and an English message', async () => {
    await open('/ar/errors/ng0201');
    assert.equal(await page.locator('html').getAttribute('lang'), 'ar');
    assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
    assert.equal(await page.locator('h1').count(), 1);
    assert.match(await page.locator('h1').innerText(), /NG0201/);
    const message = page.locator('pre[data-testid="error-message"]');
    assert.match(await message.innerText(), /NG0201/);
    assert.equal(await message.getAttribute('lang'), 'en');
    assert.equal(await message.getAttribute('dir'), 'ltr');
  });

  test('the English page is English HTML', async () => {
    await open('/errors/ng0201');
    assert.equal(await page.locator('html').getAttribute('lang'), 'en');
    assert.equal(await page.locator('html').getAttribute('dir'), 'ltr');
    assert.equal(await page.locator('h1').count(), 1);
  });

  test('the drill button leads to the drill', async () => {
    await open('/errors/ng0201');
    await page.locator('[data-testid="practise"] a').first().click();
    await page.waitForURL('**/drills/drill-no-provider');
    assert.equal(new URL(page.url()).pathname, '/drills/drill-no-provider');
  });

  test('a typed upper-case address redirects permanently to the lower-case page', async () => {
    for (const [from, to] of [['/errors/NG0201', '/errors/ng0201'], ['/ar/errors/NG0201', '/ar/errors/ng0201']]) {
      const response = await fetch(BASE + from, { redirect: 'manual' });
      assert.ok([301, 308].includes(response.status), `${from} answered ${response.status}`);
      assert.equal(new URL(response.headers.get('location'), BASE).pathname, to);
    }
  });

  test('an unknown code shows the 404 page', async () => {
    for (const path of ['/errors/ng9999', '/ar/errors/ng9999']) {
      const response = await fetch(BASE + path);
      assert.equal(response.status, 404, path);
    }
  });

  test('the footer links to the index', async () => {
    await open('/errors');
    await page.locator('[data-testid="footer-errors"]').click();
    await page.waitForURL('**/errors');
    assert.equal(new URL(page.url()).pathname, '/errors');
  });
});
