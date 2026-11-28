import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';
import { ProgressService } from '../core/services/progress.service';
import { ToastService } from '../core/services/toast.service';
import { TOPICS } from '../core/data/topics';
import { translator } from '../core/i18n/translator';
import { lessonEn } from './player/lesson.en';
import type { TopicId } from '../core/models/learning.models';

export const quizUnlockedGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  // Topic id comes from the parent route's data (routes use literal topic segments, not a :topic param).
  const topicId = route.data['topicId'] as TopicId;
  const progress = inject(ProgressService);
  const router = inject(Router);

  const topic = TOPICS.find((t) => t.id === topicId);
  if (!topic) return router.createUrlTree(['/learn']);

  if (progress.allSectionsDone(topicId)) return true;

  const left = topic.sections.filter((s) => !progress.isSectionDone(topicId, s.id)).length;
  const tr = translator('lesson', lessonEn);
  inject(ToastService).info(tr('player.quizLocked'), tr('player.quizLockedBody', { count: left }));

  const firstIncomplete = progress.firstIncompleteSection(topicId);
  const targetSection = firstIncomplete ?? topic.sections[0]?.id;
  return router.createUrlTree(['/learn', topicId, targetSection]);
};

export const completedGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const topicId = route.data['topicId'] as TopicId;
  const progress = inject(ProgressService);
  const router = inject(Router);

  if (progress.status(topicId) === 'completed') return true;
  return router.createUrlTree(['/learn', topicId]);
};
