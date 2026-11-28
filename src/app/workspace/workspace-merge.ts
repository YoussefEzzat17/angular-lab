import { ProjectFiles } from './starters';
import { validPath } from './workspace.service';

/** A project as the learner holds it: its files, and what each one was when the learner was given it. */
export interface ProjectDoc {
  files: ProjectFiles;
  base: ProjectFiles;
}

export interface KeptCopy {
  /** The file both devices changed. The account's version stays under this name. */
  path: string;
  /** This device's version, saved next to it so nothing is lost. */
  copy: string;
}

export interface MergeOutcome {
  doc: ProjectDoc;
  copies: KeptCopy[];
}

/** A short, stable fingerprint of a string. It only has to tell two versions of a file apart, not resist an attacker. */
export function hashText(text: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36) + ':' + text.length;
}

export function contentHashes(files: ProjectFiles): Record<string, string> {
  return Object.fromEntries(Object.entries(files).map(([path, content]) => [path, hashText(content)]));
}

/** One string that changes whenever a file, the version the learner was given of it, or the set of files changes. */
export function fingerprint(doc: ProjectDoc): string {
  return Object.keys(doc.files)
    .sort()
    .map((path) => `${path}\0${hashText(doc.files[path])}\0${path in doc.base ? hashText(doc.base[path]) : '-'}`)
    .join('\n');
}

/** "ui/card.ts" -> "ui/card.this-device.ts", then "ui/card.this-device-2.ts" if that name is taken. */
function copyName(path: string, taken: (name: string) => boolean): string {
  const dot = path.lastIndexOf('.');
  const stem = path.slice(0, dot);
  const ext = path.slice(dot);
  for (let n = 1; n < 1000; n++) {
    const name = `${stem}.this-device${n === 1 ? '' : '-' + n}${ext}`;
    if (validPath(name) && !taken(name)) return name;
  }
  for (let n = 1; ; n++) {
    const name = `this-device-${n}${ext}`;
    if (!taken(name)) return name;
  }
}

/**
 * Brings the account's copy of the project (`remote`) together with this device's (`local`). `synced` is the hash of each
 * file as it was the last time the two agreed, so we can tell who changed what:
 *  - changed on one side only: that change wins (a file deleted on one side counts as a change);
 *  - changed on both sides to different things: the account's version keeps the name and this device's version is saved
 *    next to it, so no code is lost either way. A file that was edited on one side and deleted on the other is kept.
 */
export function mergeProjects(local: ProjectDoc, remote: ProjectDoc, synced: Record<string, string>): MergeOutcome {
  const files: ProjectFiles = {};
  const base: ProjectFiles = {};
  const copies: KeptCopy[] = [];
  const pending: { path: string; content: string }[] = [];

  const take = (path: string, from: ProjectDoc) => {
    if (!(path in from.files)) return;
    files[path] = from.files[path];
    if (path in from.base) base[path] = from.base[path];
  };

  const paths = new Set([...Object.keys(local.files), ...Object.keys(remote.files), ...Object.keys(synced)]);
  for (const path of [...paths].sort()) {
    const l = local.files[path];
    const r = remote.files[path];
    const lHash = l === undefined ? undefined : hashText(l);
    const rHash = r === undefined ? undefined : hashText(r);
    const was = synced[path];

    if (lHash === rHash) {
      take(path, path in local.files ? local : remote);
    } else if (lHash === was) {
      take(path, remote);
    } else if (rHash === was) {
      take(path, local);
    } else if (r === undefined) {
      take(path, local);
    } else if (l === undefined) {
      take(path, remote);
    } else {
      take(path, remote);
      pending.push({ path, content: l });
    }
  }

  for (const { path, content } of pending) {
    const copy = copyName(path, (name) => name in files || name in local.files || name in remote.files);
    files[copy] = content;
    copies.push({ path, copy });
  }
  return { doc: { files, base }, copies };
}
