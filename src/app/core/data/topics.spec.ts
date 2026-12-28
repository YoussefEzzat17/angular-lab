import { routes } from '../../app.routes';
import { SectionPriority, sectionPriority } from '../models/learning.models';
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

  it('every concept and reference section has a priority', () => {
    for (const topic of TOPICS) {
      for (const s of topic.sections.filter((x) => x.kind !== 'try-it')) {
        expect(s.priority).withContext(`${topic.id}/${s.id}`).toBeDefined();
      }
    }
  });

  it('try-it sections have no priority and count as now', () => {
    for (const topic of TOPICS) {
      for (const s of topic.sections.filter((x) => x.kind === 'try-it')) {
        expect(s.priority).withContext(`${topic.id}/${s.id}`).toBeUndefined();
        expect(sectionPriority(s)).toBe('now');
      }
    }
  });

  it('matches the approved tags', () => {
    const approved: Record<string, SectionPriority> = {
      'pipes/custom': 'later',
      'directives/attribute': 'later',
      'template-tools/container': 'later',
      'template-tools/template': 'later',
      'template-tools/let': 'later',
      'content-projection/slots': 'later',
      'content-projection/queries': 'later',
      'lifecycle/render': 'later',
      'forms/template-driven': 'later',
      'routing/guards-preview': 'later',
      'signals/effects': 'later',
      'signal-forms/model': 'later',
      'signal-forms/validation': 'later',
      'signal-forms/submit': 'later',
      'rxjs/subjects': 'later',
      'di/scope': 'later',
      'resource/http-rx': 'later',
      'interceptor/error-handling': 'later',
      'facade/problem': 'later',
      'facade/services-overview': 'later',
      'facade/building': 'later',
      'facade/wiring': 'later',
      'state-management/async': 'later',
      'state-management/choose': 'later',
      'change-detection/default': 'later',
      'change-detection/signals-cd': 'later',
      'lazy-loading/preloading': 'later',
      'defer/basics': 'later',
      'defer/triggers': 'later',
      'images/why': 'later',
      'images/priority': 'later',
      'testing/component': 'later',
      'security/practices': 'later',
      'error-handling/global': 'later',
      'animations/why': 'later',
      'animations/css': 'later',
      'animations/motion': 'later',
      'i18n/why': 'later',
      'i18n/translate': 'later',
      'ssr/why': 'later',
      'pipes/pure-impure': 'when-seen',
      'directives/built-in': 'when-seen',
      'template-tools/outlet': 'when-seen',
      'lifecycle/changes': 'when-seen',
      'forms/comparison': 'when-seen',
      'guards/five-kinds': 'when-seen',
      'interceptor/chaining': 'when-seen',
      'facade/patterns': 'when-seen',
      'facade/knowledge-check': 'when-seen',
      'lazy-loading/devtools': 'when-seen',
      'defer/prefetch': 'when-seen',
      'dynamic-components/why': 'when-seen',
      'dynamic-components/when': 'when-seen',
      'drag-drop/why': 'when-seen',
      'drag-drop/a11y': 'when-seen',
      'ssr/routes': 'when-seen',
      'migration/why': 'when-seen',
      'migration/plan': 'when-seen',
    };
    const seen = new Set<string>();
    for (const topic of TOPICS) {
      for (const s of topic.sections.filter((x) => x.kind !== 'try-it')) {
        const key = `${topic.id}/${s.id}`;
        seen.add(key);
        expect(s.priority).withContext(key).toBe(approved[key] ?? 'now');
      }
    }
    for (const key of Object.keys(approved)) expect(seen.has(key)).withContext(`unknown section ${key}`).toBeTrue();
  });
});
