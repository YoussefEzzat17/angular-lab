import { provideHttpClient, withXhr } from '@angular/common/http';
import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, TitleStrategy, withComponentInputBinding } from '@angular/router';

import { routes } from './app.routes';
import { AccountService } from './core/auth/account.service';
import { ProgressSyncService } from './core/auth/progress-sync.service';
import { AppTitleStrategy } from './core/services/app-title-strategy';
import { WorkspaceSyncService } from './workspace/workspace-sync.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    // Same-origin /api calls carry the session cookie, and HttpClient echoes the XSRF-TOKEN cookie back as X-XSRF-TOKEN.
    provideHttpClient(withXhr()),
    // Not awaited: a sleeping free-tier server must never keep the app from opening. Guests see the app straight away.
    provideAppInitializer(() => {
      inject(ProgressSyncService);
      inject(WorkspaceSyncService);
      void inject(AccountService).restore();
    }),
    provideRouter(routes, withComponentInputBinding()),
    { provide: TitleStrategy, useClass: AppTitleStrategy },
  ]
};
