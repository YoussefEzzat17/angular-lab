import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TranslatePipe } from '../core/i18n/translate.pipe';
import { IconComponent } from './icon.component';

/** A quiet line at the end of a lesson: this is where a learner knows what was unclear. The footer keeps its own link. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-feedback-prompt',
  standalone: true,
  imports: [RouterLink, IconComponent, TranslatePipe],
  template: `
    <p class="mx-auto mt-8 flex w-full max-w-5xl flex-wrap items-center justify-center gap-x-2 gap-y-0 px-4 text-center text-sm text-stone-500 sm:px-6" data-testid="feedback-prompt">
      <app-icon name="message" class="h-4 w-4 shrink-0" />
      <span>{{ 'feedback.prompt' | t }}</span>
      <a routerLink="/feedback" class="inline-flex min-h-11 items-center font-semibold text-gold-300 underline-offset-4 hover:underline">{{ 'feedback.link' | t }}</a>
    </p>
  `,
})
export class FeedbackPromptComponent {}
