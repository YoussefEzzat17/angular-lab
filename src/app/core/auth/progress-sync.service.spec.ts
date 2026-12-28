import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { BookmarkService } from '../services/bookmark.service';
import { ProfileService } from '../services/profile.service';
import { ProgressService } from '../services/progress.service';
import { AccountService } from './account.service';
import { DrillProgressService } from '../../drills/drill-progress.service';
import { StudyPlanService } from '../plan/study-plan.service';
import { ProgressSyncService } from './progress-sync.service';

const ANN = { id: '1', email: 'ann@example.com', displayName: 'Ann' };
const flush = () => new Promise<void>((resolve) => setTimeout(resolve));

describe('ProgressSyncService', () => {
  let http: HttpTestingController;
  let account: AccountService;
  let progress: ProgressService;
  let bookmarks: BookmarkService;
  let profile: ProfileService;
  let plans: StudyPlanService;
  let drills: DrillProgressService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    account = TestBed.inject(AccountService);
    progress = TestBed.inject(ProgressService);
    bookmarks = TestBed.inject(BookmarkService);
    profile = TestBed.inject(ProfileService);
    plans = TestBed.inject(StudyPlanService);
    drills = TestBed.inject(DrillProgressService);
    TestBed.inject(ProgressSyncService);
    TestBed.tick();
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  /** Signs in and answers the first merge with what the account already holds. */
  async function signIn(remote: object = { topics: {}, bookmarks: [] }) {
    account.user.set(ANN);
    TestBed.tick();
    http.expectOne('/api/progress/merge').flush(remote);
    await flush();
  }

  it('does nothing on the network for a guest, and keeps the guest\'s progress', () => {
    progress.completeSection('binding', 'interpolation');
    TestBed.tick();
    http.expectNone(() => true);
    expect(progress.isSectionDone('binding', 'interpolation')).toBeTrue();
  });

  it('uploads what the browser holds when the visitor signs in', async () => {
    progress.completeSection('binding', 'interpolation');
    bookmarks.toggle('binding', 'interpolation');
    account.user.set(ANN);
    TestBed.tick();

    const req = http.expectOne('/api/progress/merge');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.topics.binding.sectionsDone).toEqual(['interpolation']);
    expect(req.request.body.bookmarks[0].sectionId).toBe('interpolation');
    req.flush({ topics: {}, bookmarks: [] });
    await flush();
  });

  it('adopts the account\'s copy afterwards, so progress made on another device appears', async () => {
    await signIn({
      topics: { binding: { sectionsDone: ['interpolation', 'events'], attempts: [] } },
      bookmarks: [{ topicId: 'binding', sectionId: 'events', at: '2026-01-01T00:00:00Z' }],
    });
    expect(progress.isSectionDone('binding', 'events')).toBeTrue();
    expect(bookmarks.isBookmarked('binding', 'events')).toBeTrue();
  });

  it('uses the account\'s name instead of asking for one', async () => {
    expect(profile.onboardingDone()).toBeFalse();
    await signIn();
    expect(profile.name()).toBe('Ann');
    expect(profile.onboardingDone()).toBeTrue();
  });

  it('keeps a name the visitor already chose', async () => {
    profile.setName('Annie');
    await signIn();
    expect(profile.name()).toBe('Annie');
  });

  it('does not overwrite a change made while the upload was in flight', async () => {
    account.user.set(ANN);
    TestBed.tick();
    const first = http.expectOne('/api/progress/merge');
    progress.completeSection('binding', 'events');
    first.flush({ topics: {}, bookmarks: [] });
    await flush();

    expect(progress.isSectionDone('binding', 'events')).toBeTrue();
    const second = http.expectOne('/api/progress/merge');
    expect(second.request.body.topics.binding.sectionsDone).toEqual(['events']);
    second.flush({ topics: { binding: { sectionsDone: ['events'], attempts: [] } }, bookmarks: [] });
    await flush();
  });

  it('tells the server about a reset, because a merge can only add', async () => {
    await signIn();
    progress.reset();
    const req = http.expectOne({ method: 'DELETE', url: '/api/progress' });
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
    await flush();
  });

  it('tells the server when a completed topic is un-completed', async () => {
    await signIn({ topics: { binding: { sectionsDone: [], completedAt: '2026-01-01T00:00:00Z', attempts: [] } }, bookmarks: [] });
    progress.toggleManualComplete('binding');
    const req = http.expectOne({ method: 'DELETE', url: '/api/progress/topics/binding/completion' });
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
    await flush();
  });

  it('tells the server when a bookmark is removed', async () => {
    await signIn({ topics: {}, bookmarks: [{ topicId: 'binding', sectionId: 'events', at: '2026-01-01T00:00:00Z' }] });
    bookmarks.toggle('binding', 'events');
    const req = http.expectOne({ method: 'DELETE', url: '/api/progress/bookmarks/binding/events' });
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
    await flush();
  });

  it('clears this browser on sign-out, so the next person does not inherit the progress', async () => {
    await signIn({ topics: { binding: { sectionsDone: ['events'], attempts: [] } }, bookmarks: [] });
    expect(progress.isSectionDone('binding', 'events')).toBeTrue();

    const done = TestBed.inject(ProgressSyncService).signOut();
    http.match('/api/progress/merge').forEach((r) => r.flush({ topics: {}, bookmarks: [] }));
    await flush();
    http.expectOne('/api/auth/logout').flush(null, { status: 204, statusText: 'No Content' });
    await done;
    TestBed.tick();

    expect(account.signedIn()).toBeFalse();
    expect(progress.isSectionDone('binding', 'events')).toBeFalse();
    expect(bookmarks.count()).toBe(0);
    expect(profile.name()).toBe('');
  });

  it('keeps progress on this device when the last upload before sign-out fails', async () => {
    await signIn();
    progress.completeSection('binding', 'events');
    TestBed.tick();

    const done = TestBed.inject(ProgressSyncService).signOut();
    await flush();
    http.expectOne('/api/progress/merge').flush({}, { status: 503, statusText: 'Service Unavailable' });
    await flush();
    http.expectOne('/api/auth/logout').flush(null, { status: 204, statusText: 'No Content' });
    await done;
    TestBed.tick();

    expect(account.signedIn()).toBeFalse();
    expect(progress.isSectionDone('binding', 'events')).toBeTrue();
  });

  it('waits for a merge that is already out before signing out', async () => {
    await signIn();
    progress.completeSection('binding', 'events');
    TestBed.tick();
    await new Promise<void>((resolve) => setTimeout(resolve, 1600));
    const first = http.expectOne('/api/progress/merge');

    const done = TestBed.inject(ProgressSyncService).signOut();
    await flush();
    http.expectNone('/api/auth/logout');
    first.flush({ topics: { binding: { sectionsDone: ['events'], attempts: [] } }, bookmarks: [] });
    await flush();
    http.match('/api/progress/merge').forEach((r) => r.flush({ topics: { binding: { sectionsDone: ['events'], attempts: [] } }, bookmarks: [] }));
    await flush();
    http.expectOne('/api/auth/logout').flush(null, { status: 204, statusText: 'No Content' });
    await done;
    TestBed.tick();

    expect(progress.isSectionDone('binding', 'events')).toBeFalse();
  });

  it('keeps the browser\'s copy and reports it when the server cannot be reached', async () => {
    progress.completeSection('binding', 'interpolation');
    account.user.set(ANN);
    TestBed.tick();
    http.expectOne('/api/progress/merge').flush({}, { status: 503, statusText: 'Service Unavailable' });
    await flush();

    expect(TestBed.inject(ProgressSyncService).status()).toBe('error');
    expect(progress.isSectionDone('binding', 'interpolation')).toBeTrue();
    expect(account.signedIn()).toBeTrue();
  });

  it('treats a 401 as the session having ended: back to guest, nothing erased', async () => {
    progress.completeSection('binding', 'interpolation');
    account.user.set(ANN);
    TestBed.tick();
    http.expectOne('/api/progress/merge').flush({}, { status: 401, statusText: 'Unauthorized' });
    await flush();
    TestBed.tick();

    expect(account.signedIn()).toBeFalse();
    expect(progress.isSectionDone('binding', 'interpolation')).toBeTrue();
  });
  it('uploads the plan with the rest of the progress', async () => {
    plans.start(8, 'reactivity');
    account.user.set(ANN);
    TestBed.tick();

    const req = http.expectOne('/api/progress/merge');
    expect(req.request.body.plan).toEqual(plans.plan()!);
    req.flush({ topics: {}, bookmarks: [] });
    await flush();
  });

  it('adopts a newer plan from the account, so a stop on another device wins', async () => {
    plans.start(8, 'fundamentals');
    const stopped = { ...plans.plan()!, stopped: true, updatedAt: new Date(Date.now() + 60_000).toISOString() };
    await signIn({ topics: {}, bookmarks: [], plan: stopped });

    expect(plans.plan()).toEqual(stopped);
    expect(plans.active()).toBeFalse();
  });

  it('keeps its own plan when the account sends none', async () => {
    plans.start(4, 'fundamentals');
    await signIn({ topics: {}, bookmarks: [], plan: null });
    expect(plans.active()).toBeTrue();
  });

  it('clears the plan from this browser on sign-out once the account holds it', async () => {
    plans.start(8, 'fundamentals');
    await signIn({ topics: {}, bookmarks: [], plan: plans.plan() });
    expect(plans.plan()).not.toBeNull();

    const done = TestBed.inject(ProgressSyncService).signOut();
    http.match('/api/progress/merge').forEach((r) => r.flush({ topics: {}, bookmarks: [], plan: plans.plan() }));
    await flush();
    http.expectOne('/api/auth/logout').flush(null, { status: 204, statusText: 'No Content' });
    await done;
    TestBed.tick();

    expect(plans.plan()).toBeNull();
    expect(localStorage.getItem('angular-lab:study-plan:v1')).toBeNull();
  });

  it('keeps the plan on this device when the last upload before sign-out fails', async () => {
    await signIn();
    plans.start(8, 'fundamentals');
    TestBed.tick();

    const done = TestBed.inject(ProgressSyncService).signOut();
    await flush();
    http.expectOne('/api/progress/merge').flush({}, { status: 503, statusText: 'Service Unavailable' });
    await flush();
    http.expectOne('/api/auth/logout').flush(null, { status: 204, statusText: 'No Content' });
    await done;
    TestBed.tick();

    expect(plans.plan()).not.toBeNull();
  });

  it('uploads the solved drills with the rest of the progress', async () => {
    drills.markSolved('drill-leak');
    account.user.set(ANN);
    TestBed.tick();

    const req = http.expectOne('/api/progress/merge');
    expect(req.request.body.drillsSolved).toEqual(['drill-leak']);
    req.flush({ topics: {}, bookmarks: [] });
    await flush();
  });

  it('adopts the account\'s solved drills after a merge: both devices end with both, counted once', async () => {
    drills.markSolved('drill-no-provider');
    await signIn({ topics: {}, bookmarks: [], drillsSolved: ['drill-leak', 'drill-no-provider'] });

    expect(drills.solved()).toEqual(['drill-leak', 'drill-no-provider']);
    expect(drills.solvedCount()).toBe(2);
  });

  it('clears the solved drills from this browser on sign-out once the account holds them', async () => {
    drills.markSolved('drill-leak');
    await signIn({ topics: {}, bookmarks: [], drillsSolved: ['drill-leak'] });

    const done = TestBed.inject(ProgressSyncService).signOut();
    http.match('/api/progress/merge').forEach((r) => r.flush({ topics: {}, bookmarks: [], drillsSolved: ['drill-leak'] }));
    await flush();
    http.expectOne('/api/auth/logout').flush(null, { status: 204, statusText: 'No Content' });
    await done;
    TestBed.tick();

    expect(drills.solvedCount()).toBe(0);
    expect(localStorage.getItem('angular-lab:drills:v1')).toBeNull();
  });

  it('keeps the solved drills on this device when the last upload before sign-out fails', async () => {
    await signIn();
    drills.markSolved('drill-leak');
    TestBed.tick();

    const done = TestBed.inject(ProgressSyncService).signOut();
    await flush();
    http.expectOne('/api/progress/merge').flush({}, { status: 503, statusText: 'Service Unavailable' });
    await flush();
    http.expectOne('/api/auth/logout').flush(null, { status: 204, statusText: 'No Content' });
    await done;
    TestBed.tick();

    expect(drills.solvedCount()).toBe(1);
  });
});
