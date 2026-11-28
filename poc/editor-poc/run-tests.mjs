// Runs index.html headlessly and prints the results. Needs: npm i --no-save puppeteer-core, node prepare.mjs, and
// `node serve.mjs` running. CHROME=/path/to/chrome overrides the default macOS path.
import puppeteer from 'puppeteer-core';

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--no-sandbox'],
});
const page = await browser.newPage();
await page.goto(`http://localhost:${process.env.PORT ?? 4310}/`);
await page.waitForFunction('window.__done === true', { timeout: 240000 });
const results = await page.evaluate(() => window.__results);
for (const r of results) console.log(r.ok ? 'PASS' : 'FAIL', '|', r.name, '|', r.text, '|', `${r.ms}ms`);
await browser.close();
process.exit(results.every((r) => r.ok) ? 0 : 1);
