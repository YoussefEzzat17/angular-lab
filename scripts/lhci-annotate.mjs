// Shows what Lighthouse CI found as annotations on the GitHub run, so a failure can be read without opening the logs:
// the scores of each page, every failed assertion, and the end of the Lighthouse log. Run after `lhci autorun`, even if it failed.
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const clean = (text) => text.replace(/\u001b\[[0-9;]*m/g, '').replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
const dir = '.lighthouseci';
const scores = new Map();

if (existsSync(dir)) {
  for (const file of readdirSync(dir).filter((f) => f.startsWith('lhr-') && f.endsWith('.json'))) {
    const run = JSON.parse(readFileSync(`${dir}/${file}`, 'utf8'));
    const line = Object.entries(run.categories).map(([name, c]) => `${name} ${Math.round(c.score * 100)}`).join(', ');
    scores.set(run.finalUrl, [...(scores.get(run.finalUrl) ?? []), line]);
  }
  for (const [url, lines] of scores) console.log(`::notice title=Lighthouse scores::${clean(`${url}\n${lines.join('\n')}`)}`);

  const results = `${dir}/assertion-results.json`;
  if (existsSync(results)) {
    for (const r of JSON.parse(readFileSync(results, 'utf8'))) {
      console.log(`::error title=Lighthouse assertion::${clean(`${r.url}: ${r.auditTitle ?? r.name} (${r.auditId ?? ''}) expected ${r.operator ?? ''} ${r.expected}, found ${r.actual}`)}`);
    }
  }
}

if (existsSync('lhci.log')) {
  const tail = readFileSync('lhci.log', 'utf8').trim().split('\n').slice(-30).join('\n');
  console.log(`::warning title=Lighthouse log (end)::${clean(tail)}`);
}
