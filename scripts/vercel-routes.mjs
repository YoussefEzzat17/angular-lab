// How Vercel answers a path from vercel.json, in Vercel's order: redirects, then a file the build wrote, then rewrites,
// then 404.html. Shared by serve-dist.mjs (the E2E server) and check-routes.mjs (the build check).
// The sources in vercel.json use only plain regular-expression groups and `:name*`, so they read as regular expressions.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
export const dist = join(root, 'dist/angular-lab/browser');
export const vercel = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8'));

const pattern = (source) => new RegExp(`^${source.replace(/:\w+\*/g, '(.*)')}$`);
const fill = (destination, groups) =>
  destination.replace(/\$(\d)/g, (_, n) => groups[Number(n) - 1] ?? '').replace(/:\w+\*/g, () => groups.at(-1) ?? '');

function fileFor(path) {
  for (const candidate of [path, join(path, 'index.html')]) {
    const full = join(dist, candidate);
    if (full.startsWith(dist) && existsSync(full) && statSync(full).isFile()) return full;
  }
  return null;
}

/**
 * { redirect: location } | { file } | { rewrite: destination } for /api, or { file, status: 404 }.
 * A rewrite to a page of the build answers with that page's file.
 */
export function resolve(path) {
  for (const rule of vercel.redirects ?? []) {
    const match = pattern(rule.source).exec(path);
    if (match) return { redirect: fill(rule.destination, match.slice(1)) };
  }
  const file = fileFor(path);
  if (file) return { file };
  for (const rule of vercel.rewrites ?? []) {
    const match = pattern(rule.source).exec(path);
    if (!match) continue;
    const destination = fill(rule.destination, match.slice(1));
    return destination.startsWith('/') ? { file: join(dist, destination) } : { rewrite: destination };
  }
  return { file: join(dist, '404.html'), status: 404 };
}
