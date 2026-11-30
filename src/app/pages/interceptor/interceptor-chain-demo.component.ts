import { HttpBackend, HttpClient, HttpErrorResponse, HttpEvent, HttpInterceptorFn, HttpRequest, HttpResponse, provideHttpClient, withInterceptors, withXhr } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, EnvironmentInjector, computed, createEnvironmentInjector, inject, input, signal } from '@angular/core';
import { Observable, catchError, of, tap, throwError } from 'rxjs';

export type InterceptorId = 'auth' | 'log' | 'errors';
export type ServerMode = 'ok' | 'error';

export interface ChainRun {
  trace: string[];
  serverSawAuth: boolean;
  outcome: string;
}

export interface ChainDemoCopy {
  orderAria: string;
  serverAria: string;
  traceAria: string;
  serverOk: string;
  serverError: string;
  authClone: string;
  authResponse: string;
  authError: string;
  logRequest: string;
  logStatus: string;
  errorsPass: string;
  errorsCatch: string;
  friendlyError: string;
  serverLine: string;
  outcomeOk: string;
  outcomeError: string;
}

export const DEFAULT_CHAIN_COPY: ChainDemoCopy = {
  orderAria: 'Registration order',
  serverAria: 'What the server does',
  traceAria: 'What happened, in order',
  serverOk: 'Server answers 200',
  serverError: 'Server answers 500',
  authClone: '→ auth: clones the request and adds Authorization',
  authResponse: '← auth: response passes back',
  authError: '← auth: error passes back',
  logRequest: '→ log: {{method}} {{url}}, Authorization seen: {{auth}}',
  logStatus: '← log: status {{status}}',
  errorsPass: '→ errors: passes the request on',
  errorsCatch: '← errors: catches the failure and rewrites it',
  friendlyError: 'Something went wrong, please try again.',
  serverLine: 'server: receives it, Authorization present: {{auth}}',
  outcomeOk: 'Component receives: {{users}}',
  outcomeError: 'Component receives an error: "{{message}}"',
};

export const ORDER_A: InterceptorId[] = ['auth', 'log', 'errors'];
export const ORDER_B: InterceptorId[] = ['log', 'auth', 'errors'];

const hasAuth = (req: HttpRequest<unknown>): string => (req.headers.has('Authorization') ? 'yes' : 'no');

function fill(template: string, vars: Record<string, string | number>): string {
  return Object.entries(vars).reduce((text, [key, value]) => text.replaceAll(`{{${key}}}`, String(value)), template);
}

function makeInterceptor(id: InterceptorId, trace: string[], copy: ChainDemoCopy): HttpInterceptorFn {
  switch (id) {
    case 'auth':
      return (req, next) => {
        trace.push(copy.authClone);
        return next(req.clone({ setHeaders: { Authorization: 'Bearer abc' } })).pipe(
          tap({
            next: (event) => event instanceof HttpResponse && trace.push(copy.authResponse),
            error: () => trace.push(copy.authError),
          }),
        );
      };
    case 'log':
      return (req, next) => {
        trace.push(fill(copy.logRequest, { method: req.method, url: req.url, auth: hasAuth(req) }));
        return next(req).pipe(
          tap({
            next: (event) => event instanceof HttpResponse && trace.push(fill(copy.logStatus, { status: event.status })),
            error: (error: HttpErrorResponse) => trace.push(fill(copy.logStatus, { status: error.status })),
          }),
        );
      };
    case 'errors':
      return (req, next) => {
        trace.push(copy.errorsPass);
        return next(req).pipe(
          catchError(() => {
            trace.push(copy.errorsCatch);
            return throwError(() => new Error(copy.friendlyError));
          }),
        );
      };
  }
}

/** Builds a real HttpClient with the chosen interceptors and a fake server, then makes one GET. */
export function runChain(
  order: InterceptorId[],
  server: ServerMode,
  parent: EnvironmentInjector,
  copy: ChainDemoCopy = DEFAULT_CHAIN_COPY,
): ChainRun {
  const trace: string[] = [];
  let serverSawAuth = false;
  let outcome = '';

  const backend: HttpBackend = {
    handle: (req: HttpRequest<unknown>): Observable<HttpEvent<unknown>> => {
      serverSawAuth = req.headers.has('Authorization');
      trace.push(fill(copy.serverLine, { auth: hasAuth(req) }));
      return server === 'ok'
        ? of(new HttpResponse({ status: 200, body: ['Mona', 'Ali'] }))
        : throwError(() => new HttpErrorResponse({ status: 500, url: req.url }));
    },
  };

  const injector = createEnvironmentInjector(
    [provideHttpClient(withXhr(), withInterceptors(order.map((id) => makeInterceptor(id, trace, copy)))), { provide: HttpBackend, useValue: backend }],
    parent,
  );
  injector.get(HttpClient).get<string[]>('/api/users').subscribe({
    next: (users) => (outcome = fill(copy.outcomeOk, { users: users.join(', ') })),
    error: (error: Error) => (outcome = fill(copy.outcomeError, { message: error.message })),
  });
  injector.destroy();

  return { trace, serverSawAuth, outcome };
}

/**
 * Reorder two real interceptors and watch the request go down the chain and the response come back up.
 * The trace is recorded by the interceptors themselves, running on a real HttpClient with a fake server.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-interceptor-chain-demo',
  standalone: true,
  template: `
    <div class="mt-4 flex flex-wrap gap-2" role="group" [attr.aria-label]="copy().orderAria">
      <button
        type="button"
        data-testid="order-a"
        [attr.aria-pressed]="orderKey() === 'a'"
        (click)="orderKey.set('a')"
        class="min-h-11 rounded-xl border px-4 font-mono text-sm"
        [class]="orderKey() === 'a' ? 'border-gold-400 bg-gold-500/15 text-gold-300' : 'border-stone-700 text-stone-300 hover:bg-stone-800'"
      >
        auth, log, errors
      </button>
      <button
        type="button"
        data-testid="order-b"
        [attr.aria-pressed]="orderKey() === 'b'"
        (click)="orderKey.set('b')"
        class="min-h-11 rounded-xl border px-4 font-mono text-sm"
        [class]="orderKey() === 'b' ? 'border-gold-400 bg-gold-500/15 text-gold-300' : 'border-stone-700 text-stone-300 hover:bg-stone-800'"
      >
        log, auth, errors
      </button>
    </div>
    <div class="mt-2 flex flex-wrap gap-2" role="group" [attr.aria-label]="copy().serverAria">
      <button
        type="button"
        data-testid="server-ok"
        [attr.aria-pressed]="server() === 'ok'"
        (click)="server.set('ok')"
        class="min-h-11 rounded-xl border px-4 text-sm"
        [class]="server() === 'ok' ? 'border-emerald-400 text-emerald-300' : 'border-stone-700 text-stone-300 hover:bg-stone-800'"
      >
        {{ copy().serverOk }}
      </button>
      <button
        type="button"
        data-testid="server-error"
        [attr.aria-pressed]="server() === 'error'"
        (click)="server.set('error')"
        class="min-h-11 rounded-xl border px-4 text-sm"
        [class]="server() === 'error' ? 'border-rose-400 text-rose-300' : 'border-stone-700 text-stone-300 hover:bg-stone-800'"
      >
        {{ copy().serverError }}
      </button>
    </div>

    <ol class="mt-4 space-y-1 rounded-xl bg-stone-950 p-4 font-mono text-xs" data-testid="chain-trace" [attr.aria-label]="copy().traceAria">
      @for (line of run().trace; track $index) {
        <li [class]="lineClass(line)">{{ line }}</li>
      }
    </ol>
    <p class="mt-3 rounded-xl bg-stone-950 p-3 text-sm text-stone-200" data-testid="chain-outcome" aria-live="polite">{{ run().outcome }}</p>
  `,
})
export class InterceptorChainDemoComponent {
  private readonly parent = inject(EnvironmentInjector);
  readonly copy = input(DEFAULT_CHAIN_COPY);
  readonly orderKey = signal<'a' | 'b'>('a');
  readonly server = signal<ServerMode>('ok');

  readonly run = computed(() =>
    runChain(this.orderKey() === 'a' ? ORDER_A : ORDER_B, this.server(), this.parent, this.copy()),
  );

  lineClass(line: string): string {
    if (line.startsWith('→')) {
      return 'text-gold-300';
    }
    if (line.startsWith('←')) {
      return 'text-emerald-300';
    }
    return 'text-stone-300';
  }
}
