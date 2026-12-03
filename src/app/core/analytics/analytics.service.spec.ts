import { TestBed } from '@angular/core/testing';

import { ProgressService } from '../services/progress.service';
import { AnalyticsService, FLUSH_AFTER_MS } from './analytics.service';

describe('AnalyticsService', () => {
  let service: AnalyticsService;
  let fetchSpy: jasmine.Spy;
  const sentBodies = () => fetchSpy.calls.all().filter((c) => c.args[0] === '/api/events').map((c) => JSON.parse(c.args[1].body));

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

  it('counts the editor once per lesson however often Run is pressed', async () => {
    service.editorRun('binding');
    service.editorRun('binding');
    service.editorRun('workspace');
    await service.flush();
    expect(sentBodies()[0].events.length).toBe(2);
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
    expect(body.events).toEqual([{ type: 'topic_started', topicId: 'binding' }]);
  });
});
