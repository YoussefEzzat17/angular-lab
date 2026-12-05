import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, PLATFORM_ID, computed, inject, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map, pairwise, startWith } from 'rxjs';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { SidebarStateService } from '../../core/services/sidebar-state.service';
import { ProfileService } from '../../core/services/profile.service';
import { OnboardingDialogComponent } from '../../core/onboarding/onboarding-dialog.component';
import { SaveProgressBannerComponent } from '../../core/auth/save-progress-banner.component';
import { TourComponent } from '../../core/onboarding/tour.component';
import { MobileNavComponent } from '../../shared/mobile-nav.component';
import { CourseSidebarComponent } from '../sidebar/course-sidebar.component';
import { TopicsSheetComponent } from '../sidebar/topics-sheet.component';
import { LearningFacade } from '../../core/services/learning.facade';
import { ProgressService } from '../../core/services/progress.service';
import { TOPICS } from '../../core/data/topics';
import type { TopicId } from '../../core/models/learning.models';
import { IconComponent } from '../../shared/icon.component';
import { GROUP_ICONS } from '../../shared/learning-icons';
import { DataTextPipe } from '../../core/i18n/data-text.pipe';
import { translator } from '../../core/i18n/translator';
import { learnEn } from '../learn.en';
import { TopNavbarComponent } from './top-navbar.component';
import { LearnFooterComponent } from './learn-footer.component';
import { RouteEmergeDirective } from '../../shared/nav-origin';

/**
 * The page a URL belongs to, for deciding when to scroll back to the top. Sections of one lesson share a page:
 * the lesson player scrolls to each section itself, so moving between them must not reset the scroll.
 */
export function scrollPageKey(url: string): string {
  const path = url.split(/[?#]/)[0];
  const lesson = /^(\/learn\/[^/]+)(\/|$)/.exec(path);
  return lesson ? lesson[1] : path;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-learn-layout',
  standalone: true,
  imports: [RouterOutlet, SaveProgressBannerComponent, CourseSidebarComponent, TopicsSheetComponent, IconComponent, OnboardingDialogComponent, TourComponent, MobileNavComponent, TopNavbarComponent, LearnFooterComponent, DataTextPipe, RouteEmergeDirective],
  template: `
    @if (showOnboarding()) {
      <app-onboarding-dialog (closed)="onOnboardingClosed()" />
    }

    <app-tour />

    <!-- relative: the sr-only labels deep in the scrolling column are absolutely positioned. Without a positioned ancestor
         their box belongs to the page, escapes this overflow clip and makes the whole document scrollable past the app. -->
    <div class="relative flex h-dvh flex-col overflow-hidden">
      <!-- First Tab stop: jump past the header and sidebar. A plain #fragment would resolve against <base href>, so focus moves in code. -->
      <a href="#learn-main" (click)="skipToContent($event)" data-testid="skip-link"
         class="sr-only rounded-xl bg-gold-solid px-4 py-3 text-sm font-semibold text-white shadow-float focus:not-sr-only focus:fixed focus:start-4 focus:top-2 focus:z-[60]">
        {{ tr('layout.skipToContent') }}
      </a>

      <!-- Top navbar — full width, always visible -->
      <app-top-navbar />

      <!-- Body row: sidebar + content -->
      <div class="flex flex-1 overflow-hidden">

      <!-- Desktop sidebar -->
      <aside
        class="hidden h-full lg:flex lg:flex-col lg:border-e lg:border-stone-800 lg:bg-stone-950 lg:transition-[width] lg:duration-300 lg:ease-out"
        [style.width]="sidebarState.collapsed() ? '72px' : '280px'"
        [style.overflow]="sidebarState.collapsed() ? 'visible' : 'hidden'"
      >
        @if (!sidebarState.collapsed()) {
          <app-course-sidebar class="flex h-full w-[280px] flex-col" />
        } @else {
          <!-- Rail mode: one entry per curriculum group (icon in a ring that fills with the group's sections, topics done
               beneath). Hover or focus names it; a click opens the sidebar on that group. -->
          <nav [attr.aria-label]="tr('layout.railAria')" class="flex h-full flex-col items-center gap-2 py-3">
            <button
              type="button"
              (click)="sidebarState.toggleCollapsed()"
              [attr.aria-label]="tr('layout.expand')"
              class="group relative grid h-11 w-11 shrink-0 place-items-center rounded-xl text-stone-400 transition hover:bg-stone-800 hover:text-gold-300"
            >
              <app-icon name="chevron-right" class="h-4 w-4 rtl:-scale-x-100" />
              <span aria-hidden="true" class="pointer-events-none absolute start-full top-1/2 z-50 ms-3 hidden -translate-y-1/2 whitespace-nowrap rounded-lg bg-stone-800 px-3 py-2 text-xs font-semibold text-stone-100 shadow-float group-hover:block group-focus-visible:block">
                {{ tr('layout.expand') }}
              </span>
            </button>

            <div class="h-px w-10 shrink-0 bg-stone-800" aria-hidden="true"></div>

            <ul class="flex flex-col items-center gap-1.5">
              @for (group of facade.groups(); track group.id) {
                <li>
                  <button
                    type="button"
                    (click)="openGroup(group.id)"
                    [attr.aria-label]="tr('layout.groupAria', { group: (group.title | data: 'groups' : group.id), done: group.completedCount, count: group.topics.length })"
                    [attr.aria-current]="currentGroup() === group.id ? 'true' : null"
                    class="group relative flex w-14 flex-col items-center gap-1 rounded-xl pb-1.5 pt-2 transition"
                    [class]="currentGroup() === group.id ? 'bg-gold-500/15 text-gold-300' : 'text-stone-400 hover:bg-stone-800 hover:text-stone-100'"
                  >
                    <span class="relative grid h-10 w-10 place-items-center" aria-hidden="true">
                      <svg class="absolute inset-0 h-10 w-10 -rotate-90" viewBox="0 0 40 40">
                        <circle cx="20" cy="20" [attr.r]="ringRadius" fill="none" stroke="rgb(var(--stone-800))" stroke-width="2.5" />
                        @if (groupSections(group.id).done > 0) {
                          <circle cx="20" cy="20" [attr.r]="ringRadius" fill="none" stroke-width="2.5" stroke-linecap="round"
                                  [attr.stroke]="group.completedCount === group.topics.length ? 'rgb(var(--status-emerald))' : 'rgb(var(--gold-400))'"
                                  [attr.stroke-dasharray]="ringCircumference"
                                  [attr.stroke-dashoffset]="ringCircumference * (1 - groupSections(group.id).done / groupSections(group.id).total)" />
                        }
                      </svg>
                      <app-icon [name]="groupIcons[group.id]" class="h-[18px] w-[18px] text-gold-400" />
                    </span>
                    <span class="text-[11px] font-semibold tabular-nums" aria-hidden="true"><bdi dir="ltr">{{ group.completedCount }}/{{ group.topics.length }}</bdi></span>
                    <span aria-hidden="true" class="pointer-events-none absolute start-full top-1/2 z-50 ms-3 hidden -translate-y-1/2 whitespace-nowrap rounded-lg bg-stone-800 px-3 py-2 text-start shadow-float group-hover:block group-focus-visible:block">
                      <span class="block text-xs font-semibold text-stone-100">{{ group.title | data: 'groups' : group.id }}</span>
                      <span class="mt-0.5 block text-[11px] text-stone-400">
                        {{ tr('layout.groupTip', { done: group.completedCount, count: group.topics.length, sectionsDone: groupSections(group.id).done, sections: groupSections(group.id).total }) }}
                      </span>
                    </span>
                  </button>
                </li>
              }
            </ul>
          </nav>
        }
      </aside>

      <!-- Main content column -->
      <!-- Below lg this bottom padding clears the fixed phone nav: it ends the scroll after the footer, and the lesson's sticky
           section bar (bottom-0, measured inside this padding) rests right on top of the nav. -->
      <div #scroller class="flex min-w-0 flex-1 flex-col overflow-y-auto pb-[calc(4.375rem+env(safe-area-inset-bottom))] lg:pb-0">

        <app-save-progress-banner />

        <!-- Router outlet -->
        <main appRouteEmerge class="flex-1 focus:outline-none" id="learn-main" tabindex="-1">
          <router-outlet />
        </main>

        <app-learn-footer />

        <app-mobile-nav />
      </div>

      </div>

      <app-topics-sheet />
    </div>
  `,
})
export class LearnLayoutComponent {
  readonly sidebarState = inject(SidebarStateService);
  private readonly profile = inject(ProfileService);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  /** Only in the browser: the HTML written at build time is the same for everyone, and nobody has met this learner yet. */
  readonly showOnboarding = computed(() => this.browser && !this.profile.onboardingDone());
  protected readonly facade = inject(LearningFacade);
  protected readonly groupIcons = GROUP_ICONS;
  protected readonly tr = translator('learn', learnEn);
  private readonly progress = inject(ProgressService);
  private readonly document = inject(DOCUMENT);
  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');

  constructor() {
    // The page scrolls inside this column, not the window, so the router's own scroll restoration never sees it.
    inject(Router).events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        map((e) => scrollPageKey(e.urlAfterRedirects)),
        startWith(null),
        pairwise(),
        filter(([from, to]) => from !== null && from !== to),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe(() => this.scroller().nativeElement.scrollTo({ top: 0 }));
  }

  protected readonly ringRadius = 17;
  protected readonly ringCircumference = 2 * Math.PI * 17;

  /** The group of the topic on screen, highlighted in the rail. Reads the router's URL signal. */
  protected readonly currentGroup = computed(() => {
    const path = this.facade.currentUrl().split(/[?#]/)[0];
    return TOPICS.find((t) => path === t.path || path.startsWith(`${t.path}/`))?.group ?? null;
  });

  protected groupSections(groupId: string): { done: number; total: number } {
    const topics = TOPICS.filter((t) => t.group === groupId);
    return {
      done: topics.reduce((sum, t) => sum + t.sections.filter((s) => this.progress.isSectionDone(t.id as TopicId, s.id)).length, 0),
      total: topics.reduce((sum, t) => sum + t.sections.length, 0),
    };
  }

  /** Expands the sidebar with this group open, so the click lands on its topics. */
  protected openGroup(groupId: string): void {
    if (!this.sidebarState.expandedGroups().has(groupId)) this.sidebarState.toggleGroup(groupId);
    this.sidebarState.toggleCollapsed();
  }

  onOnboardingClosed(): void {}

  skipToContent(event: Event): void {
    event.preventDefault();
    this.document.getElementById('learn-main')?.focus();
  }
}
