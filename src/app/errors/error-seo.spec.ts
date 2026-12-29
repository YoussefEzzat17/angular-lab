import { SITE_URL } from '../core/services/page-seo';
import { ERROR_INDEX, errorPath } from './error-index';
import { errorSeo, errorsIndexSeo } from './error-seo';
import { ERRORS, errorBySlug } from './errors-data';

describe('error SEO', () => {
  const ng0201 = errorBySlug('ng0201')!;
  const types = (jsonLd: object[]) => jsonLd.map((d) => (d as { '@type': string })['@type']);

  it('writes an English error page: title, article and breadcrumbs, and its own address', () => {
    const seo = errorSeo(ng0201)('/errors/ng0201', 'en');
    expect(seo.title).toBe('NG0201: No provider found — what it means and how to fix it | Angular Lab');
    expect(seo.description).toBe(ng0201.en.description);
    expect(seo.index).toBeTrue();
    expect(seo.path).toBe('/errors/ng0201');
    expect(types(seo.jsonLd)).toEqual(['TechArticle', 'BreadcrumbList']);
    const article = seo.jsonLd[0] as Record<string, unknown>;
    expect(article['url']).toBe(`${SITE_URL}/errors/ng0201`);
    expect(article['inLanguage']).toBe('en');
    expect(article['isAccessibleForFree']).toBeTrue();
    expect(article['headline']).toBe(ng0201.en.heading);
    expect(article['publisher']).toBeDefined();
    expect(seo.alternates).toEqual({ en: '/errors/ng0201', ar: '/ar/errors/ng0201' });
  });

  it('writes the Arabic twin in Arabic, at its /ar address', () => {
    const seo = errorSeo(ng0201)('/ar/errors/ng0201', 'ar');
    expect(seo.title.startsWith('شرح خطأ NG0201')).toBeTrue();
    expect(seo.title.endsWith('| Angular Lab')).toBeTrue();
    expect(seo.description).toBe(ng0201.ar.description);
    expect(seo.path).toBe('/ar/errors/ng0201');
    expect((seo.jsonLd[0] as Record<string, unknown>)['inLanguage']).toBe('ar');
    expect((seo.jsonLd[0] as Record<string, unknown>)['url']).toBe(`${SITE_URL}/ar/errors/ng0201`);
    expect(seo.alternates).toEqual({ en: '/errors/ng0201', ar: '/ar/errors/ng0201' });
  });

  it('names Angular Lab, Errors and the code in the breadcrumbs', () => {
    const crumbs = (errorSeo(ng0201)('/errors/ng0201', 'en').jsonLd[1] as { itemListElement: { name: string; item: string }[] }).itemListElement;
    expect(crumbs.map((c) => c.name)).toEqual(['Angular Lab', 'Errors', 'NG0201']);
    expect(crumbs.map((c) => c.item)).toEqual([`${SITE_URL}/`, `${SITE_URL}/errors`, `${SITE_URL}/errors/ng0201`]);
  });

  it('writes the index in both languages as a collection', () => {
    const en = errorsIndexSeo('/errors', 'en');
    expect(en.title).toBe('Angular errors explained: what each error means and how to fix it | Angular Lab');
    expect(en.description).toContain('from NG0201 to TS2551');
    expect(types(en.jsonLd)).toEqual(['CollectionPage', 'BreadcrumbList']);
    expect(en.alternates).toEqual({ en: '/errors', ar: '/ar/errors' });
    const ar = errorsIndexSeo('/ar/errors', 'ar');
    expect(ar.title).toBe('شرح أخطاء Angular بالعربي: معنى كل خطأ وطريقة حله | Angular Lab');
    expect(ar.path).toBe('/ar/errors');
    expect((ar.jsonLd[0] as Record<string, unknown>)['inLanguage']).toBe('ar');
  });

  it('gives all 44 error pages and both indexes a unique title and description (Review Focus 4)', () => {
    const seos = [
      errorsIndexSeo('/errors', 'en'),
      errorsIndexSeo('/ar/errors', 'ar'),
      ...ERRORS.flatMap((e) => [errorSeo(e)(errorPath(e.code, 'en'), 'en'), errorSeo(e)(errorPath(e.code, 'ar'), 'ar')]),
    ];
    expect(ERRORS.length).toBe(ERROR_INDEX.length);
    expect(seos.length).toBe(ERROR_INDEX.length * 2 + 2);
    expect(new Set(seos.map((s) => s.title)).size).toBe(seos.length);
    expect(new Set(seos.map((s) => s.description)).size).toBe(seos.length);
  });
});
