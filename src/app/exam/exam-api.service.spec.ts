import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { ExamApiError, ExamApiService } from './exam-api.service';

describe('ExamApiService', () => {
  let api: ExamApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(ExamApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  /** Runs a call that is expected to fail and hands back the error it rejects with. */
  async function failure(call: Promise<unknown>): Promise<ExamApiError> {
    try {
      await call;
    } catch (error) {
      expect(error).toBeInstanceOf(ExamApiError);
      return error as ExamApiError;
    }
    throw new Error('the call should have been rejected');
  }

  it('asks for the status', async () => {
    const call = api.status();
    const req = http.expectOne('/api/exam/status');
    expect(req.request.method).toBe('GET');
    req.flush({ available: true, canStart: true, certificates: [], serverNow: '2026-12-05T17:00:00Z', rules: { questions: 50 } });
    expect((await call).available).toBeTrue();
  });

  it('starts an attempt with the confirmed name', async () => {
    const call = api.start('Sara Ali');
    const req = http.expectOne('/api/exam/attempts');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ confirmedName: 'Sara Ali' });
    req.flush({ id: 'a1', deadline: 'd', serverNow: 'n', questions: [], answers: {} }, { status: 201, statusText: 'Created' });
    expect((await call).id).toBe('a1');
  });

  it('loads an attempt, and the result of one', async () => {
    const attempt = api.attempt('a1');
    http.expectOne('/api/exam/attempts/a1').flush({ id: 'a1', questions: [], answers: {} });
    expect((await attempt).id).toBe('a1');

    const result = api.result('a1');
    http.expectOne('/api/exam/attempts/a1/result').flush({ attemptId: 'a1', percent: 80 });
    expect((await result).percent).toBe(80);
  });

  it('saves one answer by position with the chosen positions', async () => {
    const call = api.saveAnswer('x', 3, [1]);
    const req = http.expectOne('/api/exam/attempts/x/answers/3');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ choices: [1] });
    req.flush(null, { status: 204, statusText: 'No Content' });
    await call;
  });

  it('submits an attempt', async () => {
    const call = api.submit('a1');
    const req = http.expectOne('/api/exam/attempts/a1/submit');
    expect(req.request.method).toBe('POST');
    req.flush({ attemptId: 'a1', percent: 92, passed: true });
    expect((await call).percent).toBe(92);
  });

  it('reads a public certificate and builds the PDF address without a request', async () => {
    const call = api.certificate('AL-7K2M-9QXD');
    http.expectOne('/api/certificates/AL-7K2M-9QXD').flush({ id: 'AL-7K2M-9QXD', holderName: 'Sara Ali', percent: 80, distinction: false, issuedAt: '2026-12-05T10:00:00Z' });
    expect((await call).holderName).toBe('Sara Ali');
    expect(api.pdfUrl('AL-7K2M-9QXD')).toBe('/api/certificates/AL-7K2M-9QXD/pdf');
  });

  it('turns a 409 cooldown into an ExamApiError with the code and the time', async () => {
    const call = failure(api.start('Sara Ali'));
    http.expectOne('/api/exam/attempts').flush({ message: 'cooldown', fields: { cooldownUntil: '2026-12-06T17:00:00Z' } }, { status: 409, statusText: 'Conflict' });
    const error = await call;
    expect(error.status).toBe(409);
    expect(error.code).toBe('cooldown');
    expect(error.fields['cooldownUntil']).toBe('2026-12-06T17:00:00Z');
  });

  it('keeps the attempt id the server names with open_attempt and graded', async () => {
    const open = failure(api.start('Sara Ali'));
    http.expectOne('/api/exam/attempts').flush({ message: 'open_attempt', fields: { attemptId: 'a9' } }, { status: 409, statusText: 'Conflict' });
    expect((await open).fields['attemptId']).toBe('a9');

    const graded = failure(api.attempt('a9'));
    http.expectOne('/api/exam/attempts/a9').flush({ message: 'graded', fields: { attemptId: 'a9' } }, { status: 409, statusText: 'Conflict' });
    const error = await graded;
    expect(error.code).toBe('graded');
    expect(error.fields['attemptId']).toBe('a9');
  });

  it('names a 400 from validation "validation", with the server\'s field messages', async () => {
    const call = failure(api.start('x'));
    http.expectOne('/api/exam/attempts').flush({ message: 'Some fields are invalid.', fields: { confirmedName: 'too short' } }, { status: 400, statusText: 'Bad Request' });
    const error = await call;
    expect(error.code).toBe('validation');
    expect(error.fields['confirmedName']).toBe('too short');
  });

  it('maps a missing certificate, a lost connection and a sleeping server to their own codes', async () => {
    const missing = failure(api.certificate('AL-0000-0000'));
    http.expectOne('/api/certificates/AL-0000-0000').flush({ message: 'Not Found', fields: {} }, { status: 404, statusText: 'Not Found' });
    expect((await missing).code).toBe('not_found');

    const offline = failure(api.status());
    http.expectOne('/api/exam/status').error(new ProgressEvent('error'));
    const lost = await offline;
    expect(lost.code).toBe('unreachable');
    expect(lost.status).toBe(0);

    const waking = failure(api.status());
    http.expectOne('/api/exam/status').flush('<html>Bad gateway</html>', { status: 502, statusText: 'Bad Gateway' });
    expect((await waking).code).toBe('unreachable');
  });

  it('keeps the server\'s own code for a 503 bank_not_ready, and calls a signed-out call "unauthorized"', async () => {
    const notReady = failure(api.start('Sara Ali'));
    http.expectOne('/api/exam/attempts').flush({ message: 'bank_not_ready', fields: {} }, { status: 503, statusText: 'Service Unavailable' });
    expect((await notReady).code).toBe('bank_not_ready');

    const signedOut = failure(api.status());
    http.expectOne('/api/exam/status').flush(null, { status: 401, statusText: 'Unauthorized' });
    expect((await signedOut).code).toBe('unauthorized');
  });
});
