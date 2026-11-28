import { TOPICS } from '../data/topics';
import { HOME_TITLE, SITE_DESCRIPTION, pagePath, seoForUrl } from './page-seo';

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
    expect(seoForUrl('/')).toEqual({ title: HOME_TITLE, description: SITE_DESCRIPTION, path: '/', index: true });
  });

  it('gives each lesson overview its own title and description', () => {
    const seo = seoForUrl('/learn/signals');
    expect(seo.title).toBe('Angular Lab | Signals');
    expect(seo.description).toContain(signals.description);
    expect(seo.description).toContain(`${signals.sections.length} short sections`);
    expect(seo.index).toBeTrue();
  });

  it('gives each section its own title that names the lesson', () => {
    const section = signals.sections[1];
    const seo = seoForUrl(`/learn/signals/${section.id}`);
    expect(seo.title).toBe(`Angular Lab | ${section.title} (Signals)`);
    expect(seo.description).toContain(section.title);
    expect(seo.path).toBe(`/learn/signals/${section.id}`);
    expect(seo.index).toBeTrue();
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
});
