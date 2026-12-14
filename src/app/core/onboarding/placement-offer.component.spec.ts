import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { LearningFacade } from '../services/learning.facade';
import { ProfileService } from '../services/profile.service';
import { ProgressService } from '../services/progress.service';
import { PlacementOfferComponent } from './placement-offer.component';

describe('PlacementOfferComponent', () => {
  let fixture: ComponentFixture<PlacementOfferComponent>;
  let root: HTMLElement;
  let profile: ProfileService;

  function setup(state: { placementDone?: boolean; url?: string; sections?: number } = {}) {
    localStorage.clear();
    localStorage.setItem(
      'angular-lab:profile',
      JSON.stringify({ version: 1, name: '', createdAt: new Date().toISOString(), onboardingDone: false, tourDone: false, placementDone: !!state.placementDone, activeDays: [] }),
    );
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: LearningFacade, useValue: { currentUrl: signal(state.url ?? '/learn/binding/intro') } },
        { provide: ProgressService, useValue: { sectionsDoneCount: signal(state.sections ?? 0) } },
      ],
    });
    fixture = TestBed.createComponent(PlacementOfferComponent);
    profile = TestBed.inject(ProfileService);
    fixture.detectChanges();
    root = fixture.nativeElement;
  }

  const offer = () => root.querySelector('[data-testid="placement-offer"]');

  afterEach(() => localStorage.clear());

  it('offers the where-to-start questions to a newcomer on a lesson, with a way in and a way out', () => {
    setup();

    expect(offer()).not.toBeNull();
    expect(root.querySelector('[data-testid="placement-offer-start"]')!.getAttribute('href')).toBe('/placement');
  });

  it('stays away from anyone with a finished section, from other pages, and once it has been used', () => {
    setup({ sections: 1 });
    expect(offer()).toBeNull();

    TestBed.resetTestingModule();
    setup({ url: '/dashboard' });
    expect(offer()).toBeNull();

    TestBed.resetTestingModule();
    setup({ placementDone: true });
    expect(offer()).toBeNull();
  });

  it('No thanks closes it for good', () => {
    setup();
    root.querySelector<HTMLButtonElement>('[data-testid="placement-offer-decline"]')!.click();
    fixture.detectChanges();

    expect(profile.placementDone()).toBeTrue();
    expect(offer()).toBeNull();
  });

  it('counts the offer as used when the learner takes it, so it is not shown again on the way back', () => {
    setup();
    root.querySelector<HTMLAnchorElement>('[data-testid="placement-offer-start"]')!.click();

    expect(profile.placementDone()).toBeTrue();
  });
});
