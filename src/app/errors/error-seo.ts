import { ARABIC_PREFIX } from '../core/i18n/arabic-routes';
import { breadcrumbs, PUBLISHER, SITE_IMAGE, SITE_NAME, SITE_URL, type PageSeo } from '../core/services/page-seo';
import { errorPath } from './error-index';
import type { ErrorEntry } from './errors-data';
import { errorsAr } from './errors.ar';
import { errorsEn } from './errors.en';

/** What a route with its own search text declares in its data (`data.seo`); `AppTitleStrategy` calls it with the page's path and language. */
export type RouteSeo = (path: string, lang: 'en' | 'ar') => PageSeo;

const INDEX_TITLE = {
  en: `Angular errors explained: what each error means and how to fix it | ${SITE_NAME}`,
  ar: `شرح أخطاء Angular بالعربي: معنى كل خطأ وطريقة حله | ${SITE_NAME}`,
};
const INDEX_DESCRIPTION = {
  en: 'Plain explanations of the Angular errors beginners meet most, from NG0201 to TS2551, with the usual cause, the fix and a drill to practise it.',
  ar: 'شرح واضح بالعربية لأشهر أخطاء Angular من NG0201 إلى TS2551: السبب المعتاد، والإصلاح، وتمرين للتدرّب عليه.',
};

const homeCrumb = (lang: 'en' | 'ar') => ({ name: SITE_NAME, path: lang === 'ar' ? ARABIC_PREFIX : '/' });
const errorsCrumb = (lang: 'en' | 'ar') => ({ name: (lang === 'ar' ? errorsAr : errorsEn).crumb, path: errorPath('', lang) });

/** The text for search engines and link previews of `/errors` and `/ar/errors`. */
export function errorsIndexSeo(_path: string, lang: 'en' | 'ar'): PageSeo {
  const path = errorPath('', lang);
  return {
    title: INDEX_TITLE[lang],
    description: INDEX_DESCRIPTION[lang],
    path,
    index: true,
    image: SITE_IMAGE,
    alternates: { en: errorPath('', 'en'), ar: errorPath('', 'ar') },
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: INDEX_TITLE[lang].replace(` | ${SITE_NAME}`, ''),
        description: INDEX_DESCRIPTION[lang],
        url: SITE_URL + path,
        inLanguage: lang,
        isAccessibleForFree: true,
        publisher: PUBLISHER,
      },
      breadcrumbs(homeCrumb(lang), errorsCrumb(lang)),
    ],
  };
}

/** The text for search engines and link previews of one error page, in either language. */
export function errorSeo(entry: ErrorEntry): RouteSeo {
  return (_path, lang) => {
    const copy = entry[lang];
    const path = errorPath(entry.code, lang);
    return {
      title: `${copy.title} | ${SITE_NAME}`,
      description: copy.description,
      path,
      index: true,
      image: SITE_IMAGE,
      alternates: { en: errorPath(entry.code, 'en'), ar: errorPath(entry.code, 'ar') },
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: copy.heading,
          description: copy.description,
          url: SITE_URL + path,
          inLanguage: lang,
          isAccessibleForFree: true,
          publisher: PUBLISHER,
        },
        breadcrumbs(homeCrumb(lang), errorsCrumb(lang), { name: entry.code, path }),
      ],
    };
  };
}
