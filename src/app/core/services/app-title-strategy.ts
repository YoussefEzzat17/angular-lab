import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

import { TOPICS } from '../data/topics';

export const SITE_NAME = 'Angular Lab';
export const HOME_TITLE = `${SITE_NAME} | Learn Angular by Building`;

/** The description is built from the data, so it never goes stale when lessons are added. */
export const SITE_DESCRIPTION = `Angular Lab is a hands-on playground for learning Angular — ${TOPICS.length} interactive lessons on signals, RxJS, forms, routing, HTTP and more.`;

/** Every page is titled "Angular Lab | <page>"; the home page keeps the full site title. */
@Injectable({ providedIn: 'root' })
export class AppTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const page = this.buildTitle(snapshot);
    this.title.setTitle(page && page !== SITE_NAME ? `${SITE_NAME} | ${page}` : HOME_TITLE);
    this.meta.updateTag({ name: 'description', content: SITE_DESCRIPTION });
  }
}
