import { ChangeDetectionStrategy, Component, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

import { translator } from '../i18n/translator';
import { LearningFacade } from '../services/learning.facade';
import { ProgressService } from '../services/progress.service';
import { ProfileService } from '../services/profile.service';
import { onboardingEn } from './onboarding.en';

interface TourStep {
  icon: string;
  titleKey: 'step1Title' | 'step2Title' | 'step3Title' | 'step4Title' | 'step5Title';
  bodyKey: 'step1Body' | 'step2Body' | 'step3Body' | 'step4Body' | 'step5Body';
}

/** The tour is offered while the learner has finished this many sections or fewer, so someone with real progress is not greeted as new. */
const OFFER_UNTIL_SECTIONS = 3;

export const TOUR_STEPS: TourStep[] = [
  { icon: '📚', titleKey: 'step1Title', bodyKey: 'step1Body' },
  { icon: '➡️', titleKey: 'step2Title', bodyKey: 'step2Body' },
  { icon: '🧪', titleKey: 'step3Title', bodyKey: 'step3Body' },
  { icon: '✅', titleKey: 'step4Title', bodyKey: 'step4Body' },
  { icon: '🗺️', titleKey: 'step5Title', bodyKey: 'step5Body' },
];

/**
 * A short welcome tour, offered once in a small card after the learner finishes their first section, when they have
 * seen the interface and the tour has something to explain. Never forced: the learner can take it or say no thanks.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tour',
  standalone: true,
  host: { '(document:keydown.escape)': 'skip()' },
  template: `
    @if (visible() && !started()) {
      <div role="region" aria-labelledby="tour-offer-title" data-testid="tour-offer"
           class="fixed inset-x-4 bottom-24 z-40 rounded-2xl border border-gold-500/40 bg-stone-900 p-5 shadow-float sm:start-auto sm:end-6 sm:w-96 lg:bottom-6">
        <h2 id="tour-offer-title" class="text-base font-bold text-stone-100"><span aria-hidden="true">👋 </span>{{ tr('offerTitle') }}</h2>
        <p class="mt-1 text-sm text-stone-400">{{ tr('offerBody') }}</p>
        <div class="mt-4 flex justify-end gap-2">
          <button type="button" data-testid="tour-decline" (click)="skip()" class="min-h-11 rounded-xl px-4 text-sm font-semibold text-stone-400 hover:text-stone-200">{{ tr('offerNo') }}</button>
          <button type="button" data-testid="tour-start" (click)="started.set(true)" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">{{ tr('offerYes') }}</button>
        </div>
      </div>
    }
    @if (visible() && started()) {
      <div
        role="dialog"
        aria-modal="false"
        aria-labelledby="tour-title"
        data-testid="tour"
        class="fixed inset-x-4 bottom-24 z-40 rounded-2xl border border-gold-500/40 bg-stone-900 p-5 shadow-float sm:start-auto sm:end-6 sm:w-96 lg:bottom-6"
      >
        <div class="flex items-center justify-between gap-3">
          <p class="text-xs font-bold uppercase tracking-widest text-gold-400" data-testid="tour-progress">{{ tr('tourProgress', { step: index() + 1, total }) }}</p>
          <button type="button" data-testid="tour-skip" (click)="skip()" class="min-h-11 rounded-lg px-3 text-xs font-semibold text-stone-400 hover:text-stone-200">{{ tr('skipTour') }}</button>
        </div>
        <h2 id="tour-title" class="mt-3 text-lg font-bold text-stone-100" data-testid="tour-title">
          <span aria-hidden="true">{{ step().icon }}</span> {{ tr(step().titleKey) }}
        </h2>
        <p class="mt-2 text-sm text-stone-400" aria-live="polite">{{ tr(step().bodyKey) }}</p>

        <div class="mt-5 flex items-center justify-between gap-3">
          <div class="flex gap-1.5" aria-hidden="true">
            @for (s of steps; track s.titleKey; let i = $index) {
              <span class="h-1.5 w-5 rounded-full" [class]="i === index() ? 'bg-gold-400' : 'bg-stone-700'"></span>
            }
          </div>
          <div class="flex gap-2">
            @if (index() > 0) {
              <button type="button" data-testid="tour-back" (click)="back()" class="min-h-11 rounded-xl border border-stone-700 px-4 text-sm font-semibold text-stone-300 hover:bg-stone-800">{{ tr('back') }}</button>
            }
            <button type="button" data-testid="tour-next" (click)="next()" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">
              {{ isLast() ? tr('gotIt') : tr('next') }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class TourComponent {
  private readonly profile = inject(ProfileService);
  private readonly progress = inject(ProgressService);
  protected readonly tr = translator('onboarding', onboardingEn);

  readonly steps = TOUR_STEPS;
  readonly total = TOUR_STEPS.length;
  readonly index = signal(0);
  /** False while the tour is only offered. */
  readonly started = signal(false);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly url = inject(LearningFacade).currentUrl;

  /**
   * Only in the browser (the HTML written at build time is the same for everyone), and only on a lesson, which is what
   * the tour explains. On pages with their own buttons at the bottom (review, placement) it would sit on top of them.
   * It waits for the first finished section, and the where-to-start card (which is for people with none) comes first.
   */
  readonly visible = computed(() => {
    const done = this.progress.sectionsDoneCount();
    return this.browser && !this.profile.tourDone() && this.url().startsWith('/learn/') && done >= 1 && done <= OFFER_UNTIL_SECTIONS;
  });
  readonly step = computed(() => TOUR_STEPS[this.index()]);
  readonly isLast = computed(() => this.index() === TOUR_STEPS.length - 1);

  next(): void {
    if (this.isLast()) {
      this.profile.finishTour();
    } else {
      this.index.update((i) => i + 1);
    }
  }

  back(): void {
    this.index.update((i) => Math.max(0, i - 1));
  }

  skip(): void {
    if (this.visible()) {
      this.profile.finishTour();
    }
  }
}
