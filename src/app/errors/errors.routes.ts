import type { Routes } from '@angular/router';

import { ERROR_INDEX } from './error-index';
import { errorSeo, errorsIndexSeo } from './error-seo';
import { errorBySlug } from './errors-data';

/**
 * `/errors` and one literal path per error, like the lessons (a ':code' route would match `/errors/ng9999` too,
 * and the site's 404 must answer it). The page's text for search engines travels in `data.seo`, a function, so it
 * is read only here, in this lazy chunk, and never in the first download. Loaded under both `/errors` and `/ar/errors`.
 */
export const ERRORS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./errors-index.component').then((m) => m.ErrorsIndexComponent),
    title: 'Errors',
    data: { seo: errorsIndexSeo },
  },
  ...ERROR_INDEX.map((e) => ({
    path: e.slug,
    loadComponent: () => import('./error-page.component').then((m) => m.ErrorPageComponent),
    title: e.code,
    data: { slug: e.slug, seo: errorSeo(errorBySlug(e.slug)!) },
  })),
];
