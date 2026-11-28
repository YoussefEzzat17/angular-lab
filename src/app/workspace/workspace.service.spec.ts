import { TestBed } from '@angular/core/testing';

import { ENTRY_FILE, STARTER_PROJECT } from './starters';
import { WorkspaceService, validPath } from './workspace.service';

const KEY = 'angular-lab:workspace:v1';

function create(): WorkspaceService {
  TestBed.resetTestingModule();
  return TestBed.inject(WorkspaceService);
}

describe('WorkspaceService', () => {
  beforeEach(() => localStorage.removeItem(KEY));
  afterAll(() => localStorage.removeItem(KEY));

  it('starts from the starter project with the entry file open', () => {
    const w = create();
    expect(w.files()).toEqual(STARTER_PROJECT);
    expect(w.active()).toBe(ENTRY_FILE);
    expect(w.paths()[0]).toBe(ENTRY_FILE);
    expect(w.changed().size).toBe(0);
  });

  it('marks a file as changed once it differs from the starter, and unchanged again when put back', () => {
    const w = create();
    w.edit('app.ts', 'export class App {}');
    expect([...w.changed()]).toEqual(['app.ts']);
    w.resetFile('app.ts');
    expect(w.files()['app.ts']).toBe(STARTER_PROJECT['app.ts']);
    expect(w.changed().size).toBe(0);
  });

  it('writes edits to storage after a pause and flushes on demand, so a reload keeps them', () => {
    jasmine.clock().install();
    try {
      const w = create();
      w.edit('app.ts', 'let x = 1;');
      expect(w.saveState()).toBe('saving');
      expect(JSON.parse(localStorage.getItem(KEY)!).files['app.ts']).toBe(STARTER_PROJECT['app.ts']);
      jasmine.clock().tick(700);
      expect(w.saveState()).toBe('saved');
      expect(create().files()['app.ts']).toBe('let x = 1;');
    } finally {
      jasmine.clock().uninstall();
    }
  });

  it('restores the open file and the learner-added files after a reload', () => {
    const w = create();
    expect(w.addFile('notes.ts')).toBeNull();
    w.edit('notes.ts', '// mine');
    w.flush();
    const again = create();
    expect(again.active()).toBe('notes.ts');
    expect(again.files()['notes.ts']).toBe('// mine');
    expect(again.changed().has('notes.ts')).toBeTrue();
  });

  it('refuses unsafe, duplicate and unsupported file names', () => {
    const w = create();
    for (const bad of ['../evil.ts', '/abs.ts', 'a//b.ts', 'no-extension', 'x.js', '', '.ts', 'a/../b.ts', './a.ts']) {
      expect(w.addFile(bad)).withContext(bad).not.toBeNull();
    }
    expect(w.addFile('app.ts')).toContain('already exists');
    expect(w.addFile('ui/header.ts')).toBeNull();
    expect(w.paths()).toContain('ui/header.ts');
  });

  it('never deletes the entry file, and moves to another file when the open one goes', () => {
    const w = create();
    w.deleteFile(ENTRY_FILE);
    expect(w.paths()).toContain(ENTRY_FILE);
    w.select('app.ts');
    w.deleteFile('app.ts');
    expect(w.paths()).not.toContain('app.ts');
    expect(w.paths()).toContain(w.active());
  });

  it('reset() puts the whole project back', () => {
    const w = create();
    w.edit('app.ts', 'x');
    w.addFile('extra.css');
    w.reset();
    expect(w.files()).toEqual(STARTER_PROJECT);
    expect(w.changed().size).toBe(0);
  });

  it('ignores corrupt or hostile stored data and falls back to the starter', () => {
    localStorage.setItem(KEY, JSON.stringify({ files: { '../x.ts': 'a', 'ok.ts': 5, 'good.ts': 'fine' }, base: 7, active: 'nope.ts' }));
    const w = create();
    expect(w.paths()).toEqual(['good.ts']);
    expect(w.active()).toBe('good.ts');
    localStorage.setItem(KEY, '{not json');
    expect(create().files()).toEqual(STARTER_PROJECT);
  });

  it('ignores edits to files that do not exist and oversized content', () => {
    const w = create();
    w.edit('missing.ts', 'x');
    expect(w.paths()).not.toContain('missing.ts');
    w.edit('app.ts', 'x'.repeat(200_001));
    expect(w.files()['app.ts']).toBe(STARTER_PROJECT['app.ts']);
  });
});

describe('validPath', () => {
  it('accepts plain relative .ts, .css and .html paths', () => {
    for (const ok of ['a.ts', 'ui/b.ts', 'styles.css', 'x-y_z/1.html']) expect(validPath(ok)).withContext(ok).toBeTrue();
  });
});
