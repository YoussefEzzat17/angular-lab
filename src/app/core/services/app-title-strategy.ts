import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

import { isArabicPath } from '../i18n/arabic-routes';

import { LanguageService } from '../i18n/language.service';
import { PageSeo, SITE_IMAGE, SITE_URL, pagePath, seoForUrl } from './page-seo';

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
  private readonly language = inject(LanguageService);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const seo = this.routeSeo(snapshot) ?? seoForUrl(snapshot.url, this.buildTitle(snapshot), this.language);
    const address = SITE_URL + (seo.path === '/' ? '/' : seo.path);

    this.title.setTitle(seo.title);
    this.meta.updateTag({ name: 'description', content: seo.description });
    this.meta.updateTag({ name: 'robots', content: seo.index ? 'index, follow' : 'noindex, follow' });
    this.meta.updateTag({ property: 'og:title', content: seo.title });
    this.meta.updateTag({ property: 'og:description', content: seo.description });
    this.meta.updateTag({ property: 'og:url', content: address });
    this.meta.updateTag({ name: 'twitter:title', content: seo.title });
    this.meta.updateTag({ name: 'twitter:description', content: seo.description });
    const image = SITE_URL + (seo.image ?? SITE_IMAGE);
    this.meta.updateTag({ property: 'og:image', content: image });
    this.meta.updateTag({ property: 'og:image:alt', content: seo.title });
    this.meta.updateTag({ name: 'twitter:image', content: image });
    this.setCanonical(seo.index ? address : null);
    this.setAlternates(seo.alternates);
    this.setJsonLd(seo.jsonLd);
  }

  /**
   * A route whose text is its own (the error pages) carries a `seo` function in its data, so that text lives in the route's
   * lazy chunk and not in `seoForUrl`, which every visitor downloads.
   */
  private routeSeo(snapshot: RouterStateSnapshot): PageSeo | undefined {
    let route = snapshot.root;
    while (route.firstChild) route = route.firstChild;
    const seo = route.data['seo'];
    if (typeof seo !== 'function') return undefined;
    const path = pagePath(snapshot.url);
    return seo(path, isArabicPath(path) ? 'ar' : 'en');
  }

  /** hreflang links between a page's English and Arabic versions; English is also the default for other languages. */
  private setAlternates(alternates: { en: string; ar: string } | undefined): void {
    const head = this.document.head;
    head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((link) => link.remove());
    if (!alternates) return;
    const url = (path: string) => SITE_URL + (path === '/' ? '/' : path);
    for (const [hreflang, path] of [['en', alternates.en], ['ar', alternates.ar], ['x-default', alternates.en]]) {
      const link = this.document.createElement('link');
      link.setAttribute('rel', 'alternate');
      link.setAttribute('hreflang', hreflang);
      link.setAttribute('href', url(path));
      head.appendChild(link);
    }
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
