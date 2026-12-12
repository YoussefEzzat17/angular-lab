import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { LearningFacade } from '../../core/services/learning.facade';
import { SearchPaletteService } from '../../core/services/search-palette.service';
import { ThemeService } from '../../core/services/theme.service';
import { AccountMenuComponent } from '../../core/auth/account-menu.component';
import { IconComponent } from '../../shared/icon.component';
import { LogoMarkComponent } from '../../shared/logo-mark.component';
import { NavOriginDirective } from '../../shared/nav-origin';
import { LanguageService } from '../../core/i18n/language.service';
import { hasArabicTwin, twinPath } from '../../core/i18n/arabic-routes';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-top-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, IconComponent, AccountMenuComponent, TranslatePipe, NavOriginDirective, LogoMarkComponent],
  // The host must not be a box of its own: a sticky header can only stick inside its parent, and the host is exactly as tall as the header.
  host: { class: 'contents' },
  template: `
    <header class="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b border-stone-800 bg-stone-950/95 px-4 backdrop-blur sm:px-6">

      <!-- Left: logo -->
      <div class="flex shrink-0 items-center gap-2">
        <a routerLink="/" [attr.aria-label]="'nav.homeAria' | t" dir="ltr" class="flex min-h-11 items-center font-bold">
          <app-logo-mark class="text-base sm:text-lg" />
        </a>
      </div>

      <!-- The places people go every day, and the final exam. Saved topics and feedback sit in the More menu. -->
      <nav class="hidden items-center gap-1 lg:flex" [attr.aria-label]="'nav.primaryAria' | t">
        <a routerLink="/journey" appNavOrigin="/journey" routerLinkActive="bg-gold-500/10 text-gold-300"
           class="flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-medium text-stone-400 transition hover:bg-stone-800 hover:text-stone-200"
           [attr.aria-label]="'nav.journey' | t">
          <app-icon name="map" class="h-4 w-4 shrink-0" />
          {{ 'nav.journey' | t }}
        </a>
        <a routerLink="/workspace" routerLinkActive="bg-gold-500/10 text-gold-300"
           class="flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-medium text-stone-400 transition hover:bg-stone-800 hover:text-stone-200"
           [attr.aria-label]="'nav.workspace' | t">
          <app-icon name="code" class="h-4 w-4 shrink-0" />
          {{ 'nav.workspace' | t }}
        </a>
        <a routerLink="/dashboard" appNavOrigin="/dashboard" routerLinkActive="bg-gold-500/10 text-gold-300"
           class="flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-medium text-stone-400 transition hover:bg-stone-800 hover:text-stone-200"
           [attr.aria-label]="'nav.dashboard' | t">
          <app-icon name="gauge" class="h-4 w-4 shrink-0" />
          {{ 'nav.dashboard' | t }}
        </a>
        <!-- The one highlighted link: the final exam is the goal of the course, so it should be easy to find from anywhere. -->
        <a routerLink="/exam" appNavOrigin="/exam" routerLinkActive="bg-gold-500/25"
           class="nav-exam flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border border-gold-400/60 bg-gold-500/10 px-3 text-sm font-semibold text-gold-300 transition hover:bg-gold-500/20"
           [attr.aria-label]="'nav.exam' | t">
          <app-icon name="award" class="h-4 w-4 shrink-0" />
          {{ 'nav.exam' | t }}
        </a>
      </nav>

      <!-- Right section: search, one Continue button that also shows progress, then the small controls -->
      <div class="flex min-w-0 flex-1 items-center justify-end gap-2">

        <!-- Search button -->
        <button
          type="button"
          (click)="searchPalette.toggle()"
          class="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-stone-800 bg-stone-900 px-3 text-sm text-stone-500 transition hover:border-stone-700 hover:bg-stone-800 hover:text-stone-300 lg:max-w-[16rem]"
          [attr.aria-label]="'nav.searchAria' | t"
        >
          <app-icon name="search" class="h-4 w-4 shrink-0" />
          <span class="truncate sm:hidden">{{ 'nav.search' | t }}</span>
          <span class="hidden truncate sm:inline">{{ 'nav.searchTopics' | t }}</span>
          <kbd class="ms-auto hidden shrink-0 rounded border border-stone-700 px-1.5 py-0.5 text-[10px] xl:inline">⌘K</kbd>
        </button>

        <!-- Continue, with the count and a thin bar along its foot (desktop only) -->
        <a
          [routerLink]="facade.continueTarget()"
          [title]="'nav.progressTitle' | t: { percent: facade.percent(), done: facade.completedCount(), total: facade.totalCount }"
          class="relative hidden shrink-0 items-center gap-2 overflow-hidden whitespace-nowrap rounded-lg bg-gold-500/15 px-3 py-2 text-xs font-semibold text-gold-300 transition hover:bg-gold-500/25 lg:flex"
        >
          {{ (facade.completedCount() === 0 ? 'nav.start' : 'nav.continue') | t }}
          <bdi dir="ltr" class="border-s border-gold-500/30 ps-2 tabular-nums">{{ facade.completedCount() }}/{{ facade.totalCount }}</bdi>
          <span aria-hidden="true" class="absolute inset-x-0 bottom-0 h-0.5 bg-gold-500/20">
            <span class="block h-full w-full origin-left [transform:scaleX(0)] bg-gold-400 transition-transform duration-500 ease-out rtl:origin-right" [style.transform]="'scaleX(' + facade.percent() / 100 + ')'"></span>
          </span>
        </a>

        <!-- Saved topics (desktop; the phone has it in the bottom bar). Feedback lives in the footer. -->
        <a routerLink="/bookmarks" appNavOrigin="/bookmarks" routerLinkActive="bg-gold-500/10 text-gold-300"
           [attr.aria-label]="'nav.savedTopics' | t" [attr.title]="'nav.savedTopics' | t"
           class="hidden h-11 w-11 shrink-0 place-items-center rounded-lg text-stone-400 transition hover:bg-stone-800 hover:text-gold-300 lg:grid">
          <app-icon name="bookmark" class="h-[18px] w-[18px]" />
        </a>

        <!-- Settings, grouped: language (names the other language in its own script, so it is a plain button and not a
             toggle with aria-pressed; on a phone only the globe shows, the name stays for screen readers) and theme. -->
        <div class="flex shrink-0 items-center rounded-xl border border-stone-800 bg-stone-900 p-0.5">
          <button
            type="button"
            data-testid="language-switch"
            (click)="switchLanguage()"
            class="flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-[10px] px-2.5 text-xs sm:min-w-[5.75rem] font-semibold text-stone-300 transition hover:bg-stone-800 hover:text-gold-300"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" class="shrink-0">
              <circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
            </svg>
            <span class="hidden sm:inline" [attr.lang]="language.lang() === 'ar' ? 'en' : 'ar'">{{ 'lang.switchTo' | t }}</span>
            <span class="sr-only">{{ 'lang.switchHint' | t }}</span>
          </button>
          <button type="button" (click)="theme.toggle()"
            [attr.aria-label]="(theme.theme() === 'dark' ? 'nav.toLight' : 'nav.toDark') | t"
            class="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] text-stone-400 transition hover:bg-stone-800 hover:text-gold-300">
            <app-icon [name]="theme.theme() === 'dark' ? 'moon' : 'sun'" class="h-4 w-4" />
          </button>
        </div>

        <!-- Account, always the last thing in the row. Its slot has a fixed width so nothing before it shifts when the
             account loads ("Sign in" or the avatar). -->
        <app-account-menu />
      </div>
    </header>
  `,
})
export class TopNavbarComponent {
  readonly facade = inject(LearningFacade);
  readonly theme = inject(ThemeService);
  readonly language = inject(LanguageService);
  readonly searchPalette = inject(SearchPaletteService);
  private readonly router = inject(Router);

  /**
   * A public page moves to its twin in the other language (/learn/x ↔ /ar/learn/x), so the address always matches the
   * text and can be shared. Other pages have one address and only switch the text.
   */
  async switchLanguage(): Promise<void> {
    const next = this.language.lang() === 'ar' ? 'en' : 'ar';
    const [path, rest = ''] = this.router.url.split(/(?=[?#])/);
    await this.language.use(next);
    if (hasArabicTwin(path)) await this.router.navigateByUrl(twinPath(path, next) + rest, { replaceUrl: true });
  }
}
