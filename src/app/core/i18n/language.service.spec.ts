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
    root.dir = 'ltr';
  });

  it('starts in English and does not follow the browser language', async () => {
    spyOnProperty(Navigator.prototype, 'language').and.returnValue('ar-EG');
    await service.restore();
    expect(service.lang()).toBe('en');
    expect(service.t('nav.dashboard')).toBe('Dashboard');
  });

  it('switches to Arabic, sets lang and dir on <html> and saves the choice', async () => {
    await service.use('ar');
    expect(service.t('nav.dashboard')).toBe('لوحة التقدم');
    expect(root.lang).toBe('ar');
    expect(root.dir).toBe('rtl');
    expect(localStorage.getItem('angular-lab:lang')).toBe('"ar"');
  });

  it('switches back to English with lang="en" and dir="ltr"', async () => {
    await service.use('ar');
    await service.use('en');
    expect(root.lang).toBe('en');
    expect(root.dir).toBe('ltr');
    expect(service.t('nav.dashboard')).toBe('Dashboard');
  });

  it('isolates code in Arabic titles so computed() and @defer keep their brackets and @ in place', async () => {
    await service.use('ar');
    expect(service.sectionTitle('signals', 'computed', 'computed()')).toBe('⁦computed()⁩');
    expect(service.sectionTitle('signals', 'component-signals', 'input() and output()')).toBe('⁦input()⁩ و⁦output()⁩');
    expect(service.topicTitle('defer', '@defer Blocks')).toBe('كتل ⁦@defer⁩');
    expect(service.sectionTitle('getting-started', 'what-is', 'What is Angular?')).toBe('ما هو Angular؟');
  });

  it('leaves English titles untouched', () => {
    expect(service.sectionTitle('signals', 'computed', 'computed()')).toBe('computed()');
  });

  it('keeps Arabic after a reload', async () => {
    await service.use('ar');
    TestBed.resetTestingModule();
    const reloaded = TestBed.inject(LanguageService);
    expect(reloaded.lang()).toBe('en');
    await reloaded.restore();
    expect(reloaded.lang()).toBe('ar');
  });

  it('falls back to English without errors when storage is unavailable', async () => {
    spyOn(Storage.prototype, 'getItem').and.throwError('blocked');
    spyOn(Storage.prototype, 'setItem').and.throwError('blocked');
    await expectAsync(service.restore()).toBeResolved();
    expect(service.lang()).toBe('en');
    await expectAsync(service.use('ar')).toBeResolved();
    expect(service.lang()).toBe('ar');
  });

  it('picks all six Arabic plural forms', async () => {
    await service.use('ar');
    const forms = [0, 1, 2, 3, 11, 100].map((count) => service.t('common.minutes', { count }).replace(/[\u2068\u2069]/g, ''));
    expect(forms).toEqual(['0 دقيقة', 'دقيقة واحدة', 'دقيقتان', '3 دقائق', '11 دقيقة', '100 دقيقة']);
  });

  it('uses the English forms in English', () => {
    expect(service.t('nav.topicsUnit', { count: 1 })).toBe('topic');
    expect(service.t('nav.topicsUnit', { count: 34 })).toBe('topics');
  });

  it('isolates interpolated values in Arabic only, so English text is unchanged', async () => {
    expect(service.t('common.minutes', { count: 5 })).toBe('5 min');
    await service.use('ar');
    expect(service.t('common.minutes', { count: 5 })).toBe('\u20685\u2069 دقائق');
  });

  it('fails loudly on a key that does not exist, instead of showing it', () => {
    expect(() => service.translate('core', {}, 'nav.nothing')).toThrowError(/Missing translation key/);
  });
});
