// Serves the production build the way Vercel does, from vercel.json: its headers and its fallback to index.csr.html.
// The E2E tests run against it, so they see the same pages, Content-Security-Policy and headers as the live site.
// /api answers 503 (the server is not part of these tests); the app treats that as "server asleep" and keeps working.
// Usage: node scripts/serve-dist.mjs [port]
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist/angular-lab/browser');
const vercel = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8'));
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

function fileFor(path) {
  for (const candidate of [path, join(path, 'index.html')]) {
    const full = join(dist, candidate);
    if (full.startsWith(dist) && existsSync(full) && statSync(full).isFile()) return full;
  }
  return join(dist, 'index.csr.html');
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
    const file = fileFor(path);
    res.writeHead(200, { ...headers, 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
  });
  return new Promise((resolve) => server.listen(port, () => resolve(server)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] ?? 4310);
  await serveDist(port);
  console.log(`Serving the build like Vercel on http://localhost:${port}`);
}
