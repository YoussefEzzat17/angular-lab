/** A count-dependent message. Arabic uses all six forms; English needs only `one` and `other`. */
export interface Plural {
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  other: string;
}

export const en = {
  nav: {
    searchTopics: 'Search topics…',
    journey: 'Journey',
    dashboard: 'Dashboard',
    topicCount: { one: '{{count}} topic', other: '{{count}} topics' },
    feedback: 'Feedback',
  },
  lang: {
    switchTo: 'العربية',
    switchLabel: 'Switch the interface to Arabic',
  },
};

type Shape<T> = { [K in keyof T]: T[K] extends string ? string : T[K] extends Plural ? Plural : Shape<T[K]> };
export type Translations = Shape<typeof en>;

type Paths<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string | Plural ? `${P}${K}` : Paths<T[K], `${P}${K}.`>;
}[keyof T & string];
/** Every key that exists in English, e.g. `'nav.home'`. A typo is a compile error in templates and code. */
export type TranslationKey = Paths<typeof en>;
