import { Injectable, computed, inject, signal } from '@angular/core';
import { CLOCK, GRACE_WINDOW, addDays, dayKey, streakInfo } from './clock';
import { readStored, writeStored } from './safe-storage';
import type { ProfileData } from '../models/learning.models';

const PROFILE_KEY = 'angular-lab:profile';

function makeDefaultProfile(): ProfileData {
  return {
    version: 1, name: '', createdAt: new Date().toISOString(),
    onboardingDone: false, tourDone: false, placementDone: false, activeDays: [],
  };
}

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly clock = inject(CLOCK);
  private readonly profile = signal<ProfileData>({
    ...makeDefaultProfile(),
    ...readStored<Partial<ProfileData>>(PROFILE_KEY, {}),
  });

  readonly name = computed(() => this.profile().name);
  readonly initials = computed(() => {
    const n = this.profile().name.trim();
    if (!n) return '';
    return n.split(/\s+/).map((w) => w[0].toUpperCase()).slice(0, 2).join('');
  });
  readonly onboardingDone = computed(() => this.profile().onboardingDone);
  readonly tourDone = computed(() => this.profile().tourDone);
  readonly placementDone = computed(() => this.profile().placementDone);
  private readonly streakRun = computed(() => streakInfo(this.profile().activeDays, dayKey(this.clock.now())));
  readonly streak = computed(() => this.streakRun().days);
  /** True while the current streak leans on a missed day forgiven in the last week. */
  readonly graceUsed = computed(() => {
    const last = this.streakRun().bridged[0];
    return !!last && last > addDays(dayKey(this.clock.now()), -GRACE_WINDOW);
  });
  readonly activeDays = computed(() => this.profile().activeDays);

  setName(name: string): void { this.update((p) => ({ ...p, name: name.trim() })); }
  /** Used on sign-out so the next person on this browser does not see someone else's name or streak. */
  clearIdentity(): void { this.update((p) => ({ ...p, name: '', activeDays: [] })); }
  /** The account's days after a merge, joined with this browser's (a union never loses a day). */
  adoptActiveDays(days: readonly string[]): void {
    const all = [...new Set([...this.profile().activeDays, ...days])].sort().slice(-400);
    if (all.join() !== this.profile().activeDays.join()) this.update((p) => ({ ...p, activeDays: all }));
  }
  finishOnboarding(): void { this.update((p) => ({ ...p, onboardingDone: true })); }
  finishTour(): void { if (!this.tourDone()) this.update((p) => ({ ...p, tourDone: true })); }
  finishPlacement(): void { if (!this.placementDone()) this.update((p) => ({ ...p, placementDone: true })); }

  recordActiveDay(): void {
    const today = dayKey(this.clock.now());
    const activeDays = this.profile().activeDays;
    if (activeDays[activeDays.length - 1] === today) return;
    this.update((p) => ({ ...p, activeDays: [...p.activeDays, today].slice(-400) }));
  }

  private update(fn: (p: ProfileData) => ProfileData): void {
    const next = fn(this.profile());
    this.profile.set(next);
    writeStored(PROFILE_KEY, next);
  }
}
