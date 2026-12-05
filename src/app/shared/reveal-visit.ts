import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';

import { pagePath } from '../core/services/page-seo';

/**
 * What the entrance reveal must know from the very start of a visit: whether the first page came from the build, and
 * which pages the learner has already seen. Small on purpose: it is created at start-up, while the reveal itself
 * (`RevealService` and Motion One) loads with the pages that use it.
 */
export type RevealEntrance = 'full' | 'quick' | 'none';

@Injectable({ providedIn: 'root' })
export class RevealVisit {
  private readonly router = inject(Router);
  readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  /** Read before hydration: the first page came from the build when `app-root` carries the server context. */
  private readonly firstPagePrerendered = this.browser && !!inject(DOCUMENT).querySelector('app-root')?.hasAttribute('ng-server-context');
  private readonly seen = new Set<string>();
  /** Navigations started, the first one included. NavigationEnd would be too late: it fires before the page's components exist. */
  private starts = 0;
  private current: string | null = null;

  constructor() {
    if (!this.browser) return;
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.starts++;
        if (this.current) this.seen.add(this.current);
      }
      if (event instanceof NavigationEnd) this.current = pagePath(event.urlAfterRedirects);
    });
  }

  /**
   * How the current page may enter: `full` the first time in a visit, `quick` when the learner comes back to it, and
   * `none` on the server or on the first page of a visit when the build already put it on screen.
   */
  entrance(): RevealEntrance {
    if (!this.browser) return 'none';
    if (this.firstPagePrerendered && this.starts <= 1) return 'none';
    return this.seen.has(pagePath(this.router.url)) ? 'quick' : 'full';
  }
}
