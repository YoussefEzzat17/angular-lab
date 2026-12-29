import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import type { TopicId } from '../core/models/learning.models';
import { DRILL_INDEX } from './drill-index';
import { DrillProgressService } from './drill-progress.service';
import { DrillsCardComponent, suggestedDrill } from './drills-card.component';

describe('suggestedDrill', () => {
  const all = DRILL_INDEX.map((d) => d.id);

  it('prefers the first unsolved drill whose lesson is completed', () => {
    const completed = new Set<TopicId>(['routing']);
    expect(suggestedDrill(DRILL_INDEX, [], completed)?.id).toBe('drill-wrong-route');
    expect(suggestedDrill(DRILL_INDEX, ['drill-wrong-route'], completed)?.id).toBe('drill-unknown-element');
  });

  it('otherwise takes the first unsolved drill', () => {
    expect(suggestedDrill(DRILL_INDEX, ['drill-unknown-element'], new Set())?.id).toBe('drill-typo-property');
  });

  it('is null when every drill is solved', () => {
    expect(suggestedDrill(DRILL_INDEX, all, new Set())).toBeNull();
  });
});

describe('DrillsCardComponent', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  function render() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(DrillsCardComponent);
    fixture.detectChanges();
    return { fixture, root: fixture.nativeElement as HTMLElement, drills: TestBed.inject(DrillProgressService) };
  }

  it('shows how many are solved and links to the next drill', () => {
    const { fixture, root, drills } = render();
    drills.markSolved('drill-unknown-element');
    fixture.detectChanges();
    expect(root.querySelector('section h2')).not.toBeNull();
    expect(root.textContent).toContain('1 of 12 solved');
    expect(root.querySelector('a[href="/drills/drill-typo-property"]')).not.toBeNull();
    expect(root.querySelector('a[href="/drills"]')).not.toBeNull();
  });

  it('is hidden when every drill is solved', () => {
    const { fixture, root, drills } = render();
    for (const d of DRILL_INDEX) drills.markSolved(d.id);
    fixture.detectChanges();
    expect(root.querySelector('section')).toBeNull();
  });
});
