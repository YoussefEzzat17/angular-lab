import { DRILL_ID } from '../../drills/drill';
import { type StudyPlan, isStudyPlan } from '../plan/study-plan';
import type { ReviewItem } from '../review/review-schedule';
import type { ActivityEntry, Bookmark, ProgressStateV2, QuizAttempt, TopicId, TopicProgress } from '../models/learning.models';

/** The server accepts topic and section ids shaped like this (see ProgressDtos.ID on the server). */
export const SERVER_ID = /^[a-z0-9][a-z0-9-]{0,63}$/;

const MAX_SECTIONS = 200;
const MAX_ATTEMPTS = 20;
const MAX_BOOKMARKS = 500;

export interface AttemptDto {
  id: string;
  topicId: string;
  bankVersion: number;
  submittedAt: string;
  score: number;
  total: number;
  passed: boolean;
  questionIds?: string[] | null;
  choiceOrder?: Record<string, string[]> | null;
  answers?: Record<string, string[]> | null;
  correctIds?: string[] | null;
}

export interface TopicProgressDto {
  firstVisitedAt?: string | null;
  lastVisitedAt?: string | null;
  sectionsDone?: string[] | null;
  lastSectionId?: string | null;
  completedAt?: string | null;
  completedVia?: 'quiz' | 'legacy' | null;
  bestScore?: number | null;
  attempts?: AttemptDto[] | null;
}

export interface BookmarkDto {
  topicId: string;
  sectionId: string;
  at: string;
}

export interface MergeRequest {
  topics: Record<string, TopicProgressDto>;
  bookmarks: BookmarkDto[];
  activeDays: string[];
  reviews: ReviewItem[];
  /** Once true on any device, the guided tour and the where-to-start questions are not offered again. */
  tourDone: boolean;
  placementDone: boolean;
  /** The study plan's settings, or null for none. The server keeps the one with the newer `updatedAt`. */
  plan: StudyPlan | null;
  /** The ids of the drills solved on this browser. The server keeps the union. */
  drillsSolved: string[];
}

/** What the learner has already been through on first use. The server only ever turns these on. */
export interface OnboardingFlags {
  tourDone: boolean;
  placementDone: boolean;
}

export interface Snapshot {
  topics: Record<string, TopicProgressDto>;
  bookmarks: BookmarkDto[];
  /** Missing from a server that predates the review queue. */
  activeDays?: string[];
  reviews?: ReviewItem[];
  /** Missing from a server that predates them. */
  tourDone?: boolean;
  placementDone?: boolean;
  /** Null when the account has no plan; missing from a server that predates it. */
  plan?: StudyPlan | null;
  /** Never null; missing from a server that predates the drills. */
  drillsSolved?: string[];
}

const MAX_ACTIVE_DAYS = 400;
const MAX_REVIEWS = 1000;
const MAX_DRILLS = 50;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * What this browser knows, in the server's shape. Anything the server would reject (an id from an old version of the
 * app, say) is left out here, because one bad entry would otherwise make the whole upload fail every time.
 */
export function toMergeRequest(
  state: ProgressStateV2,
  bookmarks: readonly Bookmark[],
  activeDays: readonly string[] = [],
  reviews: readonly ReviewItem[] = [],
  flags: OnboardingFlags = { tourDone: false, placementDone: false },
  plan: StudyPlan | null = null,
  drillsSolved: readonly string[] = [],
): MergeRequest {
  const topics: Record<string, TopicProgressDto> = {};
  for (const [topicId, t] of Object.entries(state.topics)) {
    if (!t || !SERVER_ID.test(topicId)) continue;
    topics[topicId] = {
      firstVisitedAt: t.firstVisitedAt,
      lastVisitedAt: t.lastVisitedAt,
      sectionsDone: t.sectionsDone.filter((s) => SERVER_ID.test(s)).slice(0, MAX_SECTIONS),
      lastSectionId: t.lastSectionId && SERVER_ID.test(t.lastSectionId) ? t.lastSectionId : undefined,
      completedAt: t.completedAt,
      completedVia: t.completedVia,
      bestScore: t.bestScore,
      attempts: t.attempts.slice(-MAX_ATTEMPTS).map((a) => ({
        id: a.id,
        topicId,
        bankVersion: a.bankVersion,
        submittedAt: a.submittedAt,
        score: a.score,
        total: a.total,
        passed: a.passed,
        questionIds: a.questionIds,
        choiceOrder: a.choiceOrder,
        answers: a.answers,
        correctIds: a.correctIds,
      })),
    };
  }
  return {
    topics,
    bookmarks: bookmarks
      .filter((b) => SERVER_ID.test(b.topicId) && SERVER_ID.test(b.sectionId))
      .slice(0, MAX_BOOKMARKS)
      .map((b) => ({ topicId: b.topicId, sectionId: b.sectionId, at: b.at })),
    activeDays: activeDays.filter((day) => DAY.test(day)).slice(-MAX_ACTIVE_DAYS),
    reviews: reviews.filter((r) => SERVER_ID.test(r.questionId) && SERVER_ID.test(r.topicId)).slice(0, MAX_REVIEWS),
    tourDone: flags.tourDone,
    placementDone: flags.placementDone,
    plan: isStudyPlan(plan) ? cleanPlan(plan) : null,
    drillsSolved: drillsSolved.filter((id) => DRILL_ID.test(id)).slice(0, MAX_DRILLS),
  };
}

/** The plan with only the fields it has: the server's validation rejects `stopped` or `shiftWeeks` sent as null. */
function cleanPlan(plan: StudyPlan): StudyPlan {
  const clean: StudyPlan = { pace: plan.pace, start: plan.start, from: plan.from, updatedAt: plan.updatedAt };
  if (plan.stopped !== undefined) clean.stopped = plan.stopped;
  if (plan.shiftWeeks !== undefined) clean.shiftWeeks = plan.shiftWeeks;
  return clean;
}

/** The server's answer, back in the shape the app keeps. The server is the source of truth once signed in. */
export function fromSnapshot(snapshot: Snapshot): {
  topics: Partial<Record<TopicId, TopicProgress>>;
  bookmarks: Bookmark[];
  activeDays: string[];
  reviews: ReviewItem[];
  flags: OnboardingFlags;
  plan: StudyPlan | null;
  drillsSolved: string[];
} {
  const topics: Partial<Record<TopicId, TopicProgress>> = {};
  for (const [topicId, t] of Object.entries(snapshot.topics ?? {})) {
    topics[topicId as TopicId] = {
      firstVisitedAt: t.firstVisitedAt ?? undefined,
      lastVisitedAt: t.lastVisitedAt ?? undefined,
      sectionsDone: t.sectionsDone ?? [],
      lastSectionId: t.lastSectionId ?? undefined,
      completedAt: t.completedAt ?? undefined,
      completedVia: t.completedVia ?? undefined,
      bestScore: t.bestScore ?? undefined,
      attempts: (t.attempts ?? []).map(toAttempt),
    };
  }
  const bookmarks = (snapshot.bookmarks ?? []).map((b) => ({ topicId: b.topicId as TopicId, sectionId: b.sectionId, at: b.at }));
  return {
    topics,
    bookmarks,
    activeDays: snapshot.activeDays ?? [],
    reviews: snapshot.reviews ?? [],
    flags: { tourDone: snapshot.tourDone === true, placementDone: snapshot.placementDone === true },
    plan: isStudyPlan(snapshot.plan) ? snapshot.plan : null,
    drillsSolved: snapshot.drillsSolved ?? [],
  };
}

function toAttempt(a: AttemptDto): QuizAttempt {
  return {
    id: a.id,
    topicId: a.topicId as TopicId,
    bankVersion: a.bankVersion,
    submittedAt: a.submittedAt,
    questionIds: a.questionIds ?? [],
    choiceOrder: a.choiceOrder ?? {},
    answers: a.answers ?? {},
    correctIds: a.correctIds ?? [],
    score: a.score,
    total: a.total,
    passed: a.passed,
  };
}

/** A stable fingerprint of what would be uploaded, so an unchanged state is never uploaded twice. */
export function fingerprint(request: MergeRequest): string {
  return JSON.stringify(request);
}

export type { ActivityEntry };
