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

    button.dispatchEvent(new MouseEvent('click', { button: 0, bubbles: true, cancelable: true }));

    expect(origins.for('/dashboard')).toEqual({ path: '/dashboard', x: 140, y: 40 });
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
    const animate = spyOn(main, 'animate').and.callThrough();

    button.dispatchEvent(new MouseEvent('click', { button: 0, bubbles: true, cancelable: true }));
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(animate).toHaveBeenCalledTimes(1);
    const [keyframes] = animate.calls.mostRecent().args as [Keyframe[]];
    expect(keyframes).toEqual([{ opacity: 0, transform: 'scale(0.88)' }, { opacity: 1, transform: 'scale(1)' }]);
    expect(main.style.transformOrigin).toBe('140px -60px');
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
