import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, firstValueFrom, timeout } from 'rxjs';

export interface Account {
  id: string;
  email: string;
  displayName: string;
}

export type AuthFailureKind = 'validation' | 'credentials' | 'conflict' | 'unreachable' | 'server';

/** What the form needs to show: one message for the whole form and, where the server named them, one per field. */
export interface AuthFailure {
  kind: AuthFailureKind;
  message: string;
  fields: Record<string, string>;
}

/** A free-tier server can take about a minute to wake up, so give it that long before calling it unreachable. */
const REQUEST_TIMEOUT_MS = 60_000;

/** Whether the visitor is signed in. Signed out is the normal state (a guest), never an error. */
@Injectable({ providedIn: 'root' })
export class AccountService {
  private readonly http = inject(HttpClient);

  readonly user = signal<Account | null>(null);
  /** False until the first "who am I?" answer arrives, so the navbar does not flash "Sign in" for a signed-in visitor. */
  readonly ready = signal(false);
  readonly signedIn = computed(() => this.user() !== null);
  /** The name to greet, falling back to the part of the email before the @. */
  readonly name = computed(() => {
    const u = this.user();
    return u ? u.displayName || u.email.split('@')[0] : '';
  });

  /** Asks the server whether the session cookie is still good. A failure of any kind leaves the visitor a guest. */
  async restore(): Promise<void> {
    try {
      this.user.set(await firstValueFrom(this.http.get<Account>('/api/auth/me').pipe(timeout(REQUEST_TIMEOUT_MS))));
    } catch {
      this.user.set(null);
    } finally {
      this.ready.set(true);
    }
  }

  async register(email: string, password: string, displayName: string): Promise<AuthFailure | null> {
    return this.signIn(() => this.http.post<Account>('/api/auth/register', { email, password, displayName }));
  }

  async login(email: string, password: string): Promise<AuthFailure | null> {
    return this.signIn(() => this.http.post<Account>('/api/auth/login', { email, password }));
  }

  async logout(): Promise<void> {
    try {
      await firstValueFrom(this.http.post<void>('/api/auth/logout', null).pipe(timeout(REQUEST_TIMEOUT_MS)));
    } catch {
      // Whether or not the server heard us, this browser stops acting as signed in.
    }
    this.user.set(null);
  }

  private async signIn(request: () => Observable<Account>): Promise<AuthFailure | null> {
    try {
      this.user.set(await firstValueFrom(request().pipe(timeout(REQUEST_TIMEOUT_MS))));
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
    default:
      return { kind: 'server', message: 'Something went wrong on our side. Please try again in a moment.', fields };
  }
}
