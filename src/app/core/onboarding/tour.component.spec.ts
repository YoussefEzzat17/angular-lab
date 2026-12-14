import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LearningFacade } from '../services/learning.facade';
import { ProfileService } from '../services/profile.service';
import { ProgressService } from '../services/progress.service';
import { TOUR_STEPS, TourComponent } from './tour.component';
import { onboardingEn } from './onboarding.en';

describe('TourComponent', () => {
  let fixture: ComponentFixture<TourComponent>;
  let root: HTMLElement;
  let profile: ProfileService;

  function setup(state: { tourDone?: boolean; url?: string; sections?: number } = {}) {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        { provide: LearningFacade, useValue: { currentUrl: signal(state.url ?? '/learn/binding/intro') } },
        { provide: ProgressService, useValue: { sectionsDoneCount: signal(state.sections ?? 1) } },
      ],
    });
    localStorage.setItem(
      'angular-lab:profile',
      JSON.stringify({ version: 1, name: '', createdAt: new Date().toISOString(), onboardingDone: false, tourDone: !!state.tourDone, placementDone: false, activeDays: [] }),
    );
    fixture = TestBed.createComponent(TourComponent);
    profile = TestBed.inject(ProfileService);
    fixture.detectChanges();
    root = fixture.nativeElement;
  }

  const click = (testId: string) => {
    root.querySelector<HTMLButtonElement>(`[data-testid="${testId}"]`)?.click();
    fixture.detectChanges();
  };
  const text = (testId: string) => root.querySelector(`[data-testid="${testId}"]`)?.textContent?.replace(/\s+/g, ' ').trim();

  afterEach(() => localStorage.clear());

  it('is only offered at first: a small card with Take the tour and No thanks, no steps yet', () => {
    setup();

    expect(root.querySelector('[data-testid="tour"]')).toBeNull();
    expect(text('tour-offer')).toContain(onboardingEn.offerTitle);
    click('tour-start');
    expect(root.querySelector('[data-testid="tour-offer"]')).toBeNull();
    expect(text('tour-progress')).toBe(`Quick tour · 1 of ${TOUR_STEPS.length}`);
  });

  it('waits for the first finished section, and leaves people with plenty of progress alone', () => {
    setup({ sections: 0 });
    expect(root.querySelector('[data-testid="tour-offer"]')).toBeNull();

    TestBed.resetTestingModule();
    setup({ sections: 12 });
    expect(root.querySelector('[data-testid="tour-offer"]')).toBeNull();
  });

  it('is offered only on lesson pages, never over the review or placement buttons', () => {
    setup({ url: '/placement' });

    expect(root.querySelector('[data-testid="tour-offer"]')).toBeNull();
  });

  it('No thanks closes the offer for good', () => {
    setup();
    click('tour-decline');

    expect(profile.tourDone()).toBeTrue();
    expect(root.querySelector('[data-testid="tour-offer"]')).toBeNull();
  });

  it('does not show again once it has been done', () => {
    setup({ tourDone: true });

    expect(root.querySelector('[data-testid="tour"]')).toBeNull();
    expect(root.querySelector('[data-testid="tour-offer"]')).toBeNull();
  });

  it('starts at step 1 and walks forward and back', () => {
    setup();
    click('tour-start');

    expect(text('tour-progress')).toBe(`Quick tour · 1 of ${TOUR_STEPS.length}`);
    expect(root.querySelector('[data-testid="tour-back"]')).toBeNull();

    click('tour-next');
    expect(text('tour-title')).toContain(onboardingEn.step2Title);

    click('tour-back');
    expect(text('tour-title')).toContain(onboardingEn.step1Title);
  });

  it('marks the tour done and closes after the last step', () => {
    setup();
    click('tour-start');

    for (let i = 0; i < TOUR_STEPS.length - 1; i++) {
      click('tour-next');
    }
    expect(text('tour-next')).toBe('Got it');
    click('tour-next');

    expect(profile.tourDone()).toBeTrue();
    expect(root.querySelector('[data-testid="tour"]')).toBeNull();
  });

  it('can be skipped at any step, with the button or Escape', () => {
    setup();
    click('tour-start');
    click('tour-skip');
    expect(profile.tourDone()).toBeTrue();

    TestBed.resetTestingModule();
    setup();
    click('tour-start');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(profile.tourDone()).toBeTrue();
  });
});
