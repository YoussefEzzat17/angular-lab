import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, inject, isDevMode, signal } from '@angular/core';

import { readStored, writeStored } from '../services/safe-storage';
import { en, type Plural, type TranslationKey, type Translations } from './en';

export type Lang = 'en' | 'ar';
export type TranslationParams = Record<string, string | number>;

const STORAGE_KEY = 'angular-lab:lang';

function lookup(dict: Translations, key: string): string | Plural | undefined {
  let node: unknown = dict;
  for (const part of key.split('.')) node = (node as Record<string, unknown> | undefined)?.[part];
  return typeof node === 'string' || (typeof node === 'object' && node !== null && 'other' in node) ? (node as string | Plural) : undefined;
}

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly dict = signal<Translations>(en);

  readonly lang = signal<Lang>('en');
  readonly dir = computed(() => (this.lang() === 'ar' ? 'rtl' : 'ltr'));

  /** Applies a saved Arabic choice. Called after the first render so hydration sees the same English DOM the server wrote. */
  restore(): Promise<void> {
    if (!this.isBrowser) return Promise.resolve();
    return readStored<unknown>(STORAGE_KEY, 'en') === 'ar' ? this.use('ar') : Promise.resolve();
  }

  async use(lang: Lang): Promise<void> {
    const dict = lang === 'ar' ? (await import('./ar')).ar : en;
    this.dict.set(dict);
    this.lang.set(lang);
    const root = this.document.documentElement;
    root.lang = lang;
    root.dir = this.dir();
    if (this.isBrowser) writeStored(STORAGE_KEY, lang);
  }

  toggle(): Promise<void> {
    return this.use(this.lang() === 'ar' ? 'en' : 'ar');
  }

  /** Reads the active language (so templates and computeds re-run on a switch) and falls back to English, never to the key. */
  t(key: TranslationKey, params?: TranslationParams): string {
    let value = lookup(this.dict(), key) ?? lookup(en, key);
    if (value === undefined) {
      if (isDevMode()) throw new Error(`Missing translation key: ${key}`);
      return '';
    }
    if (typeof value !== 'string') {
      const count = Number(params?.['count'] ?? 0);
      value = value[new Intl.PluralRules(this.lang()).select(count) as keyof Plural] ?? value.other;
    }
    return params ? value.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, name: string) => String(params[name] ?? match)) : value;
  }
}
