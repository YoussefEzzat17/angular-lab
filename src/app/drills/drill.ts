import type { TopicId } from '../core/models/learning.models';
import type { ProjectFiles } from '../workspace/starters';
import type { TaskCheck } from '../workspace/task-kit';

/** A drill id. It also fits the review id pattern, so a solved drill can be a review item. */
export const DRILL_ID = /^drill-[a-z0-9-]{1,58}$/;

export type DrillReport =
  /** `trigger` is the click that shows the error (drills 3 and 10): what to tell the learner, and a CSS selector inside the preview for the e2e. */
  | { kind: 'error'; code: string; message: string; trigger?: { text: string; selector: string } }
  | { kind: 'behaviour'; text: string };

/**
 * A drill: a copy of the Task Board with exactly one fault. English only; the Arabic copy is in drills.ar.ts and the
 * review question in drill-questions.ts. `solution` holds only the files the fix changes, as in a Build-it task.
 */
export interface Drill {
  id: string;
  topicId: TopicId;
  minutes: number;
  title: string;
  /** One line before the report: who noticed what. */
  story: string;
  report: DrillReport;
  /** The files shown in tabs, in order. The first one opens. */
  files: string[];
  start: ProjectFiles;
  checks: TaskCheck[];
  /** A section id of the drill's lesson: rung 1 of the hint ladder links to it. */
  lessonSection: string;
  /** Rung 2: a question that points at the idea, never code. */
  nudge: string;
  /** Rung 3. */
  hint: string;
  solution: ProjectFiles;
  /** What happened, in two lines. Shown once the drill is solved. */
  cause: string;
  /** The rule to remember. */
  rule: string;
}

/** The Arabic copy of a drill. Check labels are by index (same count as the English checks). */
export interface DrillArabic {
  title: string;
  story: string;
  /** Only when the English report has a trigger. */
  trigger?: string;
  /** Only when the English report is a behaviour. */
  behaviour?: string;
  checks: string[];
  nudge: string;
  hint: string;
  cause: string;
  rule: string;
}
