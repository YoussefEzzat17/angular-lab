import { hasArabicTwin, isArabicPath, twinPath, withoutArabic } from './arabic-routes';

describe('arabic routes', () => {
  it('recognises /ar and anything under it, but not a path that only starts with the letters', () => {
    expect(isArabicPath('/ar')).toBeTrue();
    expect(isArabicPath('/ar/learn/signals')).toBeTrue();
    expect(isArabicPath('/arrays')).toBeFalse();
  });

  it('maps a page to its twin in either direction', () => {
    expect(withoutArabic('/ar/learn/signals/intro')).toBe('/learn/signals/intro');
    expect(withoutArabic('/ar')).toBe('/');
    expect(twinPath('/learn/signals', 'ar')).toBe('/ar/learn/signals');
    expect(twinPath('/', 'ar')).toBe('/ar');
    expect(twinPath('/ar/learn/signals', 'en')).toBe('/learn/signals');
  });

  it('only the home page, lesson overviews and sections have twins', () => {
    expect(hasArabicTwin('/')).toBeTrue();
    expect(hasArabicTwin('/learn/signals')).toBeTrue();
    expect(hasArabicTwin('/ar/learn/signals/intro?x=1')).toBeTrue();
    expect(hasArabicTwin('/learn/signals/quiz')).toBeFalse();
    expect(hasArabicTwin('/dashboard')).toBeFalse();
  });

  it('the error pages and their index have twins', () => {
    expect(hasArabicTwin('/errors')).toBeTrue();
    expect(hasArabicTwin('/errors/ng0201')).toBeTrue();
    expect(hasArabicTwin('/ar/errors/ng0201')).toBeTrue();
    expect(hasArabicTwin('/errors/ng0201/extra')).toBeFalse();
    expect(hasArabicTwin('/drills')).toBeFalse();
  });
});
