// Draws the link-preview images (1200×630): one per lesson in English and in Arabic, and the site's own.
// Run it by hand after adding or renaming a lesson, then commit public/og/ and public/og-image.png:
//   npm run build && node scripts/make-og-images.mjs
// It needs Chrome (playwright-core with channel 'chrome', as the E2E tests use). Vercel has no Chrome, so the images
// are made here and committed rather than at deploy time. Titles come from the built pages, so they match the site.
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

import { exportTopics } from './export-topics.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist/angular-lab/browser');
const out = join(root, 'public/og');
mkdirSync(join(out, 'ar'), { recursive: true });

const source = readFileSync(join(root, 'src/app/core/data/topics.ts'), 'utf8');
const topics = exportTopics(source).groups.flatMap((g) => g.topics);
const icon = (id) => new RegExp(`id: '${id}',[\\s\\S]*?icon: '([^']+)'`).exec(source)?.[1] ?? '';
const level = (id) => new RegExp(`id: '${id}',[\\s\\S]*?level: '([^']+)'`).exec(source)?.[1] ?? 'beginner';
const page = (path) => readFileSync(join(dist, path, 'index.html'), 'utf8');
const h1 = (html) => /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1].replace(/<[^>]+>/g, '').trim() ?? '';
const description = (html) => /<meta name="description" content="([^"]+)"/.exec(html)?.[1].replace(/[⁦-⁩]/g, '') ?? '';
const escape = (text) => text.replace(/&(?!\w+;|#\d+;)/g, '&amp;').replace(/</g, '&lt;');

const LEVELS = { en: { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' }, ar: { beginner: 'مبتدئ', intermediate: 'متوسط', advanced: 'متقدم' } };
const font = pathToFileURL(join(root, 'public/fonts/alexandria-arabic.woff2')).href;

/** The card: the lesson's icon and title, one or two lines of what it teaches, and three facts. */
function card({ lang, eyebrow, title, body, chips, emoji, corner = '<b>Angular</b> Lab' }) {
  const ar = lang === 'ar';
  return `<!doctype html><html lang="${lang}" dir="${ar ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><style>
    @font-face { font-family: Alexandria; src: url(${font}) format('woff2'); font-weight: 100 900; }
    * { box-sizing: border-box; margin: 0; }
    body { width: 1200px; height: 630px; padding: 36px; background: radial-gradient(circle at 75% 15%, #3a2a17 0%, #1a130d 45%, #0e0b08 100%);
      font-family: ${ar ? 'Alexandria, ' : ''}system-ui, -apple-system, 'Segoe UI', sans-serif; color: #f5efe6; }
    .frame { height: 100%; border: 2px solid rgba(214,166,92,.35); border-radius: 28px; padding: 56px 60px; display: flex; flex-direction: column; }
    .top { display: flex; justify-content: space-between; align-items: center; font-size: 26px; }
    .eyebrow { color: #d6a65c; font-weight: 700; letter-spacing: ${ar ? '0' : '.18em'}; }
    .brand { color: #b9ab98; } .brand b { color: #d6a65c; }
    h1 { margin-top: 40px; font-size: ${title.length > 22 ? 76 : 96}px; line-height: 1.05; font-weight: 800; display: flex; gap: 28px; align-items: center; }
    h1 span.icon { font-size: .8em; }
    p { margin-top: 28px; font-size: 32px; line-height: 1.4; color: #e8dfd2; max-width: 1000px;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .chips { margin-top: auto; display: flex; gap: 14px; }
    .chip { font-size: 24px; padding: 8px 20px; border-radius: 999px; background: rgba(214,166,92,.14); border: 1px solid rgba(214,166,92,.4); color: #f0d5a8; font-weight: 600; }
  </style></head><body><div class="frame">
    <div class="top"><span class="eyebrow">${escape(eyebrow)}</span><span class="brand" dir="ltr">${corner}</span></div>
    <h1>${emoji ? `<span class="icon">${emoji}</span>` : ''}<span>${escape(title)}</span></h1>
    <p>${escape(body)}</p>
    <div class="chips">${chips.map((c) => `<span class="chip">${escape(c)}</span>`).join('')}</div>
  </div></body></html>`;
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });

async function draw(html, file) {
  await tab.setContent(html, { waitUntil: 'load' });
  await tab.evaluate(() => document.fonts.ready);
  const png = `${file}.png`;
  await tab.screenshot({ path: png });
  // JPEG is a quarter of the size and previews do not need transparency.
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '82', png, '--out', `${file}.jpg`], { stdio: 'ignore' });
  execFileSync('rm', [png]);
}

for (const topic of topics) {
  const sections = topic.sections.length;
  const en = page(`learn/${topic.id}`);
  const ar = page(`ar/learn/${topic.id}`);
  await draw(card({
    lang: 'en', eyebrow: 'INTERACTIVE ANGULAR LESSON', title: h1(en), emoji: icon(topic.id),
    body: description(en).split(' A free interactive')[0],
    chips: [`${sections} sections`, LEVELS.en[level(topic.id)], 'Free'],
  }), join(out, topic.id));
  await draw(card({
    lang: 'ar', eyebrow: 'درس Angular تفاعلي', title: h1(ar), emoji: icon(topic.id),
    body: description(ar).split(' درس Angular تفاعلي')[0],
    chips: [`${sections} أقسام`, LEVELS.ar[level(topic.id)], 'مجاني'],
  }), join(out, 'ar', topic.id));
  console.log(`og/${topic.id}.jpg, og/ar/${topic.id}.jpg`);
}

// The site's own image, with the real number of lessons.
await tab.setContent(card({
  lang: 'en', eyebrow: 'HANDS-ON ANGULAR', title: 'Angular Lab',
  body: `Learn Angular by building: ${topics.length} interactive lessons with animated diagrams, quizzes and a final exam.`,
  chips: ['Signals', 'RxJS', 'Forms', 'Routing', 'HTTP'], corner: 'by Youssef Ezzat',
}), { waitUntil: 'load' });
await tab.screenshot({ path: join(root, 'public/og-image.png') });
console.log('og-image.png');

await browser.close();
