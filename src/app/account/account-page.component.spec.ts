import { computed, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { Account, AccountService, AuthFailure, SLOW_AFTER_MS } from '../core/auth/account.service';
import { GOOGLE_CLIENT_ID, GOOGLE_IDENTITY, GoogleIdentityApi } from '../core/auth/google-sign-in';
import { AccountPageComponent, safeReturnUrl } from './account-page.component';

class FakeAccount {
  readonly ready = signal(true);
  readonly user = signal<Account | null>(null);
  readonly signedIn = computed(() => this.user() !== null);
  readonly name = computed(() => 'Ann');
  login = jasmine.createSpy('login').and.resolveTo(null as AuthFailure | null);
  register = jasmine.createSpy('register').and.resolveTo(null as AuthFailure | null);
  loginWithGoogle = jasmine.createSpy('loginWithGoogle').and.resolveTo(null as AuthFailure | null);
}

/** Stands in for Google's script: records how it was set up and draws a plain button. */
class FakeGoogle implements GoogleIdentityApi {
  config: Parameters<GoogleIdentityApi['initialize']>[0] | null = null;
  locales: (string | undefined)[] = [];
  initialize(config: Parameters<GoogleIdentityApi['initialize']>[0]): void {
    this.config = config;
  }
  renderButton(parent: HTMLElement, options: Parameters<GoogleIdentityApi['renderButton']>[1]): void {
    this.locales.push(options.locale);
    parent.innerHTML = '<button type="button">Continue with Google</button>';
  }
}

describe('safeReturnUrl', () => {
  it('follows same-site paths', () => {
    expect(safeReturnUrl('/learn/binding?x=1')).toBe('/learn/binding?x=1');
  });

  it('falls back to the dashboard for anything that could leave the site', () => {
    for (const bad of [undefined, null, '', 'https://evil.example', '//evil.example', '/\\evil.example', 'javascript:alert(1)']) {
      expect(safeReturnUrl(bad as string | undefined)).toBe('/dashboard');
    }
  });
});

describe('AccountPageComponent', () => {
  let fixture: ComponentFixture<AccountPageComponent>;
  let account: FakeAccount;
  let el: HTMLElement;

  const type = (testId: string, value: string) => {
    const input = el.querySelector<HTMLInputElement>(`[data-testid=${testId}]`)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  };
  const submit = async () => {
    el.querySelector<HTMLButtonElement>('[data-testid=account-submit]')!.click();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  function create(mode: 'login' | 'register' = 'login', google: { offered: boolean; api?: FakeGoogle } = { offered: false }) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AccountService, useClass: FakeAccount },
        { provide: GOOGLE_IDENTITY, useValue: { offered: google.offered, load: () => Promise.resolve(google.api ?? null) } },
      ],
    });
    account = TestBed.inject(AccountService) as unknown as FakeAccount;
    fixture = TestBed.createComponent(AccountPageComponent);
    fixture.componentRef.setInput('mode', mode);
    fixture.detectChanges();
    el = fixture.nativeElement;
  }

  it('shows the sign in copy by default and the create-account copy for the register route', () => {
    create('login');
    expect(el.querySelector('[data-testid=account-title]')!.textContent).toContain('Welcome back');
    TestBed.resetTestingModule();
    create('register');
    expect(el.querySelector('[data-testid=account-title]')!.textContent).toContain('Create your account');
  });

  it('starts with the lamp off and lights it when a field is focused', () => {
    create();
    expect(el.querySelector('.scene')!.classList.contains('lit')).toBeFalse();
    el.querySelector('[data-testid=account-panel]')!.dispatchEvent(new Event('focusin'));
    fixture.detectChanges();
    expect(el.querySelector('.scene')!.classList.contains('lit')).toBeTrue();
  });

  it('asks for the missing fields instead of calling the server', async () => {
    create();
    await submit();
    expect(account.login).not.toHaveBeenCalled();
    expect(el.textContent).toContain('Enter your email.');
    expect(el.textContent).toContain('Enter your password.');
  });

  it('holds a new password to 8 characters when registering, but not when signing in', async () => {
    create('register');
    type('account-email', 'ann@example.com');
    type('account-password', 'short');
    await submit();
    expect(account.register).not.toHaveBeenCalled();
    expect(el.textContent).toContain('Use at least 8 characters.');

    TestBed.resetTestingModule();
    create('login');
    type('account-email', 'ann@example.com');
    type('account-password', 'short');
    await submit();
    expect(account.login).toHaveBeenCalledWith('ann@example.com', 'short');
  });

  it('signs in with a trimmed email', async () => {
    create();
    type('account-email', '  ann@example.com ');
    type('account-password', 'secret-pass');
    await submit();
    expect(account.login).toHaveBeenCalledWith('ann@example.com', 'secret-pass');
  });

  it('shows the server message as an alert and keeps the email when the password is wrong', async () => {
    create();
    account.login.and.resolveTo({ kind: 'credentials', message: 'Email or password is incorrect.', fields: {} });
    type('account-email', 'ann@example.com');
    type('account-password', 'wrong-pass');
    await submit();
    expect(el.querySelector('[data-testid=account-error]')!.textContent).toContain('Email or password is incorrect.');
    expect(el.querySelector<HTMLInputElement>('[data-testid=account-email]')!.value).toBe('ann@example.com');
    expect(el.querySelector<HTMLInputElement>('[data-testid=account-password]')!.value).toBe('');
  });

  it('shows a field message from the server under that field', async () => {
    create('register');
    account.register.and.resolveTo({ kind: 'conflict', message: 'An account with this email already exists.', fields: { email: 'Already registered.' } });
    type('account-email', 'ann@example.com');
    type('account-password', 'secret-pass');
    await submit();
    expect(el.textContent).toContain('Already registered.');
    expect(el.querySelector('[data-testid=account-email]')!.getAttribute('aria-invalid')).toBe('true');
  });

  it('goes to the page it was asked to return to once signed in', async () => {
    create();
    const navigate = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
    fixture.componentRef.setInput('returnUrl', '/learn/binding');
    account.user.set({ id: '1', email: 'ann@example.com', displayName: 'Ann' });
    fixture.detectChanges();
    await fixture.whenStable();
    expect(navigate).toHaveBeenCalledWith('/learn/binding');
  });

  it('explains the wait when the server is slow to answer, and stops once it does', async () => {
    jasmine.clock().install();
    try {
      create();
      let answer!: (value: AuthFailure | null) => void;
      account.login.and.returnValue(new Promise<AuthFailure | null>((resolve) => (answer = resolve)));
      type('account-email', 'ann@example.com');
      type('account-password', 'secret-pass');
      el.querySelector<HTMLButtonElement>('[data-testid=account-submit]')!.click();
      fixture.detectChanges();
      const hint = () => el.querySelector('[data-testid=account-waking]')!.textContent!.trim();
      expect(hint()).toBe('');
      jasmine.clock().tick(SLOW_AFTER_MS);
      fixture.detectChanges();
      expect(hint()).toContain('Waking up the server');
      answer(null);
      await fixture.whenStable();
      fixture.detectChanges();
      expect(hint()).toBe('');
    } finally {
      jasmine.clock().uninstall();
    }
  });

  it('offers a way on as a guest', () => {
    create();
    expect(el.querySelector('[data-testid=account-guest]')!.getAttribute('href')).toBe('/');
  });
  it('does not offer Google where Google does not know the site', () => {
    create();
    expect(el.querySelector('[data-testid=account-google]')).toBeNull();
  });

  it('draws the Google button and signs in with the credential it hands back', async () => {
    const google = new FakeGoogle();
    create('login', { offered: true, api: google });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(google.config?.client_id).toBe(GOOGLE_CLIENT_ID);
    expect(google.config?.ux_mode).toBe('popup');
    expect(el.querySelector('[data-testid=account-google] button')).not.toBeNull();
    expect(google.locales).toEqual(['en']);

    google.config!.callback({ credential: 'google-id-token' });
    await fixture.whenStable();
    expect(account.loginWithGoogle).toHaveBeenCalledWith('google-id-token');
  });

  it('shows the server message when Google sign-in is refused', async () => {
    const google = new FakeGoogle();
    create('login', { offered: true, api: google });
    await fixture.whenStable();
    account.loginWithGoogle.and.resolveTo({ kind: 'conflict', message: 'An account with this email already exists.', fields: {} });
    google.config!.callback({ credential: 'google-id-token' });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid=account-error]')!.textContent).toContain('already exists');
  });

  it('keeps the space for the Google button when the script cannot load', async () => {
    create('login', { offered: true });
    await fixture.whenStable();
    fixture.detectChanges();
    const slot = el.querySelector('[data-testid=account-google]')!;
    expect(slot.children.length).toBe(0);
    expect(slot.className).toContain('min-h-11');
  });
});
