import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { IconComponent } from './icon.component';

/** One line at the top of every demo page: what this is, and that it is not a lesson. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-demo-note',
  standalone: true,
  imports: [RouterLink, IconComponent],
  host: { class: 'block' },
  template: `
    <p
      data-testid="demo-note"
      class="flex items-start gap-3 rounded-xl border border-gold-500/25 bg-gold-500/10 px-4 py-3 text-sm text-stone-300"
    >
      <app-icon name="info" class="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
      <span>
        <strong class="font-semibold text-stone-100">Demo app.</strong>
        A small movie and series browser built with the ideas from the lessons. It is a showcase, not a lesson.
        <a routerLink="/dashboard" class="font-semibold text-gold-300 underline-offset-4 hover:underline">Back to your lessons</a>
      </span>
    </p>
  `,
})
export class DemoNoteComponent {}
