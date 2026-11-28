import { ProjectDoc, contentHashes, fingerprint, hashText, mergeProjects } from './workspace-merge';

const doc = (files: Record<string, string>, base: Record<string, string> = files): ProjectDoc => ({ files, base });

describe('mergeProjects', () => {
  it('takes this device\'s change when only this device changed a file', () => {
    const synced = contentHashes({ 'a.ts': 'one' });
    const { doc: merged, copies } = mergeProjects(doc({ 'a.ts': 'mine' }, { 'a.ts': 'one' }), doc({ 'a.ts': 'one' }), synced);
    expect(merged.files).toEqual({ 'a.ts': 'mine' });
    expect(merged.base).toEqual({ 'a.ts': 'one' });
    expect(copies).toEqual([]);
  });

  it('takes the account\'s change when only the account changed a file', () => {
    const synced = contentHashes({ 'a.ts': 'one' });
    const { doc: merged } = mergeProjects(doc({ 'a.ts': 'one' }), doc({ 'a.ts': 'theirs' }), synced);
    expect(merged.files).toEqual({ 'a.ts': 'theirs' });
  });

  it('keeps both when both devices changed the same file, the account\'s under the name', () => {
    const synced = contentHashes({ 'ui/card.ts': 'one' });
    const { doc: merged, copies } = mergeProjects(doc({ 'ui/card.ts': 'mine' }), doc({ 'ui/card.ts': 'theirs' }), synced);
    expect(merged.files['ui/card.ts']).toBe('theirs');
    expect(merged.files['ui/card.this-device.ts']).toBe('mine');
    expect(copies).toEqual([{ path: 'ui/card.ts', copy: 'ui/card.this-device.ts' }]);
  });

  it('numbers the copy when the name is taken', () => {
    const synced = contentHashes({ 'a.ts': 'one' });
    const { doc: merged } = mergeProjects(doc({ 'a.ts': 'mine', 'a.this-device.ts': 'older copy' }), doc({ 'a.ts': 'theirs' }), synced);
    expect(Object.keys(merged.files).sort()).toEqual(['a.this-device-2.ts', 'a.this-device.ts', 'a.ts']);
    expect(merged.files['a.this-device-2.ts']).toBe('mine');
  });

  it('adds files created on either side and drops files deleted on one side only', () => {
    const synced = contentHashes({ 'gone-here.ts': 'x', 'gone-there.ts': 'y' });
    const local = doc({ 'gone-there.ts': 'y', 'new-here.ts': 'n1' });
    const remote = doc({ 'gone-here.ts': 'x', 'new-there.ts': 'n2' });
    const { doc: merged } = mergeProjects(local, remote, synced);
    expect(Object.keys(merged.files).sort()).toEqual(['new-here.ts', 'new-there.ts']);
  });

  it('keeps a file one side edited and the other deleted', () => {
    const synced = contentHashes({ 'a.ts': 'one', 'b.ts': 'one' });
    const { doc: merged } = mergeProjects(doc({ 'a.ts': 'edited' }), doc({ 'b.ts': 'edited' }), synced);
    expect(merged.files).toEqual({ 'a.ts': 'edited', 'b.ts': 'edited' });
  });

  it('on a first sync, treats a file that is still the lesson\'s version as unchanged, so the account wins', () => {
    const local = doc({ 'app.ts': 'starter' }, { 'app.ts': 'starter' });
    const { doc: merged, copies } = mergeProjects(local, doc({ 'app.ts': 'my work' }), contentHashes(local.base));
    expect(merged.files['app.ts']).toBe('my work');
    expect(copies).toEqual([]);
  });

  it('keeps this device\'s version when it edited a starter file and the account has never seen the file', () => {
    const local = doc({ 'app.ts': 'edited' }, { 'app.ts': 'starter' });
    const { doc: merged } = mergeProjects(local, doc({}), contentHashes(local.base));
    expect(merged.files).toEqual({ 'app.ts': 'edited' });
  });
});

describe('fingerprint and hashText', () => {
  it('changes with a file, with its base, and with the set of files, and not with key order', () => {
    const a = fingerprint(doc({ 'a.ts': '1', 'b.ts': '2' }));
    expect(fingerprint(doc({ 'b.ts': '2', 'a.ts': '1' }))).toBe(a);
    expect(fingerprint(doc({ 'a.ts': '1', 'b.ts': '3' }))).not.toBe(a);
    expect(fingerprint(doc({ 'a.ts': '1', 'b.ts': '2' }, { 'a.ts': 'x' }))).not.toBe(a);
    expect(fingerprint(doc({ 'a.ts': '1' }))).not.toBe(a);
  });

  it('tells similar texts apart', () => {
    expect(hashText('abc')).not.toBe(hashText('abd'));
    expect(hashText('')).toBe(hashText(''));
  });
});
