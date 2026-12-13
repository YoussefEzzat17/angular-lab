import { ChangeDetectionStrategy, Component, PLATFORM_ID, computed, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';

import { translator } from '../i18n/translator';
import { LearningFacade } from '../services/learning.facade';
import { ProfileService } from '../services/profile.service';
import { ProgressService } from '../services/progress.service';
import { onboardingEn } from './onboarding.en';

/**
 * For a newcomer who lands on a lesson (from a search, say) without passing through the home page: a small card
 * offering the where-to-start questions. It is never forced, and once used or closed it does not come back. It is for
 * people with no finished section; the tour takes over after the first one.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-placement-offer',
  imports: [RouterLink],
  template: `
    @if (visible()) {
      <div role="region" aria-labelledby="placement-offer-title" data-testid="placement-offer"
           class="fixed inset-x-4 bottom-24 z-40 rounded-2xl border border-gold-500/40 bg-stone-900 p-5 shadow-float sm:start-auto sm:end-6 sm:w-96 lg:bottom-6">
        <h2 id="placement-offer-title" class="text-base font-bold text-stone-100"><span aria-hidden="true">🧭 </span>{{ tr('placeTitle') }}</h2>
        <p class="mt-1 text-sm text-stone-400">{{ tr('placeBody') }}</p>
        <div class="mt-4 flex justify-end gap-2">
          <button type="button" data-testid="placement-offer-decline" (click)="profile.finishPlacement()" class="min-h-11 rounded-xl px-4 text-sm font-semibold text-stone-400 hover:text-stone-200">{{ tr('placeNo') }}</button>
          <a routerLink="/placement" data-testid="placement-offer-start" (click)="profile.finishPlacement()" class="inline-flex min-h-11 items-center rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">{{ tr('placeYes') }}</a>
        </div>
      </div>
    }
  `,
})
export class PlacementOfferComponent {
  protected readonly profile = inject(ProfileService);
  private readonly progress = inject(ProgressService);
  private readonly url = inject(LearningFacade).currentUrl;
  protected readonly tr = translator('onboarding', onboardingEn);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Only in the browser (the HTML written at build time is the same for everyone), on a lesson, for a newcomer. */
  readonly visible = computed(
    () => this.browser && !this.profile.placementDone() && this.url().startsWith('/learn/') && this.progress.sectionsDoneCount() === 0,
  );
}
