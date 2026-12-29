// End-to-end tests for the debugging drills: the production build, served like Vercel serves it, in real Chrome.
// Every error drill shows the learner the error its start project throws. That text must be exactly what this site's
// preview prints (ts.transpileModule + JIT, no type check), so each error drill is opened, its trigger is clicked if it
// has one, and the preview's console / error panel must contain the text the drill page shows.
// Run with "npm run e2e" after "npm run build". Needs Google Chrome installed.
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';

import { chromium } from 'playwright-core';

import { serveDist } from '../scripts/serve-dist.mjs';

const PORT = 4312;
const BASE = `http://localhost:${PORT}`;
const FRAME = '[data-testid="preview-frame"] iframe';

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

/** Everything the preview has printed so far: the error panel and the console. */
async function printed() {
  const error = await page.locator('[data-testid="preview-error"]').allTextContents();
  const log = await page.locator('[data-testid="preview-console"]').allTextContents();
  return [...error, ...log].join('\n');
}

/** Waits until the preview has printed an Angular error code, or the time runs out. */
async function waitForPrint(code, timeout) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    if ((await printed()).includes(code)) return;
    await page.waitForTimeout(250);
  }
}

describe('drills', () => {
  test('/drills lists the 12 drills', async () => {
    await open('/drills');
    const links = await page.locator('a[href^="/drills/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    assert.equal(new Set(links).size, 12);
  });

  test('every error drill shows what the preview prints', async () => {
    await open('/drills');
    const ids = [...new Set(await page.locator('a[href^="/drills/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href'))))];
    const checked = [];
    const mismatches = [];
    for (const href of ids) {
      await open(href);
      await page.waitForSelector('[data-testid="drill-title"]', { timeout: 30_000 });
      if ((await page.locator('[data-testid="drill-error"]').count()) === 0) continue;
      const expected = (await page.textContent('[data-testid="drill-error"]')).trim();
      const code = /NG\d+/.exec(expected)?.[0] ?? expected;
      const trigger = await page.getAttribute('section[data-trigger-selector]', 'data-trigger-selector').catch(() => null);
      if (trigger) {
        const frame = page.frameLocator(FRAME);
        await frame.locator(trigger).waitFor({ timeout: 60_000 });
        await frame.locator(trigger).click();
      }
      await waitForPrint(code, 60_000);
      const actual = await printed();
      checked.push(href);
      if (!actual.includes(expected)) mismatches.push(`${href}\n  shown:   ${expected}\n  printed: ${actual}`);
    }
    assert.equal(checked.length, 6, `six error drills, got ${checked.join(', ')}`);
    assert.deepEqual(mismatches, []);
  });

  test('fixing drill-no-provider and pressing Run solves it', async () => {
    await open('/drills/drill-no-provider');
    await page.waitForSelector('.view-line', { timeout: 30_000 });
    await page.click('[data-testid="drill-file-task-store.ts"]');
    // Line 3 of the store holds the bare @Injectable(): replace that line with the root-provided one.
    const line = page.locator('.view-line', { hasText: '@Injectable()' }).first();
    await line.waitFor({ timeout: 30_000 });
    await line.click();
    await page.keyboard.press('Home');
    await page.keyboard.press('Shift+End');
    await page.keyboard.insertText("@Injectable({ providedIn: 'root' })");
    await page.click('[data-testid="run"]');
    await page.waitForSelector('[data-testid="drill-solved"]', { timeout: 60_000 });
    await open('/drills');
    assert.equal(await page.locator('a[href="/drills/drill-no-provider"][data-solved="true"]').count(), 1);
  });
});
