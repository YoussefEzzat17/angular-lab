import { ChangeDetectionStrategy, Component, ElementRef, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { IconComponent } from '../../shared/icon.component';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

/** The navbar's "More" menu: the places people open now and then (saved topics, feedback), out of the daily row. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-nav-more-menu',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, IconComponent, TranslatePipe],
  host: {
    class: 'relative hidden shrink-0 sm:block',
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'open.set(false)',
  },
  template: `
    <button
      type="button" (click)="open.set(!open())" [attr.aria-expanded]="open()" aria-haspopup="menu" [attr.aria-label]="'nav.more' | t"
      data-testid="nav-more"
      class="grid h-11 w-11 place-items-center rounded-lg text-stone-400 transition hover:bg-stone-800 hover:text-gold-300"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <circle cx="3" cy="8" r="1.4" /><circle cx="8" cy="8" r="1.4" /><circle cx="13" cy="8" r="1.4" />
      </svg>
    </button>

    @if (open()) {
      <div role="menu" class="absolute end-0 top-11 z-40 w-56 rounded-2xl border border-stone-800 bg-stone-900 p-2 shadow-float">
        <a
          routerLink="/bookmarks" routerLinkActive="text-gold-300" role="menuitem" (click)="open.set(false)"
          class="flex min-h-11 items-center gap-2.5 rounded-xl px-3 text-sm font-medium text-stone-300 transition hover:bg-stone-800 hover:text-stone-100"
        >
          <app-icon name="bookmark" class="h-4 w-4 shrink-0" />
          {{ 'nav.savedTopics' | t }}
        </a>
        <a
          routerLink="/feedback" routerLinkActive="text-gold-300" role="menuitem" (click)="open.set(false)"
          class="flex min-h-11 items-center gap-2.5 rounded-xl px-3 text-sm font-medium text-stone-300 transition hover:bg-stone-800 hover:text-stone-100"
        >
          <app-icon name="message" class="h-4 w-4 shrink-0" />
          {{ 'nav.feedback' | t }}
        </a>
      </div>
    }
  `,
})
export class NavMoreMenuComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly open = signal(false);

  protected onDocumentClick(event: Event): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) this.open.set(false);
  }
}
