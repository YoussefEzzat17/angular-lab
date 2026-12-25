import { HttpErrorResponse, HttpHeaders, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { AccountService, SLOW_AFTER_MS, toFailure } from './account.service';

const ANN = { id: '1', email: 'ann@example.com', displayName: 'Ann' };

describe('AccountService', () => {
  let service: AccountService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(AccountService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('starts as a guest that has not been checked yet', () => {
    expect(service.signedIn()).toBeFalse();
    expect(service.ready()).toBeFalse();
  });

  it('restore() signs the visitor in when the session cookie is still good', async () => {
    const done = service.restore();
    http.expectOne('/api/auth/me').flush(ANN);
    await done;
    expect(service.user()).toEqual(ANN);
    expect(service.ready()).toBeTrue();
  });

  it('restore() does not undo a sign-in that finished while it was waiting for a slow server', async () => {
    const restoring = service.restore();
    const login = service.login('ann@example.com', 'secret-pass');
    http.expectOne('/api/auth/login').flush(ANN);
    await login;
    http.expectOne('/api/auth/me').flush({}, { status: 401, statusText: 'Unauthorized' });
    await restoring;
    expect(service.user()).toEqual(ANN);
  });

  it('restore() leaves the visitor a guest on 401, and also when the server cannot be reached', async () => {
    let done = service.restore();
    http.expectOne('/api/auth/me').flush({}, { status: 401, statusText: 'Unauthorized' });
    await done;
    expect(service.signedIn()).toBeFalse();
    expect(service.ready()).toBeTrue();

    done = service.restore();
    http.expectOne('/api/auth/me').error(new ProgressEvent('error'));
    await done;
    expect(service.signedIn()).toBeFalse();
  });

  it('restore() reports a slow answer as the server waking up, and clears it once the answer comes', async () => {
    jasmine.clock().install();
    try {
      const done = service.restore();
      jasmine.clock().tick(SLOW_AFTER_MS - 1);
      expect(service.waking()).toBeFalse();
      jasmine.clock().tick(1);
      expect(service.waking()).toBeTrue();
      http.expectOne('/api/auth/me').flush({}, { status: 401, statusText: 'Unauthorized' });
      await done;
      expect(service.waking()).toBeFalse();
    } finally {
      jasmine.clock().uninstall();
    }
  });

  it('login() stores the user and returns null on success', async () => {
    const result = service.login('ann@example.com', 'secret-pass');
    const req = http.expectOne('/api/auth/login');
    expect(req.request.body).toEqual({ email: 'ann@example.com', password: 'secret-pass' });
    req.flush(ANN);
    expect(await result).toBeNull();
    expect(service.name()).toBe('Ann');
  });

  it('login() returns a failure and stays a guest when the credentials are wrong', async () => {
    const result = service.login('ann@example.com', 'nope');
    http.expectOne('/api/auth/login').flush({ message: 'Email or password is incorrect.' }, { status: 401, statusText: 'Unauthorized' });
    expect((await result)?.kind).toBe('credentials');
    expect(service.signedIn()).toBeFalse();
  });

  it('register() sends the display name', async () => {
    const result = service.register('ann@example.com', 'secret-pass', 'Ann');
    const req = http.expectOne('/api/auth/register');
    expect(req.request.body.displayName).toBe('Ann');
    req.flush(ANN, { status: 201, statusText: 'Created' });
    await result;
    expect(service.signedIn()).toBeTrue();
  });

  it('loginWithGoogle() sends the Google credential and signs in with the account it returns', async () => {
    const done = service.loginWithGoogle('google-id-token');
    const req = http.expectOne('/api/auth/google');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ credential: 'google-id-token' });
    req.flush(ANN);
    expect(await done).toBeNull();
    expect(service.user()).toEqual(ANN);
  });

  it('loginWithGoogle() passes on the server message when the account cannot be used', async () => {
    const done = service.loginWithGoogle('google-id-token');
    http.expectOne('/api/auth/google').flush({ message: 'An account with this email already exists. Sign in with your password.' }, { status: 409, statusText: 'Conflict' });
    const failure = await done;
    expect(failure?.kind).toBe('conflict');
    expect(failure?.message).toContain('Sign in with your password');
    expect(service.signedIn()).toBeFalse();
  });

  it('name() falls back to the part of the email before the @', () => {
    service.user.set({ ...ANN, displayName: '' });
    expect(service.name()).toBe('ann');
  });

  it('logout() ends the local session even when the server cannot be reached', async () => {
    service.user.set(ANN);
    const done = service.logout();
    http.expectOne('/api/auth/logout').error(new ProgressEvent('error'));
    await done;
    expect(service.signedIn()).toBeFalse();
  });
});

describe('toFailure', () => {
  const http = (status: number, error: unknown = {}) => new HttpErrorResponse({ status, error });

  it('maps each status to a kind and keeps the server field messages', () => {
    expect(toFailure(http(400, { message: 'bad', fields: { password: 'too short' } }))).toEqual({ kind: 'validation', message: 'bad', fields: { password: 'too short' } });
    expect(toFailure(http(401)).kind).toBe('credentials');
    expect(toFailure(http(409)).kind).toBe('conflict');
    expect(toFailure(http(500)).kind).toBe('server');
  });

  it('tells how long to wait after too many attempts, rounded up to minutes', () => {
    const limited = (retryAfter?: string) =>
      toFailure(new HttpErrorResponse({ status: 429, error: {}, headers: retryAfter ? new HttpHeaders({ 'Retry-After': retryAfter }) : undefined }));
    expect(limited('240').kind).toBe('limited');
    expect(limited('240').message).toContain('4 minutes');
    expect(limited('30').message).toContain('1 minute.');
    expect(limited().message).toContain('wait a few minutes');
  });

  it('reads a gateway error as the server still waking up', () => {
    for (const status of [502, 503, 504]) {
      const failure = toFailure(http(status));
      expect(failure.kind).toBe('unreachable');
      expect(failure.message).toContain('waking up');
    }
  });

  it('treats status 0 and non-HTTP errors as the server being unreachable', () => {
    expect(toFailure(http(0)).kind).toBe('unreachable');
    expect(toFailure(new Error('timeout')).kind).toBe('unreachable');
  });
});
