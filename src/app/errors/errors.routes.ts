import type { Routes } from '@angular/router';

import { ERROR_INDEX } from './error-index';

/**
 * `/errors` and one literal path per error, like the lessons (a ':code' route would match `/errors/ng9999` too,
 * and the site's 404 must answer it). Loaded under both `/errors` and `/ar/errors`.
 */
export const ERRORS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./errors-index.component').then((m) => m.ErrorsIndexComponent),
    title: 'Errors',
  },
  ...ERROR_INDEX.map((e) => ({
    path: e.slug,
    loadComponent: () => import('./error-page.component').then((m) => m.ErrorPageComponent),
    title: e.code,
    data: { slug: e.slug },
  })),
];
