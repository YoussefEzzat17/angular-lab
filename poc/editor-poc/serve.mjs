// Static server for the proof of concept. The page is opened on localhost and the runner on 127.0.0.1: two different
// sites, so the browser can put the runner in its own process, which is what lets us kill a runaway loop.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
const port = Number(process.env.PORT ?? 4310);

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const file = normalize(join(root, decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname)));
  if (!file.startsWith(root)) return res.writeHead(403).end();
  try {
    // rxjs's ESM build is written for bundlers and imports without extensions, so try those too.
    let body;
    for (const candidate of [file, file + '.js', join(file, 'index.js')]) {
      try { body = await readFile(candidate); break; } catch { /* try the next */ }
    }
    if (!body) throw new Error('not found');
    res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'text/javascript', 'Cache-Control': 'no-store' }).end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
}).listen(port, () => console.log(`poc on http://localhost:${port}`));
