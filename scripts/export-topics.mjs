// Prints the course's topics as JSON for the private exam bank repo (`angular-lab-exam-bank`).
// It reads src/app/core/data/topics.ts as text (plain object literals) so no TypeScript build is needed.
//
//   node scripts/export-topics.mjs > ../angular-lab-exam-bank/topics.json
//
// Output: { "groups": [{ "id", "topics": [{ "id", "sections": ["section-id", …] }] }] },
// groups in TOPIC_GROUPS order and topics in TOPICS order.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = readFileSync(join(root, 'src/app/core/data/topics.ts'), 'utf8');

export function exportTopics(text) {
  const groupsBlock = text.match(/export const TOPIC_GROUPS[^=]*=\s*\[([\s\S]*?)\n\];/);
  if (!groupsBlock) throw new Error('TOPIC_GROUPS not found in topics.ts');
  const groupIds = [...groupsBlock[1].matchAll(/\{\s*id:\s*'([^']+)'/g)].map((m) => m[1]);

  const topicsBlock = text.match(/export const TOPICS[^=]*=\s*\[([\s\S]*?)\n\];/);
  if (!topicsBlock) throw new Error('TOPICS not found in topics.ts');

  // Each topic starts with "id: '…', group: '…'" on one line; its section ids follow until the next topic.
  const starts = [...topicsBlock[1].matchAll(/id:\s*'([^']+)',\s*group:\s*'([^']+)'/g)];
  const groups = groupIds.map((id) => ({ id, topics: [] }));
  starts.forEach((start, index) => {
    const end = index + 1 < starts.length ? starts[index + 1].index : topicsBlock[1].length;
    const body = topicsBlock[1].slice(start.index, end);
    const sectionsAt = body.indexOf('sections:');
    if (sectionsAt < 0) throw new Error(`Topic ${start[1]} has no sections`);
    const sections = [...body.slice(sectionsAt).matchAll(/\{\s*id:\s*'([^']+)',\s*title:/g)].map((m) => m[1]);
    const group = groups.find((g) => g.id === start[2]);
    if (!group) throw new Error(`Topic ${start[1]} uses unknown group ${start[2]}`);
    group.topics.push({ id: start[1], sections });
  });
  return { groups };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const result = exportTopics(source);
  const topicCount = result.groups.reduce((sum, g) => sum + g.topics.length, 0);
  console.error(`${result.groups.length} groups, ${topicCount} topics`);
  process.stdout.write(JSON.stringify(result, null, 2) + '\n');
}
