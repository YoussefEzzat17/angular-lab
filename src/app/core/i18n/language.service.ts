import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, inject, isDevMode, signal } from '@angular/core';

import type { TopicId } from '../models/learning.models';
import { readStored, writeStored } from '../services/safe-storage';
import { isolateLatin } from './bidi';
import { en, type CoreKey } from './en';
import type { ArabicBundle, ArabicData, Area, Dict, Plural, TranslationParams } from './types';

export type Lang = 'en' | 'ar';

/** Where the chosen language is kept; analytics reads it too, because the saved choice is applied after the first render. */
export const LANGUAGE_STORAGE_KEY = 'angular-lab:lang';
/** First strong isolate and pop directional isolate: the text form of `<bdi>`, so a name or number cannot drag punctuation across it. */
const FSI = '\u2068';
const PDI = '\u2069';

function lookup(dict: Dict | undefined, key: string): string | Plural | undefined {
  let node: unknown = dict;
  for (const part of key.split('.')) node = (node as Record<string, unknown> | undefined)?.[part];
  if (typeof node === 'string') return node;
  return typeof node === 'object' && node !== null && typeof (node as Plural).other === 'string' ? (node as Plural) : undefined;
}

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly arabic = signal<ArabicBundle | null>(null);
  private readonly pluralRules = { en: new Intl.PluralRules('en'), ar: new Intl.PluralRules('ar') };

  readonly lang = signal<Lang>('en');
  readonly dir = computed(() => (this.lang() === 'ar' ? 'rtl' : 'ltr'));
  /** `lang` for text that stays English (code samples, untranslated pins): `'en'` in Arabic, nothing in English. */
  readonly englishOnly = computed(() => (this.lang() === 'ar' ? 'en' : null));

  /** Applies a saved Arabic choice. Called after the first render, so hydration finds the same English DOM the server wrote. */
  restore(): Promise<void> {
    if (!this.isBrowser) return Promise.resolve();
    return readStored<unknown>(LANGUAGE_STORAGE_KEY, 'en') === 'ar' ? this.use('ar') : Promise.resolve();
  }

  /**
   * Switches the language. A quick second switch wins over a first one still loading Arabic, and if the Arabic chunk
   * cannot load the page simply stays in its current language.
   */
  async use(lang: Lang): Promise<void> {
    const request = ++this.requests;
    if (lang === 'ar') {
      try {
        const { arabicBundle, addArabicFont } = await import('./arabic');
        this.arabic.set(arabicBundle);
        if (this.isBrowser) addArabicFont(this.document);
      } catch {
        return;
      }
    }
    if (request !== this.requests) return;
    this.lang.set(lang);
    const root = this.document.documentElement;
    root.lang = lang;
    root.dir = this.dir();
    if (this.isBrowser) writeStored(LANGUAGE_STORAGE_KEY, lang);
  }

  private requests = 0;

  toggle(): Promise<void> {
    return this.use(this.lang() === 'ar' ? 'en' : 'ar');
  }

  /** A core string. Reads the active language, so templates and computeds follow a switch. */
  t(key: CoreKey, params?: TranslationParams): string {
    return this.translate('core', en, key, params);
  }

  /** A text whose English lives in the data, e.g. `data('groups', group.id, group.title)`. Topic titles use `topicTitle` / `sectionTitle`. */
  data<K extends Exclude<keyof ArabicData, 'topics'>>(kind: K, id: keyof ArabicData[K], english: string): string {
    return (this.lang() === 'ar' && (this.arabic()?.data[kind][id] as string | undefined)) || english;
  }

  /** Topic title from `topics.ts`, or its Arabic by id. */
  topicTitle(id: TopicId, english: string): string {
    const arabic = this.lang() === 'ar' && this.arabic()?.data.topics[id]?.title;
    return arabic ? isolateLatin(arabic) : english;
  }

  /** Topic description from `topics.ts`, or its Arabic by id. */
  topicDescription(id: TopicId, english: string): string {
    const arabic = this.lang() === 'ar' && this.arabic()?.data.topics[id]?.description;
    return arabic ? isolateLatin(arabic) : english;
  }

  /** Section title from `topics.ts`, or its Arabic by topic + section id. */
  sectionTitle(topicId: TopicId, sectionId: string, english: string): string {
    const arabic = this.lang() === 'ar' && this.arabic()?.data.topics[topicId]?.sections[sectionId];
    return arabic ? isolateLatin(arabic) : english;
  }

  /** Falls back to English when Arabic lacks the key, and never shows the key itself. */
  translate(area: 'core' | Area, english: Dict, key: string, params?: TranslationParams): string {
    const lang = this.lang();
    const arabic = this.arabic();
    let value = (lang === 'ar' && arabic ? lookup(area === 'core' ? arabic.core : arabic.areas[area], key) : undefined) ?? lookup(english, key);
    if (value === undefined) {
      if (isDevMode()) throw new Error(`Missing translation key: ${area}:${key}`);
      return '';
    }
    if (typeof value !== 'string') {
      const form = this.pluralRules[lang].select(Number(params?.['count'] ?? 0)) as keyof Plural;
      value = value[form] ?? value.other;
    }
    if (!params) return value;
    return value.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, name: string) => {
      if (!(name in params)) return match;
      return lang === 'ar' ? `${FSI}${params[name]}${PDI}` : String(params[name]);
    });
  }
}
