// Serves the production build the way Vercel does, from vercel.json: its redirects, rewrites, headers and 404 page.
// The E2E tests run against it, so they see the same pages, Content-Security-Policy and headers as the live site.
// /api answers 503 (the server is not part of these tests); the app treats that as "server asleep" and keeps working.
// Usage: node scripts/serve-dist.mjs [port]
import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { dist, resolve, vercel } from './vercel-routes.mjs';
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.map': 'application/json', '.png': 'image/png', '.ico': 'image/x-icon', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.txt': 'text/plain', '.xml': 'application/xml', '.wasm': 'application/wasm',
  '.webmanifest': 'application/manifest+json',
};

/** Every vercel.json header rule whose source matches, later rules overriding earlier ones, as Vercel applies them. */
function headersFor(path) {
  const headers = {};
  for (const rule of vercel.headers) {
    if (new RegExp(`^${rule.source}$`).test(path)) for (const { key, value } of rule.headers) headers[key] = value;
  }
  return headers;
}

export function serveDist(port) {
  if (!existsSync(join(dist, 'index.csr.html'))) throw new Error('No build in dist/: run "npm run build" first.');
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
    const headers = headersFor(path);
    if (path.startsWith('/api/')) {
      res.writeHead(503, { ...headers, 'content-type': 'text/plain' }).end('The server is not part of the E2E tests.');
      return;
    }
    const answer = resolve(path);
    if (answer.redirect) {
      res.writeHead(308, { ...headers, location: answer.redirect }).end();
      return;
    }
    const file = answer.file;
    res.writeHead(answer.status ?? 200, { ...headers, 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
  });
  return new Promise((resolve) => server.listen(port, () => resolve(server)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] ?? 4310);
  await serveDist(port);
  console.log(`Serving the build like Vercel on http://localhost:${port}`);
}
