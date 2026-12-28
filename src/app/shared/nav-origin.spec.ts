import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterLink, RouterOutlet } from '@angular/router';

import { NavOrigin, NavOriginDirective, RouteEmergeDirective } from './nav-origin';

@Component({ standalone: true, template: '<p>page</p>' })
class PageComponent {}

@Component({
  standalone: true,
  imports: [RouterLink, RouterOutlet, NavOriginDirective, RouteEmergeDirective],
  template: `
    <a id="dash" routerLink="/dashboard" appNavOrigin="/dashboard" style="position:fixed;left:100px;top:20px;width:80px;height:40px">Dashboard</a>
    <main appRouteEmerge style="position:fixed;left:0;top:100px;width:600px;height:400px"><router-outlet /></main>
  `,
})
class ShellComponent {}

describe('NavOrigin', () => {
  let reduced: boolean;

  beforeEach(() => {
    reduced = false;
    // The page grows only in a visible tab; the window that runs the suite may be hidden or covered.
    spyOnProperty(document, 'visibilityState').and.returnValue('visible');
    spyOn(window, 'matchMedia').and.callFake((q: string) => ({ matches: q.includes('reduce') && reduced, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false }) as MediaQueryList);
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '', component: PageComponent }, { path: 'dashboard', component: PageComponent }, { path: 'journey', component: PageComponent }])],
    });
  });

  function setup() {
    const fixture = TestBed.createComponent(ShellComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    return { fixture, button: root.querySelector<HTMLElement>('#dash')!, main: root.querySelector('main')!, origins: TestBed.inject(NavOrigin), router: TestBed.inject(Router) };
  }

  it('remembers the centre of the button that was pressed, for that page only', () => {
    const { button, origins } = setup();
    // Where the button really is on this page: the host page's width, scrollbar or zoom can shift it.
    const box = button.getBoundingClientRect();

    button.dispatchEvent(new MouseEvent('click', { button: 0, bubbles: true, cancelable: true }));

    expect(origins.for('/dashboard')).toEqual({ path: '/dashboard', x: box.left + box.width / 2, y: box.top + box.height / 2 });
    expect(origins.for('/journey')).toBeNull();
  });

  it('ignores a click that opens a new tab', () => {
    const { button, origins } = setup();
    // Stops the browser from really opening a tab, which would push the test page into the background.
    button.addEventListener('click', (event) => event.preventDefault());

    button.dispatchEvent(new MouseEvent('click', { button: 0, metaKey: true, bubbles: true, cancelable: true }));

    expect(origins.for('/dashboard')).toBeNull();
  });

  it('forgets the button when the learner goes to another page', async () => {
    const { button, origins, router } = setup();
    button.dispatchEvent(new MouseEvent('click', { button: 0, bubbles: true, cancelable: true }));
    await router.navigateByUrl('/dashboard');

    await router.navigateByUrl('/journey');
    await router.navigateByUrl('/dashboard');

    expect(origins.for('/dashboard')).toBeNull();
  });

  it('grows the page out of the pressed button, with transform and opacity only', async () => {
    const { fixture, button, main } = setup();
    // An animation that never finishes, so the transform origin is still there when it is read (the real one resets it).
    const animate = spyOn(main, 'animate').and.returnValue({ finished: new Promise(() => undefined) } as unknown as Animation);
    // Measured before the click, while nothing animates: the page's own animation scales the box it is measured on.
    const buttonBox = button.getBoundingClientRect();
    const mainBox = main.getBoundingClientRect();

    button.dispatchEvent(new MouseEvent('click', { button: 0, bubbles: true, cancelable: true }));
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(animate).toHaveBeenCalledTimes(1);
    const [keyframes] = animate.calls.mostRecent().args as [Keyframe[]];
    expect(keyframes).toEqual([{ opacity: 0, transform: 'scale(0.88)' }, { opacity: 1, transform: 'scale(1)' }]);
    // The button's centre, measured from the page's top left corner.
    const [x, y] = main.style.transformOrigin.split(' ').map(parseFloat);
    expect(x).toBeCloseTo(buttonBox.left + buttonBox.width / 2 - mainBox.left, 1);
    expect(y).toBeCloseTo(buttonBox.top + buttonBox.height / 2 - mainBox.top, 1);
  });

  it('does not move the page when reduced motion is preferred', async () => {
    reduced = true;
    const { fixture, button, main } = setup();
    const animate = spyOn(main, 'animate').and.callThrough();

    button.dispatchEvent(new MouseEvent('click', { button: 0, bubbles: true, cancelable: true }));
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(animate).not.toHaveBeenCalled();
  });
});
