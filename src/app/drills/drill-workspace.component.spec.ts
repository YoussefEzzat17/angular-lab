import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { AnalyticsService } from '../core/analytics/analytics.service';
import { EDITOR_TYPES_URL } from '../workspace/code-editor.component';
import { PreviewPaneComponent } from '../workspace/preview-pane.component';
import { WorkspaceService } from '../workspace/workspace.service';
import { DrillPageComponent } from './drill-page.component';
import { DrillWorkspaceComponent } from './drill-workspace.component';
import { drillById } from './drills-data';

describe('DrillWorkspaceComponent', () => {
  const id = 'drill-unknown-element';
  let track: jasmine.Spy;

  async function open() {
    localStorage.clear();
    spyOn(PreviewPaneComponent.prototype, 'run');
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'drills/:id', component: DrillPageComponent }]), { provide: EDITOR_TYPES_URL, useValue: null }],
    });
    track = spyOn(TestBed.inject(AnalyticsService), 'track');
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(`/drills/${id}`, DrillPageComponent);
    await harness.fixture.whenStable();
    harness.detectChanges();
    const root = harness.routeNativeElement as HTMLElement;
    const q = (testId: string) => root.querySelector<HTMLElement>(`[data-testid="${testId}"]`);
    const click = (testId: string) => {
      q(testId)!.click();
      harness.detectChanges();
    };
    const workspace = harness.routeDebugElement!.query(By.directive(DrillWorkspaceComponent)).injector.get(WorkspaceService);
    return { harness, root, q, click, workspace };
  }

  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('keeps the solution locked until hint 3 is open, then shows it, and sends no Build-it event', async () => {
    const { q, click } = await open();
    expect(q('solution-locked')).not.toBeNull();
    click('solution-toggle');
    expect(q('solution')).toBeNull();

    click('hint-toggle');
    click('ladder-next');
    click('ladder-next');
    click('ladder-next');
    expect(q('solution-locked')).toBeNull();
    expect(q('ladder-3')!.textContent).toContain('Start with:');
    click('solution-toggle');
    expect(q('solution')!.textContent).toContain('imports: [TaskCard]');
    click('compare-toggle');
    expect(q('compare-note')).not.toBeNull();

    expect(track.calls.allArgs().map((a) => a[0])).toEqual(['drill_opened']);
  });

  it('puts the broken files back only after the learner confirms', async () => {
    const { harness, q, click, workspace } = await open();
    const drill = drillById(id)!;
    workspace.edit('app.ts', drill.solution['app.ts']);
    harness.detectChanges();

    click('start-over');
    expect(workspace.files()['app.ts']).toBe(drill.solution['app.ts']);
    // The dialog's confirm button is the one labelled "Start over".
    const confirm = Array.from((harness.routeNativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('app-confirm-dialog button')).find((b) => b.textContent?.includes('Start over'));
    confirm!.click();
    harness.detectChanges();
    expect(workspace.files()['app.ts']).toBe(drill.start['app.ts']);
    expect(q('start-over')).not.toBeNull();
  });
});
