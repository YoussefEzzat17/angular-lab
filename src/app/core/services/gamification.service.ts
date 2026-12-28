import { InjectionToken, Injectable, computed, effect, inject, untracked } from '@angular/core';

import { DrillProgressService } from '../../drills/drill-progress.service';
import { BADGES, BadgeContext, XP, buildBadgeContext, computeXp, levelFor, topicXp } from './gamification-rules';
import type { BadgeDef } from './gamification-rules';
import { ProfileService } from './profile.service';
import { ProgressService } from './progress.service';
import { readStored, writeStored } from './safe-storage';
import { ToastService } from './toast.service';
import { LanguageService } from '../i18n/language.service';
import type { TopicId } from '../models/learning.models';

const KEY = 'angular-lab:gamification';

interface Celebrated {
  version: 1;
  badges: string[];
  level: number;
}

export interface BadgeState extends BadgeDef {
  isEarned: boolean;
}

/** Lazy-loads the confetti library only when there is something to celebrate, and respects reduced motion. */
export const FIRE_CONFETTI = new InjectionToken<() => void>('FIRE_CONFETTI', {
  providedIn: 'root',
  factory: () => () => {
    if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    void import('canvas-confetti').then(({ default: confetti }) =>
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.7 }, disableForReducedMotion: true }),
    );
  },
});

/**
 * XP, level and badges, all worked out from saved progress. The only thing stored here is what the
 * learner has already been congratulated for, so a reload never celebrates the same thing twice.
 */
@Injectable({ providedIn: 'root' })
export class GamificationService {
  private readonly progress = inject(ProgressService);
  private readonly profile = inject(ProfileService);
  private readonly toast = inject(ToastService);
  private readonly language = inject(LanguageService);
  private readonly fireConfetti = inject(FIRE_CONFETTI);
  private readonly drills = inject(DrillProgressService);

  readonly xp = computed(() => computeXp(this.progress.topics()) + this.drills.solvedCount() * XP.drill);
  readonly level = computed(() => levelFor(this.xp()));

  private readonly context = computed<BadgeContext>(() => buildBadgeContext(this.progress.topics(), this.profile.streak()));
  readonly badges = computed<BadgeState[]>(() => BADGES.map((b) => ({ ...b, isEarned: b.earned(this.context()) })));
  readonly earnedCount = computed(() => this.badges().filter((b) => b.isEarned).length);

  constructor() {
    effect(() => {
      const earned = this.badges().filter((b) => b.isEarned);
      const levelNumber = this.level().level.number;
      untracked(() => this.celebrate(earned, levelNumber));
    });
  }

  xpForTopic(topicId: TopicId): number {
    return topicXp(this.progress.topics()[topicId]);
  }

  private celebrated: Celebrated | null = null;

  /**
   * Progress that came from the account (signing in, another device) was celebrated where it was earned: note it
   * without a toast or confetti, so signing in again does not replay every badge.
   */
  recordQuietly(): void {
    const record: Celebrated = { version: 1, badges: this.badges().filter((b) => b.isEarned).map((b) => b.id), level: this.level().level.number };
    this.celebrated = record;
    writeStored(KEY, record);
  }

  private celebrate(earned: BadgeState[], levelNumber: number): void {
    const stored = readStored<Celebrated | null>(KEY, null);
    const record = stored ?? this.celebrated;

    // First run: record where the learner already is without throwing a party for old progress.
    if (!record) {
      const initial: Celebrated = { version: 1, badges: earned.map((b) => b.id), level: levelNumber };
      this.celebrated = initial;
      writeStored(KEY, initial);
      return;
    }

    const safeBadges = Array.isArray(record.badges) ? record.badges : [];
    const earnedIds = earned.map((b) => b.id);
    const fresh = earned.filter((b) => !safeBadges.includes(b.id));
    const leveledUp = levelNumber > record.level;

    // Keep only what is still true, so progress that was reset can be celebrated again later.
    const next: Celebrated = {
      version: 1,
      badges: [...safeBadges.filter((id) => earnedIds.includes(id)), ...fresh.map((b) => b.id)],
      level: Math.min(record.level, levelNumber),
    };
    if (leveledUp) {
      next.level = levelNumber;
    }
    this.celebrated = next;
    writeStored(KEY, next);

    for (const badge of fresh) {
      const title = this.language.data('badgeTitles', badge.id, badge.title);
      const description = this.language.data('badgeDescriptions', badge.id, badge.description);
      this.toast.success(`${badge.icon} ${this.language.t('toast.badgeUnlocked', { title })}`, description);
    }
    if (leveledUp) {
      const rankTitle = this.language.data('ranks', String(levelNumber), this.level().level.title);
      this.toast.success(
        `⬆️ ${this.language.t('toast.levelUpTitle')}`,
        this.language.t('toast.levelUpBody', { number: levelNumber, title: rankTitle }),
      );
    }
    if (fresh.length || leveledUp) {
      this.fireConfetti();
    }
  }
}
