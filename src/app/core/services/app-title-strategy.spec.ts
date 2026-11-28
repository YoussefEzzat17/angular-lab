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

    await router.navigateByUrl('/dashboard');

    expect(meta.getTag('name="description"')?.content).toContain(`${TOPICS.length} interactive lessons`);
  });

  it('writes a title, description, preview tags and canonical link for the section being read', async () => {
    const { router, title, meta } = setup();
    const topic = TOPICS.find((t) => t.id === 'signals')!;
    const section = topic.sections[0];

    await router.navigateByUrl(`/learn/signals/${section.id}?utm=x`);

    expect(title.getTitle()).toBe(`Angular Lab | ${section.title} (Signals)`);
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
});
