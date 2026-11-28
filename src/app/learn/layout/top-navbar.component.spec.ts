import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { TopNavbarComponent } from './top-navbar.component';

describe('TopNavbarComponent', () => {
  function render() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(TopNavbarComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('keeps the three daily links in the row and saved topics as an icon', () => {
    const el = render();

    for (const href of ['/journey', '/workspace', '/dashboard']) expect(el.querySelector(`nav a[href="${href}"]`)).withContext(href).not.toBeNull();
    expect(el.querySelector('a[href="/bookmarks"]')!.getAttribute('aria-label')).toBe('Saved Topics');
    expect(el.querySelector('a[href="/feedback"]')).toBeNull();
  });

  it('puts language and theme together, and the account last', () => {
    const el = render();
    const group = el.querySelector('[data-testid="language-switch"]')!.parentElement!;

    expect(group.querySelectorAll('button').length).toBe(2);
    expect(group.querySelector('svg')).not.toBeNull();
    const row = group.parentElement!;
    expect(row.lastElementChild!.tagName.toLowerCase()).toBe('app-account-menu');
  });
});
