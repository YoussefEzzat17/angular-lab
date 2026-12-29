import { inject } from '@angular/core';
import type { CanActivateFn } from '@angular/router';

import { LanguageService } from './language.service';

/**
 * Every public page (home, lesson overviews, lesson sections) also lives under /ar, written as Arabic HTML at build
 * time, so search engines index the Arabic text. Everything else stays at one address and follows the saved language.
 */
export const ARABIC_PREFIX = '/ar';

/** Switches to Arabic before the page renders, on the server (so the HTML is Arabic) and in the browser (so hydration matches). */
export const arabicGuard: CanActivateFn = async () => {
  await inject(LanguageService).use('ar');
  return true;
};

export function isArabicPath(path: string): boolean {
  return path === ARABIC_PREFIX || path.startsWith(ARABIC_PREFIX + '/');
}

/** "/ar/learn/signals" → "/learn/signals", "/ar" → "/". Other paths are returned as they are. */
export function withoutArabic(path: string): string {
  if (!isArabicPath(path)) return path;
  return path.slice(ARABIC_PREFIX.length) || '/';
}

/** True for the pages that have an Arabic twin: the home page, anything under /learn/<topic> except state pages, and the error pages. */
export function hasArabicTwin(path: string): boolean {
  const clean = withoutArabic(path.split(/[?#]/)[0]);
  return clean === '/' || /^\/errors(\/[a-z0-9]+)?$/.test(clean) || (/^\/learn\/[a-z0-9-]+(\/[a-z0-9-]+)?$/.test(clean) && !/\/(build|quiz|complete)$/.test(clean));
}

/** The same page in the other language: "/learn/signals" ↔ "/ar/learn/signals". */
export function twinPath(path: string, lang: 'en' | 'ar'): string {
  const english = withoutArabic(path);
  return lang === 'ar' ? (english === '/' ? ARABIC_PREFIX : ARABIC_PREFIX + english) : english;
}
