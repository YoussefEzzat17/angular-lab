// Adds a Content-Security-Policy <meta> to every page the build wrote. Angular's own autoCsp does the same but cannot be
// used with prerendering, so this runs after the build instead. The pages carry small inline scripts (event replay, the
// stylesheet loader) that differ from page to page, so each page gets the hashes of its own scripts: no 'unsafe-inline'.
// frame-ancestors cannot be set from a <meta>; vercel.json sends it as a header.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

import { dist } from './dist-pages.mjs';

/** Everything the app itself loads. The preview iframe (/editor/runner) runs the learner's code and is left out. */
const POLICY = {
  'default-src': ["'self'"],
  // Google's sign-in script, and Monaco's loader adds its files from /editor/monaco ('self').
  'script-src': ["'self'", 'https://accounts.google.com'],
  // Angular component styles and Monaco set inline styles; Google's button brings its own stylesheet.
  'style-src': ["'self'", "'unsafe-inline'", 'https://accounts.google.com'],
  'img-src': ["'self'", 'data:', 'blob:', 'https:'],
  'font-src': ["'self'", 'data:'],
  // /api is proxied to the server; the HTTP lesson calls the Ghibli API; Google checks the sign-in.
  'connect-src': ["'self'", 'https://accounts.google.com', 'https://ghibliapi.vercel.app'],
  // The preview iframe is served from this site; Google shows its sign-in in a frame.
  'frame-src': ["'self'", 'https://accounts.google.com'],
  'worker-src': ["'self'", 'blob:'],
  'manifest-src': ["'self'"],
  'object-src': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
};

/** Inline scripts the browser runs: no src, and not a data block such as JSON-LD or Angular's transfer state. */
const INLINE_SCRIPT = /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g;
const isData = (attrs) => /type=["']?application\/(ld\+)?json/i.test(attrs);

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return relative(dist, path).split(sep)[0] === 'editor' ? [] : htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

function policyFor(html) {
  const hashes = new Set();
  for (const [, attrs, body] of html.matchAll(INLINE_SCRIPT)) {
    if (!isData(attrs)) hashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
  }
  const directives = { ...POLICY, 'script-src': [...POLICY['script-src'], ...hashes] };
  return Object.entries(directives).map(([name, values]) => `${name} ${values.join(' ')}`).join('; ');
}

let count = 0;
for (const file of htmlFiles(dist)) {
  const html = readFileSync(file, 'utf8');
  // Not a page (Google's site-verification file is plain text in .html), or already done.
  if (!/<head[\s>]/.test(html) || html.includes('http-equiv="Content-Security-Policy"')) continue;
  // Right after the charset (which must stay in the first 1024 bytes), before any script, so it covers them all.
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policyFor(html)}">`;
  const withMeta = /<meta charset=[^>]*>/i.test(html)
    ? html.replace(/<meta charset=[^>]*>/i, (charset) => charset + meta)
    : html.replace(/<head([^>]*)>/, `<head$1>${meta}`);
  writeFileSync(file, withMeta);
  count++;
}
if (count < 50) throw new Error(`Only ${count} pages got a Content-Security-Policy; expected the whole prerendered site.`);
console.log(`Content-Security-Policy added to ${count} pages`);
