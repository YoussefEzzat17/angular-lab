import { Component, PLATFORM_ID, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { RevealDirective } from './reveal.directive';
import { MotionApi, RevealService } from './reveal.service';
import { NavOrigin } from './nav-origin';

@Component({
  standalone: true,
  imports: [RevealDirective],
  template: `
    @if (shown()) {
      <div id="a" appReveal></div>
      <div id="b" appReveal="tilt" [revealDelay]="100"></div>
      <div id="c" appReveal="slide" [revealDirection]="direction()"></div>
    }
  `,
})
class HostComponent {
  readonly shown = signal(true);
  readonly direction = signal<'forward' | 'back' | null>('forward');
}

@Component({ standalone: true, template: '' })
class BlankComponent {}

/** Stands in for IntersectionObserver: the test says when elements come into view. */
class FakeObserver {
  static last: FakeObserver;
  readonly observed = new Set<Element>();
  constructor(readonly callback: (entries: Partial<IntersectionObserverEntry>[]) => void) {
    FakeObserver.last = this;
  }
  observe(el: Element) { this.observed.add(el); }
  unobserve(el: Element) { this.observed.delete(el); }
  disconnect() { this.observed.clear(); }
  enter(...els: Element[]) { this.callback(els.map((target) => ({ target, isIntersecting: true }))); }
}

describe('RevealDirective', () => {
  let calls: { el: Element; keyframes: Record<string, string[]>; options: Record<string, unknown> }[];
  let realObserver: typeof IntersectionObserver;
  let reduced: boolean;
  let dir: string;
  let visibility: DocumentVisibilityState;
  let frames: FrameRequestCallback[];

  /**
   * Runs the animation frames the service asked for, then lets the promises that follow them finish. The browser's own
   * frames are not used: a window that is hidden, covered or busy delays or pauses them, which made these tests flaky.
   */
  const frame = async () => {
    frames.splice(0).forEach((callback) => callback(performance.now()));
    await new Promise((resolve) => setTimeout(resolve));
  };

  beforeEach(() => {
    calls = [];
    frames = [];
    visibility = 'visible';
    spyOn(window, 'requestAnimationFrame').and.callFake((callback: FrameRequestCallback) => frames.push(callback));
    // The service shows everything at once in a background tab; the window that runs the suite may be one.
    spyOnProperty(document, 'visibilityState').and.callFake(() => visibility);
    reduced = false;
    dir = document.documentElement.dir;
    realObserver = window.IntersectionObserver;
    (window as unknown as { IntersectionObserver: unknown }).IntersectionObserver = FakeObserver;
    spyOn(window, 'matchMedia').and.callFake((q: string) => ({ matches: q.includes('reduce') && reduced, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false }) as MediaQueryList);
  });

  afterEach(() => {
    window.IntersectionObserver = realObserver;
    document.documentElement.dir = dir;
  });

  function setup(motion: () => Promise<MotionApi> = () => Promise.resolve(fakeMotion()), platform = 'browser') {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '', component: BlankComponent }, { path: 'other', component: BlankComponent }]), { provide: PLATFORM_ID, useValue: platform }],
    });
    const service = TestBed.inject(RevealService);
    service.loadMotion = motion;
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const el = (id: string) => fixture.nativeElement.querySelector('#' + id) as HTMLElement;
    return { fixture, service, el };
  }

  function fakeMotion(): MotionApi {
    return {
      animate: (el, keyframes, options) => {
        calls.push({ el, keyframes, options });
        return { finished: Promise.resolve() };
      },
    };
  }

  it('does nothing on the server', () => {
    const { el } = setup(undefined, 'server');
    expect(el('a').style.opacity).toBe('');
  });

  it('does nothing when reduced motion is preferred, and never loads Motion', () => {
    reduced = true;
    const load = jasmine.createSpy('load');
    const { el } = setup(load);
    expect(el('a').style.opacity).toBe('');
    expect(load).not.toHaveBeenCalled();
  });

  it('hides, then animates only transform and opacity with a spring, then gives the element back to its stylesheet', async () => {
    const { el } = setup();
    expect(el('a').style.opacity).toBe('0');

    FakeObserver.last.enter(el('a'));
    await frame();

    expect(Object.keys(calls[0].keyframes).sort()).toEqual(['opacity', 'transform']);
    expect(calls[0].options).toEqual(jasmine.objectContaining({ type: 'spring', bounce: 0, visualDuration: 0.65 }));
    expect(el('a').style.opacity).toBe('');
    expect(el('a').style.transform).toBe('');
  });

  it('staggers elements that come into view together, in document order, after each one\'s own delay', async () => {
    const { el } = setup();

    FakeObserver.last.enter(el('c'), el('a'), el('b'));
    await frame();

    expect(calls.map((c) => (c.el as HTMLElement).id)).toEqual(['a', 'b', 'c']);
    expect(calls.map((c) => c.options['delay'])).toEqual([0, 0.18, 0.16]);
  });

  it('caps the stagger at 480 ms however long the batch is', async () => {
    const { el, service } = setup();
    const extra = Array.from({ length: 12 }, () => {
      const div = document.createElement('div');
      el('c').after(div);
      service.observe(div, { variant: 'rise', delay: 0, stagger: 60, direction: null, sheen: false, duration: 0.5 });
      return div;
    });

    FakeObserver.last.enter(el('a'), el('b'), el('c'), ...extra);
    await frame();

    expect(Math.max(...calls.map((c) => c.options['delay'] as number))).toBe(0.48);
  });

  it('starts a later batch at its own delay, not after the earlier one', async () => {
    const { el } = setup();
    FakeObserver.last.enter(el('a'));
    await frame();

    FakeObserver.last.enter(el('c'));
    await frame();

    expect(calls[1].options['delay']).toBe(0);
  });

  it('shows the element when Motion fails to load', async () => {
    const { el } = setup(() => Promise.reject(new Error('blocked')));
    await frame();
    expect(el('a').style.opacity).toBe('');
  });

  it('shows the element when Motion takes longer than 1.5 s', async () => {
    jasmine.clock().install();
    try {
      const { el } = setup(() => new Promise(() => undefined));
      jasmine.clock().tick(1501);
      expect(el('a').style.opacity).toBe('');
    } finally {
      jasmine.clock().uninstall();
    }
  });

  it('does nothing in a background tab, which gets no frames to reveal it', () => {
    visibility = 'hidden';
    const { el } = setup();
    expect(el('a').style.opacity).toBe('');
  });

  it('enters a page seen before with a short plain rise: no stagger, tilt or sheen', async () => {
    const { fixture, el } = setup();
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    await router.navigateByUrl('/other');
    await router.navigateByUrl('/');

    fixture.componentInstance.shown.set(false);
    fixture.detectChanges();
    fixture.componentInstance.shown.set(true);
    fixture.detectChanges();
    FakeObserver.last.enter(el('a'), el('b'), el('c'));
    await frame();

    expect(calls.map((c) => c.keyframes['transform'][0])).toEqual(['translateY(12px)', 'translateY(12px)', 'translateY(12px)']);
    expect(calls.map((c) => c.options['delay'])).toEqual([0, 0, 0]);
    expect(calls.every((c) => c.options['visualDuration'] === 0.35)).toBeTrue();
  });

  it('drops cards in after the page when it came out of a navigation button, even on a page seen before', async () => {
    const { fixture, el } = setup();
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/other');
    await router.navigateByUrl('/');
    const button = document.createElement('a');
    document.body.appendChild(button);
    TestBed.inject(NavOrigin).record('/', button);
    button.remove();

    fixture.componentInstance.shown.set(false);
    fixture.detectChanges();
    fixture.componentInstance.shown.set(true);
    fixture.detectChanges();
    FakeObserver.last.enter(el('a'), el('b'), el('c'));
    await frame();

    expect(calls.map((c) => c.keyframes['transform'][0])).toEqual(['translateY(-24px)', 'translateY(-24px)', 'translateY(-24px)']);
    expect(calls.map((c) => c.options['delay'])).toEqual([0.18, 0.26, 0.34]);
  });

  it('slides in from the end side going forward and from the start side going back, mirrored right to left', async () => {
    // Another spec may leave the page right to left; this one starts from left to right on purpose.
    document.documentElement.dir = 'ltr';
    const { el, fixture } = setup();
    FakeObserver.last.enter(el('c'));
    await frame();
    expect(calls[0].keyframes['transform'][0]).toBe('translateX(40px)');

    document.documentElement.dir = 'rtl';
    fixture.componentInstance.direction.set('back');
    fixture.componentInstance.shown.set(false);
    fixture.detectChanges();
    fixture.componentInstance.shown.set(true);
    fixture.detectChanges();
    FakeObserver.last.enter(el('c'));
    await frame();

    expect(calls[1].keyframes['transform'][0]).toBe('translateX(40px)');
  });
});
