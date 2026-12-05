import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * The brand: `<Angular Lab>` with gold brackets that draw themselves in. One copy, so the navbar and the workspace
 * header show the same logo. The host decides the link and its size; this is only the mark.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-logo-mark',
  standalone: true,
  host: { class: 'inline-flex items-center font-bold', dir: 'ltr' },
  template: `
    <svg width="10" height="18" viewBox="0 0 12 20" fill="none" aria-hidden="true" class="text-gold-400">
      <path d="M10 2L2 10L10 18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"
        stroke-dasharray="24" stroke-dashoffset="24"
        style="animation: draw-bracket 0.5s ease forwards 0.1s"></path>
    </svg>
    <span class="text-gold-400">Angular</span>
    <span class="text-stone-100">&nbsp;Lab</span>
    <svg width="10" height="18" viewBox="0 0 12 20" fill="none" aria-hidden="true" class="text-gold-400">
      <path d="M2 2L10 10L2 18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"
        stroke-dasharray="24" stroke-dashoffset="24"
        style="animation: draw-bracket 0.5s ease forwards 0.3s"></path>
    </svg>
  `,
})
export class LogoMarkComponent {}
