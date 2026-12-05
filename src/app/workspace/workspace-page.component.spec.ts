import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { WorkspacePageComponent } from './workspace-page.component';

@Component({ standalone: true, template: '' })
class BlankComponent {}

describe('WorkspacePageComponent', () => {
  async function open(from: string | null) {
    TestBed.configureTestingModule({
      providers: [provideRouter([
        { path: 'learn/signals', component: BlankComponent },
        { path: 'dashboard', component: BlankComponent },
        { path: 'workspace', component: BlankComponent },
      ])],
    });
    const router = TestBed.inject(Router);
    if (from) await router.navigateByUrl(from);
    await router.navigateByUrl('/workspace');
    const fixture = TestBed.createComponent(WorkspacePageComponent);
    fixture.detectChanges();
    const back = fixture.nativeElement.querySelector('[data-testid="workspace-back"]') as HTMLButtonElement;
    return { fixture, router, back, location: TestBed.inject(Location) };
  }

  it('has a back button and links to the Journey and the Dashboard, so the learner is never stuck', async () => {
    const { fixture, back } = await open(null);
    const hrefs = [...fixture.nativeElement.querySelectorAll('header a')].map((a: Element) => a.getAttribute('href'));
    expect(back).not.toBeNull();
    expect(hrefs).toEqual(jasmine.arrayContaining(['/', '/journey', '/dashboard']));
  });

  it('goes back to the page the learner came from', async () => {
    const { back, location } = await open('/learn/signals');
    const goBack = spyOn(location, 'back');

    back.click();

    expect(goBack).toHaveBeenCalled();
  });

  it('opens the Dashboard when the workspace was the first page of the visit', async () => {
    const { back, router, fixture } = await open(null);

    back.click();
    await fixture.whenStable();

    expect(router.url).toBe('/dashboard');
  });
});
