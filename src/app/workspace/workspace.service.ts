import { DestroyRef, Injectable, InjectionToken, computed, inject, signal } from '@angular/core';

import { readStored, writeStored } from '../core/services/safe-storage';
import { CheckpointResult, mergeCheckpoint } from './checkpoint';
import { ENTRY_FILE, ProjectFiles, STARTER_PROJECT } from './starters';

const STORAGE_KEY = 'angular-lab:workspace:v1';

/** Where a project is saved in this browser, and the files a new one starts from. */
export interface WorkspaceConfig {
  storageKey: string;
  starter: ProjectFiles;
}

/**
 * The lessons' project, saved under one key. A page that keeps a project of its own (the Capstone) provides this token
 * and WorkspaceService again in its own providers, so the two projects never touch each other.
 */
export const WORKSPACE_CONFIG = new InjectionToken<WorkspaceConfig>('WORKSPACE_CONFIG', {
  factory: () => ({ storageKey: STORAGE_KEY, starter: STARTER_PROJECT }),
});

const SAVE_DELAY_MS = 600;
const MAX_FILES = 100;
const MAX_FILE_CHARS = 200_000;
const MAX_TOTAL_CHARS = 2_000_000;

interface StoredWorkspace {
  files: ProjectFiles;
  /** What each file was when the learner got it. Compared with `files` to see what the learner changed. */
  base: ProjectFiles;
  active: string;
}

export type SaveState = 'saved' | 'saving';

/** Anything that is not a plain relative path to a .ts, .css or .html file is refused, so paths cannot escape the project. */
export function validPath(path: string): boolean {
  return /^(?!.*(?:^|\/)\.{1,2}(?:\/|$))[A-Za-z0-9_\-./]{1,80}\.(?:ts|css|html)$/.test(path) && !path.startsWith('/') && !path.includes('//');
}

function sanitise(raw: unknown): ProjectFiles | null {
  if (!raw || typeof raw !== 'object') return null;
  const out: ProjectFiles = {};
  let total = 0;
  for (const [path, content] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof content !== 'string' || !validPath(path) || content.length > MAX_FILE_CHARS) continue;
    total += content.length;
    if (total > MAX_TOTAL_CHARS || Object.keys(out).length >= MAX_FILES) break;
    out[path] = content;
  }
  return Object.keys(out).length ? out : null;
}

/**
 * The learner's project: its files, which one is open, and saving. Edits are written to this browser a moment after the
 * last keystroke and again when the tab is hidden, so nothing is lost on a reload. Keeping the account's copy in step is
 * WorkspaceSyncService's job; it reads `doc` and hands back a merged project through `adopt`.
 */
@Injectable({ providedIn: 'root' })
export class WorkspaceService {
  private readonly config = inject(WORKSPACE_CONFIG);
  readonly files = signal<ProjectFiles>({});
  readonly active = signal(ENTRY_FILE);
  readonly saveState = signal<SaveState>('saved');
  private readonly base = signal<ProjectFiles>({});

  readonly paths = computed(() => Object.keys(this.files()).sort((a, b) => (a === ENTRY_FILE ? -1 : b === ENTRY_FILE ? 1 : a.localeCompare(b))));
  readonly activeContent = computed(() => this.files()[this.active()] ?? '');
  /** Paths whose content differs from what the learner was given, or that the learner added. */
  /** The files plus what each was when the learner was given it: everything the account has to hold. */
  readonly doc = computed(() => ({ files: this.files(), base: this.base() }));
  readonly changed = computed(() => new Set(this.paths().filter((p) => this.files()[p] !== this.base()[p])));

  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    const stored = readStored<Partial<StoredWorkspace> | null>(this.config.storageKey, null);
    const files = sanitise(stored?.files);
    if (files) {
      this.files.set(files);
      this.base.set(sanitise(stored?.base) ?? this.config.starter);
      this.active.set(stored?.active && stored.active in files ? stored.active : this.paths()[0]);
    } else {
      this.reset();
    }
    if (typeof document !== 'undefined') {
      const onHidden = () => document.visibilityState === 'hidden' && this.flush();
      const onPageHide = () => this.flush();
      document.addEventListener('visibilitychange', onHidden);
      addEventListener('pagehide', onPageHide);
      // A page that provides its own copy (the Capstone) destroys it on leave: save the last edit and let go of the page.
      inject(DestroyRef).onDestroy(() => {
        document.removeEventListener('visibilitychange', onHidden);
        removeEventListener('pagehide', onPageHide);
        if (this.timer !== undefined) this.flush();
      });
    }
  }

  /** What a file was when the learner was given it, or undefined. */
  baseOf(path: string): string | undefined {
    return this.base()[path];
  }

  select(path: string): void {
    if (path in this.files()) {
      this.active.set(path);
      this.scheduleSave();
    }
  }

  edit(path: string, content: string): void {
    if (!(path in this.files()) || content === this.files()[path] || content.length > MAX_FILE_CHARS) return;
    this.files.update((f) => ({ ...f, [path]: content }));
    this.scheduleSave();
  }

  /** Returns an error message for the learner, or null when the file was added. */
  addFile(path: string): string | null {
    const name = path.trim();
    if (!validPath(name)) return 'Use a name like "notes.ts", "ui/header.ts" or "extra.css".';
    if (name in this.files()) return 'A file with that name already exists.';
    if (this.paths().length >= MAX_FILES) return `A project can have up to ${MAX_FILES} files.`;
    this.files.update((f) => ({ ...f, [name]: '' }));
    this.active.set(name);
    this.scheduleSave();
    return null;
  }

  /** The entry file cannot go: the preview needs something to start the app. */
  deleteFile(path: string): void {
    if (path === ENTRY_FILE || !(path in this.files())) return;
    this.files.update(({ [path]: _gone, ...rest }) => rest);
    if (this.active() === path) this.active.set(this.paths()[0]);
    this.scheduleSave();
  }

  /** Adds a lesson's starter files to the project. See mergeCheckpoint for what is and is not overwritten. */
  applyCheckpoint(checkpoint: ProjectFiles): Pick<CheckpointResult, 'added' | 'updated' | 'kept'> {
    const merged = mergeCheckpoint(this.files(), this.base(), checkpoint);
    if (merged.added.length || merged.updated.length) {
      this.files.set(merged.files);
      this.base.set(merged.base);
      this.scheduleSave();
    }
    return { added: merged.added, updated: merged.updated, kept: merged.kept };
  }

  /**
   * Puts one file back to what the learner was given, or to `version` when a lesson passes its own starter for it. A file
   * the learner added is emptied. Either way the result counts as unchanged.
   */
  resetFile(path: string, version?: string): void {
    if (!(path in this.files())) return;
    const content = version ?? this.base()[path] ?? '';
    this.edit(path, content);
    if (version !== undefined) this.base.update((b) => ({ ...b, [path]: version }));
  }

  /** Replaces the project with a merged one from the account. Files with an unsafe name are dropped, the entry file is restored if missing. */
  adopt(doc: { files: ProjectFiles; base: ProjectFiles }, active?: string): void {
    const files = sanitise(doc.files);
    if (!files) return this.reset();
    if (!(ENTRY_FILE in files)) files[ENTRY_FILE] = this.config.starter[ENTRY_FILE];
    const base = sanitise(doc.base) ?? {};
    this.files.set(files);
    this.base.set(Object.fromEntries(Object.entries(base).filter(([path]) => path in files)));
    const current = this.active();
    this.active.set(active && active in files ? active : current in files ? current : this.paths()[0]);
    this.flush();
  }

  reset(): void {
    this.files.set({ ...this.config.starter });
    this.base.set({ ...this.config.starter });
    this.active.set(ENTRY_FILE);
    this.flush();
  }

  /** Writes now instead of waiting for the delay. */
  flush(): void {
    clearTimeout(this.timer);
    this.timer = undefined;
    writeStored(this.config.storageKey, { files: this.files(), base: this.base(), active: this.active() } satisfies StoredWorkspace);
    this.saveState.set('saved');
  }

  private scheduleSave(): void {
    this.saveState.set('saving');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), SAVE_DELAY_MS);
  }
}
