import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Directive, ElementRef, EmbeddedViewRef, OnDestroy, PLATFORM_ID, TemplateRef, ViewContainerRef, inject, input } from '@angular/core';

import { DURATION, EASE_OUT } from './motion';

let nextId = 0;

/** Space between the element and the tip, and between the tip and the edge of the screen. */
const GAP = 10;
const EDGE = 8;

/**
 * A rich tooltip: `<span [appTooltip]="tip" tabindex="0">…</span>` with `<ng-template #tip>…</ng-template>`.
 * Opens on hover, on keyboard focus and on a tap, closes on leave, blur, Escape or scroll. It is drawn on the page body,
 * so a scrolling row (like the lesson tabs) cannot clip it, and it flips above when there is no room below.
 */
@Directive({
  selector: '[appTooltip]',
  standalone: true,
  host: {
    '(mouseenter)': 'open()',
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

  open(): void {
    if (!this.browser || this.panel) return;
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
    panel.animate?.(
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
    const panel = this.panel;
    if (!panel) return;
    this.panel = null;
    this.anchor.removeAttribute('aria-describedby');
    this.document.removeEventListener('scroll', this.onScroll, { capture: true });
    const view = this.view;
    this.view = null;
    const remove = () => {
      panel.remove();
      view?.destroy();
    };
    const fade = panel.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: DURATION.tooltipOut, easing: EASE_OUT });
    if (fade) fade.finished.then(remove, remove);
    else remove();
  }

  /** On a touch screen there is no hover: a tap opens the tip and a second tap closes it. */
  protected onTap(event: PointerEvent): void {
    if (event.pointerType !== 'touch') return;
    if (this.panel) this.close();
    else this.open();
  }

  ngOnDestroy(): void {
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
