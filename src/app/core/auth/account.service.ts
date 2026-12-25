import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, firstValueFrom, timeout } from 'rxjs';

export interface Account {
  id: string;
  email: string;
  displayName: string;
}

export type AuthFailureKind = 'validation' | 'credentials' | 'conflict' | 'limited' | 'unreachable' | 'server';

/** What the form needs to show: one message for the whole form and, where the server named them, one per field. */
export interface AuthFailure {
  kind: AuthFailureKind;
  message: string;
  fields: Record<string, string>;
}

/** A free-tier server can take about a minute to wake up, so give it that long before calling it unreachable. */
const REQUEST_TIMEOUT_MS = 60_000;
/** After this long without an answer the server is most likely waking up, and the visitor should be told so. */
export const SLOW_AFTER_MS = 3_000;

/** Whether the visitor is signed in. Signed out is the normal state (a guest), never an error. */
@Injectable({ providedIn: 'root' })
export class AccountService {
  private readonly http = inject(HttpClient);

  readonly user = signal<Account | null>(null);
  /** False until the first "who am I?" answer arrives, so the navbar does not flash "Sign in" for a signed-in visitor. */
  readonly ready = signal(false);
  readonly signedIn = computed(() => this.user() !== null);
  /** True while the first "who am I?" check has taken longer than SLOW_AFTER_MS: the server is probably waking up. */
  readonly waking = signal(false);
  /** The name to greet, falling back to the part of the email before the @. */
  readonly name = computed(() => {
    const u = this.user();
    return u ? u.displayName || u.email.split('@')[0] : '';
  });
  /** Counts sign-ins and sign-outs, so a slow "who am I?" answer cannot undo one that happened while it was out. */
  private changes = 0;

  /** Asks the server whether the session cookie is still good. A failure of any kind leaves the visitor a guest. */
  async restore(): Promise<void> {
    const slow = setTimeout(() => this.waking.set(true), SLOW_AFTER_MS);
    const before = this.changes;
    try {
      const account = await firstValueFrom(this.http.get<Account>('/api/auth/me').pipe(timeout(REQUEST_TIMEOUT_MS)));
      if (this.changes === before) this.user.set(account);
    } catch {
      if (this.changes === before) this.user.set(null);
    } finally {
      clearTimeout(slow);
      this.waking.set(false);
      this.ready.set(true);
    }
  }

  async register(email: string, password: string, displayName: string): Promise<AuthFailure | null> {
    return this.signIn(() => this.http.post<Account>('/api/auth/register', { email, password, displayName }));
  }

  async login(email: string, password: string): Promise<AuthFailure | null> {
    return this.signIn(() => this.http.post<Account>('/api/auth/login', { email, password }));
  }

  /** Hands the ID token from Google's button to the server, which checks it and starts the same session as a login. */
  async loginWithGoogle(credential: string): Promise<AuthFailure | null> {
    return this.signIn(() => this.http.post<Account>('/api/auth/google', { credential }));
  }

  async logout(): Promise<void> {
    try {
      await firstValueFrom(this.http.post<void>('/api/auth/logout', null).pipe(timeout(REQUEST_TIMEOUT_MS)));
    } catch {
      // Whether or not the server heard us, this browser stops acting as signed in.
    }
    this.changes++;
    this.user.set(null);
  }

  private async signIn(request: () => Observable<Account>): Promise<AuthFailure | null> {
    try {
      const account = await firstValueFrom(request().pipe(timeout(REQUEST_TIMEOUT_MS)));
      this.changes++;
      this.user.set(account);
      return null;
    } catch (error) {
      return toFailure(error);
    }
  }
}

export function toFailure(error: unknown): AuthFailure {
  if (!(error instanceof HttpErrorResponse) || error.status === 0) {
    return {
      kind: 'unreachable',
      message: 'We could not reach the server. Check your connection and try again.',
      fields: {},
    };
  }
  const body = (error.error ?? {}) as { message?: string; fields?: Record<string, string> };
  const fields = body.fields ?? {};
  switch (error.status) {
    case 400:
      return { kind: 'validation', message: body.message ?? 'Some fields are invalid.', fields };
    case 401:
      return { kind: 'credentials', message: body.message ?? 'Email or password is incorrect.', fields };
    case 409:
      return { kind: 'conflict', message: body.message ?? 'An account with this email already exists.', fields };
    case 429:
      return { kind: 'limited', message: limitedMessage(error.headers.get('Retry-After')), fields: {} };
    case 502:
    case 503:
    case 504:
      // The proxy answered but the server behind it did not, which on the free plan means it is still starting.
      return {
        kind: 'unreachable',
        message: 'The server is still waking up. Please try again in a few seconds.',
        fields: {},
      };
    default:
      return { kind: 'server', message: 'Something went wrong on our side. Please try again in a moment.', fields };
  }
}

/** "Try again in 4 minutes", rounded up, from the Retry-After seconds the server sends with a 429. */
function limitedMessage(retryAfter: string | null): string {
  const seconds = Number(retryAfter);
  if (!Number.isFinite(seconds) || seconds <= 0) return 'Too many attempts. Please wait a few minutes and try again.';
  const minutes = Math.ceil(seconds / 60);
  return `Too many attempts. Please try again in ${minutes === 1 ? '1 minute' : `${minutes} minutes`}.`;
}
