import { LEVEL_LABEL, TOPICS, type Topic } from '../data/topics';
import { ARABIC_PREFIX, isArabicPath, twinPath, withoutArabic } from '../i18n/arabic-routes';
import type { TopicId } from '../models/learning.models';

/** The public address of the site. Canonical links, link previews and the sitemap all name pages under it. */
export const SITE_URL = 'https://angular-lab-omega.vercel.app';
export const SITE_NAME = 'Angular Lab';
export const HOME_TITLE = `${SITE_NAME} | Learn Angular with Interactive Lessons`;

/** The description is built from the data, so it never goes stale when lessons are added. */
export const SITE_DESCRIPTION = `Angular Lab is a hands-on playground for learning Angular — ${TOPICS.length} interactive lessons on signals, RxJS, forms, routing, HTTP and more.`;

/** Pages that run only in the browser still get a description of their own, for the few places that show one. */
const CLIENT_PAGE_DESCRIPTIONS: Record<string, string> = {
  '/dashboard': 'Your progress, XP, streak and badges across the Angular Lab lessons.',
  '/journey': `The learning path through all ${TOPICS.length} lessons, with what you have finished and what comes next.`,
  '/history': 'Everything you did in Angular Lab, newest first.',
  '/bookmarks': 'The lesson sections you saved for later.',
  '/exam': 'The Angular Lab final exam: 50 timed questions, and a certificate you can share when you pass.',
  '/workspace': 'Write Angular code in your browser and watch it run, in a project that grows with every lesson.',
  '/login': 'Sign in to keep your progress and code, and pick up on any device.',
  '/register': 'Create an account to save your progress and code, and pick up on any device.',
  '/feedback': 'Tell us what worked and what did not in Angular Lab.',
};

/** The Arabic text of a page's topic and section, read from the loaded Arabic bundle (LanguageService has this shape). */
export interface ArabicText {
  topicTitle(id: TopicId, english: string): string;
  sectionTitle(topicId: TopicId, sectionId: string, english: string): string;
  topicDescription(id: TopicId, english: string): string;
}

export const HOME_TITLE_AR = `${SITE_NAME} | تعلّم Angular بدروس تفاعلية`;
export const SITE_DESCRIPTION_AR = `Angular Lab ساحة عملية لتعلّم Angular بالعربية: ${TOPICS.length} درسًا تفاعليًا عن الـ Signals وRxJS والنماذج والتوجيه وHTTP وغيرها.`;

export interface PageSeo {
  title: string;
  description: string;
  /** The page's address without query or fragment, and without a trailing slash ("/" for the home page). */
  path: string;
  /** False for pages that belong to one learner (progress, code, quiz) or are not real pages (404): search engines skip them. */
  index: boolean;
  /** Structured data (schema.org) for the page: what it is, and where it sits in the site. Empty for pages that are not indexed. */
  jsonLd: object[];
  /** The link-preview image's path: the lesson's own for lesson pages, the site's for everything else. */
  image?: string;
  /** For pages with an English and an Arabic version: both addresses, for the hreflang links. */
  alternates?: { en: string; ar: string };
}

/** "Signals" becomes "Signals in Angular"; a title that already says Angular ("Angular Forms") is left alone. */
const inAngular = (title: string) => (/angular/i.test(title) ? title : `${title} in Angular`);

export const PUBLISHER = { '@type': 'Organization', name: SITE_NAME, url: SITE_URL };

export const breadcrumbs = (...crumbs: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((crumb, i) => ({ '@type': 'ListItem', position: i + 1, name: crumb.name, item: SITE_URL + crumb.path })),
});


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
export function seoForUrl(url: string, pageTitle?: string, arabic?: ArabicText): PageSeo {
  const path = pagePath(url);
  if (isArabicPath(path) && arabic) return { ...arabicSeo(path, arabic), image: previewImage(path) };
  const seo = { ...englishSeo(path, pageTitle), image: previewImage(path) };
  return seo.index ? { ...seo, alternates: { en: path, ar: twinPath(path, 'ar') } } : seo;
}

export const SITE_IMAGE = '/og-image.png';

/** Each lesson has a preview image per language in public/og (made by scripts/make-og-images.mjs). */
function previewImage(path: string): string {
  const topicId = /^\/learn\/([a-z0-9-]+)(\/|$)/.exec(withoutArabic(path))?.[1];
  if (!topicId || !TOPICS.some((t) => t.id === topicId)) return SITE_IMAGE;
  return isArabicPath(path) ? `/og/ar/${topicId}.jpg` : `/og/${topicId}.jpg`;
}

/** Lessons whose English title reads badly after "شرح … في Angular": the term people actually search for instead. */
export const ARABIC_SEARCH_TERMS: Partial<Record<TopicId, string>> = {
  components: 'Components',
  forms: 'Forms',
  http: 'HttpClient',
  'content-projection': 'Content Projection',
  defer: '@defer',
  images: 'NgOptimizedImage',
  security: 'Security',
  ssr: 'SSR وHydration',
  devtools: 'DevTools',
  deploy: 'Build وDeploy',
  'reading-errors': 'رسائل الخطأ',
};

/** How an Arabic searcher words the lesson: "شرح Signals في Angular بالعربي". */
export function arabicSearchPhrase(topicId: TopicId, englishTitle: string): string {
  if (topicId === 'getting-started') return 'شرح Angular للمبتدئين بالعربي';
  if (topicId === 'migration') return 'شرح الترحيل إلى Angular الحديث بالعربي';
  return `شرح ${ARABIC_SEARCH_TERMS[topicId] ?? englishTitle} في Angular بالعربي`;
}

/** The Arabic twin of a public page: Arabic title, description and structured data, at its /ar address. */
function arabicSeo(path: string, arabic: ArabicText): PageSeo {
  const english = withoutArabic(path);
  const alternates = { en: english, ar: path };
  const base = englishSeo(english);
  if (!base.index) return { ...base, path, index: false, jsonLd: [] };

  if (english === '/') {
    const site = { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: SITE_URL + ARABIC_PREFIX, description: SITE_DESCRIPTION_AR, inLanguage: 'ar', publisher: PUBLISHER };
    return { title: HOME_TITLE_AR, description: SITE_DESCRIPTION_AR, path, index: true, jsonLd: [site], alternates };
  }

  const [, , topicId, sectionId] = english.split('/');
  const topic = TOPICS.find((t) => t.id === topicId)!;
  // The Arabic data wraps Latin runs in direction isolates for the page; titles and snippets do not need them.
  const plain = (text: string) => text.replace(/[\u2066-\u2069]/g, '');
  const topicTitle = plain(arabic.topicTitle(topic.id, topic.title));
  const topicDescription = plain(arabic.topicDescription(topic.id, topic.description));
  const topicPath = ARABIC_PREFIX + topic.path;
  const home = { name: SITE_NAME, path: ARABIC_PREFIX };
  const phrase = arabicSearchPhrase(topic.id, topic.title);

  if (!sectionId) {
    return {
      title: `${phrase}: درس تفاعلي مجاني | ${SITE_NAME}`,
      description: `${phrase}. ${topicDescription} درس Angular تفاعلي مجاني: ${topic.sections.length} أقسام قصيرة بأمثلة حية، ثم اختبار ومهمة عملية.`,
      path,
      index: true,
      alternates,
      jsonLd: [
        { ...(base.jsonLd[0] as object), name: topicTitle, description: topicDescription, url: SITE_URL + topicPath, inLanguage: 'ar' },
        breadcrumbs(home, { name: topicTitle, path: topicPath }),
      ],
    };
  }

  const section = topic.sections.find((s) => s.id === sectionId)!;
  const sectionTitle = plain(arabic.sectionTitle(topic.id, section.id, section.title));
  return {
    title: `${sectionTitle}: ${phrase} | ${SITE_NAME}`,
    description: `${sectionTitle}، جزء من ${phrase}. ${topicDescription}`,
    path,
    index: true,
    alternates,
    jsonLd: [
      {
        ...(base.jsonLd[0] as object),
        name: sectionTitle,
        description: `${sectionTitle}، جزء من درس ${topicTitle}. ${topicDescription}`,
        url: SITE_URL + path,
        inLanguage: 'ar',
        isPartOf: { '@type': 'Course', name: topicTitle, url: SITE_URL + topicPath },
      },
      breadcrumbs(home, { name: topicTitle, path: topicPath }, { name: sectionTitle, path }),
    ],
  };
}

function englishSeo(path: string, pageTitle?: string): PageSeo {
  if (path === '/') {
    const site = { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: SITE_URL + '/', description: SITE_DESCRIPTION, inLanguage: 'en', publisher: PUBLISHER };
    return { title: HOME_TITLE, description: SITE_DESCRIPTION, path, index: true, jsonLd: [site] };
  }

  const [, area, topicId, sectionId, ...rest] = path.split('/');
  const topic = area === 'learn' ? TOPICS.find((t) => t.id === topicId) : undefined;

  if (topic && !sectionId) {
    const sections = topic.sections.length;
    return {
      title: `${inAngular(topic.title)}: Interactive Tutorial | ${SITE_NAME}`,
      description: `${topic.description} A free interactive Angular tutorial: ${sections} short sections with live examples, then a quiz and a hands-on task.`,
      path,
      index: true,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Course',
          name: inAngular(topic.title),
          description: topic.description,
          url: SITE_URL + topic.path,
          inLanguage: 'en',
          isAccessibleForFree: true,
          educationalLevel: LEVEL_LABEL[topic.level],
          timeRequired: `PT${topic.sections.reduce((total, s) => total + s.minutes, 0)}M`,
          provider: PUBLISHER,
        },
        breadcrumbs({ name: SITE_NAME, path: '/' }, { name: topic.title, path: topic.path }),
      ],
    };
  }

  const section = topic && rest.length === 0 ? topic.sections.find((s) => s.id === sectionId) : undefined;
  if (topic && section) {
    return {
      title: `${section.title}: ${inAngular(topic.title)} | ${SITE_NAME}`,
      description: `${section.title} in Angular, part of the ${topic.title} lesson. ${topic.description}`,
      path,
      index: true,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'LearningResource',
          name: section.title,
          description: `${section.title}, part of the ${topic.title} lesson. ${topic.description}`,
          url: SITE_URL + path,
          inLanguage: 'en',
          isAccessibleForFree: true,
          educationalLevel: LEVEL_LABEL[topic.level],
          timeRequired: `PT${section.minutes}M`,
          isPartOf: { '@type': 'Course', name: inAngular(topic.title), url: SITE_URL + topic.path },
        },
        breadcrumbs({ name: SITE_NAME, path: '/' }, { name: topic.title, path: topic.path }, { name: section.title, path }),
      ],
    };
  }

  const title = pageTitle && pageTitle !== SITE_NAME ? `${SITE_NAME} | ${pageTitle}` : HOME_TITLE;
  return { title, description: CLIENT_PAGE_DESCRIPTIONS[path] ?? SITE_DESCRIPTION, path, index: false, jsonLd: [] };
}
