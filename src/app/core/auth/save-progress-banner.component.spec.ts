import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { LearningFacade } from '../services/learning.facade';
import { SaveProgressBannerComponent } from './save-progress-banner.component';
import { SavePromptService } from './save-prompt.service';

@Component({ standalone: true, template: '' })
class BlankComponent {}

describe('SaveProgressBannerComponent', () => {
  async function at(url: string) {
    const currentUrl = signal('/');
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'dashboard', component: BlankComponent },
          { path: 'privacy', component: BlankComponent, data: { savePrompt: false } },
        ]),
        { provide: SavePromptService, useValue: { visible: signal(true), dismiss: () => undefined } },
        { provide: LearningFacade, useValue: { currentUrl } },
      ],
    });
    await TestBed.inject(Router).navigateByUrl(url);
    currentUrl.set(url);
    const fixture = TestBed.createComponent(SaveProgressBannerComponent);
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('[data-testid="save-prompt"]');
  }

  it('invites a guest on a learning page', async () => {
    expect(await at('/dashboard')).not.toBeNull();
  });

  it('stays away from a page that opts out, such as the privacy policy or the 404', async () => {
    expect(await at('/privacy')).toBeNull();
  });
});
