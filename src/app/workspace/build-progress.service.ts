import { Injectable, computed, signal } from '@angular/core';

import type { TopicId } from '../core/models/learning.models';
import { readStored, writeStored } from '../core/services/safe-storage';
import { TASK_TOPIC_IDS, hasTask } from './task-topics';

const STORAGE_KEY = 'angular-lab:build:v1';

interface Stored {
  seen: readonly TopicId[];
  built: readonly TopicId[];
}

const known = (ids: unknown): TopicId[] =>
  Array.isArray(ids) ? ids.filter((id): id is TopicId => typeof id === 'string' && hasTask(id as TopicId)) : [];

/**
 * Which "Build it" tasks the learner has opened and which they have finished. Finishing is optional and never gates the
 * quiz. It is remembered even if the learner later edits the code, so a ✓ is not taken away.
 */
@Injectable({ providedIn: 'root' })
export class BuildProgressService {
  private readonly seen = signal<readonly TopicId[]>([]);
  private readonly built = signal<readonly TopicId[]>([]);

  /** Lessons that have a task. */
  readonly totalTasks = TASK_TOPIC_IDS.length;
  readonly builtCount = computed(() => this.built().length);
  /** The finished tasks, for keeping them in the account. */
  readonly builtIds = this.built.asReadonly();

  constructor() {
    const stored = readStored<Partial<Stored>>(STORAGE_KEY, {});
    this.seen.set(known(stored.seen));
    this.built.set(known(stored.built));
  }

  isBuilt(topicId: TopicId): boolean {
    return this.built().includes(topicId);
  }

  /** A task nobody has opened yet is "new", so the first visit gets a small nudge. */
  isNew(topicId: TopicId): boolean {
    return hasTask(topicId) && !this.seen().includes(topicId) && !this.isBuilt(topicId);
  }

  markSeen(topicId: TopicId): void {
    if (this.seen().includes(topicId)) return;
    this.seen.update((ids) => [...ids, topicId]);
    this.save();
  }

  /** Returns true the first time a task is finished, so the caller can celebrate once. */
  markBuilt(topicId: TopicId): boolean {
    if (this.isBuilt(topicId)) return false;
    this.built.update((ids) => [...ids, topicId]);
    this.markSeen(topicId);
    this.save();
    return true;
  }

  /** Adds tasks finished on another device. A tick is never taken away, so this only ever grows the list. */
  mergeBuilt(ids: readonly string[]): void {
    const incoming = known(ids).filter((id) => !this.built().includes(id));
    if (!incoming.length) return;
    this.built.update((ours) => [...ours, ...incoming]);
    this.seen.update((ours) => [...ours, ...incoming.filter((id) => !ours.includes(id))]);
    this.save();
  }

  /** Empties this browser's copy (signing out, where the account keeps the ticks). */
  clearLocal(): void {
    this.seen.set([]);
    this.built.set([]);
    this.save();
  }

  private save(): void {
    writeStored(STORAGE_KEY, { seen: this.seen(), built: this.built() } satisfies Stored);
  }
}
