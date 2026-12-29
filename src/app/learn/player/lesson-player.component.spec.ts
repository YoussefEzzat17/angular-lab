import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { TOPICS } from '../../core/data/topics';
import { BookmarkService } from '../../core/services/bookmark.service';
import { ProgressService } from '../../core/services/progress.service';
import { ToastService } from '../../core/services/toast.service';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { RevealService } from '../../shared/reveal.service';
import { LessonPlayerComponent, SECTION_END_SETTLE_MS } from './lesson-player.component';
import { LessonSectionDirective } from './lesson-section.directive';

@Component({
  standalone: true,
  imports: [LessonPlayerComponent, LessonSectionDirective, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <app-lesson-player [topicId]="'binding'" [section]="section()">
      <ng-template appLessonSection="overview"><app-page-header title="Data Binding">Intro</app-page-header><p data-testid="body-overview">Overview body</p></ng-template>
      <ng-template appLessonSection="interpolation"><p data-testid="body-interpolation">Interpolation body</p></ng-template>
      <ng-template appLessonSection="property-binding"><p data-testid="body-property">Property body</p></ng-template>
      <ng-template appLessonSection="event-binding"><p data-testid="body-event">Event body</p></ng-template>
      <ng-template appLessonSection="two-way"><p data-testid="body-two-way">Two-way body</p></ng-template>
    </app-lesson-player>
  `,
})
class HostComponent {
  readonly section = signal<string | undefined>('interpolation');
}

/** Stands in for the browser's IntersectionObserver so a test decides when the end of a section is on screen. */
class FakeIntersectionObserver {
  static instances: FakeIntersectionObserver[] = [];
  readonly observe = jasmine.createSpy('observe');
  readonly disconnect = jasmine.createSpy('disconnect');
  constructor(private readonly callback: IntersectionObserverCallback) {
    FakeIntersectionObserver.instances.push(this);
  }
  intersect(isIntersecting: boolean): void {
    this.callback([{ isIntersecting } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
  }
}

/** The sections of the topic the host uses, read from the data so these tests survive lessons growing. */
const SECTIONS = TOPICS.find((t) => t.id === 'binding')!.sections;
const position = (id: string) => SECTIONS.findIndex((s) => s.id === id) + 1;
const titleOf = (id: string) => SECTIONS.find((s) => s.id === id)!.title;

describe('LessonPlayerComponent', () => {
  /** `null` means no section in the URL (a default parameter would turn `undefined` into 'interpolation'). */
  function setup(section: string | null = 'interpolation', seed?: () => void) {
    localStorage.clear();
    seed?.();
    // The entrance reveal has its own observer; it is left out so these tests see only the section-end one.
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: RevealService, useValue: { observe: () => () => undefined } }] });
    const router = TestBed.inject(Router);
    const navigate = spyOn(router, 'navigate').and.resolveTo(true);
    const scrollIntoView = spyOn(HTMLElement.prototype, 'scrollIntoView');
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.section.set(section ?? undefined);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const has = (testId: string) => root.querySelector(`[data-testid="${testId}"]`) !== null;
    const headerText = () => root.querySelector('header')?.textContent?.replace(/\s+/g, ' ').trim();
    const navButtons = () => Array.from(root.querySelectorAll<HTMLButtonElement>('nav[aria-label="Section navigation"] button'));
    /** What the router does after a navigation: hand the player the new :section, then let it render. */
    const arrive = async (id: string) => {
      fixture.componentInstance.section.set(id);
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
    };
    const sectionTabs = () => Array.from(root.querySelectorAll<HTMLAnchorElement>('nav[aria-label="Lesson sections"] a[data-section-tab]'));
    return { fixture, root, has, headerText, navButtons, navigate, scrollIntoView, arrive, sectionTabs };
  }

  const realObserver = window.IntersectionObserver;
  beforeEach(() => {
    // The player ignores "section end reached" in a background tab; the window that runs the suite may be one.
    spyOnProperty(document, 'visibilityState').and.returnValue('visible');
    // Focus left over from another spec would change which of the focus rules these tests meet.
    (document.activeElement as HTMLElement | null)?.blur();
    FakeIntersectionObserver.instances = [];
    window.IntersectionObserver = FakeIntersectionObserver as unknown as typeof IntersectionObserver;
  });
  afterEach(() => {
    window.IntersectionObserver = realObserver;
    localStorage.clear();
  });

  /** The observer watching the end of the section on screen: the newest one that is still connected. */
  const endObserver = () => FakeIntersectionObserver.instances.filter((o) => o.disconnect.calls.count() === 0).pop()!;

  it('shows only the section from the URL', () => {
    const { has } = setup('property-binding');

    expect(has('body-property')).toBeTrue();
    expect(has('body-interpolation')).toBeFalse();
    expect(has('body-event')).toBeFalse();
  });

  it('swaps the content when the section changes', () => {
    const { fixture, has } = setup('interpolation');

    fixture.componentInstance.section.set('event-binding');
    fixture.detectChanges();

    expect(has('body-event')).toBeTrue();
    expect(has('body-interpolation')).toBeFalse();
  });

  it('says which section of how many the learner is on', () => {
    const { headerText } = setup('event-binding');

    expect(headerText()).toContain(`Section ${position('event-binding')} of ${SECTIONS.length}`);
    expect(headerText()).toContain(titleOf('event-binding'));
  });

  it('records the visit so Continue can bring the learner back', () => {
    setup('property-binding');

    const progress = TestBed.inject(ProgressService);

    expect(progress.getLastSection('binding')).toBe('property-binding');
    expect(progress.isVisited('/learn/binding')).toBeTrue();
  });

  it('opens the last visited section when the URL has none', () => {
    const { has } = setup(null, () =>
      localStorage.setItem(
        'angular-lab:progress',
        JSON.stringify({ version: 2, topics: { binding: { sectionsDone: [], attempts: [], lastSectionId: 'event-binding' } }, activity: [] }),
      ),
    );

    expect(has('body-event')).toBeTrue();
    expect(has('body-overview')).toBeFalse();
  });

  it('opens the first section when the URL has none and nothing was visited', () => {
    const { has } = setup(null);

    expect(has('body-overview')).toBeTrue();
  });

  it('falls back to the first section for an id that does not exist', () => {
    const { has } = setup('no-such-section');

    expect(has('body-overview')).toBeTrue();
  });

  it('saves the section for later and tells the learner', () => {
    const { root, fixture } = setup('interpolation');

    root.querySelector<HTMLButtonElement>('button[aria-pressed]')!.click();
    fixture.detectChanges();

    expect(TestBed.inject(BookmarkService).isBookmarked('binding', 'interpolation')).toBeTrue();
    expect(TestBed.inject(ToastService).toasts()[0].title).toBe('Added to Saved Topics');
    expect(root.querySelector('button[aria-pressed]')?.getAttribute('aria-pressed')).toBe('true');
  });

  it('removes the bookmark on a second press', () => {
    const { root, fixture } = setup('interpolation');
    const press = () => {
      root.querySelector<HTMLButtonElement>('button[aria-pressed]')!.click();
      fixture.detectChanges();
    };

    press();
    press();

    expect(TestBed.inject(BookmarkService).isBookmarked('binding', 'interpolation')).toBeFalse();
    expect(TestBed.inject(ToastService).toasts().at(-1)?.title).toBe('Removed from Saved Topics');
  });

  it('marks the section done and moves on when the learner presses Next', () => {
    const { navButtons, navigate } = setup('interpolation');

    navButtons().at(-1)!.click();

    expect(TestBed.inject(ProgressService).isSectionDone('binding', 'interpolation')).toBeTrue();
    expect(navigate).toHaveBeenCalledWith(['/learn', 'binding', 'property-binding']);
  });

  it('goes to the quiz from the last section, and finishes that section first', () => {
    const lastId = SECTIONS.at(-1)!.id;
    const { navButtons, navigate } = setup(lastId);

    navButtons().at(-1)!.click();

    expect(TestBed.inject(ProgressService).isSectionDone('binding', lastId)).toBeTrue();
    expect(navigate).toHaveBeenCalledWith(['/learn', 'binding', 'quiz']);
  });

  it('jumps to a section from its dot without marking the current one done', () => {
    const { root, navigate } = setup('interpolation');

    root.querySelector<HTMLButtonElement>(`[aria-label="Section ${position('event-binding')}: ${titleOf('event-binding')}"]`)!.click();

    expect(navigate).toHaveBeenCalledWith(['/learn', 'binding', 'event-binding']);
    expect(TestBed.inject(ProgressService).isSectionDone('binding', 'interpolation')).toBeFalse();
  });

  it('keeps the section bar sticky on its host, where it has room to move', () => {
    const { root } = setup('interpolation');

    const host = root.querySelector('app-section-nav-bar')!;

    expect(host.classList).toContain('sticky');
    expect(host.classList).toContain('bottom-0');
  });

  it('opens the next section at its top, even when Next is pressed far down the page', async () => {
    const { root, navButtons, scrollIntoView, arrive } = setup('interpolation');

    navButtons().at(-1)!.click();
    await arrive('property-binding');

    // Instant: Next is pressed often, and a glide back up a long section would make every press wait.
    expect(scrollIntoView).toHaveBeenCalledOnceWith({ block: 'start', behavior: 'auto' });
    const scrolled: unknown = scrollIntoView.calls.mostRecent().object;
    expect(scrolled).toBe(root.querySelector('header'));
  });

  it('does not scroll or move focus when the lesson first opens', async () => {
    const { fixture, scrollIntoView } = setup('interpolation');
    await fixture.whenStable();

    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(document.activeElement?.tagName).not.toBe('H1');
  });

  it('keeps focus on the bottom bar and announces the new section when Next is pressed there', async () => {
    const { root, navButtons, arrive } = setup('interpolation');
    const next = navButtons().at(-1)!;

    next.focus();
    next.click();
    await arrive('property-binding');

    expect(document.activeElement).toBe(next);
    expect(root.querySelector('[aria-live="polite"]')?.textContent).toContain(
      `Section ${position('property-binding')} of ${SECTIONS.length}: ${titleOf('property-binding')}`,
    );
  });

  it('moves focus to the new section title when the learner arrives another way (tab, sidebar, link)', async () => {
    const { root, arrive } = setup('interpolation');

    await arrive('event-binding');

    expect(document.activeElement).toBe(root.querySelector('h1'));
    expect(root.querySelector('h1')?.textContent?.trim()).toBe(titleOf('event-binding'));
  });

  it('heads the page with breadcrumbs and one h1, the section title', () => {
    const { root } = setup('overview');

    const crumbs = root.querySelector('nav[aria-label="Breadcrumb"]')?.textContent?.replace(/\s+/g, ' ').trim();
    expect(crumbs).toContain('Fundamentals');
    expect(crumbs).toContain('Data Binding');
    expect(root.querySelectorAll('h1').length).toBe(1);
    expect(root.querySelector('h1')?.textContent?.trim()).toBe(titleOf('overview'));
    // The topic intro inside the section steps down to h2.
    expect(root.querySelector('app-page-header h2')?.textContent?.trim()).toBe('Data Binding');
  });

  it('lists every section as a tab, marks the current and done ones, and links each to its URL', () => {
    const { root, sectionTabs } = setup('property-binding', () =>
      localStorage.setItem(
        'angular-lab:progress',
        JSON.stringify({ version: 2, topics: { binding: { sectionsDone: ['overview'], attempts: [] } }, activity: [] }),
      ),
    );

    const tabs = sectionTabs();
    expect(tabs.map((t) => t.dataset['sectionTab'])).toEqual(SECTIONS.map((s) => s.id));
    expect(tabs.find((t) => t.getAttribute('aria-current') === 'step')?.dataset['sectionTab']).toBe('property-binding');
    expect(tabs[0].textContent).toContain('done');
    expect(tabs[0].getAttribute('href')).toBe('/learn/binding/overview');
    expect(root.querySelector('[data-testid="quiz-tab-locked"]')).not.toBeNull();
  });

  it('unlocks the quiz tab once every section is done', () => {
    const { root } = setup('overview', () =>
      localStorage.setItem(
        'angular-lab:progress',
        JSON.stringify({ version: 2, topics: { binding: { sectionsDone: SECTIONS.map((s) => s.id), attempts: [] } }, activity: [] }),
      ),
    );

    expect(root.querySelector('[data-testid="quiz-tab-locked"]')).toBeNull();
    const quiz = Array.from(root.querySelectorAll('nav[aria-label="Lesson sections"] a')).find((a) => a.textContent?.includes('Quiz'));
    expect(quiz?.getAttribute('href')).toBe('/learn/binding/quiz');
  });

  it('marks the current dot as the current step', () => {
    const { root } = setup('property-binding');

    const current = root.querySelector('nav[aria-label="Section navigation"] [aria-current="step"]');

    expect(current?.getAttribute('aria-label')).toBe(`Section ${position('property-binding')}: ${titleOf('property-binding')}`);
  });
  describe('finishing a section by reaching its end', () => {
    it('marks the section done once its end has stayed on screen', fakeAsync(() => {
      const { fixture, root } = setup('interpolation');
      const progress = TestBed.inject(ProgressService);
      expect(progress.isSectionDone('binding', 'interpolation')).toBeFalse();

      endObserver().intersect(true);
      expect(progress.isSectionDone('binding', 'interpolation')).toBeFalse();
      tick(SECTION_END_SETTLE_MS);
      fixture.detectChanges();

      expect(progress.isSectionDone('binding', 'interpolation')).toBeTrue();
      expect(root.querySelector('[aria-live="polite"]')?.textContent).toContain('Section marked as done');
    }));

    it('ignores an end that leaves the screen before the settle time', fakeAsync(() => {
      setup('interpolation');
      const observer = endObserver();

      observer.intersect(true);
      tick(SECTION_END_SETTLE_MS - 100);
      observer.intersect(false);
      tick(SECTION_END_SETTLE_MS);

      expect(TestBed.inject(ProgressService).isSectionDone('binding', 'interpolation')).toBeFalse();
    }));

    it('records a section once, even if the end comes into view again', fakeAsync(() => {
      setup('interpolation');
      const progress = TestBed.inject(ProgressService);
      const observer = endObserver();

      observer.intersect(true);
      tick(SECTION_END_SETTLE_MS);
      observer.intersect(true);
      tick(SECTION_END_SETTLE_MS);

      expect(progress.recentActivity().filter((a) => a.kind === 'section-done' && a.sectionId === 'interpolation').length).toBe(1);
    }));

    it('does not watch a section that is already done', () => {
      setup('interpolation', () =>
        localStorage.setItem('angular-lab:progress', JSON.stringify({ version: 2, topics: { binding: { sectionsDone: ['interpolation'], attempts: [] } }, activity: [] })),
      );

      expect(FakeIntersectionObserver.instances.length).toBe(0);
    });

    it('stops watching one section when the learner moves to the next', async () => {
      const { arrive } = setup('interpolation');
      const first = endObserver();

      await arrive('property-binding');

      expect(first.disconnect).toHaveBeenCalled();
      expect(endObserver()).not.toBe(first);
    });
  });
});

describe('LessonPlayerComponent drill link', () => {
  @Component({
    standalone: true,
    imports: [LessonPlayerComponent],
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `<app-lesson-player [topicId]="topic()" [section]="section()" />`,
  })
  class DrillHostComponent {
    readonly topic = signal<'di' | 'pipes'>('di');
    readonly section = signal<string | undefined>(undefined);
  }

  function open(topicId: 'di' | 'pipes', drills?: object) {
    localStorage.clear();
    if (drills) localStorage.setItem('angular-lab:drills:v1', JSON.stringify(drills));
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: RevealService, useValue: { observe: () => () => undefined } }] });
    const fixture = TestBed.createComponent(DrillHostComponent);
    fixture.componentInstance.topic.set(topicId);
    const sections = TOPICS.find((t) => t.id === topicId)!.sections;
    fixture.componentInstance.section.set(sections[sections.length - 1].id);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  afterEach(() => localStorage.clear());

  it('offers the lesson\'s drill after the last section, next to Build it', () => {
    const link = open('di').querySelector<HTMLAnchorElement>('[data-testid="build-bridge"] [data-testid="drill-link"]')!;
    expect(link.getAttribute('href')).toBe('/drills/drill-no-provider');
    expect(link.textContent).toContain('Try a drill: fix a broken app');
  });

  it('goes to the next unsolved drill of the lesson', () => {
    const root = open('di', { solved: { 'drill-no-provider': '2027-01-04' }, runs: {} });
    expect(root.querySelector('[data-testid="drill-link"]')!.getAttribute('href')).toBe('/drills/drill-two-stores');
  });

  it('shows no drill link on a lesson without a drill', () => {
    const root = open('pipes');
    expect(root.querySelector('[data-testid="build-bridge"]')).not.toBeNull();
    expect(root.querySelector('[data-testid="drill-link"]')).toBeNull();
  });
});
