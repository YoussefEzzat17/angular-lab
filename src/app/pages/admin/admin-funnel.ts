import type { Topic } from '../../core/data/topics';

/** What GET /api/admin/analytics returns for one lesson. Every number counts distinct visitors. */
export interface TopicStats {
  topicId: string;
  started: number;
  sections: Record<string, number>;
  quizPassed: number;
  quizFailed: number;
  editorRuns: number;
  buildDone: number;
}

export interface AnalyticsSummary {
  days: number;
  visitorsToday: number;
  visitorsWeek: number;
  visitorsMonth: number;
  visitorsInRange: number;
  signedInInRange: number;
  daily: { date: string; visitors: number }[];
  topics: TopicStats[];
}

export interface FunnelStep {
  label: string;
  count: number;
}

export interface TopicFunnel {
  topic: Topic;
  stats: TopicStats;
  steps: FunnelStep[];
  /** The step where the most learners were lost, compared with the step before it. */
  biggestDrop: { step: string; lost: number; percent: number } | null;
}

/** The learner's path through a lesson, in order: opened it, finished each section, passed the quiz. */
export function topicFunnel(topic: Topic, stats: TopicStats): TopicFunnel {
  const steps: FunnelStep[] = [
    { label: 'Opened the lesson', count: stats.started },
    ...topic.sections.map((s) => ({ label: s.title, count: stats.sections[s.id] ?? 0 })),
    { label: 'Passed the quiz', count: stats.quizPassed },
  ];
  let biggestDrop: TopicFunnel['biggestDrop'] = null;
  for (let i = 1; i < steps.length; i++) {
    const before = steps[i - 1].count;
    const lost = before - steps[i].count;
    if (before > 0 && lost > 0 && (!biggestDrop || lost > biggestDrop.lost)) {
      biggestDrop = { step: steps[i].label, lost, percent: Math.round((lost / before) * 100) };
    }
  }
  return { topic, stats, steps, biggestDrop };
}
