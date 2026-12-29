import { By } from '@angular/platform-browser';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { AnalyticsService } from '../core/analytics/analytics.service';
import { LanguageService } from '../core/i18n/language.service';
import { FIRE_CONFETTI } from '../core/services/gamification.service';
import { EDITOR_TYPES_URL } from '../workspace/code-editor.component';
import { PreviewPaneComponent, RUNNER_HINT_LINES } from '../workspace/preview-pane.component';
import { WorkspaceService } from '../workspace/workspace.service';
import { DrillPageComponent } from './drill-page.component';
import { DrillProgressService } from './drill-progress.service';
import { DrillWorkspaceComponent, SETTLE_MS } from './drill-workspace.component';
import { drillById } from './drills-data';
import { ARABIC_DRILLS } from './drills.ar';

describe('DrillPageComponent', () => {
  let track: jasmine.Spy;
  let confetti: jasmine.Spy;

  async function open(id: string, lang: 'en' | 'ar' = 'en') {
    localStorage.clear();
    // The sandbox is not started: the tests set the pane's state themselves.
    spyOn(PreviewPaneComponent.prototype, 'run');
    confetti = jasmine.createSpy('confetti');
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'drills/:id', component: DrillPageComponent }]),
        { provide: EDITOR_TYPES_URL, useValue: null },
        { provide: FIRE_CONFETTI, useValue: confetti },
      ],
    });
    TestBed.inject(LanguageService).lang.set(lang);
    track = spyOn(TestBed.inject(AnalyticsService), 'track');
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(`/drills/${id}`, DrillPageComponent);
    harness.detectChanges();
    await harness.fixture.whenStable();
    harness.detectChanges();
    const root = harness.routeNativeElement as HTMLElement;
    const q = (testId: string) => root.querySelector<HTMLElement>(`[data-testid="${testId}"]`);
    const click = (testId: string) => {
      q(testId)!.click();
      harness.detectChanges();
    };
    const child = harness.routeDebugElement?.query(By.directive(DrillWorkspaceComponent));
    return {
      harness, root, q, click,
      workspace: child?.injector.get(WorkspaceService),
      pane: child?.query(By.directive(PreviewPaneComponent))?.componentInstance as PreviewPaneComponent | undefined,
    };
  }

  afterEach(() => localStorage.clear());

  it('says so when the drill does not exist', async () => {
    const { root } = await open('nope');
    expect(root.textContent).toContain('This drill does not exist.');
    expect(root.querySelector('app-drill-workspace')).toBeNull();
  });

  it('keeps the drill in a project of its own, apart from the lessons', async () => {
    const { workspace } = await open('drill-no-provider');
    workspace!.flush();
    const saved = JSON.parse(localStorage.getItem('angular-lab:drill:drill-no-provider:v1')!);
    expect(Object.keys(saved.files)).toEqual(jasmine.arrayContaining(['task-store.ts', 'panels.ts', 'app.ts']));
    // Whatever the lessons' project holds, none of the drill's files went into it.
    expect(localStorage.getItem('angular-lab:workspace:v1') ?? '').not.toContain('task-store.ts');
  });

  it('shows the error as the preview prints it, and tracks the visit once', async () => {
    const { q } = await open('drill-no-provider');
    const report = drillById('drill-no-provider')!.report;
    expect(q('drill-error')!.textContent).toContain(report.kind === 'error' ? report.message : '');
    expect(q('drill-error')!.getAttribute('lang')).toBe('en');
    expect(track.calls.allArgs().filter((a) => a[0] === 'drill_opened')).toEqual([['drill_opened', 'drill-no-provider']]);
  });

  it('shows the Arabic copy on the Arabic site, with the error still English and left to right', async () => {
    const { harness, q, root, pane } = await open('drill-required-input', 'ar');
    const arabic = ARABIC_DRILLS['drill-required-input'];
    expect(root.querySelector('h1')!.textContent).toContain(arabic.title);
    const error = q('drill-error')!;
    expect(error.tagName).toBe('PRE');
    expect(error.getAttribute('lang')).toBe('en');
    expect(error.getAttribute('dir')).toBe('ltr');

    // The runner's NG0950 hint line (the answer) never shows in a drill, and neither does the plain-words explanation.
    pane!.error.set(`NG0950: Input is required but no value is available yet.\n${RUNNER_HINT_LINES[0]}`);
    pane!.lines.set([{ level: 'error', text: `NG0950: Input is required\n${RUNNER_HINT_LINES[0]}` }]);
    harness.detectChanges();
    expect(root.querySelector('[data-testid="preview-error"]')!.textContent).toContain('NG0950');
    expect(root.querySelector('[data-testid="preview-error"]')!.textContent).not.toContain(RUNNER_HINT_LINES[0]);
    expect(root.querySelector('[data-testid="preview-console"]')!.textContent).not.toContain(RUNNER_HINT_LINES[0]);
    expect(root.querySelector('[data-testid="error-help"]')).toBeNull();
  });

  describe('the solved rule', () => {
    const id = 'drill-unknown-element';
    beforeEach(() => jasmine.clock().install());
    afterEach(() => jasmine.clock().uninstall());

    it('does not count a drill whose files changed after the last Run, until the learner runs again', async () => {
      const { harness, click, q, workspace, pane } = await open(id);
      const drills = TestBed.inject(DrillProgressService);
      const markSolved = spyOn(drills, 'markSolved').and.callThrough();
      expect(drills.runs(id)).toBe(0); // the automatic run on opening is not counted

      // The fix is typed, and the preview still shows the old (clean) run.
      workspace!.edit('app.ts', drillById(id)!.solution['app.ts']);
      pane!.status.set('ready');
      pane!.error.set(null);
      pane!.lines.set([]);
      harness.detectChanges();
      expect(markSolved).not.toHaveBeenCalled();
      expect(q('drill-solved')).toBeNull();

      click('run');
      harness.detectChanges();
      jasmine.clock().tick(SETTLE_MS);
      harness.detectChanges();
      expect(markSolved).toHaveBeenCalledOnceWith(id);
      expect(drills.isSolved(id)).toBeTrue();
      expect(track.calls.allArgs().filter((a) => a[0] === 'drill_solved')).toEqual([['drill_solved', id, undefined, '1']]);
      expect(confetti).toHaveBeenCalledTimes(1);
      expect(q('drill-solved')!.textContent).toContain('What happened');
      const pageLink = q('drill-solved')!.querySelector<HTMLAnchorElement>('[data-testid="drill-error-page"]');
      expect(pageLink?.getAttribute('href')).toBe('/errors/ng0304');
      expect(pageLink?.textContent).toContain('Read the full page');

      // Editing again does not undo it or send it twice.
      workspace!.edit('app.ts', drillById(id)!.start['app.ts']);
      harness.detectChanges();
      click('run');
      expect(markSolved).toHaveBeenCalledTimes(1);
      expect(track.calls.allArgs().filter((a) => a[0] === 'drill_solved').length).toBe(1);
    });

    it('shows no link to the error page before the drill is solved', async () => {
      const { root } = await open(id);
      expect(root.querySelector('[data-testid="drill-error-page"]')).toBeNull();
      expect(root.querySelector('a[href*="/errors/"]')).toBeNull();
    });

    it('does not count a run that still shows the drill\'s own error', async () => {
      const { harness, click, workspace, pane } = await open(id);
      const markSolved = spyOn(TestBed.inject(DrillProgressService), 'markSolved');
      workspace!.edit('app.ts', drillById(id)!.solution['app.ts']);
      pane!.status.set('ready');
      pane!.lines.set([{ level: 'error', text: "NG0304: 'app-task-card' is not a known element" }]);
      click('run');
      harness.detectChanges();
      jasmine.clock().tick(SETTLE_MS * 2);
      harness.detectChanges();
      expect(markSolved).not.toHaveBeenCalled();
    });

    it('counts a clean run only after it has stayed ready for the settle time', async () => {
      const { harness, click, q, workspace, pane } = await open(id);
      const markSolved = spyOn(TestBed.inject(DrillProgressService), 'markSolved').and.callThrough();
      workspace!.edit('app.ts', drillById(id)!.solution['app.ts']);
      click('run');
      pane!.status.set('ready');
      harness.detectChanges();
      jasmine.clock().tick(500);
      harness.detectChanges();
      expect(markSolved).not.toHaveBeenCalled();
      expect(q('drill-solved')).toBeNull();
      jasmine.clock().tick(500);
      harness.detectChanges();
      expect(markSolved).toHaveBeenCalledOnceWith(id);
      expect(q('drill-solved')).not.toBeNull();
    });

    it('never counts a run whose own error code arrives after the pane said ready', async () => {
      const { harness, click, q, workspace, pane } = await open(id);
      const markSolved = spyOn(TestBed.inject(DrillProgressService), 'markSolved').and.callThrough();
      workspace!.edit('app.ts', drillById(id)!.solution['app.ts']);
      click('run');
      pane!.status.set('ready');
      harness.detectChanges();
      jasmine.clock().tick(300);
      pane!.lines.set([{ level: 'error', text: "NG0304: 'app-task-card' is not a known element" }]);
      harness.detectChanges();
      jasmine.clock().tick(2000);
      harness.detectChanges();
      expect(markSolved).not.toHaveBeenCalled();
      expect(q('drill-solved')).toBeNull();
    });

    it('starts the wait again on a new run', async () => {
      const { harness, click, workspace, pane } = await open(id);
      const markSolved = spyOn(TestBed.inject(DrillProgressService), 'markSolved').and.callThrough();
      workspace!.edit('app.ts', drillById(id)!.solution['app.ts']);
      click('run');
      pane!.status.set('ready');
      harness.detectChanges();
      jasmine.clock().tick(800);
      workspace!.edit('app.ts', drillById(id)!.solution['app.ts'] + '\n');
      click('run');
      jasmine.clock().tick(800);
      harness.detectChanges();
      expect(markSolved).not.toHaveBeenCalled();
      jasmine.clock().tick(200);
      harness.detectChanges();
      expect(markSolved).toHaveBeenCalledTimes(1);
    });
  });
});
