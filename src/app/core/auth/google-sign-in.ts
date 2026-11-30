import { DOCUMENT, InjectionToken, inject } from '@angular/core';

/** The app's OAuth client in Google Cloud (project angular-lab-17). Public by design: every page with the button shows it. */
export const GOOGLE_CLIENT_ID = '588284727201-ckrv7m7m2druvi86t7iv6h2mdsv0nhvc.apps.googleusercontent.com';

/**
 * The "Authorized JavaScript origins" registered for that client. Google refuses the button anywhere else (Vercel
 * preview URLs, the test runner), so there it is not offered at all.
 */
export const GOOGLE_ORIGINS: readonly string[] = ['http://localhost:4200', 'http://localhost', 'https://angular-lab-omega.vercel.app'];

const SCRIPT_URL = 'https://accounts.google.com/gsi/client';

/** The parts of Google Identity Services (`google.accounts.id`) this app uses. */
export interface GoogleIdentityApi {
  initialize(config: {
    client_id: string;
    callback: (response: { credential: string }) => void;
    ux_mode?: 'popup' | 'redirect';
    context?: 'signin' | 'signup' | 'use';
    auto_select?: boolean;
  }): void;
  renderButton(
    parent: HTMLElement,
    options: {
      type?: 'standard' | 'icon';
      theme?: 'outline' | 'filled_blue' | 'filled_black';
      size?: 'large' | 'medium' | 'small';
      text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
      shape?: 'rectangular' | 'pill' | 'circle' | 'square';
      logo_alignment?: 'left' | 'center';
      width?: number;
      locale?: string;
    },
  ): void;
}

type GoogleWindow = Window & { google?: { accounts?: { id?: GoogleIdentityApi } } };

export function googleSignInOffered(doc: Document): boolean {
  const origin = doc.defaultView?.location.origin;
  return !!origin && GOOGLE_ORIGINS.includes(origin);
}

let loading: Promise<GoogleIdentityApi | null> | null = null;

/** Adds Google's script once, on the first page that needs it. Resolves to null where the button is not offered or the script fails. */
export function loadGoogleIdentity(doc: Document): Promise<GoogleIdentityApi | null> {
  const win = doc.defaultView as GoogleWindow | null;
  if (!win || !googleSignInOffered(doc)) return Promise.resolve(null);
  loading ??= new Promise((resolve) => {
    const script = doc.createElement('script');
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve(win.google?.accounts?.id ?? null);
    script.onerror = () => {
      // Let the next visit to the page try again (for example after the connection comes back).
      loading = null;
      script.remove();
      resolve(null);
    };
    doc.head.appendChild(script);
  });
  return loading;
}

/** Whether this page offers the button, and how to get Google's script. A token so tests can stand in for Google. */
export interface GoogleIdentityLoader {
  offered: boolean;
  load(): Promise<GoogleIdentityApi | null>;
}

export const GOOGLE_IDENTITY = new InjectionToken<GoogleIdentityLoader>('GOOGLE_IDENTITY', {
  providedIn: 'root',
  factory: () => {
    const doc = inject(DOCUMENT);
    return { offered: googleSignInOffered(doc), load: () => loadGoogleIdentity(doc) };
  },
});
