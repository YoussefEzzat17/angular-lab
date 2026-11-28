import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, effect, HostListener, inject, OnDestroy, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';

import { GROUPED_TOPICS, TOPICS } from '../data/topics';
import { ProgressService } from '../services/progress.service';
import { SearchPaletteService } from '../services/search-palette.service';
import { IconComponent } from '../../shared/icon.component';
import { ThemeService } from '../services/theme.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-navbar',
  // The host must not be a box of its own: a sticky header can only stick inside its parent, and the host is exactly as tall as the header.
  host: { class: 'contents' },
  imports: [IconComponent, RouterLink, RouterLinkActive],
  template: `
    <header class="sticky top-0 z-40 border-b border-stone-800 bg-stone-950/95 pt-[env(safe-area-inset-top)] backdrop-blur">
      <nav class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-[72px] sm:px-6">
        <a routerLink="/" class="shrink-0 text-lg font-bold tracking-tight text-gold-400 sm:text-xl" (click)="closeAll()">
          Angular <span class="text-stone-100">Lab</span>
        </a>

        <div class="hidden items-center gap-1 text-sm font-medium text-stone-300 lg:flex">
          <a
            routerLink="/"
            routerLinkActive="text-gold-400"
            [routerLinkActiveOptions]="{ exact: true }"
            class="rounded-lg px-3 py-2 transition hover:text-gold-400"
          >
            Home
          </a>

          <a
            routerLink="/dashboard"
            routerLinkActive="text-gold-400"
            class="rounded-lg px-3 py-2 transition hover:text-gold-400"
          >
            Dashboard
          </a>

          <div class="relative">
            <button
              type="button"
              class="flex items-center gap-1 rounded-lg px-3 py-2 transition hover:text-gold-400"
              [class.text-gold-400]="topicsOpen() || isTopicActive()"
              (click)="toggleTopics($event)"
            >
              Topics
              <app-icon name="chevron-down" class="h-4 w-4 transition" [class.rotate-180]="topicsOpen()" />
            </button>

            @if (topicsOpen()) {
              <div
                class="absolute left-1/2 top-full mt-2 w-[900px] max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-2xl border border-stone-800 bg-stone-900 p-3 shadow-float"
                (click)="$event.stopPropagation()"
              >
                <div class="grid grid-cols-3 gap-x-2 gap-y-3">
                  @for (group of groups; track group.id) {
                    <div class="min-w-0">
                      <p class="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-gold-400">{{ group.title }}</p>
                      @for (topic of group.topics; track topic.path) {
                        <a
                          [routerLink]="topic.path"
                          routerLinkActive="bg-gold-500/10 text-gold-300"
                          class="flex items-center gap-2.5 rounded-xl px-3 py-2 transition hover:bg-stone-800"
                          (click)="closeAll()"
                        >
                          <span class="text-base">{{ topic.icon }}</span>
                          <span class="flex min-w-0 items-center gap-1.5">
                            <span class="truncate font-semibold text-stone-100">{{ topic.title }}</span>
                            @if (progress.isCompleted(topic.legacyPath)) {
                              <span class="shrink-0 text-xs text-emerald-400">✓</span>
                            }
                          </span>
                        </a>
                      }
                    </div>
                  }
                </div>
              </div>
            }
          </div>

          <a
            routerLink="/feedback"
            routerLinkActive="text-gold-400"
            class="rounded-lg px-3 py-2 transition hover:text-gold-400"
          >
            Feedback
          </a>

          <button
            type="button"
            (click)="searchPalette.toggle()"
            class="ml-2 flex items-center gap-2 rounded-lg border border-stone-800 px-3 py-2 text-stone-400 transition hover:border-stone-700 hover:text-gold-300"
          >
            <app-icon name="search" class="h-4 w-4" />
            <kbd class="rounded border border-stone-700 px-1.5 py-0.5 text-[10px] text-stone-500">⌘K</kbd>
          </button>
          <button
            type="button"
            (click)="theme.toggle()"
            class="flex h-11 w-11 items-center justify-center rounded-lg border border-stone-800 text-stone-400 transition hover:border-stone-700 hover:text-gold-300"
            [attr.aria-label]="theme.theme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
          >
            <app-icon [name]="theme.theme() === 'dark' ? 'moon' : 'sun'" class="h-4 w-4" />
          </button>
        </div>

        <div class="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            (click)="searchPalette.toggle()"
            class="grid h-11 w-11 place-items-center rounded-xl text-stone-300 transition hover:bg-stone-800"
            aria-label="Search topics"
          >
            <app-icon name="search" class="h-5 w-5" />
          </button>
          <button
            type="button"
            (click)="theme.toggle()"
            class="grid h-11 w-11 place-items-center rounded-xl text-stone-300 transition hover:bg-stone-800"
            [attr.aria-label]="theme.theme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
          >
            <app-icon [name]="theme.theme() === 'dark' ? 'moon' : 'sun'" class="h-5 w-5" />
          </button>
          <button
            type="button"
            class="grid h-11 w-11 place-items-center rounded-xl text-stone-100 transition hover:bg-stone-800"
            [attr.aria-expanded]="menuOpen()"
            aria-controls="mobile-nav"
            [attr.aria-label]="menuOpen() ? 'Close menu' : 'Open menu'"
            (click)="toggleMenu()"
          >
            <app-icon [name]="menuOpen() ? 'close' : 'menu'" class="h-6 w-6" />
          </button>
        </div>
      </nav>

      @if (menuOpen()) {
        <button
          type="button"
          class="fixed inset-0 top-[calc(4rem+env(safe-area-inset-top))] z-30 bg-stone-950/70 sm:top-[calc(4.5rem+env(safe-area-inset-top))]"
          aria-label="Close menu"
          (click)="closeMenu()"
        ></button>
        <div
          id="mobile-nav"
          class="absolute inset-x-0 top-full z-40 max-h-[calc(100vh-4rem)] overflow-y-auto border-b border-stone-800 bg-stone-950 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2 shadow-float lg:hidden"
        >
          <div class="mx-auto flex max-w-6xl flex-col gap-1 pb-3 text-base font-medium text-stone-200">
            <a
              routerLink="/"
              routerLinkActive="bg-gold-500/15 text-gold-300"
              [routerLinkActiveOptions]="{ exact: true }"
              class="flex min-h-11 items-center rounded-xl px-3 py-2 hover:bg-stone-800"
              (click)="closeMenu()"
            >
              Home
            </a>

            <p class="mt-3 px-3 text-xs font-bold uppercase tracking-wider text-gold-400">Topics</p>
            @for (group of groups; track group.id) {
              <p class="mt-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-stone-500">{{ group.title }}</p>
              @for (topic of group.topics; track topic.path) {
                <a
                  [routerLink]="topic.path"
                  routerLinkActive="bg-gold-500/15 text-gold-300"
                  class="flex min-h-11 items-center justify-between gap-2 rounded-xl px-3 py-2 hover:bg-stone-800"
                  (click)="closeMenu()"
                >
                  <span class="flex items-center gap-2">
                    <span>{{ topic.icon }}</span>
                    {{ topic.title }}
                  </span>
                  @if (progress.isCompleted(topic.legacyPath)) {
                    <span class="text-xs text-emerald-400">✓</span>
                  }
                </a>
              }
            }

            <a
              routerLink="/feedback"
              routerLinkActive="bg-gold-500/15 text-gold-300"
              class="mt-3 flex min-h-11 items-center rounded-xl border-t border-stone-800 px-3 py-2 pt-5 hover:bg-stone-800"
              (click)="closeMenu()"
            >
              Feedback
            </a>
          </div>
        </div>
      }
    </header>
  `,
})
export class NavbarComponent implements OnDestroy {
  private readonly document = inject(DOCUMENT);
  readonly progress = inject(ProgressService);
  readonly searchPalette = inject(SearchPaletteService);
  readonly theme = inject(ThemeService);
  readonly menuOpen = signal(false);
  readonly topicsOpen = signal(false);

  readonly topics = TOPICS;
  readonly groups = GROUPED_TOPICS;

  private readonly router = inject(Router);

  constructor() {
    const destroyRef = inject(DestroyRef);
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(destroyRef),
      )
      .subscribe(() => this.closeAll());

    effect(() => {
      this.document.body.style.overflow = this.menuOpen() ? 'hidden' : '';
    });
  }

  isTopicActive(): boolean {
    return this.router.url.split('?')[0].startsWith('/learn/');
  }

  toggleTopics(event: Event): void {
    event.stopPropagation();
    this.topicsOpen.update((open) => !open);
  }

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  closeAll(): void {
    this.menuOpen.set(false);
    this.topicsOpen.set(false);
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.topicsOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeAll();
  }

  @HostListener('window:resize')
  onResize(): void {
    if (window.innerWidth >= 1024) {
      this.closeMenu();
    }
  }

  ngOnDestroy(): void {
    this.document.body.style.overflow = '';
  }
}
