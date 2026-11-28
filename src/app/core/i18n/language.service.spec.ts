import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';

import { LanguageService } from './language.service';

describe('LanguageService', () => {
  let service: LanguageService;
  let root: HTMLElement;

  beforeEach(() => {
    localStorage.removeItem('angular-lab:lang');
    TestBed.configureTestingModule({});
    service = TestBed.inject(LanguageService);
    root = TestBed.inject(DOCUMENT).documentElement;
  });

  afterEach(() => {
    localStorage.removeItem('angular-lab:lang');
    root.lang = 'en';
    root.removeAttribute('dir');
  });

  it('starts in English without reading the browser language', () => {
    expect(service.lang()).toBe('en');
    expect(service.t('nav.dashboard')).toBe('Dashboard');
  });

  it('switches to Arabic, sets lang and dir on <html> and persists the choice', async () => {
    await service.use('ar');
    expect(service.t('nav.dashboard')).toBe('لوحة التقدم');
    expect(root.lang).toBe('ar');
    expect(root.dir).toBe('rtl');
    expect(localStorage.getItem('angular-lab:lang')).toBe('"ar"');
  });

  it('restores a saved Arabic choice', async () => {
    localStorage.setItem('angular-lab:lang', '"ar"');
    await service.restore();
    expect(service.lang()).toBe('ar');
  });

  it('picks all six Arabic plural forms with Intl.PluralRules', async () => {
    await service.use('ar');
    const forms = [0, 1, 2, 3, 11, 100].map((count) => service.t('nav.topicCount', { count }));
    expect(forms).toEqual(['لا دروس', 'درس واحد', 'درسان', '3 دروس', '11 درسًا', '100 درس']);
  });

  it('uses English plural forms in English', () => {
    expect(service.t('nav.topicCount', { count: 1 })).toBe('1 topic');
    expect(service.t('nav.topicCount', { count: 34 })).toBe('34 topics');
  });
});
