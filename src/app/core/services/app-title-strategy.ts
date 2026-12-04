import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

import { SITE_URL, seoForUrl } from './page-seo';

export { HOME_TITLE, SITE_DESCRIPTION, SITE_NAME } from './page-seo';

/**
 * Writes the title, description, link-preview tags, canonical link and robots rule of every page. Each public page
 * gets its own (see seoForUrl); the build writes them into the HTML, and navigation inside the app keeps them current.
 */
@Injectable({ providedIn: 'root' })
export class AppTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const seo = seoForUrl(snapshot.url, this.buildTitle(snapshot));
    const address = SITE_URL + (seo.path === '/' ? '/' : seo.path);

    this.title.setTitle(seo.title);
    this.meta.updateTag({ name: 'description', content: seo.description });
    this.meta.updateTag({ name: 'robots', content: seo.index ? 'index, follow' : 'noindex, follow' });
    this.meta.updateTag({ property: 'og:title', content: seo.title });
    this.meta.updateTag({ property: 'og:description', content: seo.description });
    this.meta.updateTag({ property: 'og:url', content: address });
    this.meta.updateTag({ name: 'twitter:title', content: seo.title });
    this.meta.updateTag({ name: 'twitter:description', content: seo.description });
    this.setCanonical(seo.index ? address : null);
    this.setJsonLd(seo.jsonLd);
  }

  /** One script holds the page's structured data. It is replaced on every navigation, and removed for pages with none. */
  private setJsonLd(data: object[]): void {
    const head = this.document.head;
    let script = head.querySelector<HTMLScriptElement>('script[data-seo="json-ld"]');
    if (data.length === 0) {
      script?.remove();
      return;
    }
    if (!script) {
      script = this.document.createElement('script');
      script.setAttribute('type', 'application/ld+json');
      script.setAttribute('data-seo', 'json-ld');
      head.appendChild(script);
    }
    // "<" is escaped so a title can never close the script element.
    script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
  }

  private setCanonical(href: string | null): void {
    const head = this.document.head;
    let link = head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (href === null) {
      link?.remove();
      return;
    }
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      head.appendChild(link);
    }
    link.setAttribute('href', href);
  }
}
