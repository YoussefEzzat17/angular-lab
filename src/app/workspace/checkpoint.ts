import type { ProjectFiles } from './starters';

export interface CheckpointResult {
  files: ProjectFiles;
  base: ProjectFiles;
  added: string[];
  updated: string[];
  /** Files the learner edited, which the checkpoint therefore left alone. */
  kept: string[];
}

/**
 * Brings a lesson's starter files into the learner's project without ever overwriting their work:
 * - a file that is not in the project yet is added;
 * - a file the learner never touched (it still equals what they were given) is updated to the new version;
 * - a file the learner edited stays exactly as they left it.
 * `base` records what each file was when it was handed over, which is how "never touched" is told.
 */
export function mergeCheckpoint(files: ProjectFiles, base: ProjectFiles, checkpoint: ProjectFiles): CheckpointResult {
  const result: CheckpointResult = { files: { ...files }, base: { ...base }, added: [], updated: [], kept: [] };
  for (const [path, content] of Object.entries(checkpoint)) {
    const current = files[path];
    if (current === undefined) {
      result.files[path] = content;
      result.base[path] = content;
      result.added.push(path);
    } else if (current === content) {
      result.base[path] = content;
    } else if (current === base[path]) {
      result.files[path] = content;
      result.base[path] = content;
      result.updated.push(path);
    } else {
      result.kept.push(path);
    }
  }
  return result;
}
