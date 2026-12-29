import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { provideRouter, Router, TitleStrategy } from '@angular/router';

import { TOPICS } from '../data/topics';
import { AppTitleStrategy, HOME_TITLE } from './app-title-strategy';

@Component({ standalone: true, template: '' })
class BlankComponent {}

describe('AppTitleStrategy', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', component: BlankComponent, title: 'Angular Lab' },
          { path: 'dashboard', component: BlankComponent, title: 'Dashboard' },
          { path: 'untitled', component: BlankComponent },
          { path: 'learn/:topic', component: BlankComponent, title: 'A lesson' },
          { path: 'learn/:topic/:section', component: BlankComponent, title: 'A lesson' },
        ]),
        { provide: TitleStrategy, useClass: AppTitleStrategy },
      ],
    });
    return { router: TestBed.inject(Router), title: TestBed.inject(Title), meta: TestBed.inject(Meta) };
  }

  it('uses the seo function in a route data instead of the generic rules, in the page language', async () => {
    const seo = jasmine.createSpy('seo').and.callFake((path: string, lang: string) => ({
      title: `Own title ${lang}`, description: 'Own description', path, index: true, jsonLd: [],
    }));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'errors/:code', component: BlankComponent, title: 'x', data: { seo } },
          { path: 'ar/errors/:code', component: BlankComponent, title: 'x', data: { seo } },
        ]),
        { provide: TitleStrategy, useClass: AppTitleStrategy },
      ],
    });
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/errors/ng0201?x=1');
    expect(seo).toHaveBeenCalledWith('/errors/ng0201', 'en');
    expect(TestBed.inject(Title).getTitle()).toBe('Own title en');
    expect(TestBed.inject(Meta).getTag('name="description"')?.content).toBe('Own description');

    await router.navigateByUrl('/ar/errors/ng0201');
    expect(seo).toHaveBeenCalledWith('/ar/errors/ng0201', 'ar');
    expect(TestBed.inject(Title).getTitle()).toBe('Own title ar');
  });

  it('prefixes a page title with the site name', async () => {
    const { router, title } = setup();

    await router.navigateByUrl('/dashboard');

    expect(title.getTitle()).toBe('Angular Lab | Dashboard');
  });

  it('keeps the full site title on the home page and on pages without a title', async () => {
    const { router, title } = setup();

    await router.navigateByUrl('/');
    expect(title.getTitle()).toBe(HOME_TITLE);

    await router.navigateByUrl('/untitled');
    expect(title.getTitle()).toBe(HOME_TITLE);
  });

  it('writes a description that carries the real number of lessons', async () => {
    const { router, meta } = setup();

    await router.navigateByUrl('/untitled');

    expect(meta.getTag('name="description"')?.content).toContain(`${TOPICS.length} interactive lessons`);
  });

  it('writes a title, description, preview tags and canonical link for the section being read', async () => {
    const { router, title, meta } = setup();
    const topic = TOPICS.find((t) => t.id === 'signals')!;
    const section = topic.sections[0];

    await router.navigateByUrl(`/learn/signals/${section.id}?utm=x`);

    expect(title.getTitle()).toBe(`${section.title}: Signals in Angular | Angular Lab`);
    expect(meta.getTag('name="description"')?.content).toContain(section.title);
    expect(meta.getTag('property="og:title"')?.content).toBe(title.getTitle());
    expect(meta.getTag('property="og:url"')?.content).toBe(`https://angular-lab-omega.vercel.app/learn/signals/${section.id}`);
    expect(meta.getTag('name="robots"')?.content).toBe('index, follow');
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(`https://angular-lab-omega.vercel.app/learn/signals/${section.id}`);
  });

  it('asks search engines to skip a learner\'s own pages and removes the canonical link', async () => {
    const { router, meta } = setup();

    await router.navigateByUrl('/learn/signals/basics');
    expect(document.head.querySelector('link[rel="canonical"]')).not.toBeNull();

    await router.navigateByUrl('/dashboard');
    expect(meta.getTag('name="robots"')?.content).toBe('noindex, follow');
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
  });

  it('writes the page\'s structured data as one script, replaces it on navigation and removes it for private pages', async () => {
    const { router } = setup();
    const script = () => document.head.querySelectorAll('script[data-seo="json-ld"]');

    await router.navigateByUrl('/learn/signals/basics');
    expect(script().length).toBe(1);
    expect(script()[0].getAttribute('type')).toBe('application/ld+json');
    expect(JSON.parse(script()[0].textContent!).map((d: { '@type': string }) => d['@type'])).toEqual(['LearningResource', 'BreadcrumbList']);

    await router.navigateByUrl('/learn/signals');
    expect(script().length).toBe(1);
    expect(JSON.parse(script()[0].textContent!)[0]['@type']).toBe('Course');

    await router.navigateByUrl('/dashboard');
    expect(script().length).toBe(0);
  });
});
