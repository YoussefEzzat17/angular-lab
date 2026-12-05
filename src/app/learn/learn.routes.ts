import { ResolveFn, Routes } from '@angular/router';
import { TOPICS } from '../core/data/topics';
import { hasTask } from '../workspace/task-topics';
import type { TopicId } from '../core/models/learning.models';
import { completedGuard, quizUnlockedGuard } from './learn.guards';
import { TOPIC_LOADERS } from './topic-loaders';

export { TOPIC_LOADERS };

/** Page title for a topic's quiz and complete pages: "Signals quiz". The topic id travels in the route data. */
const topicTitle = (suffix: string): ResolveFn<string> => (route) => {
  const topic = TOPICS.find((t) => t.id === route.data['topicId']);
  return topic ? `${topic.title} ${suffix}` : suffix;
};

export const LEARN_ROUTES: Routes = [
  // /learn → redirect to first topic overview
  { path: '', redirectTo: TOPICS[0].id, pathMatch: 'full' },

  // Each topic gets its own literal path (e.g. 'binding'), so the topic id travels in route data.
  ...TOPICS.map((t) => ({
    path: t.id,
    data: { topicId: t.id },
    children: [
      {
        // /learn/:topic → Topic Overview page
        path: '',
        loadComponent: () => import('./player/topic-overview.component').then((m) => m.TopicOverviewComponent),
        title: t.title,
      },
      // Static child routes must stay BEFORE ':section', otherwise 'build', 'quiz' and 'complete' match as section ids.
      // 'build' exists only for lessons that have a task.
      ...(hasTask(t.id as TopicId)
        ? [{ path: 'build', loadComponent: () => import('../workspace/task-page.component').then((m) => m.TaskPageComponent), title: topicTitle('build it') }]
        : []),
      { path: 'quiz', canActivate: [quizUnlockedGuard], loadComponent: () => import('./quiz/quiz.component').then((m) => m.QuizComponent), title: topicTitle('quiz') },
      { path: 'complete', canActivate: [completedGuard], loadComponent: () => import('./quiz/topic-complete.component').then((m) => m.TopicCompleteComponent), title: topicTitle('complete') },
      // Host picks English or Arabic lesson body from the language without changing the URL or section.
      {
        path: ':section',
        loadComponent: () => import('./topic-lesson-host.component').then((m) => m.TopicLessonHostComponent),
        // Loaded before the route activates: hydration keeps the prerendered lesson, and navigation never shows a blank page.
        resolve: { lesson: () => TOPIC_LOADERS[t.id]() },
        title: t.title,
      },
    ],
  })),
];
