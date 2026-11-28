import { TOPICS } from '../data/topics';

/** The public address of the site. Canonical links, link previews and the sitemap all name pages under it. */
export const SITE_URL = 'https://angular-lab-omega.vercel.app';
export const SITE_NAME = 'Angular Lab';
export const HOME_TITLE = `${SITE_NAME} | Learn Angular by Building`;

/** The description is built from the data, so it never goes stale when lessons are added. */
export const SITE_DESCRIPTION = `Angular Lab is a hands-on playground for learning Angular — ${TOPICS.length} interactive lessons on signals, RxJS, forms, routing, HTTP and more.`;

/** Pages that run only in the browser still get a description of their own, for the few places that show one. */
const CLIENT_PAGE_DESCRIPTIONS: Record<string, string> = {
  '/dashboard': 'Your progress, XP, streak and badges across the Angular Lab lessons.',
  '/journey': `The learning path through all ${TOPICS.length} lessons, with what you have finished and what comes next.`,
  '/history': 'Everything you did in Angular Lab, newest first.',
  '/bookmarks': 'The lesson sections you saved for later.',
  '/workspace': 'Write Angular code in your browser and watch it run, in a project that grows with every lesson.',
  '/login': 'Sign in to keep your progress and code, and pick up on any device.',
  '/register': 'Create an account to save your progress and code, and pick up on any device.',
  '/feedback': 'Tell us what worked and what did not in Angular Lab.',
};

export interface PageSeo {
  title: string;
  description: string;
  /** The page's address without query or fragment, and without a trailing slash ("/" for the home page). */
  path: string;
  /** False for pages that belong to one learner (progress, code, quiz) or are not real pages (404): search engines skip them. */
  index: boolean;
}

/** Strips the query, the fragment and a trailing slash, so one page has one address. */
export function pagePath(url: string): string {
  const path = url.split(/[?#]/)[0].replace(/\/+$/, '');
  return path === '' ? '/' : path;
}

/**
 * What a search engine and a link preview should say about a page. The public pages are the home page, each lesson's
 * overview and each lesson section: the same for everybody, and written as HTML when the site is built.
 * `pageTitle` is the title the route declares, used for everything else.
 */
export function seoForUrl(url: string, pageTitle?: string): PageSeo {
  const path = pagePath(url);

  if (path === '/') return { title: HOME_TITLE, description: SITE_DESCRIPTION, path, index: true };

  const [, area, topicId, sectionId, ...rest] = path.split('/');
  const topic = area === 'learn' ? TOPICS.find((t) => t.id === topicId) : undefined;

  if (topic && !sectionId) {
    const sections = topic.sections.length;
    return {
      title: `${SITE_NAME} | ${topic.title}`,
      description: `${topic.description} ${sections} short sections with live examples, then a quiz and a hands-on task.`,
      path,
      index: true,
    };
  }

  const section = topic && rest.length === 0 ? topic.sections.find((s) => s.id === sectionId) : undefined;
  if (topic && section) {
    return {
      title: `${SITE_NAME} | ${section.title} (${topic.title})`,
      description: `${section.title}, part of the ${topic.title} lesson. ${topic.description}`,
      path,
      index: true,
    };
  }

  const title = pageTitle && pageTitle !== SITE_NAME ? `${SITE_NAME} | ${pageTitle}` : HOME_TITLE;
  return { title, description: CLIENT_PAGE_DESCRIPTIONS[path] ?? SITE_DESCRIPTION, path, index: false };
}
