import { RenderMode, ServerRoute } from '@angular/ssr';

import { TOPICS } from './core/data/topics';
import { ERROR_INDEX } from './errors/error-index';

/**
 * Which pages are written as HTML at build time (Prerender) and which run only in the browser (Client).
 *
 * Prerender: the pages everybody sees the same, whose text is what search engines and link previews should read:
 * the home page, every lesson overview and every lesson section, and the error pages.
 *
 * Client: everything that depends on who is looking or on this browser's own data (dashboard, journey, history,
 * bookmarks, workspace, Build it, quiz, complete, sign in), plus anything that is not a real page (404, old links).
 *
 * The app's routes give every lesson its own literal path (see learn.routes.ts), so these do too. A single
 * 'learn/:topic/:section' entry would be written once for every lesson with every section id of every lesson.
 */
const lessonRoutes = (prefix: string): ServerRoute[] =>
  TOPICS.flatMap((topic): ServerRoute[] => [
    { path: `${prefix}learn/${topic.id}`, renderMode: RenderMode.Prerender },
    // Listed before ':section' so these three are never taken for a section id. They show this learner's own state.
    ...['build', 'quiz', 'complete'].map((page): ServerRoute => ({ path: `${prefix}learn/${topic.id}/${page}`, renderMode: RenderMode.Client })),
    {
      path: `${prefix}learn/${topic.id}/:section`,
      renderMode: RenderMode.Prerender,
      getPrerenderParams: async () => topic.sections.map((section) => ({ section: section.id })),
    },
  ]);

/** `errors` and one page per error, listed (like the lessons) so each is written once with its own slug. */
const errorRoutes = (prefix: string): ServerRoute[] => [
  { path: `${prefix}errors`, renderMode: RenderMode.Prerender },
  {
    path: `${prefix}errors/:code`,
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => ERROR_INDEX.map((e) => ({ code: e.slug })),
  },
];

/** The public pages twice: in English, and in Arabic under /ar (see core/i18n/arabic-routes.ts). */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  ...lessonRoutes(''),
  ...errorRoutes(''),
  { path: 'ar', renderMode: RenderMode.Prerender },
  ...lessonRoutes('ar/'),
  ...errorRoutes('ar/'),
  { path: '**', renderMode: RenderMode.Client },
];
