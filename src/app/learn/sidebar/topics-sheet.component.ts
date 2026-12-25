import { ChangeDetectionStrategy, Component, DestroyRef, effect, HostListener, inject, signal, untracked } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { A11yModule } from '@angular/cdk/a11y';
import { filter } from 'rxjs';
import { SidebarStateService } from '../../core/services/sidebar-state.service';
import { IconComponent } from '../../shared/icon.component';
import { CourseSidebarComponent } from './course-sidebar.component';
import { translator } from '../../core/i18n/translator';
import { learnEn } from '../learn.en';

/** Pull-down distance (px) that dismisses the sheet, or a short but quick flick (speed over the last moment). */
const DISMISS_DISTANCE = 100;
const FLICK_DISTANCE = 20;
const FLICK_SPEED = 0.11; // px per ms
/** The flick speed is measured over this last part of the gesture, so a slow start does not hide a quick release. */
const FLICK_WINDOW_MS = 100;

/** Applied to <html> and <body> while the sheet is open, below the lg breakpoint where the sheet exists. */
const SCROLL_LOCK = 'max-lg:overflow-hidden';

/** How long the sheet slides away after closing, before it leaves the DOM. Keep in sync with the CSS below. */
const CLOSE_MS = 320;

/**
 * The phone's "Course Topics" bottom sheet. One component, used by every layout, so the topics list looks and
 * behaves the same wherever it is opened from. It closes on Escape, on a tap outside, and on every navigation.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-topics-sheet',
  imports: [A11yModule, CourseSidebarComponent, IconComponent],
  template: `
    @if (sidebarState.drawerOpen() || closing()) {
      <div class="sheet-scrim fixed inset-0 z-40 touch-none bg-black/65 lg:hidden" [class.sheet-scrim-fade]="!dragging()" [class.sheet-in]="!closing()"
           [class.pointer-events-none]="closing()" data-motion-safe
           [style.opacity]="scrimOpacity()" (click)="sidebarState.closeDrawer()" aria-hidden="true"></div>
      <div
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="tr('sidebar.sheetAria')"
        cdkTrapFocus
        [cdkTrapFocusAutoCapture]="true"
        class="sheet-panel fixed inset-x-0 bottom-0 z-50 flex max-h-[80dvh] flex-col rounded-t-3xl border border-gold-400 bg-stone-900 shadow-[0_-10px_32px_rgb(var(--gold-400)/0.22)] lg:hidden"
        [class.sheet-in]="!closing() && !grabbed()"
        [class.sheet-settle]="!dragging()"
        data-motion-safe
        [class.pointer-events-none]="closing()"
        [style.transform]="closing() ? 'translateY(100%)' : dragY() ? 'translateY(' + dragY() + 'px)' : null"
        style="padding-bottom: env(safe-area-inset-bottom)"
      >
        <!-- Drag zone: the grip and the title bar. Pulling it down dismisses the sheet; the list below keeps its own scroll.
             Escape and the close button remain for keyboard and screen-reader users. -->
        <div
          class="shrink-0 cursor-grab touch-none select-none"
          (pointerdown)="onDragStart($event)"
          (pointermove)="onDragMove($event)"
          (pointerup)="onDragEnd($event)"
          (pointercancel)="onDragCancel()"
        >
        <!-- A brass grip marks this as a sheet lifted above the page -->
        <div aria-hidden="true" class="mx-auto h-1 w-9 rounded-full bg-gold-400 mt-3"></div>
        <div class="flex items-center justify-between border-b border-stone-800 px-4 py-3">
          <p class="font-bold text-stone-100">{{ tr('sidebar.sheetTitle') }}</p>
          <button
            type="button"
            (click)="sidebarState.closeDrawer()"
            class="-me-2 grid h-11 w-11 place-items-center rounded-xl text-stone-400 transition hover:bg-stone-800 hover:text-stone-100"
            [attr.aria-label]="tr('sidebar.closeSheet')"
          ><app-icon name="close" class="h-5 w-5" /></button>
        </div>
        </div>
        <div class="flex min-h-0 flex-1 flex-col">
          <app-course-sidebar variant="drawer" class="flex min-h-0 w-full flex-1 flex-col" />
        </div>
      </div>
    }
  `,
  styles: `
    @keyframes sheet-slide-in { from { transform: translateY(100%); } }
    @keyframes sheet-fade-in { from { opacity: 0; } }
    .sheet-panel { will-change: transform; }
    .sheet-panel.sheet-in { animation: sheet-slide-in 360ms var(--ease-drawer); }
    .sheet-scrim.sheet-in { animation: sheet-fade-in 260ms var(--ease-out); }
    .sheet-panel.sheet-settle { transition: transform 320ms var(--ease-drawer); }
    .sheet-scrim-fade { transition: opacity 320ms var(--ease-out); }
    /* Reduced motion: the sheet does not slide, but it and the scrim still fade, so the change is seen. */
    @media (prefers-reduced-motion: reduce) {
      .sheet-panel.sheet-in { animation: sheet-fade-in 200ms var(--ease-out); }
      .sheet-panel.sheet-settle { transition: none; }
    }
  `,
})
export class TopicsSheetComponent {
  protected readonly sidebarState = inject(SidebarStateService);
  protected readonly tr = translator('learn', learnEn);
  protected readonly dragY = signal(0);
  protected readonly dragging = signal(false);
  /** True while the sheet slides away after closing; it stays mounted until the slide is done. */
  protected readonly closing = signal(false);
  /** Grabbed since it opened: the entrance gives way to the finger instead of fighting it. */
  protected readonly grabbed = signal(false);
  private samples: { y: number; t: number }[] = [];
  private closeTimer: ReturnType<typeof setTimeout> | undefined;
  private wasOpen = false;
  private startY = 0;

  private readonly document = inject(DOCUMENT);

  constructor() {
    // The page behind must not scroll while the sheet is open, or a swipe in the list can scroll the site instead.
    // html is the scroller here (styles.css sets overflow-x on it), so both it and body are locked.
    effect((onCleanup) => {
      if (!this.sidebarState.drawerOpen()) return;
      const targets = [this.document.documentElement, this.document.body];
      targets.forEach((el) => el.classList.add(SCROLL_LOCK));
      onCleanup(() => targets.forEach((el) => el.classList.remove(SCROLL_LOCK)));
    });

    effect(() => {
      const open = this.sidebarState.drawerOpen();
      untracked(() => {
        clearTimeout(this.closeTimer);
        if (open) {
          this.closing.set(false);
          this.grabbed.set(false);
        }
        else if (this.wasOpen) {
          this.closing.set(true);
          this.closeTimer = setTimeout(() => this.closing.set(false), CLOSE_MS);
        }
        this.wasOpen = open;
      });
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(this.closeTimer));

    inject(Router).events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd), takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(() => this.sidebarState.closeDrawer());
  }

  protected scrimOpacity(): number {
    return this.closing() ? 0 : 1 - Math.min(Math.max(this.dragY(), 0) / 300, 0.6);
  }

  protected onDragStart(event: PointerEvent): void {
    if ((event.target as HTMLElement).closest('button')) return; // the close button keeps its own click
    this.startY = event.clientY;
    this.samples = [{ y: event.clientY, t: event.timeStamp }];
    this.grabbed.set(true);
    this.dragging.set(true);
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }

  protected onDragMove(event: PointerEvent): void {
    if (!this.dragging()) return;
    const delta = event.clientY - this.startY;
    // Down follows the finger 1:1. Up is past the sheet's resting place, so it gives a little and resists more and more.
    this.dragY.set(delta >= 0 ? delta : -Math.sqrt(-delta) * 2);
    this.samples.push({ y: event.clientY, t: event.timeStamp });
    while (this.samples.length > 2 && event.timeStamp - this.samples[0].t > FLICK_WINDOW_MS) this.samples.shift();
  }

  protected onDragEnd(event: PointerEvent): void {
    if (!this.dragging()) return;
    const distance = event.clientY - this.startY;
    // No movement in the last moment means the finger had stopped: the release itself is not a flick.
    const from = this.samples.find((s) => event.timeStamp - s.t <= FLICK_WINDOW_MS) ?? this.samples.at(-1);
    const speed = from ? (event.clientY - from.y) / Math.max(1, event.timeStamp - from.t) : 0;
    this.onDragCancel();
    if (distance > DISMISS_DISTANCE || (distance > FLICK_DISTANCE && speed > FLICK_SPEED)) this.sidebarState.closeDrawer();
  }

  protected onDragCancel(): void {
    this.dragging.set(false);
    this.dragY.set(0);
    this.samples = [];
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.sidebarState.drawerOpen()) this.sidebarState.closeDrawer();
  }
}
