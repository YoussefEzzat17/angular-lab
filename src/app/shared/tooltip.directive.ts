import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Directive, ElementRef, EmbeddedViewRef, OnDestroy, PLATFORM_ID, TemplateRef, ViewContainerRef, inject, input } from '@angular/core';

import { DURATION, EASE_OUT } from './motion';

let nextId = 0;

/** Space between the element and the tip, and between the tip and the edge of the screen. */
const GAP = 10;
const EDGE = 8;
/** Hovering waits this long before a tip opens, so moving the pointer across the page does not flash tips. */
const OPEN_DELAY_MS = 300;
/** Right after one tip closed, the next opens at once and without animation: the learner is reading tip to tip. */
const WARM_MS = 400;
let lastClosedAt = -Infinity;

/**
 * A rich tooltip: `<span [appTooltip]="tip" tabindex="0">…</span>` with `<ng-template #tip>…</ng-template>`.
 * Opens on hover, on keyboard focus and on a tap, closes on leave, blur, Escape or scroll. It is drawn on the page body,
 * so a scrolling row (like the lesson tabs) cannot clip it, and it flips above when there is no room below.
 */
@Directive({
  selector: '[appTooltip]',
  host: {
    '(mouseenter)': 'hover()',
    '(mouseleave)': 'close()',
    '(focusin)': 'open()',
    '(focusout)': 'close()',
    '(pointerup)': 'onTap($event)',
    '(keydown.escape)': 'close()',
  },
})
export class TooltipDirective implements OnDestroy {
  readonly appTooltip = input.required<TemplateRef<unknown>>();

  private readonly id = `tooltip-${++nextId}`;
  private panel: HTMLElement | null = null;
  private view: EmbeddedViewRef<unknown> | null = null;
  private readonly anchor = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly containers = inject(ViewContainerRef);
  private readonly document = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly onScroll = () => this.close();
  private openTimer: ReturnType<typeof setTimeout> | undefined;
  /** The panel that is fading out, kept so coming back to the element brings it back instead of drawing a second one. */
  private leaving: { panel: HTMLElement; view: EmbeddedViewRef<unknown> | null; fade: Animation } | null = null;

  /** The pointer arrived: open after a short wait, or at once when the learner just left another tip. */
  protected hover(): void {
    clearTimeout(this.openTimer);
    if (performance.now() - lastClosedAt < WARM_MS) this.open(false);
    else this.openTimer = setTimeout(() => this.open(), OPEN_DELAY_MS);
  }

  open(animate = true): void {
    clearTimeout(this.openTimer);
    if (!this.browser || this.panel) return;
    if (this.leaving) {
      // Still fading out: cancel the fade and keep the same panel, at full opacity, where it is.
      const { panel, view, fade } = this.leaving;
      this.leaving = null;
      fade.cancel();
      this.panel = panel;
      this.view = view;
      this.anchor.setAttribute('aria-describedby', this.id);
      this.document.addEventListener('scroll', this.onScroll, { capture: true, passive: true });
      return;
    }
    this.view = this.containers.createEmbeddedView(this.appTooltip());
    this.view.detectChanges();

    const panel = this.document.createElement('div');
    panel.id = this.id;
    panel.setAttribute('role', 'tooltip');
    panel.className = 'tip-panel';
    const arrow = this.document.createElement('span');
    arrow.className = 'tip-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    panel.append(arrow, ...this.view.rootNodes);
    this.document.body.appendChild(panel);
    this.panel = panel;
    this.anchor.setAttribute('aria-describedby', this.id);
    this.place(panel, arrow);

    const still = this.document.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (animate) panel.animate?.(
      still
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            { opacity: 0, transform: `perspective(600px) rotateX(${panel.dataset['side'] === 'above' ? 16 : -16}deg) translateY(${panel.dataset['side'] === 'above' ? 6 : -6}px) scale(0.96)` },
            { opacity: 1, transform: 'none' },
          ],
      { duration: DURATION.tooltip, easing: EASE_OUT },
    );
    this.document.addEventListener('scroll', this.onScroll, { capture: true, passive: true });
  }

  close(): void {
    clearTimeout(this.openTimer);
    const panel = this.panel;
    if (!panel) return;
    this.panel = null;
    lastClosedAt = performance.now();
    this.anchor.removeAttribute('aria-describedby');
    this.document.removeEventListener('scroll', this.onScroll, { capture: true });
    const view = this.view;
    this.view = null;
    const remove = () => {
      if (this.leaving?.panel === panel) this.leaving = null;
      panel.remove();
      view?.destroy();
    };
    const fade = panel.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: DURATION.tooltipOut, easing: EASE_OUT });
    if (!fade) return remove();
    this.leaving = { panel, view, fade };
    // A cancelled fade (the pointer came back) rejects: the panel is in use again, so it stays.
    fade.finished.then(remove, () => undefined);
  }

  /** On a touch screen there is no hover: a tap opens the tip and a second tap closes it. */
  protected onTap(event: PointerEvent): void {
    if (event.pointerType !== 'touch') return;
    if (this.panel) this.close();
    else this.open();
  }

  ngOnDestroy(): void {
    clearTimeout(this.openTimer);
    this.leaving?.panel.remove();
    this.leaving?.view?.destroy();
    this.panel?.remove();
    this.view?.destroy();
    this.document.removeEventListener('scroll', this.onScroll, { capture: true });
  }

  /** Centred under the element, kept on screen, and above it when there is no room below. */
  private place(panel: HTMLElement, arrow: HTMLElement): void {
    const view = this.document.defaultView!;
    const box = this.anchor.getBoundingClientRect();
    const { width, height } = panel.getBoundingClientRect();
    const centre = box.left + box.width / 2;
    const left = Math.min(Math.max(centre - width / 2, EDGE), view.innerWidth - width - EDGE);
    const above = box.bottom + GAP + height > view.innerHeight - EDGE && box.top - GAP - height > EDGE;
    panel.dataset['side'] = above ? 'above' : 'below';
    panel.style.left = `${left}px`;
    panel.style.top = `${above ? box.top - GAP - height : box.bottom + GAP}px`;
    const arrowX = Math.min(Math.max(centre - left, 16), width - 16);
    arrow.style.left = `${arrowX}px`;
    // It grows from its arrow, the point that touches the element, even when the screen edge pushed it sideways.
    panel.style.transformOrigin = `${arrowX}px ${above ? '100%' : '0'}`;
  }
}
