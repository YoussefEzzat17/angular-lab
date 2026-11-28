import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { NavMoreMenuComponent } from './nav-more-menu.component';

describe('NavMoreMenuComponent', () => {
  function render() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(NavMoreMenuComponent);
    fixture.detectChanges();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('keeps saved topics and feedback closed until opened', () => {
    const { fixture, el } = render();
    expect(el.querySelector('[role="menu"]')).toBeNull();

    el.querySelector<HTMLButtonElement>('[data-testid="nav-more"]')!.click();
    fixture.detectChanges();

    expect(el.querySelector('[role="menu"] a[href="/bookmarks"]')).not.toBeNull();
    expect(el.querySelector('[role="menu"] a[href="/feedback"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="nav-more"]')!.getAttribute('aria-expanded')).toBe('true');
  });

  it('closes on Escape and on a click elsewhere', () => {
    const { fixture, el } = render();
    const open = () => {
      el.querySelector<HTMLButtonElement>('[data-testid="nav-more"]')!.click();
      fixture.detectChanges();
    };

    open();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(el.querySelector('[role="menu"]')).toBeNull();

    open();
    document.body.click();
    fixture.detectChanges();
    expect(el.querySelector('[role="menu"]')).toBeNull();
  });
});
