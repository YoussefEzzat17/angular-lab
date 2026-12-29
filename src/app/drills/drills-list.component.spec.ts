import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { DrillProgressService } from './drill-progress.service';
import { DrillsListComponent } from './drills-list.component';

describe('DrillsListComponent', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  function render(completed?: string[]) {
    if (completed) {
      const topics = Object.fromEntries(completed.map((id) => [id, { sectionsDone: [], attempts: [], completedAt: new Date().toISOString(), completedVia: 'quiz' }]));
      localStorage.setItem('angular-lab:progress', JSON.stringify({ version: 2, topics, activity: [] }));
    }
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(DrillsListComponent);
    fixture.detectChanges();
    return { fixture, root: fixture.nativeElement as HTMLElement };
  }

  it('lists the 12 drills as real links', () => {
    const { root } = render();
    const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('a[href^="/drills/drill-"]'));
    expect(links.length).toBe(12);
    expect(links[0].getAttribute('href')).toBe('/drills/drill-unknown-element');
    expect(links[0].textContent).toContain('The card that never shows');
    expect(links[0].textContent).toContain('5 min');
  });

  it('marks a solved drill with a tick and a hidden word', () => {
    const { fixture, root } = render();
    TestBed.inject(DrillProgressService).markSolved('drill-unknown-element');
    fixture.detectChanges();
    const row = root.querySelector('a[href="/drills/drill-unknown-element"]')!;
    expect(row.querySelector('.sr-only')!.textContent).toContain('Solved');
    expect(row.textContent).toContain('✓');
    expect(root.querySelector('a[href="/drills/drill-typo-property"]')!.textContent).not.toContain('✓');
  });

  it('says a drill is best after its lesson when the lesson is not completed yet', () => {
    const { root } = render(['components']);
    expect(root.querySelector('a[href="/drills/drill-unknown-element"]')!.textContent).not.toContain('Best after');
    expect(root.querySelector('a[href="/drills/drill-typo-property"]')!.textContent).toContain('Best after the Data Binding lesson');
  });
});
