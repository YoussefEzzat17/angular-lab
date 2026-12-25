import { ChangeDetectionStrategy, Component, ElementRef, inject, model, signal, viewChild } from '@angular/core';

import { EASE_OUT } from '../shared/motion';

/** The cord hangs this far below the shade (in SVG units) and can be pulled this much further. */
const CORD_LENGTH = 104;
const MAX_PULL = 56;
/** Pulled at least this far, the lamp switches. A tap that hardly moves also switches it. */
const PULL_TO_SWITCH = 22;
const TAP_SLOP = 5;
const VIEW_WIDTH = 240;

/**
 * A brass table lamp you switch by pulling its cord. Drag the cord down (pointer, touch or pen), tap it, or focus it and
 * press Enter or Space. `lit` is two-way bound, so the page around it can light up with it.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-lamp',
  styles: `
    :host { display: block; }
    svg { display: block; width: 100%; height: auto; overflow: visible; }

    .beam, .shade-glow, .rim-lit, .bulb { opacity: 0; transition: opacity 0.5s var(--ease-out); }
    .lit .beam { opacity: 1; }
    .lit .shade-glow { opacity: 1; }
    .lit .rim-lit { opacity: 1; }
    .lit .bulb { opacity: 1; }

    .cord-line { transform-origin: 156px 170px; transition: transform 0.32s var(--ease-out); }
    .handle { transition: transform 0.32s var(--ease-out); cursor: grab; touch-action: none; outline: none; }
    .dragging .cord-line, .dragging .handle { transition: none; cursor: grabbing; }
    .handle-bead { fill: rgb(var(--gold-300)); transition: fill 0.3s var(--ease-out); }
    .handle:hover .handle-bead, .handle:focus-visible .handle-bead { fill: rgb(var(--gold-200)); }
    .handle:focus-visible .focus-ring { opacity: 1; }
    .focus-ring { opacity: 0; fill: none; stroke: rgb(var(--gold-400)); stroke-width: 2; }

    .hint-nudge { animation: nudge 1.6s var(--ease-in-out) 1.2s 2; }
    @keyframes nudge {
      0%, 100% { transform: translateY(0); }
      40% { transform: translateY(9px); }
      70% { transform: translateY(2px); }
    }
    @media (prefers-reduced-motion: reduce) {
      /* The light still fades on and off (that is the feedback); only the cord stops moving. */
      .cord-line, .handle { transition: none; }
      .hint-nudge { animation: none; }
    }
  `,
  template: `
    <svg
      viewBox="0 0 240 440"
      role="img"
      aria-label="A brass table lamp with a pull cord"
      [class.lit]="lit()"
      [class.dragging]="dragging()"
    >
      <defs>
        <linearGradient id="lamp-shade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style="stop-color: rgb(var(--gold-solid-hover))" />
          <stop offset="0.45" style="stop-color: rgb(var(--gold-solid))" />
          <stop offset="1" style="stop-color: rgb(var(--stone-800))" />
        </linearGradient>
        <linearGradient id="lamp-glow" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" style="stop-color: rgb(var(--gold-300)); stop-opacity: 0.55" />
          <stop offset="1" style="stop-color: rgb(var(--gold-300)); stop-opacity: 0" />
        </linearGradient>
        <linearGradient id="lamp-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style="stop-color: rgb(var(--gold-300)); stop-opacity: 0.42" />
          <stop offset="1" style="stop-color: rgb(var(--gold-300)); stop-opacity: 0" />
        </linearGradient>
        <linearGradient id="lamp-metal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style="stop-color: rgb(var(--stone-700))" />
          <stop offset="0.5" style="stop-color: rgb(var(--gold-solid))" />
          <stop offset="1" style="stop-color: rgb(var(--stone-800))" />
        </linearGradient>
        <radialGradient id="lamp-bulb" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" style="stop-color: rgb(var(--gold-200)); stop-opacity: 0.95" />
          <stop offset="1" style="stop-color: rgb(var(--gold-300)); stop-opacity: 0" />
        </radialGradient>
      </defs>

      <polygon class="beam" points="36,172 204,172 270,440 -30,440" fill="url(#lamp-beam)" />

      <rect x="111" y="176" width="18" height="178" fill="url(#lamp-metal)" />
      <ellipse cx="120" cy="364" rx="58" ry="13" style="fill: rgb(var(--stone-800))" />
      <path d="M62 354 h116 a0 0 0 0 1 0 0 v10 a58 13 0 0 1 -116 0 z" fill="url(#lamp-metal)" />
      <ellipse cx="120" cy="354" rx="58" ry="13" style="fill: rgb(var(--gold-solid-hover))" />

      <path d="M72 40 H168 L206 168 H34 Z" fill="url(#lamp-shade)" stroke="rgb(var(--gold-solid-hover))" stroke-width="3" stroke-linejoin="round" />
      <path class="shade-glow" d="M72 40 H168 L206 168 H34 Z" fill="url(#lamp-glow)" />
      <ellipse cx="120" cy="168" rx="86" ry="14" style="fill: rgb(var(--stone-800))" />
      <ellipse class="rim-lit" cx="120" cy="168" rx="86" ry="14" style="fill: rgb(var(--gold-200))" />
      <ellipse class="bulb" cx="120" cy="171" rx="52" ry="22" fill="url(#lamp-bulb)" />

      <g [class.hint-nudge]="!lit() && !touched()">
        <line
          class="cord-line"
          x1="156" y1="170" x2="156" [attr.y2]="170 + cordLength"
          stroke="rgb(var(--gold-300))" stroke-width="2.5" stroke-linecap="round"
          [style.transform]="'scaleY(' + cordScale() + ')'"
        />
        <g #tugGroup>
          <g
            class="handle"
            [style.transform]="'translateY(' + cordPull() + 'px)'"
            tabindex="0"
            role="switch"
            [attr.aria-checked]="lit()"
            aria-label="Lamp light"
            (pointerdown)="onDown($event)"
            (pointermove)="onMove($event)"
            (pointerup)="onUp($event)"
            (pointercancel)="onCancel($event)"
            (keydown.enter)="toggle(); $event.preventDefault()"
            (keydown.space)="toggle(); $event.preventDefault()"
          >
            <!-- The invisible circle is the touch target: about 44px across even on a small phone. -->
            <circle cx="156" [attr.cy]="170 + cordLength + 8" r="44" fill="transparent" />
            <circle class="focus-ring" cx="156" [attr.cy]="170 + cordLength + 8" r="16" />
            <ellipse class="handle-bead" cx="156" [attr.cy]="170 + cordLength + 8" rx="6" ry="9" />
          </g>
        </g>
      </g>
    </svg>
  `,
})
export class LampComponent {
  readonly lit = model(false);

  protected readonly cordLength = CORD_LENGTH;
  protected readonly dragging = signal(false);
  protected readonly cordPull = signal(0);
  private readonly tugGroup = viewChild.required<ElementRef<SVGGElement>>('tugGroup');
  /** True once the visitor has tried the cord, so the "pull me" nudge stops. */
  protected readonly touched = signal(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private startY = 0;
  private moved = 0;

  protected cordScale(): number {
    return (CORD_LENGTH + this.cordPull()) / CORD_LENGTH;
  }

  toggle(): void {
    this.touched.set(true);
    this.lit.update((on) => !on);
    this.tug();
  }

  /** The cord jumps down and springs back. Web Animations, so a second pull restarts it instead of being lost. */
  private tug(): void {
    const group = this.tugGroup().nativeElement;
    if (!group.animate || group.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    group.getAnimations().forEach((animation) => animation.cancel());
    group.animate(
      [
        { transform: 'translateY(0)' },
        { transform: 'translateY(14px)', offset: 0.3 },
        { transform: 'translateY(-3px)', offset: 0.6 },
        { transform: 'translateY(0)' },
      ],
      { duration: 500, easing: EASE_OUT },
    );
  }

  protected onDown(event: PointerEvent): void {
    try {
      (event.currentTarget as Element).setPointerCapture(event.pointerId);
    } catch {
      // A pointer that is already gone cannot be captured; the drag still works while it stays over the cord.
    }
    this.startY = event.clientY;
    this.moved = 0;
    this.dragging.set(true);
  }

  protected onMove(event: PointerEvent): void {
    if (!this.dragging()) return;
    const dy = event.clientY - this.startY;
    this.moved = Math.max(this.moved, Math.abs(dy));
    this.cordPull.set(Math.min(MAX_PULL, Math.max(0, dy * this.unitsPerPixel())));
  }

  protected onUp(event: PointerEvent): void {
    if (!this.dragging()) return;
    const pulled = this.cordPull();
    this.release(event);
    if (pulled >= PULL_TO_SWITCH || this.moved <= TAP_SLOP) this.toggle();
  }

  protected onCancel(event: PointerEvent): void {
    this.release(event);
  }

  private release(event: PointerEvent): void {
    const target = event.currentTarget as Element;
    if (target.hasPointerCapture(event.pointerId)) target.releasePointerCapture(event.pointerId);
    this.dragging.set(false);
    this.cordPull.set(0);
  }

  /** The SVG scales with its box, so a pixel on screen is a different number of SVG units at each width. */
  private unitsPerPixel(): number {
    const width = this.host.nativeElement.getBoundingClientRect().width;
    return width > 0 ? VIEW_WIDTH / width : 1;
  }
}
