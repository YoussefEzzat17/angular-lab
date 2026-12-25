import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-flow-diagram',
  template: `
    <div class="flex items-center gap-2 font-mono text-[11px] sm:text-xs">
      <span class="rounded-lg border border-stone-700 bg-stone-950 px-2.5 py-1.5 text-gold-300">{{ from }}</span>
      <span class="relative h-[2px] w-10 flex-1 bg-gradient-to-r from-stone-700 via-gold-500/50 to-stone-700 sm:w-16">
        <!-- Each dot rides a full-width track that moves by transform, so the loop never lays the page out again. -->
        @if (direction !== 'left') {
          <span class="track track-right"><span class="dot"></span></span>
        }
        @if (direction === 'both' || direction === 'left') {
          <span class="track track-left"><span class="dot"></span></span>
        }
      </span>
      <span class="rounded-lg border border-stone-700 bg-stone-950 px-2.5 py-1.5 text-gold-300">{{ to }}</span>
    </div>
  `,
  styles: [`
    .track { position: absolute; inset: 0; pointer-events: none; }
    .dot {
      position: absolute;
      top: 50%;
      left: 0;
      width: 6px;
      height: 6px;
      margin-left: -3px;
      border-radius: 9999px;
      background: #dbb877;
      box-shadow: 0 0 6px 2px rgba(201, 162, 99, 0.7);
      transform: translateY(-50%);
    }
    .track-right { animation: app-flow-right 1.8s var(--ease-in-out) infinite; }
    .track-left { animation: app-flow-left 1.8s var(--ease-in-out) infinite; }
    @keyframes app-flow-right {
      0% { transform: translateX(0%); opacity: 0; }
      15% { opacity: 1; }
      85% { opacity: 1; }
      100% { transform: translateX(100%); opacity: 0; }
    }
    @keyframes app-flow-left {
      0% { transform: translateX(100%); opacity: 0; }
      15% { opacity: 1; }
      85% { opacity: 1; }
      100% { transform: translateX(0%); opacity: 0; }
    }
  `],
})
export class FlowDiagramComponent {
  @Input() from = '';
  @Input() to = '';
  @Input() direction: 'right' | 'left' | 'both' = 'right';
}
