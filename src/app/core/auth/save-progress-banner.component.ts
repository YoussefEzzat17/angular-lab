import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterLink } from '@angular/router';

import { TranslatePipe } from '../i18n/translate.pipe';
import { LearningFacade } from '../services/learning.facade';
import { SavePromptService } from './save-prompt.service';

/** The page on screen, deepest route first: its `data` says whether the invitation belongs there. */
function deepest(route: ActivatedRouteSnapshot): ActivatedRouteSnapshot {
  return route.firstChild ? deepest(route.firstChild) : route;
}

/**
 * A slim, dismissible invitation for guests who have started learning. It never blocks anything.
 * Pages that are not about learning (404, privacy, feedback, admin) opt out with route data `{ savePrompt: false }`.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-save-progress-banner',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  template: `
    @if (prompt.visible() && pageAllows()) {
      <section
        [attr.aria-label]="'savePrompt.aria' | t"
        data-testid="save-prompt"
        class="mx-4 mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-gold-500/40 bg-stone-900 p-4 shadow-card sm:mx-6"
      >
        <p class="min-w-0 flex-1 basis-64 text-sm text-stone-300">
          <strong class="font-semibold text-stone-100">{{ 'savePrompt.title' | t }}</strong>
          {{ 'savePrompt.body' | t }}
        </p>
        <div class="flex flex-wrap items-center gap-2">
          <a
            routerLink="/register" [queryParams]="{ returnUrl: facade.currentUrl() }" data-testid="save-prompt-register"
            class="inline-flex min-h-11 items-center whitespace-nowrap rounded-xl bg-gold-500/15 px-4 text-sm font-semibold text-gold-300 transition hover:bg-gold-500/25"
          >{{ 'savePrompt.register' | t }}</a>
          <a
            routerLink="/login" [queryParams]="{ returnUrl: facade.currentUrl() }"
            class="inline-flex min-h-11 items-center whitespace-nowrap rounded-xl px-3 text-sm font-semibold text-stone-300 transition hover:bg-stone-800"
          >{{ 'account.signIn' | t }}</a>
          <button
            type="button" (click)="prompt.dismiss()" data-testid="save-prompt-dismiss"
            class="min-h-11 whitespace-nowrap rounded-xl px-3 text-sm font-semibold text-stone-400 transition hover:bg-stone-800 hover:text-stone-200"
          >{{ 'savePrompt.notNow' | t }}</button>
        </div>
      </section>
    }
  `,
})
export class SaveProgressBannerComponent {
  protected readonly prompt = inject(SavePromptService);
  protected readonly facade = inject(LearningFacade);
  private readonly router = inject(Router);

  protected readonly pageAllows = computed(() => {
    this.facade.currentUrl(); // re-read the route on every navigation
    return deepest(this.router.routerState.snapshot.root).data['savePrompt'] !== false;
  });
}
