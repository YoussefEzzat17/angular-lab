/**
 * Generic Arabic content gates. Used by the completion suite: English runs, direction mix,
 * overflow, lang="en" wrapping Arabic, and parity helpers.
 */

const ENGLISH_RUN = /[A-Za-z][A-Za-z0-9.+#_-]*(\s+[A-Za-z][A-Za-z0-9.+#_-]*){2,}/;
const HAS_ARABIC = /[؀-ۿ]/;

/** Glossary + common API / file / command tokens allowed inside Arabic prose. */
export const ALLOWED_ENGLISH_TERMS = new RegExp(
  [
    'Angular(?: Lab)?',
    'components?',
    'directives?',
    'pipes?',
    'services?',
    'signals?',
    'computed',
    'effects?',
    'bindings?',
    'templates?',
    'selectors?',
    'router',
    'routing',
    'guards?',
    'interceptors?',
    'resolvers?',
    'resources?',
    'httpResource',
    'rxResource',
    'facades?',
    'Adapter',
    'Mediator',
    'Gang of Four',
    'OnPush',
    'Eager',
    'Default',
    'zone\\.js',
    'zoneless',
    'prefetch',
    'CDK',
    'Component Dev Kit',
    'SSR',
    'SSG',
    'CSR',
    'hydration',
    'DevTools',
    'Profiler',
    'i18n',
    'localization',
    'locale',
    'loadComponent',
    'markForCheck',
    'ViewContainerRef',
    'createComponent',
    'ngComponentOutlet',
    'PreloadAllModules',
    'Transloco',
    'CDN',
    'Elements',
    'Network',
    'Chrome',
    'Firefox',
    'Edge',
    'Observable',
    'Promise',
    'RxJS',
    'HttpClient',
    'CLI',
    'build',
    'dependency injection',
    'change detection',
    'data binding',
    'lifecycle',
    'validation',
    'Reactive',
    'template-driven',
    'Signal Forms',
    'TypeScript',
    'JavaScript',
    'Node\\.js',
    'HTML',
    'CSS',
    'DOM',
    'JSON',
    'HTTP',
    'npm',
    'ng(?:\\s+[a-z]+)?',
    'App',
    'Hello',
    'TODO',
    'CREATE',
    'Packages installed successfully',
    'Application bundle generation complete',
    'Output location',
    'Local',
    'press h \\+ enter to show help',
    'not inside a workspace',
    'src/[\\w./-]+',
    '[\\w.-]+\\.(ts|html|css|json|mjs|spec\\.ts)',
    'localhost:\\d+',
    'https?://\\S+',
    'app-root',
    'my-app',
    'dist(/[\\w.-]+)?',
    '⌘K',
    'Ctrl\\+K',
    'Esc',
  ].join('|'),
  'gi',
);

const LTR_OK = 'pre, code, kbd, samp, .term, bdi, [data-testid="terminal"], .monaco-editor, iframe, svg';

export function stripAllowedEnglish(text: string): string {
  return text.replace(ALLOWED_ENGLISH_TERMS, ' ');
}

/** Visible English runs (3+ Latin words) outside code / bdi / svg / terminal. */
export function englishRunsOutsideCode(root: HTMLElement): string[] {
  const clone = root.cloneNode(true) as HTMLElement;
  clone.querySelectorAll(LTR_OK).forEach((el) => el.remove());
  clone.querySelectorAll('[dir="ltr"]').forEach((el) => {
    // Keep LTR chips that are only a file name / command / URL (no Arabic expected).
    const t = (el.textContent ?? '').trim();
    if (!HAS_ARABIC.test(t)) {
      el.remove();
    }
  });
  const cleaned = stripAllowedEnglish(clone.textContent ?? '');
  return cleaned.match(ENGLISH_RUN) ?? [];
}

/**
 * A text block pinned LTR next to RTL siblings inside the same parent, when the LTR block is not
 * an allowed code/file chip. Also: heading and following paragraph with mismatched directions.
 */
export function directionMixFindings(root: HTMLElement): string[] {
  const findings: string[] = [];
  const blocks = Array.from(root.querySelectorAll('h1, h2, h3, h4, p, li, figcaption, label, td, th, [data-testid="task-title"], [data-testid="hint"]'));

  for (const el of blocks) {
    if (el.closest(LTR_OK)) {
      continue;
    }
    const dir = getComputedStyle(el).direction;
    const parent = el.parentElement;
    if (!parent) {
      continue;
    }
    const siblings = Array.from(parent.children).filter((c) => c !== el && blocks.includes(c as HTMLElement)) as HTMLElement[];
    for (const sib of siblings) {
      if (sib.closest(LTR_OK)) {
        continue;
      }
      const sibDir = getComputedStyle(sib).direction;
      if (dir !== sibDir && (dir === 'ltr' || sibDir === 'ltr')) {
        const ltrEl = dir === 'ltr' ? el : sib;
        if (ltrEl.closest('[dir="ltr"]') && !HAS_ARABIC.test(ltrEl.textContent ?? '')) {
          continue; // file/command chip
        }
        if (HAS_ARABIC.test(ltrEl.textContent ?? '') || HAS_ARABIC.test((dir === 'rtl' ? el : sib).textContent ?? '')) {
          findings.push(
            `mix in <${parent.tagName.toLowerCase()}>: <${el.tagName.toLowerCase()}> ${dir} vs <${sib.tagName.toLowerCase()}> ${sibDir}`,
          );
        }
      }
    }
  }

  // Heading followed by a paragraph with a different direction
  for (const h of Array.from(root.querySelectorAll('h1, h2, h3'))) {
    const next = h.nextElementSibling as HTMLElement | null;
    if (!next || !/^P$/i.test(next.tagName)) {
      continue;
    }
    if (h.closest(LTR_OK) || next.closest(LTR_OK)) {
      continue;
    }
    const hd = getComputedStyle(h).direction;
    const pd = getComputedStyle(next).direction;
    if (hd !== pd) {
      findings.push(`heading/paragraph direction ${hd} vs ${pd}: "${(h.textContent ?? '').trim().slice(0, 40)}"`);
    }
  }

  return [...new Set(findings)];
}

/** Arabic text sitting under a lang="en" ancestor (the pin must not wrap translated copy). */
export function langEnAroundArabic(root: HTMLElement): string[] {
  const findings: string[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node: Node | null = walker.nextNode();
  while (node) {
    const text = node.textContent ?? '';
    if (HAS_ARABIC.test(text)) {
      const el = node.parentElement;
      const pinned = el?.closest('[lang="en"]');
      if (pinned && !pinned.matches(LTR_OK) && !el?.closest(LTR_OK)) {
        // Allow if the lang=en node is only wrapping a code chip that happens to be near Arabic — not if it wraps the Arabic.
        if (HAS_ARABIC.test(pinned.textContent ?? '')) {
          findings.push(`lang=en around Arabic: "${text.trim().slice(0, 48)}"`);
        }
      }
    }
    node = walker.nextNode();
  }
  return [...new Set(findings)];
}

export interface AuditResult {
  englishRuns: string[];
  directionMix: string[];
  langEnArabic: string[];
}

/** Karma-safe checks (no clone-based overflow — that lives in `npm run audit:arabic`). */
export function auditArabicScreen(root: HTMLElement): AuditResult {
  return {
    englishRuns: englishRunsOutsideCode(root),
    directionMix: directionMixFindings(root),
    langEnArabic: langEnAroundArabic(root),
  };
}

