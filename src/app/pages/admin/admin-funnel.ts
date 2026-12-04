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

export interface DayStats {
  date: string;
  visitors: number;
}

export interface AnalyticsSummary {
  days: number;
  visitorsToday: number;
  visitorsWeek: number;
  visitorsMonth: number;
  visitorsInRange: number;
  signedInInRange: number;
  daily: DayStats[];
  topics: TopicStats[];
}

/** One step of a lesson. `label` is the English name; the page shows its translation by `kind` and `id`. */
export interface FunnelStep {
  kind: 'opened' | 'section' | 'quiz';
  id: string;
  label: string;
  count: number;
}

export interface TopicFunnel {
  topic: Topic;
  stats: TopicStats;
  steps: FunnelStep[];
  /** The step where the most learners were lost, compared with the step before it. */
  biggestDrop: { index: number; step: string; lost: number; percent: number } | null;
}

/** The learner's path through a lesson, in order: opened it, finished each section, passed the quiz. */
export function topicFunnel(topic: Topic, stats: TopicStats): TopicFunnel {
  const steps: FunnelStep[] = [
    { kind: 'opened', id: 'opened', label: 'Opened the lesson', count: stats.started },
    ...topic.sections.map((s): FunnelStep => ({ kind: 'section', id: s.id, label: s.title, count: stats.sections[s.id] ?? 0 })),
    { kind: 'quiz', id: 'quiz', label: 'Passed the quiz', count: stats.quizPassed },
  ];
  let biggestDrop: TopicFunnel['biggestDrop'] = null;
  for (let i = 1; i < steps.length; i++) {
    const before = steps[i - 1].count;
    const lost = before - steps[i].count;
    if (before > 0 && lost > 0 && (!biggestDrop || lost > biggestDrop.lost)) {
      biggestDrop = { index: i, step: steps[i].label, lost, percent: Math.round((lost / before) * 100) };
    }
  }
  return { topic, stats, steps, biggestDrop };
}

/** Every day of the period, oldest first, with 0 for the days the server has no row for. `today` is a UTC date. */
export function fillDays(daily: readonly DayStats[], days: number, today: string): DayStats[] {
  const byDate = new Map(daily.map((d) => [d.date, d.visitors]));
  const end = Date.parse(`${today}T00:00:00Z`);
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(end - (days - 1 - i) * 86_400_000).toISOString().slice(0, 10);
    return { date, visitors: byDate.get(date) ?? 0 };
  });
}

/**
 * Whole-number gridlines for a chart's y axis: a 1, 2 or 5 × 10ⁿ step that gives at most four bands, and the top line
 * that covers `value`. An empty chart still gets 0 to 4.
 */
export function niceScale(value: number): { max: number; ticks: number[] } {
  const rough = Math.max(1, value / 4);
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((m) => m * power).find((s) => s >= rough)!;
  const max = Math.max(4, Math.ceil(value / step) * step);
  return { max, ticks: Array.from({ length: max / step + 1 }, (_, i) => i * step) };
}
