import type { TopicId } from '../core/models/learning.models';

/**
 * Which lessons have a "Build it" task. Kept apart from topic-tasks.ts (the tasks' text and solutions) so the sidebar,
 * which is part of the app shell, does not pull all of that into the first download. A spec keeps the two in step.
 */
export const TASK_TOPIC_IDS: readonly TopicId[] = ['getting-started', 'components', 'binding', 'pipes', 'directives', 'communication', 'template-tools', 'content-projection', 'lifecycle', 'forms', 'routing', 'guards', 'signals', 'signal-forms', 'rxjs', 'di', 'http', 'resource', 'interceptor', 'facade', 'change-detection', 'lazy-loading', 'defer', 'images', 'accessibility', 'security', 'error-handling', 'animations', 'dynamic-components', 'drag-drop', 'i18n', 'devtools', 'ssr', 'testing', 'deploy', 'state-management', 'migration', 'reading-errors'];

export function hasTask(topicId: TopicId): boolean {
  return TASK_TOPIC_IDS.includes(topicId);
}
