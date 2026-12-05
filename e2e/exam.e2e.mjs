// End-to-end tests for the final exam and its certificate: the production build, served like Vercel serves it, in real
// Chrome, with the server answered by a small mock (page.route on /api). The mock holds a three-question exam with
// generated questions: no real exam content is in this repository, and the browser never receives an answer key.
// Run with "npm run e2e" after "npm run build". Needs Google Chrome installed.
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';

import { chromium } from 'playwright-core';

import { serveDist } from '../scripts/serve-dist.mjs';

const PORT = 4311;
const BASE = `http://localhost:${PORT}`;
const MINUTE = 60_000;
const ATTEMPT_ID = 'attempt-1';
const CERTIFICATE_ID = 'AL-TEST-0001';
const USER = { id: 'u1', email: 'sara@example.com', displayName: 'Sara Ali' };

let server;
let browser;

before(async () => {
  server = await serveDist(PORT);
  browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--no-sandbox'] });
});

after(async () => {
  await browser?.close();
  server?.close();
});

/** Three generated questions. Only text and positions: there is nothing here that says which choice is right. */
const QUESTIONS = [0, 1, 2].map((position) => ({
  position,
  type: 'single',
  multi: false,
  topicId: 'signals',
  code: null,
  en: { prompt: `Mock question ${position + 1}`, choices: ['Alpha', 'Beta', 'Gamma', 'Delta'] },
  ar: { prompt: `سؤال تجريبي ${position + 1}`, choices: ['ألف', 'باء', 'جيم', 'دال'] },
}));

/**
 * A stand-in for the exam API. `serverClockOffsetMs` makes the server's clock differ from the browser's, as a learner's
 * device can: the page must still show the time the server will enforce.
 */
function mockServer({ serverClockOffsetMs = 0, signedIn = true } = {}) {
  const state = {
    name: null,
    deadline: null,
    answers: {},
    saves: [],
    result: null,
    knownCertificate: true,
    serverNow: () => new Date(Date.now() + serverClockOffsetMs),
  };

  const startAttempt = (answers = {}) => {
    state.deadline = new Date(state.serverNow().getTime() + 5 * MINUTE);
    state.answers = answers;
  };

  const attemptView = () => ({
    id: ATTEMPT_ID,
    deadline: state.deadline.toISOString(),
    serverNow: state.serverNow().toISOString(),
    questions: QUESTIONS,
    answers: state.answers,
  });

  const grade = () => {
    const answered = Object.values(state.answers).filter((choices) => choices.length > 0).length;
    const percent = Math.round((answered / QUESTIONS.length) * 100);
    const passed = percent >= 70;
    state.result = {
      attemptId: ATTEMPT_ID,
      percent,
      correctCount: answered,
      total: QUESTIONS.length,
      passed,
      distinction: percent >= 90,
      breakdown: {
        groups: [{ groupId: 'reactivity', correct: answered, total: QUESTIONS.length, percent }],
        study: passed ? [] : [{ topicId: 'signals', sectionIds: ['basics'], missed: QUESTIONS.length - answered }],
      },
      submittedAt: state.serverNow().toISOString(),
      nextAttemptAt: passed ? null : new Date(state.serverNow().getTime() + 24 * 60 * MINUTE).toISOString(),
      certificateId: passed ? CERTIFICATE_ID : null,
    };
    return state.result;
  };

  const status = () => ({
    available: true,
    canStart: state.deadline === null || state.result !== null,
    cooldownUntil: null,
    openAttempt: state.deadline && !state.result ? { id: ATTEMPT_ID, deadline: state.deadline.toISOString() } : null,
    lastResult: state.result ? { attemptId: ATTEMPT_ID, percent: state.result.percent, passed: state.result.passed, submittedAt: state.result.submittedAt } : null,
    certificates: state.result?.certificateId
      ? [{ id: CERTIFICATE_ID, percent: state.result.percent, distinction: state.result.distinction, issuedAt: state.result.submittedAt }]
      : [],
    serverNow: state.serverNow().toISOString(),
    rules: { questions: QUESTIONS.length, minutes: 5, passPercent: 70, distinctionPercent: 90 },
  });

  const json = (route, body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

  async function install(page) {
    await page.route('**/api/**', async (route) => {
      const request = route.request();
      const path = new URL(request.url()).pathname;
      const method = request.method();

      if (path === '/api/auth/me') return signedIn ? json(route, USER) : json(route, { message: 'unauthorized' }, 401);
      if (path === '/api/exam/status') return json(route, status());
      if (path === '/api/exam/attempts' && method === 'POST') {
        state.name = request.postDataJSON().confirmedName;
        startAttempt();
        return json(route, attemptView(), 201);
      }
      if (path === `/api/exam/attempts/${ATTEMPT_ID}` && method === 'GET') return json(route, attemptView());
      const save = /\/answers\/(\d+)$/.exec(path);
      if (save && method === 'PUT') {
        const choices = request.postDataJSON().choices;
        state.answers[save[1]] = choices;
        state.saves.push({ position: Number(save[1]), choices });
        return route.fulfill({ status: 204 });
      }
      if (path === `/api/exam/attempts/${ATTEMPT_ID}/submit` && method === 'POST') return json(route, state.result ?? grade());
      if (path === `/api/exam/attempts/${ATTEMPT_ID}/result`) return state.result ? json(route, state.result) : json(route, { message: 'in_progress' }, 409);
      if (path === `/api/certificates/${CERTIFICATE_ID}`) {
        return state.knownCertificate
          ? json(route, { id: CERTIFICATE_ID, holderName: state.name ?? USER.displayName, percent: state.result?.percent ?? 100, distinction: state.result?.distinction ?? true, issuedAt: '2026-12-05T10:00:00Z' })
          : json(route, { message: 'not_found' }, 404);
      }
      if (path.startsWith('/api/certificates/')) return json(route, { message: 'not_found' }, 404);
      // Analytics and anything else: accepted and ignored.
      return route.fulfill({ status: 204 });
    });
  }

  return { state, install, startAttempt };
}

/** A fresh browser context with the mock installed, collecting Content-Security-Policy violations from the start. */
async function newPage(mock, viewport = { width: 1280, height: 800 }) {
  const context = await browser.newContext({ viewport });
  await context.addInitScript(() => {
    window.__cspViolations = [];
    document.addEventListener('securitypolicyviolation', (e) => window.__cspViolations.push(`${e.violatedDirective} ${e.blockedURI}`));
  });
  const page = await context.newPage();
  await mock.install(page);
  return { page, context, violations: () => page.evaluate(() => window.__cspViolations) };
}

/** Opens a page and closes the first-visit welcome dialog if it shows. */
async function open(page, path) {
  await page.goto(BASE + path, { waitUntil: 'networkidle' });
  const skip = page.getByRole('button', { name: 'Skip for now' });
  if (await skip.isVisible().catch(() => false)) await skip.click();
}

const byId = (page, testId) => page.locator(`[data-testid="${testId}"]`);
const secondsOf = (text) => text.trim().split(':').reverse().reduce((total, part, i) => total + Number(part) * 60 ** i, 0);

describe('the final exam', () => {
  test('takes_a_mocked_exam_end_to_end', async () => {
    const mock = mockServer();
    const { page, context, violations } = await newPage(mock);

    // The exam page shows the server's rules, then the start step asks for the name on the certificate.
    await open(page, '/exam');
    await byId(page, 'exam-start').waitFor();
    assert.match(await page.textContent('main'), /3 questions/);
    await byId(page, 'exam-start').click();
    assert.equal(await byId(page, 'exam-name').inputValue(), 'Sara Ali');
    await byId(page, 'exam-begin').click();
    await page.waitForURL(`**/exam/attempt/${ATTEMPT_ID}`);

    // Answer all three. Each choice is saved at once.
    for (let n = 1; n <= 3; n++) {
      await page.getByText(`Question ${n} of 3`).waitFor();
      assert.match(await page.textContent('main'), new RegExp(`Mock question ${n}`));
      await page.locator('input[type="radio"]').nth(1).check();
      await byId(page, 'question-save').filter({ hasText: 'Saved' }).waitFor();
      if (n < 3) await byId(page, 'attempt-next').click();
    }
    assert.deepEqual(mock.state.answers, { 0: [1], 1: [1], 2: [1] });
    assert.deepEqual(mock.state.saves.map((s) => s.position), [0, 1, 2]);

    // Submit: the page asks first, then shows the result.
    await byId(page, 'attempt-submit').click();
    assert.match(await byId(page, 'confirm-unanswered').textContent(), /answered every question/);
    await byId(page, 'confirm-yes').click();
    await page.waitForURL(`**/exam/result/${ATTEMPT_ID}`);
    assert.match(await byId(page, 'result-score').textContent(), /100%/);
    assert.match(await byId(page, 'result-distinction').textContent(), /With distinction/);
    assert.equal(await byId(page, 'result-certificate').getAttribute('href'), `/certificate/${CERTIFICATE_ID}`);

    // The result page says nothing about which question was missed or what was right.
    assert.doesNotMatch(await page.textContent('main'), /Mock question|correct answer|explanation/i);

    assert.deepEqual(await violations(), []);
    await context.close();
  });

  test('resumes_after_refresh_with_the_clock_running', async () => {
    // The server's clock is 10 minutes ahead of this browser's. The page must still show about 5 minutes, not 15.
    const mock = mockServer({ serverClockOffsetMs: 10 * MINUTE });
    mock.startAttempt({ 0: [2] });
    const { page, context, violations } = await newPage(mock);

    await open(page, `/exam/attempt/${ATTEMPT_ID}`);
    await byId(page, 'exam-timer').waitFor();
    const before = secondsOf(await byId(page, 'exam-timer').locator('bdi').textContent());
    assert.ok(before <= 300 && before >= 285, `the timer should read about 5:00 by the server's clock, not ${before} s`);

    await byId(page, 'attempt-next').click();
    await page.getByText('Question 2 of 3').waitFor();
    await page.waitForTimeout(2500);

    await page.reload({ waitUntil: 'networkidle' });
    await byId(page, 'exam-timer').waitFor();
    // Same question, same saved answers, and the clock kept running while the page was gone.
    await page.getByText('Question 2 of 3').waitFor();
    assert.equal(await page.locator('[data-testid="nav-item"]').first().getAttribute('data-answered'), 'true');
    const after = secondsOf(await byId(page, 'exam-timer').locator('bdi').textContent());
    assert.ok(after < before, `the timer should be lower after a refresh (${after} s, was ${before} s)`);

    assert.deepEqual(await violations(), []);
    await context.close();
  });

  test('a failed exam shows the score, the wait and where to study, never the answers', async () => {
    const mock = mockServer();
    mock.startAttempt();
    const { page, context, violations } = await newPage(mock);

    await open(page, `/exam/attempt/${ATTEMPT_ID}`);
    await byId(page, 'attempt-submit').click();
    assert.match(await byId(page, 'confirm-unanswered').textContent(), /3 questions have no answer/);
    await byId(page, 'confirm-yes').click();
    await page.waitForURL(`**/exam/result/${ATTEMPT_ID}`);

    assert.match(await byId(page, 'result-score').textContent(), /0%/);
    assert.match(await byId(page, 'result-verdict').textContent(), /Not passed/);
    assert.match(await byId(page, 'result-cooldown').textContent(), /Next attempt in/);
    assert.equal(await byId(page, 'result-certificate').count(), 0);
    const study = byId(page, 'result-study').first();
    assert.match(await study.textContent(), /Signals/);
    assert.equal(await study.locator('a').first().getAttribute('href'), '/learn/signals/basics');
    assert.deepEqual(await violations(), []);
    await context.close();
  });
});

describe('the certificate', () => {
  test('shows_a_certificate', async () => {
    const mock = mockServer({ signedIn: false });
    const { page, context, violations } = await newPage(mock);

    await open(page, `/certificate/${CERTIFICATE_ID}`);
    await byId(page, 'cert-name').waitFor();
    assert.match(await byId(page, 'cert-name').textContent(), /Sara Ali/);
    assert.match(await byId(page, 'cert-verified').textContent(), /Verified certificate/);
    assert.match(await byId(page, 'cert-id').textContent(), new RegExp(CERTIFICATE_ID));
    assert.equal(await byId(page, 'cert-download').getAttribute('href'), `/api/certificates/${CERTIFICATE_ID}/pdf`);
    assert.match(await page.getAttribute('meta[name="robots"]', 'content'), /noindex/);

    // The self-hosted fonts load under the Content-Security-Policy (font-src 'self').
    const fonts = await page.evaluate(async () => {
      await document.fonts.ready;
      return { name: document.fonts.check('700 20px "Playfair Display"'), signature: document.fonts.check('34px "Mrs Saint Delafield"') };
    });
    assert.deepEqual(fonts, { name: true, signature: true });
    assert.deepEqual(await violations(), []);
    await context.close();
  });

  test('an unknown certificate says so', async () => {
    const mock = mockServer({ signedIn: false });
    mock.state.knownCertificate = false;
    const { page, context, violations } = await newPage(mock);

    await open(page, `/certificate/${CERTIFICATE_ID}`);
    await byId(page, 'cert-not-found').waitFor();
    assert.match(await byId(page, 'cert-not-found').textContent(), /couldn't find this certificate/);
    assert.deepEqual(await violations(), []);
    await context.close();
  });
});

describe('the entry points', () => {
  test('on a laptop the navbar keeps every link and fits the screen', async () => {
    const { page, context } = await newPage(mockServer({ signedIn: false }), { width: 1024, height: 768 });

    await open(page, '/dashboard');
    const exam = page.locator('a.nav-exam');
    await exam.waitFor();
    assert.match(await exam.textContent(), /Final exam/);
    const fits = await page.evaluate(() => {
      const header = document.querySelector('header');
      return { header: header.scrollWidth <= header.clientWidth, page: document.documentElement.scrollWidth <= window.innerWidth };
    });
    assert.deepEqual(fits, { header: true, page: true });
    await context.close();
  });

  test('on a phone the bottom bar has five tabs that all fit, with Exam last', async () => {
    const { page, context } = await newPage(mockServer({ signedIn: false }), { width: 360, height: 740 });

    await open(page, '/dashboard');
    const tabs = page.locator('nav[aria-label="Main navigation"] > div > *');
    assert.equal(await tabs.count(), 5);
    const boxes = await tabs.evaluateAll((els) => els.map((el) => ({ text: el.textContent.trim(), ...el.getBoundingClientRect().toJSON() })));
    assert.equal(boxes.at(-1).text, 'Exam');
    for (const box of boxes) assert.ok(box.x >= 0 && box.x + box.width <= 360, `${box.text} is inside the screen`);
    await page.locator('nav[aria-label="Main navigation"] a[href="/exam"]').click();
    await page.waitForURL('**/exam');
    await context.close();
  });

  test('the home page offers the exam, and the dashboard shows the certificate once it is earned', async () => {
    const mock = mockServer();
    mock.startAttempt({ 0: [1], 1: [1], 2: [1] });
    mock.state.result = null;
    const { page, context, violations } = await newPage(mock);

    await open(page, '/');
    const home = byId(page, 'home-exam');
    assert.match(await home.locator('h2').textContent(), /certificate you can share/);
    assert.equal(await home.locator('a[href="/exam"]').count(), 1);

    // Submit through the API the way the page would, then see the dashboard card change.
    await page.evaluate(async () => {
      await fetch('/api/exam/attempts/attempt-1/submit', { method: 'POST' });
    });
    await open(page, '/dashboard');
    const card = byId(page, 'dashboard-exam');
    await card.getByText('Certificate earned').waitFor();
    assert.equal(await card.locator(`a[href="/certificate/${CERTIFICATE_ID}"]`).count(), 1);
    assert.deepEqual(await violations(), []);
    await context.close();
  });
});
