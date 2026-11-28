import { TestBed } from '@angular/core/testing';

import { BuildProgressService } from './build-progress.service';
import type { TopicId } from '../core/models/learning.models';

/** Every lesson has a task now, so an id that is not a lesson stands in for "a lesson without one". */
const NO_TASK = 'not-a-lesson' as unknown as TopicId;

const KEY = 'angular-lab:build:v1';

function create(): BuildProgressService {
  TestBed.resetTestingModule();
  return TestBed.inject(BuildProgressService);
}

describe('BuildProgressService', () => {
  beforeEach(() => localStorage.removeItem(KEY));
  afterAll(() => localStorage.removeItem(KEY));

  it('calls a task new until it has been opened, and never for a lesson without a task', () => {
    const s = create();
    expect(s.isNew('binding')).toBeTrue();
    s.markSeen('binding');
    expect(s.isNew('binding')).toBeFalse();
    expect(s.isNew(NO_TASK)).toBeFalse();
  });

  it('reports a task as finished once, so it is celebrated once, and remembers it after a reload', () => {
    const s = create();
    expect(s.markBuilt('components')).toBeTrue();
    expect(s.markBuilt('components')).toBeFalse();
    expect(s.builtCount()).toBe(1);
    const again = create();
    expect(again.isBuilt('components')).toBeTrue();
    expect(again.isNew('components')).toBeFalse();
  });

  it('ignores stored ids it does not know', () => {
    localStorage.setItem(KEY, JSON.stringify({ seen: ['nope', 'binding', 4], built: [NO_TASK, 'components'] }));
    const s = create();
    expect(s.isBuilt('components')).toBeTrue();
    expect(s.builtCount()).toBe(1);
    expect(s.isNew('binding')).toBeFalse();
  });

  it('survives corrupt storage', () => {
    localStorage.setItem(KEY, '{broken');
    expect(create().builtCount()).toBe(0);
  });
});
