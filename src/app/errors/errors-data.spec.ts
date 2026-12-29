import { DRILL_INDEX } from '../drills/drill-index';
import { TOPICS } from '../core/data/topics';
import { ERROR_INDEX, errorPageFor, errorPath } from './error-index';
import { ERRORS, errorBySlug } from './errors-data';

describe('error index', () => {
  it('lists 22 errors with unique codes and lowercase slugs', () => {
    expect(ERROR_INDEX.length).toBe(22);
    expect(new Set(ERROR_INDEX.map((e) => e.code)).size).toBe(22);
    for (const e of ERROR_INDEX) expect(e.slug).toBe(e.code.toLowerCase());
  });

  it('puts runtime errors first, then build errors', () => {
    const kinds = ERROR_INDEX.map((e) => e.kind);
    expect(kinds.filter((k) => k === 'runtime').length).toBe(14);
    expect(kinds.filter((k) => k === 'build').length).toBe(8);
    expect(kinds.indexOf('build')).toBe(14);
  });

  it('finds a page by code in any case', () => {
    expect(errorPageFor('ng0201')?.code).toBe('NG0201');
    expect(errorPageFor('NG0201')?.code).toBe('NG0201');
    expect(errorPageFor('TypeError')).toBeUndefined();
  });

  it('builds paths', () => {
    expect(errorPath('NG0201', 'ar')).toBe('/ar/errors/ng0201');
    expect(errorPath('NG0201', 'en')).toBe('/errors/ng0201');
    expect(errorPath('', 'en')).toBe('/errors');
    expect(errorPath('', 'ar')).toBe('/ar/errors');
  });

  it('points every drill practice at a real drill', () => {
    for (const e of ERROR_INDEX) {
      if ('drill' in e.practise) {
        const id = e.practise.drill;
        expect(DRILL_INDEX.some((d) => d.id === id)).withContext(`${e.code} -> ${id}`).toBeTrue();
      }
    }
  });

  it('points every lesson practice at a real section', () => {
    for (const e of ERROR_INDEX) {
      if ('topicId' in e.practise) {
        const { topicId, sectionId } = e.practise;
        const topic = TOPICS.find((t) => t.id === topicId);
        expect(topic).withContext(`${e.code} topic ${topicId}`).toBeDefined();
        expect(topic?.sections.some((s) => s.id === sectionId)).withContext(`${e.code} section ${sectionId}`).toBeTrue();
      }
    }
  });

  it('has a name in both languages', () => {
    for (const e of ERROR_INDEX) {
      expect(e.name.en.length).toBeGreaterThan(0);
      expect(e.name.ar.length).toBeGreaterThan(0);
    }
  });
});

describe('error entries', () => {
  const codes = new Set(ERROR_INDEX.map((e) => e.code));

  xit('has a full entry for every index entry, in the same order', () => {
    expect(ERRORS.map((e) => e.code)).toEqual(ERROR_INDEX.map((e) => e.code));
  });

  it('finds an entry by slug', () => {
    expect(errorBySlug('ng0201')?.code).toBe('NG0201');
    expect(errorBySlug('ng9999')).toBeUndefined();
  });

  for (const entry of ERRORS) {
    it(`${entry.code} is complete`, () => {
      const idx = errorPageFor(entry.code);
      expect(idx).toBeDefined();
      expect(entry.message).toContain(entry.code);
      expect(entry.before.trim().length).toBeGreaterThan(0);
      expect(entry.after.trim().length).toBeGreaterThan(0);
      expect(entry.before).not.toBe(entry.after);
      for (const copy of [entry.en, entry.ar]) {
        for (const key of ['title', 'description', 'heading', 'means', 'fixNote'] as const) {
          expect(copy[key].trim().length).withContext(`${key}`).toBeGreaterThan(0);
        }
        expect(copy.causes.length).toBeGreaterThanOrEqual(1);
        expect(copy.causes.length).toBeLessThanOrEqual(3);
        for (const c of copy.causes) expect(c.trim().length).toBeGreaterThan(0);
        if (idx?.kind === 'build') expect((copy.inEditor ?? '').trim().length).toBeGreaterThan(0);
        else expect(copy.inEditor).toBeUndefined();
        expect(copy.description.length).withContext('description length').toBeGreaterThanOrEqual(120);
        expect(copy.description.length).withContext('description length').toBeLessThanOrEqual(160);
      }
      expect(entry.related.length).toBeLessThanOrEqual(3);
      for (const r of entry.related) {
        expect(codes.has(r)).withContext(`related ${r}`).toBeTrue();
        expect(r).not.toBe(entry.code);
      }
    });
  }

  it('has unique titles and descriptions across both languages', () => {
    const titles = ERRORS.flatMap((e) => [e.en.title, e.ar.title]);
    const descriptions = ERRORS.flatMap((e) => [e.en.description, e.ar.description]);
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });
});
