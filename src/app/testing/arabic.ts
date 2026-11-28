import { TestBed } from '@angular/core/testing';

import { en } from '../core/i18n/en';
import { LanguageService } from '../core/i18n/language.service';
import { learnEn } from '../learn/learn.en';
import { lessonEn } from '../learn/player/lesson.en';
import { homeEn } from '../pages/home/home.en';
import { progressEn } from '../pages/progress.en';

const NAMESPACES = [
  ...new Set([
    ...Object.keys(en),
    ...Object.keys(lessonEn),
    ...Object.keys(learnEn),
    ...Object.keys(homeEn),
    ...Object.keys(progressEn),
    'status',
    'levels',
    'sectionKinds',
    'topics',
  ]),
];

/** A translation key that leaked onto the screen, such as `nav.journey` or `overview.start`. */
export const RAW_KEY = new RegExp(`\\b(${NAMESPACES.join('|')})\\.[a-zA-Z]+`);

/** Physical utilities that do not mirror: every translated component uses the logical ones instead. */
export const PHYSICAL = /(^|\s)-?(ml|mr|pl|pr|left|right)-|(^|\s)border-[lr](-\d)?(\s|$)|(^|\s)text-(left|right)(\s|$)|(^|\s)rounded-[lr]-/;

/** Text content plus the labels a screen reader or tooltip shows. */
export function visibleText(root: HTMLElement): string {
  const attrs = Array.from(root.querySelectorAll('[aria-label], [title], [placeholder]')).map(
    (el) => `${el.getAttribute('aria-label') ?? ''} ${el.getAttribute('title') ?? ''} ${el.getAttribute('placeholder') ?? ''}`,
  );
  return `${root.textContent} ${attrs.join(' ')}`;
}

/** Elements under `root` whose class list still has a physical utility. */
export function physicalClasses(root: HTMLElement): string[] {
  return Array.from(root.querySelectorAll('[class]'))
    .map((el) => el.getAttribute('class')!)
    .filter((cls) => PHYSICAL.test(cls));
}

export function useArabic(): Promise<void> {
  return TestBed.inject(LanguageService).use('ar');
}

/** Run in `afterEach`: the language lives on `<html>`, which outlives each test. */
export function resetLanguage(): void {
  localStorage.clear();
  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';
}
