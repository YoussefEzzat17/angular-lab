import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, TestRequest, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';

import { AccountService } from '../core/auth/account.service';
import { ToastService } from '../core/services/toast.service';
import { BuildProgressService } from './build-progress.service';
import { STARTER_PROJECT } from './starters';
import { WorkspaceSyncService } from './workspace-sync.service';
import { WorkspaceService } from './workspace.service';

const ANN = { id: '1', email: 'ann@example.com', displayName: 'Ann' };
const STATE_KEY = 'angular-lab:workspace-sync:v1';

interface Remote {
  revision: number;
  active: string | null;
  files: { path: string; content: string; base: string | null }[];
  built: string[];
}

/** The account's copy of the untouched starter project. */
const starterRemote = (revision: number, overrides: Record<string, string> = {}, built: string[] = []): Remote => ({
  revision,
  active: 'main.ts',
  files: Object.entries({ ...STARTER_PROJECT, ...overrides }).map(([path, content]) => ({ path, content, base: STARTER_PROJECT[path] ?? null })),
  built,
});

describe('WorkspaceSyncService', () => {
  let http: HttpTestingController;
  let account: AccountService;
  let workspace: WorkspaceService;
  let builds: BuildProgressService;
  let sync: WorkspaceSyncService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    account = TestBed.inject(AccountService);
    workspace = TestBed.inject(WorkspaceService);
    builds = TestBed.inject(BuildProgressService);
    sync = TestBed.inject(WorkspaceSyncService);
    TestBed.tick();
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  const get = (): TestRequest => {
    const req = http.expectOne('/api/workspace');
    expect(req.request.method).toBe('GET');
    return req;
  };
  const put = (): TestRequest => {
    const req = http.expectOne((r) => r.method === 'PUT' && r.url === '/api/workspace');
    return req;
  };
  /** Signs in and answers the first fetch with what the account holds. */
  function signIn(remote: Remote) {
    account.user.set(ANN);
    TestBed.tick();
    get().flush(remote);
    tick();
  }
  /** Answers a save the way the server does: it now holds exactly what was sent. */
  function accept(req: TestRequest, revision: number) {
    const body = req.request.body as { active: string; files: Remote['files']; built: string[] };
    req.flush({ revision, active: body.active, files: body.files, built: body.built } satisfies Remote);
    tick();
  }

  it('does nothing on the network for a guest, and keeps the guest\'s code', () => {
    workspace.edit('app.ts', 'my code');
    TestBed.tick();
    http.expectNone(() => true);
    expect(workspace.files()['app.ts']).toBe('my code');
  });

  it('uploads the project when the account has none yet, as revision 0', fakeAsync(() => {
    workspace.edit('app.ts', 'my code');
    signIn({ revision: 0, active: null, files: [], built: [] });

    const req = put();
    const body = req.request.body as { baseRevision: number; files: Remote['files'] };
    expect(body.baseRevision).toBe(0);
    expect(body.files.map((f) => f.path).sort()).toEqual(['app.ts', 'main.ts', 'styles.css']);
    expect(body.files.find((f) => f.path === 'app.ts')).toEqual({ path: 'app.ts', content: 'my code', base: STARTER_PROJECT['app.ts'] });
    accept(req, 1);

    expect(sync.status()).toBe('idle');
    expect(sync.dirty()).toBeFalse();
  }));

  it('follows the account on a fresh device: its code arrives, nothing is uploaded', fakeAsync(() => {
    signIn({ ...starterRemote(7, { 'app.ts': 'work from my laptop' }), active: 'app.ts' });

    expect(workspace.files()['app.ts']).toBe('work from my laptop');
    expect(workspace.baseOf('app.ts')).toBe(STARTER_PROJECT['app.ts']);
    expect(workspace.active()).toBe('app.ts');
    http.expectNone(() => true);
    expect(sync.dirty()).toBeFalse();
  }));

  it('uploads an edit once typing pauses, from the revision it last saw', fakeAsync(() => {
    signIn(starterRemote(3));
    workspace.edit('app.ts', 'changed');
    TestBed.tick();
    tick(1499);
    http.expectNone(() => true);
    tick(1);

    const req = put();
    expect((req.request.body as { baseRevision: number }).baseRevision).toBe(3);
    accept(req, 4);
    expect(sync.dirty()).toBeFalse();
  }));

  it('when another device saved first, merges and keeps both versions of a file both changed', fakeAsync(() => {
    const toasts = spyOn(TestBed.inject(ToastService), 'info');
    signIn(starterRemote(3));
    workspace.edit('app.ts', 'mine');
    workspace.edit('styles.css', 'h1 { color: red; }');
    TestBed.tick();
    tick(1500);

    put().flush(starterRemote(4, { 'app.ts': 'theirs' }), { status: 409, statusText: 'Conflict' });
    tick();

    const retry = put();
    const body = retry.request.body as { baseRevision: number; files: Remote['files'] };
    expect(body.baseRevision).toBe(4);
    const byPath = Object.fromEntries(body.files.map((f) => [f.path, f.content]));
    expect(byPath['app.ts']).toBe('theirs');
    expect(byPath['app.this-device.ts']).toBe('mine');
    expect(byPath['styles.css']).toBe('h1 { color: red; }');
    expect(toasts).toHaveBeenCalledTimes(1);
    accept(retry, 5);

    expect(workspace.files()['app.ts']).toBe('theirs');
    expect(workspace.files()['app.this-device.ts']).toBe('mine');
    expect(sync.dirty()).toBeFalse();
  }));

  it('keeps the code on this device when the network fails, and tries again shortly', fakeAsync(() => {
    const errors = spyOn(TestBed.inject(ToastService), 'error');
    signIn(starterRemote(3));
    workspace.edit('app.ts', 'offline work');
    TestBed.tick();
    tick(1500);

    put().error(new ProgressEvent('error'));
    tick();
    expect(sync.status()).toBe('error');
    expect(sync.dirty()).toBeTrue();
    expect(workspace.files()['app.ts']).toBe('offline work');
    expect(errors).toHaveBeenCalledTimes(1);

    tick(5000);
    accept(put(), 4);
    expect(sync.status()).toBe('idle');
    expect(sync.dirty()).toBeFalse();
  }));

  it('does not keep retrying a project the server refuses, and says why', fakeAsync(() => {
    const errors = spyOn(TestBed.inject(ToastService), 'error');
    signIn(starterRemote(3));
    workspace.edit('app.ts', 'x');
    TestBed.tick();
    tick(1500);

    put().flush({ message: 'The project is too large to save.', fields: {} }, { status: 400, statusText: 'Bad Request' });
    tick();
    expect(errors).toHaveBeenCalledWith('Your code could not be saved to your account', jasmine.stringContaining('too large'));
    tick(120_000);
    http.expectNone(() => true);
    expect(workspace.files()['app.ts']).toBe('x');
  }));

  it('merges finished tasks from the account and sends the ones finished here', fakeAsync(() => {
    builds.markBuilt('forms');
    signIn({ revision: 0, active: null, files: [], built: ['http'] });

    expect(builds.isBuilt('http')).toBeTrue();
    const req = put();
    expect((req.request.body as { built: string[] }).built.sort()).toEqual(['forms', 'http']);
    accept(req, 1);
  }));

  it('never uploads another account\'s code: it is cleared when a different user signs in', fakeAsync(() => {
    localStorage.setItem(STATE_KEY, JSON.stringify({ userId: '99', revision: 5, hashes: {}, stamp: 'x' }));
    workspace.edit('app.ts', 'the previous person\'s code');
    signIn(starterRemote(0));

    expect(workspace.files()['app.ts']).toBe(STARTER_PROJECT['app.ts']);
    http.expectNone(() => true);
  }));

  describe('signing out', () => {
    it('clears this browser once the account holds everything', fakeAsync(() => {
      signIn(starterRemote(3));
      workspace.edit('app.ts', 'saved work');
      builds.markBuilt('forms');
      TestBed.tick();
      tick(1500);
      accept(put(), 4);

      account.user.set(null);
      TestBed.tick();

      expect(workspace.files()['app.ts']).toBe(STARTER_PROJECT['app.ts']);
      expect(builds.isBuilt('forms')).toBeFalse();
    }));

    it('keeps code that never reached the account', fakeAsync(() => {
      signIn(starterRemote(3));
      workspace.edit('app.ts', 'unsaved work');
      TestBed.tick();

      account.user.set(null);
      TestBed.tick();

      expect(workspace.files()['app.ts']).toBe('unsaved work');
      http.expectNone(() => true);
    }));

    it('flush() uploads what is waiting', fakeAsync(() => {
      signIn(starterRemote(3));
      workspace.edit('app.ts', 'last minute');
      TestBed.tick();

      const done = sync.flush();
      tick();
      accept(put(), 4);
      let finished = false;
      void done.then(() => (finished = true));
      tick();
      expect(finished).toBeTrue();
      expect(sync.dirty()).toBeFalse();
    }));
  });

  it('keeps the code when the session ends, so signing in again merges it', fakeAsync(() => {
    signIn(starterRemote(3));
    workspace.edit('app.ts', 'work');
    TestBed.tick();
    tick(1500);

    put().flush({ message: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });
    tick();
    TestBed.tick();

    expect(account.user()).toBeNull();
    expect(workspace.files()['app.ts']).toBe('work');
  }));
});
