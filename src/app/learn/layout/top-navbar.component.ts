import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { LearningFacade } from '../../core/services/learning.facade';
import { SearchPaletteService } from '../../core/services/search-palette.service';
import { ThemeService } from '../../core/services/theme.service';
import { AccountMenuComponent } from '../../core/auth/account-menu.component';
import { IconComponent } from '../../shared/icon.component';
import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-top-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, IconComponent, AccountMenuComponent, TranslatePipe],
  // The host must not be a box of its own: a sticky header can only stick inside its parent, and the host is exactly as tall as the header.
  host: { class: 'contents' },
  template: `
    <header class="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b border-stone-800 bg-stone-950/95 px-4 backdrop-blur sm:px-6">

      <!-- Left: logo -->
      <div class="flex shrink-0 items-center gap-2">
        <a routerLink="/" [attr.aria-label]="'nav.homeAria' | t" dir="ltr" class="flex min-h-11 items-center font-bold">
          <svg width="10" height="18" viewBox="0 0 12 20" fill="none" aria-hidden="true" class="text-gold-400">
            <path d="M10 2L2 10L10 18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"
              stroke-dasharray="24" stroke-dashoffset="24"
              style="animation: draw-bracket 0.5s ease forwards 0.1s"></path>
          </svg>
          <span class="text-base text-gold-400 sm:text-lg">Angular</span>
          <span class="text-base text-stone-100 sm:text-lg">&nbsp;Lab</span>
          <svg width="10" height="18" viewBox="0 0 12 20" fill="none" aria-hidden="true" class="text-gold-400">
            <path d="M2 2L10 10L2 18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"
              stroke-dasharray="24" stroke-dashoffset="24"
              style="animation: draw-bracket 0.5s ease forwards 0.3s"></path>
          </svg>
        </a>
      </div>

      <!-- Right section: progress + continue + search + journey + dashboard + saved + feedback + theme + avatar + language -->
      <div class="flex min-w-0 flex-1 items-center justify-end gap-2 xl:gap-3">

        <!-- Progress pill (desktop only) -->
        <div
          class="hidden shrink-0 items-center gap-2.5 rounded-xl border border-stone-800 bg-stone-900 px-3 py-1.5 xl:flex"
          [title]="'nav.progressTitle' | t: { percent: facade.percent(), done: facade.completedCount(), total: facade.totalCount }"
        >
          <!-- Mini inline bar -->
          <div class="h-1.5 w-20 overflow-hidden rounded-full bg-stone-700">
            <div class="h-full rounded-full bg-gold-500 transition-all duration-500"
                 [style.width.%]="facade.percent()"></div>
          </div>
          <span class="text-xs font-semibold text-gold-300">
            <bdi dir="ltr"> {{ facade.completedCount() }}<span class="text-stone-500">/{{ facade.totalCount }}</span></bdi>
            <span class="ms-1 font-normal text-stone-400">{{ 'nav.topicsUnit' | t: { count: facade.totalCount } }}</span>
          </span>
        </div>

        <!-- Continue button (desktop only) -->
        <a
          [routerLink]="facade.continueTarget()"
          class="hidden shrink-0 whitespace-nowrap rounded-lg bg-gold-500/15 px-3 py-1.5 text-xs font-semibold text-gold-300 transition hover:bg-gold-500/25 lg:block"
        >
          {{ (facade.completedCount() === 0 ? 'nav.start' : 'nav.continue') | t }}
        </a>

        <!-- Divider (desktop only) -->
        <div class="hidden h-5 w-px shrink-0 bg-stone-800 lg:block"></div>

        <!-- Search button -->
        <button
          type="button"
          (click)="searchPalette.toggle()"
          class="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-stone-800 bg-stone-900 px-3 text-sm text-stone-500 transition hover:border-stone-700 hover:bg-stone-800 hover:text-stone-300 lg:max-w-md"
          [attr.aria-label]="'nav.searchAria' | t"
        >
          <app-icon name="search" class="h-4 w-4 shrink-0" />
          <span class="truncate sm:hidden">{{ 'nav.search' | t }}</span>
          <span class="hidden truncate sm:inline">{{ 'nav.searchTopics' | t }}</span>
          <kbd class="ms-auto hidden shrink-0 rounded border border-stone-700 px-1.5 py-0.5 text-[10px] sm:inline lg:hidden 2xl:inline">⌘K</kbd>
        </button>

        <!-- Journey (lg+ only) -->
        <a routerLink="/journey" routerLinkActive="text-gold-300 bg-gold-500/10"
           class="hidden min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-medium text-stone-400 transition hover:bg-stone-800 hover:text-stone-200 lg:flex"
           [attr.aria-label]="'nav.journey' | t">
          <app-icon name="map" class="h-4 w-4 shrink-0" />
          {{ 'nav.journey' | t }}
        </a>

        <!-- Dashboard (lg+ only) -->
        <a routerLink="/dashboard" routerLinkActive="text-gold-300 bg-gold-500/10"
           class="hidden min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-medium text-stone-400 transition hover:bg-stone-800 hover:text-stone-200 lg:flex"
           [attr.aria-label]="'nav.dashboard' | t">
          <app-icon name="gauge" class="h-4 w-4 shrink-0" />
          {{ 'nav.dashboard' | t }}
        </a>

        <!-- Workspace (lg+ only) -->
        <a routerLink="/workspace" routerLinkActive="text-gold-300 bg-gold-500/10"
           class="hidden min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-medium text-stone-400 transition hover:bg-stone-800 hover:text-stone-200 lg:flex"
           [attr.aria-label]="'nav.workspace' | t">
          <app-icon name="code" class="h-4 w-4 shrink-0" />
          {{ 'nav.workspace' | t }}
        </a>

        <!-- Saved Topics (lg+ only) -->
        <a routerLink="/bookmarks" routerLinkActive="text-gold-300 bg-gold-500/10"
           class="hidden min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-medium text-stone-400 transition hover:bg-stone-800 hover:text-stone-200 lg:flex"
           [attr.aria-label]="'nav.savedTopics' | t">
          <app-icon name="bookmark" class="h-4 w-4 shrink-0" />
          {{ 'nav.savedTopics' | t }}
        </a>

        <!-- Feedback -->
        <a routerLink="/feedback" routerLinkActive="text-gold-300"
           class="hidden min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-medium text-stone-400 transition hover:bg-stone-800 hover:text-stone-200 sm:flex">
          <app-icon name="message" class="h-4 w-4 shrink-0" />
          {{ 'nav.feedback' | t }}
        </a>

        <!-- Theme toggle -->
        <button type="button" (click)="theme.toggle()"
          [attr.aria-label]="(theme.theme() === 'dark' ? 'nav.toLight' : 'nav.toDark') | t"
          class="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-stone-400 transition hover:bg-stone-800 hover:text-gold-300">
          <app-icon [name]="theme.theme() === 'dark' ? 'moon' : 'sun'" class="h-4 w-4" />
        </button>

        <!-- Account: "Sign in" for guests, avatar menu when signed in -->
        <app-account-menu />

        <!-- Language: names the other language in its own script. The label changes with the language, so this is a
             plain button, not a toggle with aria-pressed. Keep it last and fixed-width: the account corner widens after
             load, and anything before it shifts. -->
        <button
          type="button"
          data-testid="language-switch"
          (click)="language.toggle()"
          class="grid h-11 w-16 shrink-0 place-items-center rounded-lg text-xs font-semibold text-stone-400 transition hover:bg-stone-800 hover:text-gold-300"
        >
          <span [attr.lang]="language.lang() === 'ar' ? 'en' : 'ar'">{{ 'lang.switchTo' | t }}</span>
          <span class="sr-only">{{ 'lang.switchHint' | t }}</span>
        </button>
      </div>
    </header>
  `,
})
export class TopNavbarComponent {
  readonly facade = inject(LearningFacade);
  readonly theme = inject(ThemeService);
  readonly language = inject(LanguageService);
  readonly searchPalette = inject(SearchPaletteService);
}
