import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { resetLanguage, useArabic } from '../../testing/arabic';
import { IconComponent } from '../../shared/icon.component';
import { TopNavbarComponent } from './top-navbar.component';

describe('TopNavbarComponent', () => {
  afterEach(resetLanguage);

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

  it('adds "Final exam" after Dashboard as the one highlighted link, with the award icon', () => {
    const el = render();
    const links = Array.from(el.querySelectorAll('nav[aria-label="Site sections"] a'));

    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/journey', '/workspace', '/dashboard', '/exam']);
    const exam = links[3];
    expect(exam.getAttribute('aria-label')).toBe('Final exam');
    expect(exam.textContent).toContain('Final exam');
    for (const cls of ['nav-exam', 'border', 'border-gold-400/60', 'bg-gold-500/10', 'text-gold-300']) expect(exam.classList).withContext(cls).toContain(cls);
    for (const other of links.slice(0, 3)) expect(other.classList).not.toContain('nav-exam');

    const award = TestBed.createComponent(IconComponent);
    award.componentRef.setInput('name', 'award');
    award.detectChanges();
    expect(exam.querySelector('app-icon svg')!.innerHTML).toBe((award.nativeElement as HTMLElement).querySelector('svg')!.innerHTML);
  });

  it('names the exam link in Arabic', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    await useArabic();
    const fixture = TestBed.createComponent(TopNavbarComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('nav a[href="/exam"]')!.getAttribute('aria-label')).toBe('الامتحان النهائي');
  });
});
