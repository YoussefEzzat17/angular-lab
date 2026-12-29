import type { ConsoleLine, RunStatus } from '../workspace/preview-pane.component';

export interface SolveInput {
  /** Every check of the drill passes on the current files. */
  checksPass: boolean;
  /** The files of the last Run are the current files (the task page's `stale`, turned around). */
  fresh: boolean;
  status: RunStatus;
  error: string | null;
  lines: readonly ConsoleLine[];
  /** The drill's own error code, or null for a behaviour drill. */
  code: string | null;
}

/**
 * A drill is solved when the checks pass, the preview shows a run of these very files, that run finished, and the
 * drill's own error did not come back (in the error that stopped it or in a console line).
 */
export function drillSolved(input: SolveInput): boolean {
  if (!input.checksPass || !input.fresh || input.status !== 'ready') return false;
  const code = input.code;
  if (code === null) return true;
  return !(input.error?.includes(code) || input.lines.some((line) => line.text.includes(code)));
}
