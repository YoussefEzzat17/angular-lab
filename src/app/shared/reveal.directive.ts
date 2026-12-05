import { DestroyRef, Directive, ElementRef, OnInit, booleanAttribute, inject, input } from '@angular/core';

import { RevealDirection, RevealService, RevealVariant } from './reveal.service';

/**
 * The site's one entrance reveal. The element starts hidden and rises in when it comes into view: in full the first
 * time a page is opened in a visit, with a short rise when the learner comes back. Elements that come into view together are staggered in document order.
 *
 *   <div appReveal>…</div>                        rise
 *   <a appReveal="tilt" revealSheen>…</a>         a card that tilts up, then a light sweep
 *   <span class="block overflow-hidden"><span appReveal="line" class="block">Title</span></span>
 *   <div appReveal="slide" [revealDirection]="'forward'">…</div>
 *
 * Nothing happens on the server, with reduced motion, or on the first page of a visit when the build wrote it as HTML.
 */
@Directive({ selector: '[appReveal]', standalone: true })
export class RevealDirective implements OnInit {
  readonly appReveal = input<RevealVariant | ''>('');
  /** Milliseconds before this element's batch starts, so a title can lead its cards. */
  readonly revealDelay = input(0);
  /** Milliseconds between elements that come into view together. */
  readonly revealStagger = input(80);
  readonly revealDirection = input<RevealDirection>(null);
  readonly revealSheen = input(false, { transform: booleanAttribute });
  /** Seconds the spring takes to settle. */
  readonly revealDuration = input(0.65);

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly reveal = inject(RevealService);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    // Runs during the first change detection, before the browser paints, so the element never shows and then hides.
    const forget = this.reveal.observe(this.element, {
      variant: this.appReveal() || 'rise',
      delay: this.revealDelay(),
      stagger: this.revealStagger(),
      direction: this.revealDirection(),
      sheen: this.revealSheen(),
      duration: this.revealDuration(),
    });
    this.destroyRef.onDestroy(forget);
  }
}
