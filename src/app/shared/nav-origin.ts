import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Directive, ElementRef, Injectable, Injector, PLATFORM_ID, afterNextRender, inject, input } from '@angular/core';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';

import { pagePath } from '../core/services/page-seo';

interface Origin {
  path: string;
  /** The centre of the button, in viewport pixels. */
  x: number;
  y: number;
}

/** How long the page takes to come out of the button. Short, because it plays on every click. */
const EMERGE_MS = 520;
const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';

/**
 * Remembers which navigation button the learner pressed, so the page they open can come out of that button. It holds
 * one origin: the next navigation to a different page, or Back and Forward, forgets it.
 */
@Injectable({ providedIn: 'root' })
export class NavOrigin {
  private origin: Origin | null = null;

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    inject(Router).events.subscribe((event) => {
      if (event instanceof NavigationStart && (event.navigationTrigger === 'popstate' || pagePath(event.url) !== this.origin?.path)) {
        this.origin = null;
      }
    });
  }

  record(path: string, button: HTMLElement): void {
    const box = button.getBoundingClientRect();
    this.origin = { path: pagePath(path), x: box.left + box.width / 2, y: box.top + box.height / 2 };
  }

  /** The button the current page came from, or null when the learner arrived another way. */
  for(path: string): Origin | null {
    return this.origin?.path === pagePath(path) ? this.origin : null;
  }
}

/** On a navigation button: `<a routerLink="/dashboard" appNavOrigin="/dashboard">`. */
@Directive({ selector: '[appNavOrigin]', standalone: true, host: { '(click)': 'onClick($event)' } })
export class NavOriginDirective {
  readonly appNavOrigin = input.required<string>();
  private readonly origins = inject(NavOrigin);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected onClick(event: MouseEvent): void {
    // A click that opens a new tab does not open the page here.
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    this.origins.record(this.appNavOrigin(), this.element);
  }
}

/**
 * On the element that holds the routed page (`<main>`): when the page was opened from a navigation button, it grows out
 * of that button. Native Web Animations, so it starts at once without waiting for a library. Transform and opacity
 * only; nothing with reduced motion or in a background tab.
 */
@Directive({ selector: '[appRouteEmerge]', standalone: true })
export class RouteEmergeDirective {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly origins = inject(NavOrigin);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    // A layout that is created by this navigation (Home to Dashboard) missed its NavigationEnd: check once now.
    afterNextRender(() => this.emerge());
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) afterNextRender(() => this.emerge(), { injector: this.injector });
    });
  }

  private emerge(): void {
    const origin = this.origins.for(this.router.url);
    if (!origin || this.document.visibilityState === 'hidden') return;
    if (this.document.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    if (this.element.getAnimations?.().length) return;
    const box = this.element.getBoundingClientRect();
    this.element.style.transformOrigin = `${origin.x - box.left}px ${origin.y - box.top}px`;
    const animation = this.element.animate(
      [{ opacity: 0, transform: 'scale(0.2)' }, { opacity: 1, transform: 'scale(1)' }],
      { duration: EMERGE_MS, easing: EASE_OUT },
    );
    const reset = () => this.element.style.removeProperty('transform-origin');
    animation.finished.then(reset, reset);
  }
}
