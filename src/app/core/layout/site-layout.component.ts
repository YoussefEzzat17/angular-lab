import { ChangeDetectionStrategy, Component, DOCUMENT, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { translator } from '../i18n/translator';
import { learnEn } from '../../learn/learn.en';
import { SaveProgressBannerComponent } from '../auth/save-progress-banner.component';
import { TopNavbarComponent } from '../../learn/layout/top-navbar.component';
import { LearnFooterComponent } from '../../learn/layout/learn-footer.component';
import { TopicsSheetComponent } from '../../learn/sidebar/topics-sheet.component';
import { MobileNavComponent } from '../../shared/mobile-nav.component';
import { RouteEmergeDirective } from '../../shared/nav-origin';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-site-layout',
  standalone: true,
  imports: [RouterOutlet, SaveProgressBannerComponent, MobileNavComponent, TopNavbarComponent, LearnFooterComponent, TopicsSheetComponent, RouteEmergeDirective],
  template: `
    <!-- The bottom padding sits below the footer so the fixed phone nav never covers it. dvh follows the visible viewport on phones. -->
    <div class="flex min-h-dvh flex-col pb-[calc(4.375rem+env(safe-area-inset-bottom))] lg:pb-0">
      <!-- First Tab stop, as in the learn layout: jump past the header. Focus moves in code because of <base href>. -->
      <a href="#site-main" (click)="skipToContent($event)" data-testid="skip-link"
         class="sr-only rounded-xl bg-gold-solid px-4 py-3 text-sm font-semibold text-white shadow-float focus:not-sr-only focus:fixed focus:start-4 focus:top-2 focus:z-[60]">
        {{ tr('layout.skipToContent') }}
      </a>
      <app-top-navbar />
      <app-save-progress-banner />
      <main appRouteEmerge class="flex-1 focus:outline-none" id="site-main" tabindex="-1">
        <router-outlet />
      </main>
      <app-learn-footer />

      <app-mobile-nav />

      <!-- The phone's topic list is only needed once someone opens it, so it loads after the page is idle. -->
      @defer (on idle) {
        <app-topics-sheet />
      }
    </div>
  `,
})
export class SiteLayoutComponent {
  protected readonly tr = translator('learn', learnEn);
  private readonly document = inject(DOCUMENT);

  skipToContent(event: Event): void {
    event.preventDefault();
    this.document.getElementById('site-main')?.focus();
  }
}
