import { RenderMode, ServerRoute } from '@angular/ssr';

import { TOPICS } from './core/data/topics';

/**
 * Which pages are written as HTML at build time (Prerender) and which run only in the browser (Client).
 *
 * Prerender: the pages everybody sees the same, whose text is what search engines and link previews should read:
 * the home page, every lesson overview and every lesson section.
 *
 * Client: everything that depends on who is looking or on this browser's own data (dashboard, journey, history,
 * bookmarks, workspace, Build it, quiz, complete, sign in), plus anything that is not a real page (404, old links).
 *
 * The app's routes give every lesson its own literal path (see learn.routes.ts), so these do too. A single
 * 'learn/:topic/:section' entry would be written once for every lesson with every section id of every lesson.
 */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  ...TOPICS.flatMap((topic): ServerRoute[] => [
    { path: `learn/${topic.id}`, renderMode: RenderMode.Prerender },
    // Listed before ':section' so these three are never taken for a section id. They show this learner's own state.
    ...['build', 'quiz', 'complete'].map((page): ServerRoute => ({ path: `learn/${topic.id}/${page}`, renderMode: RenderMode.Client })),
    {
      path: `learn/${topic.id}/:section`,
      renderMode: RenderMode.Prerender,
      getPrerenderParams: async () => topic.sections.map((section) => ({ section: section.id })),
    },
  ]),
  { path: '**', renderMode: RenderMode.Client },
];
