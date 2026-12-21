import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { EDITOR_TYPES_URL } from '../workspace/code-editor.component';
import { CAPSTONE_STEPS, CAPSTONE_STORAGE_KEY, projectAt } from './capstone-steps';
import { CapstonePageComponent } from './capstone-page.component';

describe('CapstonePageComponent', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  async function open() {
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: EDITOR_TYPES_URL, useValue: null }] });
    const fixture = TestBed.createComponent(CapstonePageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const text = (id: string) => root.querySelector(`[data-testid="${id}"]`)?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
    const click = (selector: string) => {
      root.querySelector<HTMLElement>(selector)!.click();
      fixture.detectChanges();
    };
    /** The project as the page holds it right now, not as the delayed save last wrote it. */
    const workspace = fixture.componentInstance as unknown as { workspace: { files(): Record<string, string>; flush(): void; edit(path: string, value: string): void } };
    return { fixture, root, text, click, project: () => workspace.workspace.files(), flush: () => workspace.workspace.flush(), edit: (path: string, value: string) => workspace.workspace.edit(path, value) };
  }

  it('opens on step 1 with its own project, apart from the lessons', async () => {
    const { root, text, project, flush } = await open();
    expect(text('capstone-title')).toBe('Capstone: My Library');
    expect(text('step-title')).toBe('A book card');
    expect(text('capstone-progress')).toBe('0 of 4 done');
    expect(root.querySelector('[data-testid="next-check"]')).not.toBeNull();

    expect(Object.keys(project())).toContain('book-card.ts');
    flush();
    expect(JSON.parse(localStorage.getItem(CAPSTONE_STORAGE_KEY)!).files['book-card.ts']).toBeDefined();
    expect(localStorage.getItem('angular-lab:workspace:v1')).toBeNull();
  });

  /** A learner who finished the first `count` steps: their progress is saved, so those steps can be opened. */
  function finished(count: number) {
    localStorage.setItem('angular-lab:capstone:progress', JSON.stringify({ step: 0, reached: 0, done: Array.from({ length: count }, (_, i) => i) }));
  }

  it('moves between the steps and adds each step\'s starter files', async () => {
    finished(4);
    const { fixture, text, click, project } = await open();
    click('[data-step="pages"]');
    expect(text('step-title')).toBe('Pages');
    expect(project()['app.routes.ts']).toBe(projectAt(3)['app.routes.ts']);

    click('[data-testid="next-step"]');
    expect(text('step-title')).toBe('From a server');
    click('[data-testid="previous-step"]');
    click('[data-testid="previous-step"]');
    expect(text('step-title')).toBe('A form');
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('going back does not undo anything: the project keeps the later files', async () => {
    finished(5);
    const { click, project } = await open();
    click('[data-step="server"]');
    click('[data-step="card"]');
    expect(project()['fake-backend.ts']).toBeDefined();
    expect(project()['home-page.ts']).toBe(projectAt(4)['home-page.ts']);
  });

  it('keeps the steps ahead locked until the ones before them are done, so no step brings in a solution unearned', async () => {
    const { root, text, click, project } = await open();
    const store = root.querySelector<HTMLButtonElement>('[data-step="store"]')!;
    expect(store.disabled).toBe(true);
    expect(root.querySelector<HTMLButtonElement>('[data-step="tests"]')!.disabled).toBe(true);
    expect(root.querySelector<HTMLButtonElement>('[data-testid="next-step"]')!.disabled).toBe(true);

    store.click();
    click('[data-testid="next-step"]');
    expect(text('step-title')).toBe('A book card');
    expect(project()['book-card.ts']).toBe(projectAt(0)['book-card.ts']);
  });

  it('opens the next step once the current one is done', async () => {
    const { fixture, root, text, click, edit } = await open();
    edit('book-card.ts', CAPSTONE_STEPS[0].solution['book-card.ts']);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(root.querySelector<HTMLButtonElement>('[data-step="store"]')!.disabled).toBe(false);
    expect(root.querySelector<HTMLButtonElement>('[data-step="pages"]')!.disabled).toBe(true);
    click('[data-testid="next-step"]');
    expect(text('step-title')).toBe('A store');
  });

  it('lets the learner start over at any time', async () => {
    const { root } = await open();
    expect(root.querySelector('[data-testid="start-over"]')).not.toBeNull();
  });

  it('ticks the checks as the learner writes, and marks the step done', async () => {
    const { fixture, root, text, edit } = await open();
    edit('book-card.ts', CAPSTONE_STEPS[0].solution['book-card.ts']);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(text('capstone-progress')).toBe('4 of 4 done');
    expect(root.querySelector('[data-testid="step-complete"]')).not.toBeNull();
    expect(root.querySelector('[data-step="card"]')!.textContent).not.toContain('1');
    expect(JSON.parse(localStorage.getItem('angular-lab:capstone:progress')!).done).toEqual([0]);
  });

  it('remembers the step it was on', async () => {
    finished(1);
    const first = await open();
    first.click('[data-step="store"]');
    first.fixture.destroy();
    TestBed.resetTestingModule();

    const second = await open();
    expect(second.text('step-title')).toBe('A store');
  });

  it('shows the hint with the first check that is not done yet', async () => {
    const { text, click } = await open();
    click('[data-testid="hint-toggle"]');
    expect(text('hint-next')).toContain('Start with:');
    expect(text('hint-next')).toContain('book = input.required<Book>()');
  });
});
