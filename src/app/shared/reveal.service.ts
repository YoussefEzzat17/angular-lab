import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';

import { EASE_IN_OUT } from './motion';
import { NavOrigin } from './nav-origin';

import { RevealEntrance, RevealVisit } from './reveal-visit';

export type RevealVariant = 'rise' | 'tilt' | 'line' | 'slide';
export type RevealDirection = 'forward' | 'back' | null;

export interface RevealOptions {
  variant: RevealVariant;
  /** Milliseconds before this element's batch starts. */
  delay: number;
  /** Milliseconds between elements that come into view together. */
  stagger: number;
  /** For `slide`: forward enters from the end side, back from the start side. */
  direction: RevealDirection;
  /** One light sweep across the element after it lands. */
  sheen: boolean;
  /** Seconds the spring takes to settle. */
  duration: number;
  /** A page seen before: a smaller rise. */
  quick?: boolean;
  /** The page came out of a navigation button: elements drop down after it. */
  follow?: boolean;
}

interface Controls {
  finished: Promise<unknown>;
}

/** The part of Motion One this uses. */
export interface MotionApi {
  animate(element: Element, keyframes: Record<string, string[]>, options: Record<string, unknown>): Controls;
}

/** The stagger never adds more than this, so a long list does not keep the learner waiting. */
const MAX_STAGGER_MS = 480;
/** If Motion has not loaded by then, everything waiting is shown without animation. */
const FAIL_OPEN_MS = 1500;
/** Coming back to a page: a short, plain rise with no stagger, tilt or sheen, so it feels alive without waiting. */
const QUICK: Partial<RevealOptions> = { variant: 'rise', delay: 0, stagger: 0, sheen: false, duration: 0.35, quick: true };
/** The page came out of a navigation button: cards drop in after it, lightly, every time. */
const FOLLOW: Partial<RevealOptions> = { variant: 'rise', delay: 180, stagger: 80, sheen: false, duration: 0.6, follow: true };
/** Motion One wants the curve as four numbers; these are EASE_IN_OUT's. */
const EASE_IN_OUT_POINTS = EASE_IN_OUT.slice(13, -1).split(',').map(Number);
const SHEEN = 'linear-gradient(105deg, transparent 35%, rgb(255 255 255 / 0.14) 50%, transparent 65%)';

interface Waiting {
  element: HTMLElement;
  options: RevealOptions;
}

/**
 * Decides how a page may animate and runs the entrance reveal of `appReveal` elements. A page enters in full the first
 * time in a visit and with a short rise when the learner comes back, never on the server, never with reduced motion, and not when it is the first page of a visit that the build
 * wrote as HTML (it is already on screen). Motion One loads only when something is about to animate, and if it does
 * not arrive the content is simply shown.
 */
@Injectable({ providedIn: 'root' })
export class RevealService {
  private readonly document = inject(DOCUMENT);
  private readonly visit = inject(RevealVisit);
  private readonly origins = inject(NavOrigin);
  private readonly router = inject(Router);

  private readonly waiting = new Map<Element, Waiting>();
  private batch: Waiting[] = [];
  private flushQueued = false;
  private observer: IntersectionObserver | null = null;
  private motion: Promise<MotionApi> | null = null;
  private motionReady = false;
  private failed = false;

  /** Replaced in tests. */
  loadMotion: () => Promise<MotionApi> = () => import('motion/mini').then((m) => ({ animate: m.animate as unknown as MotionApi['animate'] }));

  /** How elements created now may enter: in full, quickly (a page seen before in this visit), or not at all. */
  entrance(): RevealEntrance | 'follow' {
    if (this.failed) return 'none';
    // A page opened in a background tab gets no frames and no observer callbacks, so it would stay hidden: show it.
    if (this.document.visibilityState === 'hidden') return 'none';
    if (this.document.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 'none';
    const entrance = this.visit.entrance();
    // Opened from a navigation button: the page grows out of it (RouteEmergeDirective) and its cards follow, every time.
    return entrance !== 'none' && this.origins.for(this.router.url) ? 'follow' : entrance;
  }

  /** Hides the element and reveals it when it comes into view. Returns a function that forgets it. */
  observe(element: HTMLElement, options: RevealOptions): () => void {
    const entrance = this.entrance();
    if (entrance === 'none' || typeof IntersectionObserver === 'undefined') return () => undefined;
    element.style.opacity = '0';
    this.startLoading();
    this.waiting.set(element, { element, options: entrance === 'quick' ? { ...options, ...QUICK } : entrance === 'follow' ? { ...options, ...FOLLOW } : options });
    this.observer ??= new IntersectionObserver((entries) => this.onVisible(entries));
    this.observer.observe(element);
    return () => {
      this.observer?.unobserve?.(element);
      this.waiting.delete(element);
    };
  }

  private startLoading(): void {
    if (this.motion) return;
    this.motion = this.loadMotion();
    this.motion.then(
      () => (this.motionReady = true),
      () => this.failOpen(),
    );
    setTimeout(() => {
      if (!this.motionReady) this.failOpen();
    }, FAIL_OPEN_MS);
  }

  /** Motion did not come: show everything that is waiting and stop animating for the rest of the visit. */
  private failOpen(): void {
    this.failed = true;
    for (const { element } of this.waiting.values()) show(element);
    this.waiting.clear();
    this.batch.forEach(({ element }) => show(element));
    this.batch = [];
    this.observer?.disconnect?.();
  }

  private onVisible(entries: IntersectionObserverEntry[]): void {
    for (const entry of entries) {
      const waiting = this.waiting.get(entry.target);
      if (!entry.isIntersecting || !waiting) continue;
      this.observer?.unobserve?.(entry.target);
      this.waiting.delete(entry.target);
      this.batch.push(waiting);
    }
    if (this.batch.length && !this.flushQueued) {
      this.flushQueued = true;
      requestAnimationFrame(() => this.flush());
    }
  }

  /** Everything that came into view in the same frame is one batch, revealed in document order. */
  private flush(): void {
    this.flushQueued = false;
    const batch = this.batch.sort((a, b) => (a.element.compareDocumentPosition(b.element) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    this.batch = [];
    this.motion?.then(
      (motion) => batch.forEach((item, i) => this.run(motion, item, item.options.delay + Math.min(i * item.options.stagger, MAX_STAGGER_MS))),
      () => batch.forEach(({ element }) => show(element)),
    );
  }

  private run(motion: MotionApi, { element, options }: Waiting, delayMs: number): void {
    const spring = { type: 'spring', bounce: 0, visualDuration: options.duration, delay: delayMs / 1000 };
    let controls: Controls;
    try {
      controls = motion.animate(element, this.keyframes(options), spring);
    } catch {
      show(element);
      return;
    }
    controls.finished.then(
      () => {
        show(element);
        if (options.sheen) this.sweep(motion, element);
      },
      () => show(element),
    );
  }

  private keyframes({ variant, direction, quick, follow }: RevealOptions): Record<string, string[]> {
    const opacity = ['0', '1'];
    if (follow) return { opacity, transform: ['translateY(-24px)', 'translateY(0px)'] };
    if (variant === 'tilt') {
      return { opacity, transform: ['perspective(800px) translateY(36px) rotateX(-18deg)', 'perspective(800px) translateY(0px) rotateX(0deg)'] };
    }
    if (variant === 'line') return { opacity, transform: ['translateY(105%)', 'translateY(0%)'] };
    if (variant === 'slide' && direction) {
      const rtl = this.document.documentElement.dir === 'rtl';
      const x = 40 * (direction === 'back' ? -1 : 1) * (rtl ? -1 : 1);
      return { opacity, transform: [`translateX(${x}px)`, 'translateX(0px)'] };
    }
    return { opacity, transform: [`translateY(${quick ? 12 : 28}px)`, 'translateY(0px)'] };
  }

  /** One light sweep across a card that has landed. The layer is removed when it is done. */
  private sweep(motion: MotionApi, element: HTMLElement): void {
    const layer = this.document.createElement('span');
    layer.setAttribute('aria-hidden', 'true');
    Object.assign(layer.style, { position: 'absolute', inset: '0', pointerEvents: 'none', borderRadius: 'inherit', background: SHEEN, transform: 'translateX(-120%)' });
    const { position, overflow } = element.style;
    if (getComputedStyle(element).position === 'static') element.style.position = 'relative';
    element.style.overflow = 'hidden';
    element.appendChild(layer);
    const done = () => {
      layer.remove();
      element.style.position = position;
      element.style.overflow = overflow;
    };
    try {
      motion.animate(layer, { transform: ['translateX(-120%)', 'translateX(120%)'] }, { duration: 0.9, ease: EASE_IN_OUT_POINTS }).finished.then(done, done);
    } catch {
      done();
    }
  }
}

/** Hands the element back to its stylesheet: hover lifts and transitions work again. */
function show(element: HTMLElement): void {
  element.style.removeProperty('opacity');
  element.style.removeProperty('transform');
}
