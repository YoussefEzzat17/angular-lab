import { provideHttpClient, withXhr } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { ApplicationConfig, ErrorHandler, Injector, PLATFORM_ID, afterNextRender, inject, provideAppInitializer, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { NavigationError, provideRouter, TitleStrategy, withComponentInputBinding, withNavigationErrorHandler } from '@angular/router';

import { routes } from './app.routes';
import { AccountService } from './core/auth/account.service';
import { ProgressMilestone, ProgressService } from './core/services/progress.service';
import { ProgressSyncService } from './core/auth/progress-sync.service';
import { LanguageService } from './core/i18n/language.service';
import { AppTitleStrategy } from './core/services/app-title-strategy';
import { WorkspaceSyncService } from './workspace/workspace-sync.service';
import { RevealVisit } from './shared/reveal-visit';
import { ReportingErrorHandler } from './core/errors/reporting-error-handler';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Errors still reach the console, and a few per page also reach /api/errors for the admin page.
    { provide: ErrorHandler, useClass: ReportingErrorHandler },
    provideZonelessChangeDetection(),
    // Same-origin /api calls carry the session cookie, and HttpClient echoes the XSRF-TOKEN cookie back as X-XSRF-TOKEN.
    provideHttpClient(withXhr()),
    // Not awaited: a sleeping free-tier server must never keep the app from opening. Guests see the app straight away.
    provideAppInitializer(() => {
      // Prerendering runs this on a server at build time, where nobody is signed in and there is no session to look up.
      if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
      // Created before hydration, so it can still see that the first page came from the build, and hears every navigation.
      inject(RevealVisit);
      inject(ProgressSyncService);
      // Analytics listens from the first moment, but its code loads in its own chunk; it gets what happened meanwhile.
      const progress = inject(ProgressService);
      const early: ProgressMilestone[] = [];
      const holding = progress.milestones.subscribe((m) => early.push(m));
      const injector = inject(Injector);
      void import('./core/analytics/analytics.service').then(
        ({ AnalyticsService }) => {
          holding.unsubscribe();
          injector.get(AnalyticsService).start(early);
        },
        () => holding.unsubscribe(),
      );
      inject(WorkspaceSyncService);
      void inject(AccountService).restore();
      const language = inject(LanguageService);
      afterNextRender(() => void language.restore());
    }),
    provideRouter(routes, withComponentInputBinding(), withNavigationErrorHandler(reloadOnStaleChunk)),
    // Picks up the HTML the build wrote for the public pages instead of drawing them again.
    provideClientHydration(),
    { provide: TitleStrategy, useClass: AppTitleStrategy },
  ]
};

const RELOADED_KEY = 'angular-lab:reloaded-for';

/**
 * A tab opened before a deploy asks for page chunks that no longer exist, and the link does nothing. Loading the page
 * fresh picks up the new build. Once per address, so a chunk that is really missing cannot cause a reload loop.
 */
export function reloadOnStaleChunk(error: NavigationError): void {
  const message = String((error.error as { message?: unknown } | null)?.message ?? error.error);
  if (!/dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk/i.test(message)) return;
  if (typeof location === 'undefined') return;
  try {
    if (sessionStorage.getItem(RELOADED_KEY) === error.url) return;
    sessionStorage.setItem(RELOADED_KEY, error.url);
  } catch {
    // Storage blocked: reload anyway. Each further reload needs another click, so it cannot loop on its own.
  }
  location.assign(error.url);
}
