import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { IconComponent } from './icon.component';
import { TranslatePipe } from '../core/i18n/translate.pipe';
import { NavOriginDirective } from './nav-origin';

import { LearningFacade } from '../core/services/learning.facade';
import { SidebarStateService } from '../core/services/sidebar-state.service';

// Each tab fills its column, so the whole width of the bar is a target.
const ACTIVE = 'flex flex-1 flex-col items-center justify-center gap-1 rounded-xl text-gold-400';
const IDLE = 'flex flex-1 flex-col items-center justify-center gap-1 rounded-xl text-stone-400 transition hover:text-stone-200';

/** The bottom bar on phones: Home, Topics (opens the sheet), Journey, Dashboard and the final Exam. Saved topics are one tap away on the Dashboard. Shared by both layouts. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-mobile-nav',
  standalone: true,
  imports: [RouterLink, IconComponent, TranslatePipe, NavOriginDirective],
  template: `
    <nav
      class="fixed inset-x-0 bottom-0 z-30 border-t border-stone-800 bg-stone-950/95 backdrop-blur lg:hidden"
      style="padding-bottom: env(safe-area-inset-bottom)"
      [attr.aria-label]="'mobileNav.aria' | t"
    >
      <!-- Fixed height: the lesson layout reserves exactly 4.375rem (plus the safe area) for this bar, so the sticky section bar rests on top of it. -->
      <div class="flex h-[calc(4.375rem-1px)] items-stretch px-1">
        <a routerLink="/" appNavOrigin="/" [class]="cls(isActive('/'))" [attr.aria-current]="isActive('/') ? 'page' : null" [attr.aria-label]="'mobileNav.home' | t">
          <app-icon name="home" class="h-6 w-6" />
          <span class="text-xs font-semibold">{{ 'mobileNav.home' | t }}</span>
        </a>

        <button type="button" (click)="sidebarState.openDrawer()" [class]="cls(sidebarState.drawerOpen())" [attr.aria-label]="'mobileNav.topics' | t"
                [attr.aria-expanded]="sidebarState.drawerOpen()">
          <app-icon name="book" class="h-6 w-6" />
          <span class="text-xs font-semibold">{{ 'mobileNav.topics' | t }}</span>
        </button>

        <a routerLink="/journey" appNavOrigin="/journey" [class]="cls(isActive('/journey'))" [attr.aria-current]="isActive('/journey') ? 'page' : null" [attr.aria-label]="'nav.journey' | t">
          <app-icon name="map" class="h-6 w-6" />
          <span class="text-xs font-semibold">{{ 'nav.journey' | t }}</span>
        </a>

        <a routerLink="/dashboard" appNavOrigin="/dashboard" [class]="cls(isActive('/dashboard'))" [attr.aria-current]="isActive('/dashboard') ? 'page' : null" [attr.aria-label]="'nav.dashboard' | t">
          <app-icon name="grid" class="h-6 w-6" />
          <span class="text-xs font-semibold">{{ 'nav.dashboard' | t }}</span>
        </a>

        <a routerLink="/exam" appNavOrigin="/exam" [class]="cls(isActive('/exam'))" [attr.aria-current]="isActive('/exam') ? 'page' : null" [attr.aria-label]="'mobileNav.exam' | t">
          <app-icon name="award" class="h-6 w-6" />
          <span class="text-xs font-semibold">{{ 'mobileNav.exam' | t }}</span>
        </a>
      </div>
    </nav>
  `,
})
export class MobileNavComponent {
  private readonly facade = inject(LearningFacade);
  protected readonly sidebarState = inject(SidebarStateService);

  protected cls(active: boolean): string {
    return active ? ACTIVE : IDLE;
  }

  /** Reads the router's URL signal, so the highlight follows every navigation. */
  protected isActive(path: string): boolean {
    const url = this.facade.currentUrl().split(/[?#]/)[0];
    return path === '/' ? url === '/' : url === path || url.startsWith(path + '/');
  }
}
