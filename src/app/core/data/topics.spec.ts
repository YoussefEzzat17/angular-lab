import { routes } from '../../app.routes';
import { GROUPED_TOPICS, TOPICS, TOPIC_GROUPS } from './topics';

describe('topics data', () => {
  it('has unique paths and every topic has a route at its legacy path', () => {
    const paths = TOPICS.map((t) => t.path);
    expect(new Set(paths).size).toBe(paths.length);
    const routePaths = new Set(routes.map((r) => '/' + r.path));
    for (const topic of TOPICS) {
      expect(routePaths.has(topic.legacyPath)).withContext(topic.legacyPath).toBeTrue();
      // The lesson route is built from the id; a renamed topic keeps its old URL as legacyPath only.
      expect(topic.path).withContext(topic.id).toBe('/learn/' + topic.id);
    }
  });

  it('has unique ids, and unique section ids within each topic', () => {
    const ids = TOPICS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const topic of TOPICS) {
      const sectionIds = topic.sections.map((s) => s.id);
      expect(new Set(sectionIds).size).withContext(topic.id).toBe(sectionIds.length);
      // These three are routes of their own under /learn/<topic>/ (see learn.routes.ts); a section with one of these
      // ids could never be reached, because the route is matched first.
      for (const reserved of ['quiz', 'complete', 'build']) expect(sectionIds).withContext(`${topic.id}: ${reserved}`).not.toContain(reserved);
    }
  });

  it('is sorted by group order, so Next/Previous follow the same path as the menus', () => {
    const order = TOPIC_GROUPS.map((g) => g.id);
    const indexes = TOPICS.map((t) => order.indexOf(t.group));
    expect(indexes.every((i) => i >= 0)).toBeTrue();
    expect(indexes).toEqual([...indexes].sort((a, b) => a - b));
  });

  it('groups cover every topic exactly once', () => {
    const grouped = GROUPED_TOPICS.flatMap((g) => g.topics.map((t) => t.path));
    expect(grouped).toEqual(TOPICS.map((t) => t.path));
    expect(GROUPED_TOPICS.every((g) => g.topics.length > 0)).toBeTrue();
  });

  it('lists prerequisites that exist and come earlier in the learning path', () => {
    const order = TOPICS.map((t) => t.id);
    for (const topic of TOPICS) {
      for (const pre of topic.prerequisites) {
        expect(order.indexOf(pre)).withContext(`${topic.id} needs ${pre}`).toBeGreaterThanOrEqual(0);
        expect(order.indexOf(pre)).withContext(`${topic.id} needs ${pre}`).toBeLessThan(order.indexOf(topic.id));
      }
    }
  });

  it('starts the path with a beginner topic that needs nothing first', () => {
    expect(TOPICS[0].level).toBe('beginner');
    expect(TOPICS[0].prerequisites).toEqual([]);
  });

  it('gives every lesson at least three sections and a hands-on section', () => {
    for (const topic of TOPICS) {
      expect(topic.sections.length).withContext(`${topic.id} sections`).toBeGreaterThanOrEqual(3);
      expect(topic.sections.some((s) => s.kind === 'try-it')).withContext(`${topic.id} has a try-it section`).toBeTrue();
    }
  });

  it('has objectives for every lesson, and each points at a section of that lesson', async () => {
    const { TOPIC_OBJECTIVES } = await import('./topic-objectives');
    for (const topic of TOPICS) {
      const objectives = TOPIC_OBJECTIVES[topic.id];
      expect(objectives?.length).withContext(`${topic.id} objectives`).toBeGreaterThan(0);
      const sectionIds = topic.sections.map((s) => s.id);
      for (const objective of objectives) {
        if (objective.sectionId) expect(sectionIds).withContext(`${topic.id}: ${objective.text}`).toContain(objective.sectionId);
      }
    }
  });
});
