import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, computed, effect, inject, input, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AccountService, AuthFailure, SLOW_AFTER_MS } from '../core/auth/account.service';
import { GOOGLE_CLIENT_ID, GOOGLE_IDENTITY, GoogleIdentityApi } from '../core/auth/google-sign-in';
import { LanguageService } from '../core/i18n/language.service';
import { translator } from '../core/i18n/translator';
import { ToastService } from '../core/services/toast.service';
import { IconComponent } from '../shared/icon.component';
import { LampComponent } from './lamp.component';
import { accountEn } from './account.en';

export type AccountMode = 'login' | 'register';

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 72;

/** Only same-site paths are followed after sign-in, so a crafted ?returnUrl= cannot send anyone elsewhere. */
export function safeReturnUrl(url: string | undefined | null): string {
  return url && url.startsWith('/') && !url.startsWith('//') && !url.includes('\\') ? url : '/dashboard';
}

/**
 * Sign in and create-account, one page. The lamp is the page's one flourish: pulling its cord lights the form up. The
 * form works either way. Focusing a field lights the lamp, so nobody has to find the cord to sign in.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-account-page',
  imports: [ReactiveFormsModule, RouterLink, IconComponent, LampComponent],
  host: { class: 'theme-dark-scope block' },
  styles: `
    .scene { background: rgb(var(--stone-950)); }
    .ambient {
      background: radial-gradient(46rem 34rem at 50% 14%, rgb(var(--gold-400) / 0.2), transparent 70%);
      opacity: 0;
      transition: opacity 0.7s var(--ease-out);
    }
    @media (min-width: 768px) {
      .ambient { background: radial-gradient(60rem 42rem at 24% 44%, rgb(var(--gold-400) / 0.2), transparent 70%); }
    }
    .lit .ambient { opacity: 1; }

    /* Unlit, the panel sits in shadow: a dark layer on top whose opacity fades, instead of tweening a filter on the
       whole panel (a filter repaints everything inside it on every frame). */
    .panel {
      position: relative;
      transition: box-shadow 0.6s var(--ease-out), border-color 0.6s var(--ease-out);
    }
    .panel::after {
      content: '';
      position: absolute;
      inset: -1px;
      border-radius: inherit;
      background: rgb(var(--stone-950) / 0.36);
      pointer-events: none;
      transition: opacity 0.6s var(--ease-out);
    }
    .lit .panel::after { opacity: 0; }
    .lit .panel {
      border-color: rgb(var(--gold-500) / 0.5);
      box-shadow: 0 0 0 1px rgb(var(--gold-400) / 0.28), 0 28px 90px -28px rgb(var(--gold-400) / 0.45);
    }

    .field {
      width: 100%;
      min-height: 3rem;
      border-radius: 0.75rem;
      border: 1px solid rgb(var(--card-ring-strong));
      background: rgb(var(--card-surface));
      padding-block: 0;
      padding-inline-start: 2.5rem;
      padding-inline-end: 0.75rem;
      font-size: 0.875rem;
      color: rgb(var(--stone-100));
      outline: none;
      transition: border-color 0.15s var(--ease-out);
    }
    .field.has-action { padding-inline-end: 3.25rem; }
    .field::placeholder { color: rgb(var(--stone-500)); }
    .field:focus { border-color: rgb(var(--gold-400)); }
    .field.invalid { border-color: rgb(var(--status-rose-strong)); }
    /* Google's button is an iframe with a light page inside. Under the site's dark color-scheme the browser paints an
       iframe whose scheme differs on an opaque white backdrop, so the frame is told it is light, like its page. */
    .google-slot { color-scheme: light; }
    .error-text { color: rgb(var(--status-rose-strong)); }
    .error-panel {
      background: rgb(var(--panel-danger-bg));
      border: 1px solid rgb(var(--status-rose-strong) / 0.5);
      color: rgb(var(--status-rose));
    }

    .spinner {
      width: 1rem;
      height: 1rem;
      border-radius: 9999px;
      border: 2px solid rgb(255 255 255 / 0.35);
      border-top-color: #fff;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* Reduced motion: the light still fades in (opacity), and the spinner turns slowly instead of stopping. */
    @media (prefers-reduced-motion: reduce) {
      .spinner { animation-duration: 2.4s; }
    }
  `,
  template: `
    <div class="scene relative min-h-dvh overflow-hidden text-stone-100" [class.lit]="lit()">
      <div class="ambient pointer-events-none absolute inset-0" aria-hidden="true"></div>

      <a routerLink="/" dir="ltr" class="absolute start-4 top-3 z-10 flex min-h-11 items-center gap-1 rounded-lg px-2 text-base font-bold sm:start-6">
        <span class="text-gold-400">Angular</span><span class="text-stone-100">Lab</span>
      </a>

      <main class="relative mx-auto grid min-h-dvh max-w-5xl items-center gap-4 px-4 pb-10 pt-16 md:grid-cols-[minmax(0,1fr)_28rem] md:gap-12 md:px-6">
        <section class="mx-auto w-32 sm:w-40 md:w-64" [attr.aria-label]="tr('lampAria')">
          <app-lamp [(lit)]="lit" />
          <p class="mt-2 hidden text-center text-sm text-stone-400 md:block" aria-live="polite">
            {{ lit() ? tr('lampOn') : tr('lampOff') }}
          </p>
        </section>

        <section class="panel rounded-3xl border border-stone-800 bg-stone-900 p-6 shadow-card sm:p-10" (focusin)="lit.set(true)" data-testid="account-panel">
          <h1 class="text-3xl font-bold text-stone-100" data-testid="account-title">{{ isRegister() ? tr('registerTitle') : tr('loginTitle') }}</h1>
          <p class="mt-1 text-sm text-stone-400">
            {{ isRegister() ? tr('registerSub') : tr('loginSub') }}
          </p>
          <div class="mt-4 h-0.5 w-10 rounded-full bg-gold-400" aria-hidden="true"></div>

          @if (failure(); as f) {
            <p role="alert" data-testid="account-error" class="error-panel mt-5 rounded-xl px-3 py-2.5 text-sm">
              {{ f.message }}
            </p>
          }

          <form [formGroup]="form" (ngSubmit)="submit()" novalidate class="mt-5 space-y-4">
            @if (isRegister()) {
              <div>
                <label for="account-name" class="mb-1.5 block text-sm font-medium text-stone-200">{{ tr('name') }} <span class="font-normal text-stone-500">{{ tr('optional') }}</span></label>
                <div class="relative">
                  <app-icon name="user" class="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
                  <input id="account-name" formControlName="name" type="text" autocomplete="name" maxlength="80" [placeholder]="tr('namePlaceholder')" dir="auto" class="field" />
                </div>
              </div>
            }

            <div>
              <label for="account-email" class="mb-1.5 block text-sm font-medium text-stone-200">{{ tr('email') }}</label>
              <div class="relative">
                <app-icon name="mail" class="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
                <input
                  id="account-email" formControlName="email" type="email" inputmode="email" autocomplete="email" [placeholder]="tr('emailPlaceholder')" dir="ltr"
                  class="field" [class.invalid]="errors().email" [attr.aria-invalid]="errors().email ? 'true' : null"
                  [attr.aria-describedby]="errors().email ? 'account-email-error' : null" data-testid="account-email" #emailField
                />
              </div>
              @if (errors().email; as message) {
                <p id="account-email-error" class="error-text mt-1.5 text-sm">{{ message }}</p>
              }
            </div>

            <div>
              <label for="account-password" class="mb-1.5 block text-sm font-medium text-stone-200">{{ tr('password') }}</label>
              <div class="relative">
                <app-icon name="lock" class="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
                <input
                  id="account-password" formControlName="password" [type]="showPassword() ? 'text' : 'password'"
                  [attr.autocomplete]="isRegister() ? 'new-password' : 'current-password'" maxlength="72"
                  [placeholder]="isRegister() ? tr('passwordPlaceholderNew') : tr('passwordPlaceholder')" dir="ltr"
                  class="field has-action" [class.invalid]="errors().password" [attr.aria-invalid]="errors().password ? 'true' : null"
                  [attr.aria-describedby]="errors().password ? 'account-password-error' : null" data-testid="account-password" #passwordField
                />
                <button
                  type="button" (click)="showPassword.set(!showPassword())" [attr.aria-pressed]="showPassword()"
                  [attr.aria-label]="showPassword() ? tr('hidePassword') : tr('showPassword')"
                  class="absolute end-0 top-0 grid h-12 w-12 place-items-center rounded-xl text-stone-400 transition hover:text-gold-300"
                >
                  <app-icon [name]="showPassword() ? 'eye-off' : 'eye'" class="h-4 w-4" />
                </button>
              </div>
              @if (errors().password; as message) {
                <p id="account-password-error" class="error-text mt-1.5 text-sm">{{ message }}</p>
              }
            </div>

            <button
              type="submit" [disabled]="busy()" data-testid="account-submit"
              class="min-h-12 w-full rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white transition hover:bg-gold-solid-hover disabled:cursor-not-allowed disabled:opacity-40"
            >
              @if (busy()) {
                <span class="inline-flex items-center justify-center gap-2">
                  <span class="spinner" aria-hidden="true" data-motion-safe></span>
                  {{ isRegister() ? tr('creating') : tr('signingIn') }}
                </span>
              } @else {
                {{ isRegister() ? tr('createAccount') : tr('signIn') }}
              }
            </button>

            <!-- Always in the page so screen readers announce it the moment it fills in. -->
            <p class="text-center text-sm text-stone-400" aria-live="polite" data-testid="account-waking">
              @if (slow()) {
                {{ tr('waking') }}
              }
            </p>
          </form>

          @if (googleOffered) {
            <div class="mt-5" [class.pointer-events-none]="busy()" [class.opacity-60]="busy()">
              <div class="flex items-center gap-3 text-xs text-stone-500" aria-hidden="true">
                <span class="h-px flex-1 bg-stone-800"></span>{{ tr('or') }}<span class="h-px flex-1 bg-stone-800"></span>
              </div>
              <!-- Google draws its own button in here. The height is kept so the page does not jump when it appears. -->
              <div #googleSlot class="google-slot mt-4 flex min-h-11 justify-center" data-testid="account-google"></div>
            </div>
          }

          <div class="mt-5 flex flex-col items-center gap-1 text-sm text-stone-400">
            @if (isRegister()) {
              <p>{{ tr('haveAccount') }} <a routerLink="/login" queryParamsHandling="preserve" class="inline-flex min-h-11 items-center font-semibold text-gold-300 hover:underline">{{ tr('signIn') }}</a></p>
            } @else {
              <p>{{ tr('newHere') }} <a routerLink="/register" queryParamsHandling="preserve" class="inline-flex min-h-11 items-center font-semibold text-gold-300 hover:underline">{{ tr('createLink') }}</a></p>
            }
            <a routerLink="/" class="inline-flex min-h-11 items-center rounded-lg px-2 text-stone-400 hover:text-stone-200" data-testid="account-guest">{{ tr('guest') }}</a>
            <a routerLink="/privacy" class="inline-flex min-h-11 items-center rounded-lg px-2 text-xs text-stone-500 hover:text-stone-300">{{ tr('privacyNote') }}</a>
          </div>
        </section>
      </main>
    </div>
  `,
})
export class AccountPageComponent {
  /** Set by the route (`data: { mode }`). */
  readonly mode = input<AccountMode>('login');
  /** `?returnUrl=` from the page that asked the visitor to sign in. */
  readonly returnUrl = input<string | undefined>(undefined);

  protected readonly account = inject(AccountService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  protected readonly language = inject(LanguageService);
  protected readonly tr = translator('account', accountEn);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  protected readonly lit = signal(false);
  protected readonly showPassword = signal(false);
  protected readonly busy = signal(false);
  /** The request has been out longer than a warm server needs, so say why the visitor is waiting. */
  protected readonly slow = signal(false);
  protected readonly submitted = signal(false);
  protected readonly failure = signal<AuthFailure | null>(null);
  private readonly serverFields = signal<Record<string, string>>({});
  private readonly emailField = viewChild<ElementRef<HTMLInputElement>>('emailField');
  private readonly googleSlot = viewChild<ElementRef<HTMLElement>>('googleSlot');
  private readonly googleIdentity = inject(GOOGLE_IDENTITY);
  /** Only where Google knows this site's address (see GOOGLE_ORIGINS); decided up front so the space is kept. */
  protected readonly googleOffered = this.googleIdentity.offered;
  private readonly google = signal<GoogleIdentityApi | null>(null);
  private readonly passwordField = viewChild<ElementRef<HTMLInputElement>>('passwordField');

  protected readonly isRegister = computed(() => this.mode() === 'register');

  /** The message to show under each field, or null. Shown once the form was submitted or the field was visited. */
  protected readonly errors = computed(() => {
    // Re-read on every keystroke: form control state is not a signal.
    this.tick();
    const { email, password } = this.form.controls;
    const server = this.serverFields();
    const show = (c: { touched: boolean }) => this.submitted() || c.touched;
    return {
      email: server['email'] ?? (show(email) ? this.emailError(email.value) : null),
      password: server['password'] ?? (show(password) ? this.passwordError(password.value) : null),
    };
  });
  private readonly tick = signal(0);

  constructor() {
    this.form.valueChanges.subscribe(() => this.tick.update((n) => n + 1));
    this.form.events.subscribe(() => this.tick.update((n) => n + 1));

    if (this.googleOffered) {
      afterNextRender(async () => {
        const google = await this.googleIdentity.load();
        if (!google) return;
        // A popup, not a redirect: the page and its session stay as they are while the visitor picks an account.
        google.initialize({ client_id: GOOGLE_CLIENT_ID, ux_mode: 'popup', callback: ({ credential }) => void this.googleSignIn(credential) });
        this.google.set(google);
      });
    }

    // Google's button carries its own text, so it is drawn again in the visitor's language.
    effect(() => {
      const google = this.google();
      const slot = this.googleSlot()?.nativeElement;
      const locale = this.language.lang();
      if (!google || !slot) return;
      // Google's own dark theme, so the button matches the page and stays within Google's branding rules (no hand-made copy of it).
      // Google fixes the button at 40px, so a 4px frame in the button's own colour (#202124, the dark grey Google fills it with) gives the logo room (48px in all) and a thin ring keeps the edge visible
      // against the dark card; the 8px it adds is taken off the width.
      // Google fills the button in a moment later, so a draw that is replaced must not land: each draw gets its own box.
      const box = slot.ownerDocument.createElement('div');
      box.className = 'rounded-full bg-[#202124] p-1 ring-1 ring-stone-600';
      slot.replaceChildren(box);
      google.renderButton(box, {
        theme: 'filled_black', size: 'large', shape: 'pill', text: 'continue_with', logo_alignment: 'center',
        width: Math.min(Math.max(slot.clientWidth - 8, 200), 400), locale,
      });
    });

    // Someone who is already signed in (or just signed in) has no use for this page.
    effect(() => {
      if (this.account.ready() && this.account.signedIn() && !this.busy()) {
        void this.router.navigateByUrl(safeReturnUrl(this.returnUrl()));
      }
    });
  }

  protected async submit(): Promise<void> {
    this.submitted.set(true);
    this.failure.set(null);
    this.serverFields.set({});
    this.tick.update((n) => n + 1);
    const { name, email, password } = this.form.getRawValue();
    const emailProblem = this.emailError(email);
    if (emailProblem || this.passwordError(password)) {
      // Send the keyboard to the first field that needs fixing.
      (emailProblem ? this.emailField() : this.passwordField())?.nativeElement.focus();
      return;
    }
    this.busy.set(true);
    const slowTimer = setTimeout(() => this.slow.set(true), SLOW_AFTER_MS);
    const failed = this.isRegister()
      ? await this.account.register(email.trim(), password, name.trim())
      : await this.account.login(email.trim(), password);
    clearTimeout(slowTimer);
    this.slow.set(false);
    if (failed) {
      this.busy.set(false);
      this.failure.set(failed);
      this.serverFields.set(failed.fields);
      if (failed.kind === 'credentials') this.form.controls.password.reset('');
      return;
    }
    this.toast.success(this.isRegister() ? this.tr('toastCreated') : this.tr('toastWelcome', { name: this.account.name() }));
    this.busy.set(false);
  }

  /** Google's popup returned an ID token; the server checks it and signs the visitor in. */
  protected async googleSignIn(credential: string): Promise<void> {
    this.failure.set(null);
    this.serverFields.set({});
    this.busy.set(true);
    const slowTimer = setTimeout(() => this.slow.set(true), SLOW_AFTER_MS);
    const failed = await this.account.loginWithGoogle(credential);
    clearTimeout(slowTimer);
    this.slow.set(false);
    if (failed) {
      this.busy.set(false);
      this.failure.set(failed);
      return;
    }
    this.toast.success(this.tr('toastWelcome', { name: this.account.name() }));
    this.busy.set(false);
  }

  private emailError(value: string): string | null {
    if (!value.trim()) return this.tr('emailRequired');
    return this.form.controls.email.hasError('email') ? this.tr('emailInvalid') : null;
  }

  private passwordError(value: string): string | null {
    if (!value) return this.tr('passwordRequired');
    if (this.isRegister() && value.length < PASSWORD_MIN) return this.tr('passwordMin', { count: PASSWORD_MIN });
    if (value.length > PASSWORD_MAX) return this.tr('passwordMax', { count: PASSWORD_MAX });
    return null;
  }
}
