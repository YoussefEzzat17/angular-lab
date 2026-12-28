import { TestBed } from '@angular/core/testing';

import { ProgressService } from '../services/progress.service';
import { AnalyticsService, FLUSH_AFTER_MS } from './analytics.service';

describe('AnalyticsService', () => {
  let service: AnalyticsService;
  let fetchSpy: jasmine.Spy;
  const rawBodies = () => fetchSpy.calls.all().filter((c) => c.args[0] === '/api/events').map((c) => JSON.parse(c.args[1].body));
  /** The lesson events only: every page load also sends one 'visit', which has its own test. */
  const sentBodies = () =>
    rawBodies()
      .map((b) => ({ ...b, events: b.events.filter((e: { type: string }) => e.type !== 'visit') }))
      .filter((b) => b.events.length > 0);

  beforeEach(() => {
    localStorage.clear();
    document.cookie = 'XSRF-TOKEN=token-1; path=/';
    fetchSpy = spyOn(window, 'fetch').and.resolveTo(new Response(null, { status: 204 }));
    jasmine.clock().install();
    service = TestBed.inject(AnalyticsService);
    TestBed.runInInjectionContext(() => service.start());
  });

  afterEach(() => {
    jasmine.clock().uninstall();
    document.cookie = 'XSRF-TOKEN=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
  });

  it('waits a moment and sends a burst of events as one request, with the CSRF token', async () => {
    const progress = TestBed.inject(ProgressService);
    progress.markVisited('binding');
    progress.completeSection('binding', 'interpolation');
    progress.completeSection('binding', 'interpolation');
    expect(fetchSpy).not.toHaveBeenCalled();

    jasmine.clock().tick(FLUSH_AFTER_MS);
    await Promise.resolve();
    await Promise.resolve();
    const [body] = sentBodies();
    expect(body.events).toEqual([
      { type: 'topic_started', topicId: 'binding' },
      { type: 'section_completed', topicId: 'binding', sectionId: 'interpolation' },
    ]);
    expect(body.visitorId).toMatch(/^[0-9a-f-]{36}$/);
    expect(fetchSpy.calls.mostRecent().args[1].headers['X-XSRF-TOKEN']).toBe('token-1');
  });

  it('sends one visit per page load with the source, the device class and the language, and no lesson', async () => {
    await service.flush();
    const [visit] = rawBodies()[0].events;
    expect(visit.type).toBe('visit');
    expect(visit.topicId).toBeUndefined();
    expect(['mobile', 'tablet', 'desktop']).toContain(visit.device);
    expect(['en', 'ar']).toContain(visit.lang);
    expect(Object.keys(visit).sort()).not.toContain('url');
  });

  it('keeps the same visitor id across sends', async () => {
    service.track('quiz_passed', 'binding');
    await service.flush();
    service.track('quiz_failed', 'pipes');
    await service.flush();
    const [first, second] = sentBodies();
    expect(first.visitorId).toBe(second.visitorId);
  });

  it('records quiz results', async () => {
    TestBed.inject(ProgressService).recordQuizAttempt({
      id: 'a1', topicId: 'pipes', bankVersion: 1, submittedAt: new Date().toISOString(), score: 90, total: 6, passed: true, answers: {},
    } as never);
    await service.flush();
    expect(sentBodies()[0].events).toEqual([{ type: 'quiz_passed', topicId: 'pipes' }]);
  });

  it('sends the three exam events against the final-exam topic', async () => {
    service.track('exam_started', 'final-exam');
    service.track('exam_submitted', 'final-exam');
    service.track('certificate_viewed', 'final-exam');
    await service.flush();
    expect(sentBodies()[0].events).toEqual([
      { type: 'exam_started', topicId: 'final-exam' },
      { type: 'exam_submitted', topicId: 'final-exam' },
      { type: 'certificate_viewed', topicId: 'final-exam' },
    ]);
  });

  it('counts the editor once per lesson however often Run is pressed', async () => {
    service.editorRun('binding');
    service.editorRun('binding');
    service.editorRun('workspace');
    await service.flush();
    expect(sentBodies()[0].events.length).toBe(2);
  });

  it('sends hint_step with its rung as detail', async () => {
    service.track('hint_step', 'signals', undefined, '2');
    await service.flush();
    expect(sentBodies()[0].events).toEqual([{ type: 'hint_step', topicId: 'signals', detail: '2' }]);
  });

  it('sends check_failed once per check and lesson however often Run is pressed', async () => {
    service.checkFailed('signals', 1);
    service.checkFailed('signals', 1);
    service.checkFailed('signals', 1);
    service.checkFailed('signals', 2);
    await service.flush();
    expect(sentBodies()[0].events).toEqual([
      { type: 'check_failed', topicId: 'signals', detail: '1' },
      { type: 'check_failed', topicId: 'signals', detail: '2' },
    ]);
  });

  it('never puts a detail on an event that was not given one', async () => {
    service.track('solution_revealed', 'signals');
    service.track('compare_used', 'signals', undefined, undefined);
    await service.flush();
    expect(sentBodies()[0].events).toEqual([
      { type: 'solution_revealed', topicId: 'signals' },
      { type: 'compare_used', topicId: 'signals' },
    ]);
  });

  it('keeps events for later when the server cannot take them, and drops ones it refuses', async () => {
    fetchSpy.and.resolveTo(new Response(null, { status: 503 }));
    service.track('topic_started', 'binding');
    await service.flush();
    fetchSpy.and.resolveTo(new Response(null, { status: 204 }));
    await service.flush();
    expect(sentBodies().length).toBe(2);
    expect(sentBodies()[1].events).toEqual([{ type: 'topic_started', topicId: 'binding' }]);

    fetchSpy.and.resolveTo(new Response(null, { status: 400 }));
    service.track('topic_started', 'pipes');
    await service.flush();
    fetchSpy.calls.reset();
    await service.flush();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('sends what is waiting when the page is hidden, with keepalive', async () => {
    service.track('topic_started', 'binding');
    window.dispatchEvent(new Event('pagehide'));
    await Promise.resolve();
    await Promise.resolve();
    expect(fetchSpy.calls.mostRecent().args[1].keepalive).toBeTrue();
  });
});

describe('AnalyticsService before its code loaded', () => {
  it('sends on the events that happened before start()', async () => {
    localStorage.clear();
    const fetchSpy = spyOn(window, 'fetch').and.resolveTo(new Response(null, { status: 204 }));
    document.cookie = 'XSRF-TOKEN=t; path=/';
    const service = TestBed.inject(AnalyticsService);
    service.start([{ type: 'topic_started', topicId: 'binding' }]);
    await service.flush();
    document.cookie = 'XSRF-TOKEN=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    const body = JSON.parse(fetchSpy.calls.mostRecent().args[1]!.body as string);
    expect(body.events.filter((e: { type: string }) => e.type !== 'visit')).toEqual([{ type: 'topic_started', topicId: 'binding' }]);
  });
});
