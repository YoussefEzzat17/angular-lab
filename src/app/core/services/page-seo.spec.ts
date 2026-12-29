import { TOPICS } from '../data/topics';
import { ARABIC_SEARCH_TERMS, HOME_TITLE, SITE_DESCRIPTION, SITE_URL, arabicSearchPhrase, pagePath, seoForUrl } from './page-seo';

describe('pagePath', () => {
  it('drops the query, the fragment and a trailing slash, so a page has one address', () => {
    expect(pagePath('/learn/signals/basics?x=1#top')).toBe('/learn/signals/basics');
    expect(pagePath('/learn/signals/')).toBe('/learn/signals');
    expect(pagePath('/')).toBe('/');
    expect(pagePath('')).toBe('/');
  });
});

describe('seoForUrl', () => {
  const signals = TOPICS.find((t) => t.id === 'signals')!;

  it('describes the home page with the site title and description, and lets it be indexed', () => {
    const seo = seoForUrl('/');
    expect(seo).toEqual(jasmine.objectContaining({ title: HOME_TITLE, description: SITE_DESCRIPTION, path: '/', index: true }));
    expect(seo.jsonLd).toEqual([jasmine.objectContaining({ '@type': 'WebSite', url: `${SITE_URL}/` })]);
  });

  it('gives each lesson overview its own title and description', () => {
    const seo = seoForUrl('/learn/signals');
    expect(seo.title).toBe('Signals in Angular: Interactive Tutorial | Angular Lab');
    expect(seo.description).toContain(signals.description);
    expect(seo.description).toContain(`${signals.sections.length} short sections`);
    expect(seo.index).toBeTrue();
  });

  it('gives each section its own title that names the lesson', () => {
    const section = signals.sections[1];
    const seo = seoForUrl(`/learn/signals/${section.id}`);
    expect(seo.title).toBe(`${section.title}: Signals in Angular | Angular Lab`);
    expect(seo.description).toContain(section.title);
    expect(seo.path).toBe(`/learn/signals/${section.id}`);
    expect(seo.index).toBeTrue();
  });

  it('does not say "in Angular" twice for a lesson whose title already names Angular', () => {
    expect(seoForUrl('/learn/forms').title).toBe('Angular Forms: Interactive Tutorial | Angular Lab');
  });

  it('describes a lesson as a Course and places it under the home page', () => {
    const [course, crumbs] = seoForUrl('/learn/signals').jsonLd as Record<string, any>[];
    expect(course).toEqual(jasmine.objectContaining({ '@type': 'Course', name: 'Signals in Angular', url: `${SITE_URL}/learn/signals`, isAccessibleForFree: true }));
    expect(course['provider']).toEqual(jasmine.objectContaining({ '@type': 'Organization', name: 'Angular Lab' }));
    expect(course['timeRequired']).toBe(`PT${signals.sections.reduce((n, s) => n + s.minutes, 0)}M`);
    expect(crumbs['itemListElement'].map((c: any) => c.item)).toEqual([`${SITE_URL}/`, `${SITE_URL}/learn/signals`]);
  });

  it('describes a section as part of its lesson, with a breadcrumb trail of three', () => {
    const section = signals.sections[0];
    const [resource, crumbs] = seoForUrl(`/learn/signals/${section.id}`).jsonLd as Record<string, any>[];
    expect(resource).toEqual(jasmine.objectContaining({ '@type': 'LearningResource', name: section.title, timeRequired: `PT${section.minutes}M` }));
    expect(resource['isPartOf']['url']).toBe(`${SITE_URL}/learn/signals`);
    expect(crumbs['itemListElement'].map((c: any) => c.position)).toEqual([1, 2, 3]);
  });

  it('gives pages that are not indexed no structured data', () => {
    expect(seoForUrl('/dashboard').jsonLd).toEqual([]);
    expect(seoForUrl('/learn/signals/quiz').jsonLd).toEqual([]);
  });

  it('gives every public page a different title', () => {
    const titles = TOPICS.flatMap((t) => [seoForUrl(`/learn/${t.id}`).title, ...t.sections.map((s) => seoForUrl(`/learn/${t.id}/${s.id}`).title)]);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('keeps pages that belong to one learner, and things that are not pages, out of search', () => {
    for (const url of ['/dashboard', '/journey', '/history', '/bookmarks', '/workspace', '/login', '/register', '/feedback',
      '/learn/signals/quiz', '/learn/signals/complete', '/learn/signals/build', '/learn/signals/not-a-section', '/learn/not-a-lesson', '/nowhere']) {
      expect(seoForUrl(url, 'Something').index).withContext(url).toBeFalse();
    }
  });

  it('prefixes the route title of an unlisted page with the site name', () => {
    expect(seoForUrl('/dashboard', 'Dashboard').title).toBe('Angular Lab | Dashboard');
    expect(seoForUrl('/dashboard').title).toBe(HOME_TITLE);
  });

  it('gives the pages that run only in the browser a description of their own', () => {
    const paths = ['/dashboard', '/journey', '/history', '/bookmarks', '/workspace', '/login', '/register', '/feedback'];
    const descriptions = paths.map((path) => seoForUrl(path, 'Page').description);
    expect(descriptions.every((d) => d !== SITE_DESCRIPTION)).toBeTrue();
    expect(new Set(descriptions).size).toBe(paths.length);
  });

  describe('Arabic twins', () => {
    const arabic = {
      topicTitle: (_id: string, english: string) => `ع ${english}`,
      sectionTitle: (_t: string, _s: string, english: string) => `ق ${english}`,
      topicDescription: (_id: string, english: string) => `و ${english}`,
    };

    it('an English public page links to itself and its /ar twin', () => {
      expect(seoForUrl('/learn/signals').alternates).toEqual({ en: '/learn/signals', ar: '/ar/learn/signals' });
      expect(seoForUrl('/').alternates).toEqual({ en: '/', ar: '/ar' });
      expect(seoForUrl('/dashboard').alternates).toBeUndefined();
    });

    it('an /ar page gets Arabic text, its own address and Arabic structured data', () => {
      const seo = seoForUrl('/ar/learn/signals', undefined, arabic);
      expect(seo.title).toBe('شرح Signals في Angular بالعربي: درس تفاعلي مجاني | Angular Lab');
      expect(seo.description.startsWith('شرح Signals في Angular بالعربي. ')).toBeTrue();
      expect(seo.path).toBe('/ar/learn/signals');
      expect(seo.index).toBeTrue();
      expect(seo.jsonLd[0]).toEqual(jasmine.objectContaining({ '@type': 'Course', inLanguage: 'ar', url: `${SITE_URL}/ar/learn/signals` }));
      expect(seo.alternates).toEqual({ en: '/learn/signals', ar: '/ar/learn/signals' });
    });

    it('an /ar section names its section and lesson in Arabic', () => {
      const section = seoForUrl('/ar/learn/signals/' + TOPICS.find((t) => t.id === 'signals')!.sections[0].id, undefined, arabic);
      expect(section.title).toMatch(/^ق .*: شرح Signals في Angular بالعربي \| Angular Lab$/);
      expect(section.jsonLd[0]).toEqual(jasmine.objectContaining({ '@type': 'LearningResource', inLanguage: 'ar' }));
    });

    it('uses the special phrases for getting-started and migration, and the override for http', () => {
      expect(arabicSearchPhrase('getting-started', 'Getting Started')).toBe('شرح Angular للمبتدئين بالعربي');
      expect(seoForUrl('/ar/learn/getting-started', undefined, arabic).title).toBe('شرح Angular للمبتدئين بالعربي: درس تفاعلي مجاني | Angular Lab');
      expect(seoForUrl('/ar/learn/migration', undefined, arabic).title).toBe('شرح الترحيل إلى Angular الحديث بالعربي: درس تفاعلي مجاني | Angular Lab');
      expect(seoForUrl('/ar/learn/http', undefined, arabic).title).toContain('HttpClient');
    });

    it('every search-term override names an existing lesson', () => {
      for (const id of Object.keys(ARABIC_SEARCH_TERMS)) expect(TOPICS.some((t) => t.id === id)).withContext(id).toBeTrue();
    });

    it('leaves direction isolates out of every Arabic lesson and section title and description', () => {
      const isolated = {
        topicTitle: (_id: string, e: string) => `\u2066${e}\u2069`,
        sectionTitle: (_t: string, _s: string, e: string) => `\u2066${e}\u2069`,
        topicDescription: (_id: string, e: string) => `\u2066${e}\u2069`,
      };
      for (const t of TOPICS) {
        for (const url of [`/ar/learn/${t.id}`, ...t.sections.map((s) => `/ar/learn/${t.id}/${s.id}`)]) {
          const seo = seoForUrl(url, undefined, isolated);
          expect(/[\u2066-\u2069]/.test(seo.title + seo.description)).withContext(url).toBeFalse();
        }
      }
    });

    it('does not change the English titles or the Arabic structured data name', () => {
      expect(seoForUrl('/learn/signals').title).toBe('Signals in Angular: Interactive Tutorial | Angular Lab');
      expect(seoForUrl('/ar/learn/signals', undefined, arabic).jsonLd[0]).toEqual(jasmine.objectContaining({ name: 'ع Signals' }));
    });

    it('an unknown /ar address is not indexed', () => {
      expect(seoForUrl('/ar/learn/nope', undefined, arabic).index).toBeFalse();
    });
  });

  it('gives a lesson page its own preview image in its language, and every other page the site image', () => {
    expect(seoForUrl('/learn/signals/intro').image).toBe('/og/signals.jpg');
    expect(seoForUrl('/ar/learn/signals', undefined, { topicTitle: (_i, e) => e, sectionTitle: (_t, _s, e) => e, topicDescription: (_i, e) => e }).image).toBe('/og/ar/signals.jpg');
    expect(seoForUrl('/').image).toBe('/og-image.png');
    expect(seoForUrl('/dashboard').image).toBe('/og-image.png');
  });
});
