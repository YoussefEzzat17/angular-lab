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
});
