import { ChangeDetectionStrategy, Component, input, OnDestroy, signal } from '@angular/core';

import { CodeBlockDirective } from '../../shared/code-block.directive';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { OrderStepsComponent } from '../../shared/order-steps.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { PredictOutputComponent } from '../../shared/predict-output.component';
import type { PredictChallenge } from '../../shared/predict-output.component';
import { InterceptorChainDemoComponent } from './interceptor-chain-demo.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { RecapComponent } from '../../shared/recap.component';

type Stage = 'idle' | 'built' | 'cloned' | 'sent' | 'response' | 'handled';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [RecapComponent, InterceptorChainDemoComponent, PredictOutputComponent, OrderStepsComponent, CodeBlockDirective, KnowledgeCheckComponent, PageHeaderComponent, LessonCardComponent, LessonPlayerComponent, LessonSectionDirective],
  template: `
    <app-lesson-player [topicId]="'interceptor'" [section]="section()">
      <ng-template appLessonSection="basics">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <app-page-header title="HttpInterceptor" illustration="interceptor">
        An <code class="text-gold-300">HttpInterceptor</code> is <strong class="text-gold-300">one function standing in the middle</strong> —
        every request your app sends passes through it on the way out, and every response passes through it on the way back, before your component ever sees it.
      </app-page-header>

      <app-lesson-card class="mt-8" variant="danger" label="THE PROBLEM" heading="The same header, copied into every call">
        <p class="mt-2 text-sm text-stone-400">
          Without an interceptor, every service that talks to the API must remember to add the token, handle a 401 and log the failure.
          Forget it in one of forty places and that one call breaks, or leaks. An interceptor puts the rule in <strong class="text-stone-200">one place</strong>
          that every request has to pass through.
        </p>
      </app-lesson-card>

      <!-- 1 · STANDING IN THE MIDDLE -->
      <app-lesson-card class="mt-10" label="1 · What is an interceptor?" heading="One function standing in the middle">
        <div class="mt-4 grid gap-4 sm:grid-cols-2">
          <div class="rounded-xl bg-stone-800 p-4">
            <p class="text-xs font-bold text-gold-300">Request — on the way out</p>
            <div class="mt-3 flex flex-col items-center gap-1 text-center text-sm">
              <span class="rounded-lg bg-stone-950 px-3 py-1.5 text-stone-200">Angular App</span>
              <span class="text-gold-400">↓</span>
              <span class="rounded-lg border border-gold-400/50 bg-gold-500/10 px-3 py-1.5 font-semibold text-gold-300">Interceptor</span>
              <span class="text-gold-400">↓</span>
              <span class="rounded-lg bg-stone-950 px-3 py-1.5 text-stone-200">Backend</span>
            </div>
            <p class="mt-3 text-xs text-stone-500">The request passes through the interceptor before it ever reaches the backend.</p>
          </div>
          <div class="rounded-xl bg-stone-800 p-4">
            <p class="text-xs font-bold text-emerald-300">Response — on the way back</p>
            <div class="mt-3 flex flex-col items-center gap-1 text-center text-sm">
              <span class="rounded-lg bg-stone-950 px-3 py-1.5 text-stone-200">Backend</span>
              <span class="text-emerald-400">↓</span>
              <span class="rounded-lg border border-emerald-400/50 bg-emerald-500/10 px-3 py-1.5 font-semibold text-emerald-300">Interceptor</span>
              <span class="text-emerald-400">↓</span>
              <span class="rounded-lg bg-stone-950 px-3 py-1.5 text-stone-200">Angular App</span>
            </div>
            <p class="mt-3 text-xs text-stone-500">The response — or the error — passes through it again on the way back.</p>
          </div>
        </div>
      </app-lesson-card>

      <!-- 2 · ANALOGY -->
      <app-lesson-card class="mt-5" label="2 · A simple analogy" heading="A security guard standing at the door">
        <p class="mt-2 text-sm text-stone-400">
          Imagine you're walking into a company building. Before you reach your desk, there's a <strong class="text-stone-200">Security Guard</strong> at the door.
        </p>
        <div class="mt-4 flex flex-wrap items-center justify-center gap-3 rounded-xl bg-stone-800 p-5 text-center text-sm">
          <span class="rounded-lg bg-stone-950 px-4 py-2 text-stone-200">🚪 The Door</span>
          <span class="text-gold-400">→</span>
          <span class="rounded-lg border border-gold-400/50 bg-gold-500/10 px-4 py-2 font-semibold text-gold-300">💂 Security</span>
          <span class="text-gold-400">→</span>
          <span class="rounded-lg bg-stone-950 px-4 py-2 text-stone-200">🏢 The Company</span>
        </div>
        <p class="mt-4 text-sm text-stone-400">The guard might say:</p>
        <ul class="mt-2 space-y-1.5 text-sm text-stone-300">
          <li>💬 "Show me your ID."</li>
          <li>💬 "Wear your badge."</li>
          <li>🚫 "You can't come in."</li>
        </ul>
        <p class="mt-3 text-sm text-stone-400">
          The interceptor is exactly that guard — it inspects every HTTP request before it's allowed to reach the backend.
        </p>
      </app-lesson-card>
        <app-recap class="mt-5" [items]="recapBasics" />
      </section>
      </ng-template>

      <ng-template appLessonSection="auth-header">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <!-- 4 · THE CODE -->
      <app-lesson-card class="mt-5" label="4 · The code" heading="authInterceptor — line by line">
        <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200">export const authInterceptor: HttpInterceptorFn = (req, next) =&gt; &#123;

  const token = localStorage.getItem('token');

  const clonedRequest = req.clone(&#123;
    setHeaders: &#123; Authorization: &#96;Bearer $&#123;token&#125;&#96; &#125;
  &#125;);

  return next(clonedRequest);
&#125;;</pre>
        <div class="mt-4 grid gap-3 sm:grid-cols-2">
          <div class="rounded-xl bg-stone-800 p-4">
            <p class="text-xs font-bold text-gold-300"><code>req</code></p>
            <p class="mt-1 text-xs text-stone-400">The current HTTP request — e.g. <code class="text-gold-300">GET /api/users</code>. It's read-only.</p>
          </div>
          <div class="rounded-xl bg-stone-800 p-4">
            <p class="text-xs font-bold text-gold-300"><code>next</code></p>
            <p class="mt-1 text-xs text-stone-400">Means "continue the request through the pipeline" — call it once you're done inspecting or modifying.</p>
          </div>
        </div>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="PREDICT" heading="What reaches the server?">
        <app-predict-output [challenge]="nextChallenge" />
      </app-lesson-card>

      <!-- 5 · WHY CLONE -->
      <app-lesson-card class="mt-5" label="5 · Why clone()?" heading="HttpRequest objects are immutable">
        <p class="mt-2 text-sm text-stone-400">
          A common question: "why not just edit <code class="text-gold-300">req</code> directly?" — because in Angular, an
          <code class="text-gold-300">HttpRequest</code> can't be changed in place. Instead, you create a modified <em>copy</em>:
        </p>
        <div class="mt-4 flex flex-wrap items-center justify-center gap-3 rounded-xl bg-stone-800 p-5 text-center text-sm">
          <span class="rounded-lg bg-stone-950 px-4 py-2 text-stone-200">Original request</span>
          <span class="text-gold-400">→</span>
          <span class="rounded-lg border border-gold-400/50 bg-gold-500/10 px-4 py-2 font-semibold text-gold-300">req.clone(&#123; ... &#125;)</span>
          <span class="text-gold-400">→</span>
          <span class="rounded-lg bg-stone-950 px-4 py-2 text-stone-200">Modified request</span>
        </div>
        <div class="mt-4 grid gap-3 sm:grid-cols-2">
          <div class="rounded-xl bg-gold-950/30 p-4">
            <p class="text-xs font-bold text-emerald-300">✅ return next(clonedRequest)</p>
            <p class="mt-1 text-xs text-stone-400">"I'm done editing — send the modified version onward."</p>
          </div>
          <div class="rounded-xl bg-stone-800 p-4">
            <p class="text-xs font-bold text-rose-300">❌ return next(req)</p>
            <p class="mt-1 text-xs text-stone-400">Sends the original, unmodified request — your token never gets attached.</p>
          </div>
        </div>
      </app-lesson-card>
        <app-recap class="mt-5" [items]="recapAuthHeader" />
      </section>
      </ng-template>

      <ng-template appLessonSection="error-handling">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <!-- 6 · RESPONSE HANDLING -->
      <app-lesson-card class="mt-5" label="6 · Handling the response too" heading="Not just requests — the response flows through it as well">
        <p class="mt-2 text-sm text-stone-400">
          Imagine the backend replies with <code class="text-rose-300">401 Unauthorized</code> — usually meaning the token is invalid or expired.
          The interceptor sees that status on the way back and reacts, before your component even gets the error:
        </p>
        <pre class="mt-4 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200">return next(clonedRequest).pipe(
  catchError((error: HttpErrorResponse) =&gt; &#123;
    if (error.status === 401) &#123;
      localStorage.removeItem('token');
      router.navigate(['/login']);
    &#125;
    return throwError(() =&gt; error);
  &#125;)
);</pre>
        <p class="mt-3 text-sm text-stone-400">
          Depending on the app's architecture, that reaction could be a token refresh, a forced logout, a redirect to
          <code class="text-gold-300">/login</code>, or a shared error toast — decided in <strong class="text-stone-200">one place</strong>, instead of every component that calls the API.
        </p>
      </app-lesson-card>
        <app-recap class="mt-5" [items]="recapErrorHandling" />
      </section>
      </ng-template>

      <ng-template appLessonSection="chaining">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <!-- 7 · NOT JUST AUTH -->
      <app-lesson-card
        class="mt-5"
        label="7 · Not just for authentication"
        heading="The same &quot;one checkpoint&quot; idea, reused for other things"
      >
        <div class="mt-4 overflow-x-auto rounded-xl border border-stone-800">
          <table class="w-full text-start text-sm">
            <thead class="bg-stone-800 text-stone-300">
              <tr>
                <th class="px-4 py-2 font-semibold">Use case</th>
                <th class="px-4 py-2 font-semibold">What it does</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-stone-800 text-stone-400">
              @for (row of useCases; track row.title) {
                <tr>
                  <td class="whitespace-nowrap px-4 py-2 font-semibold text-gold-300">{{ row.title }}</td>
                  <td class="px-4 py-2">{{ row.description }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="danger" label="COMMON MISTAKES" heading="Interceptor mistakes to avoid">
        <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
          <li><strong class="text-stone-100">Changing the request directly.</strong> An <code class="text-gold-300">HttpRequest</code> is immutable. Use <code class="text-gold-300">req.clone(...)</code> and pass the clone on.</li>
          <li><strong class="text-stone-100">Forgetting to call next().</strong> If you never call <code class="text-gold-300">next(req)</code>, the request is never sent and the call just hangs.</li>
          <li><strong class="text-stone-100">Sending your token to every URL.</strong> Check the URL first, or a third-party API will receive your users' access token.</li>
          <li><strong class="text-stone-100">Ignoring the order.</strong> Interceptors run in the order they are registered for the request, and in reverse for the response.</li>
        </ul>
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="TRY IT" heading="Reorder the chain and read the trace" headingSize="lg">
        <p class="mt-2 text-sm text-stone-400">
          These are three real interceptors on a real <code class="text-gold-300">HttpClient</code> with a fake server. Look at what the logger sees in each order,
          and at the order of the arrows on the way back. Then make the server fail.
        </p>
        <app-interceptor-chain-demo />
      </app-lesson-card>

      <app-lesson-card class="mt-5" variant="highlight" label="PUT IT IN ORDER" heading="Follow one request through two interceptors">
        <p class="mt-2 text-sm text-stone-400">The app registers the auth interceptor first and the logging interceptor second. Put these seven things in the order they happen.</p>
        <app-order-steps [steps]="chainSteps" explanation="Interceptors form a chain. A request passes through them in the order they are registered, and the response comes back through them in reverse order." />
      </app-lesson-card>
        <app-recap class="mt-5" [items]="recapChaining" />
      </section>
      </ng-template>

      <ng-template appLessonSection="try-it">
      <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <!-- 3 · INTERACTIVE DEMO -->
      <app-lesson-card
        class="mt-5"
        variant="highlight"
        label="3 · Try it — attach a token automatically"
        heading="Watch the interceptor add the Authorization header, without any component knowing how"
      >

        <div class="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            (click)="sendRequest()"
            [disabled]="stage() !== 'idle' && stage() !== 'handled'"
            class="rounded-lg bg-gold-solid px-4 py-2 font-semibold text-white hover:bg-gold-solid-hover disabled:cursor-not-allowed disabled:opacity-40"
          >
            ▶ Send GET /api/users
          </button>
          <label class="flex items-center gap-2 text-sm text-stone-400">
            <input type="checkbox" [checked]="simulateExpired()" (change)="simulateExpired.set(!simulateExpired())" class="h-4 w-4 accent-rose-500" />
            Simulate an expired token (server returns 401)
          </label>
        </div>

        <div class="mt-5 grid gap-4 sm:grid-cols-2">
          <div class="min-w-0 rounded-xl bg-stone-900 p-4" [class.opacity-40]="stage() === 'idle'">
            <p class="text-xs font-bold text-rose-300">① Original request — built by the component</p>
            <pre class="mt-2 overflow-x-auto rounded-lg bg-stone-950 p-3 text-[11px] text-stone-300">GET /api/users
Host: api.example.com</pre>
            <p class="mt-2 text-xs text-stone-500">No <code class="text-gold-300">Authorization</code> header — the component never has to think about the token.</p>
          </div>
          <div class="min-w-0 rounded-xl bg-gold-950/30 p-4" [class.opacity-40]="stage() === 'idle' || stage() === 'built'">
            <p class="text-xs font-bold text-emerald-300">② Cloned request — after the interceptor</p>
            <pre class="mt-2 overflow-x-auto rounded-lg bg-stone-950 p-3 text-[11px] text-gold-100">GET /api/users
Host: api.example.com
Authorization: Bearer {{ tokenPreview() }}</pre>
            <p class="mt-2 text-xs text-stone-500"><code class="text-gold-300">req.clone(&#123; setHeaders: ... &#125;)</code> — a new request object, token attached.</p>
          </div>
        </div>

        <div class="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-5">
          <div class="rounded-xl border p-3 text-center transition" [class]="nodeClass('built')">
            <p class="text-xs font-bold">Component</p>
            <p class="mt-1 text-[10px] text-stone-500">builds request</p>
          </div>
          <div class="rounded-xl border p-3 text-center transition" [class]="nodeClass('cloned')">
            <p class="text-xs font-bold">Interceptor</p>
            <p class="mt-1 text-[10px] text-stone-500">clone + add token</p>
          </div>
          <div class="rounded-xl border p-3 text-center transition" [class]="nodeClass('sent')">
            <p class="text-xs font-bold">Backend</p>
            <p class="mt-1 text-[10px] text-stone-500">receives request</p>
          </div>
          <div class="rounded-xl border p-3 text-center transition" [class]="nodeClass('response')">
            <p class="text-xs font-bold">Backend</p>
            <p class="mt-1 text-[10px] text-stone-500">{{ stage() === 'response' && simulateExpired() ? '401 Unauthorized' : '200 OK' }}</p>
          </div>
          <div class="rounded-xl border p-3 text-center transition" [class]="nodeClass('handled')">
            <p class="text-xs font-bold">Interceptor</p>
            <p class="mt-1 text-[10px] text-stone-500">{{ simulateExpired() ? 'handles the error' : 'passes it through' }}</p>
          </div>
        </div>

        @if (log().length) {
          <div class="mt-5 rounded-xl bg-stone-900 p-4">
            <p class="text-xs text-stone-400">Console</p>
            <ul class="mt-2 space-y-1 text-xs">
              @for (line of log(); track $index) {
                <li [class.text-rose-300]="line.startsWith('✗')" [class.text-emerald-300]="line.startsWith('✓')" [class.text-stone-300]="!line.startsWith('✗') && !line.startsWith('✓')">
                  {{ line }}
                </li>
              }
            </ul>
          </div>
        }
      </app-lesson-card>

        <app-recap class="mt-5" [items]="recapTryIt" />
      <app-knowledge-check [items]="checkItems" />
      </section>
      </ng-template>
    </app-lesson-player>
  `,
})
export class InterceptorComponent implements OnDestroy {
  protected readonly recapBasics = [
    'An interceptor is one checkpoint every request and response passes through.',
    'Use it for things you would otherwise repeat on every call.',
    'Register interceptors with withInterceptors() in provideHttpClient().',
  ];

  protected readonly recapAuthHeader = [
    'Requests are immutable, so use req.clone() to change one.',
    'Add the token in one place instead of every call.',
    'Only send the token to your own API.',
  ];

  protected readonly recapErrorHandling = [
    'An interceptor can catch errors for every request at once.',
    'Use catchError and rethrow, so callers still know it failed.',
    'Handle 401 in one place, for example by redirecting to login.',
  ];

  protected readonly recapChaining = [
    'Interceptors run in the order you list them, and responses come back in reverse.',
    'Order matters: put logging first and the retry or error step later.',
    'Each one must call next(req) to pass the request on.',
  ];

  protected readonly recapTryIt = [
    'You reordered real interceptors and read the trace.',
    'Small, single-purpose interceptors are easiest to reason about.',
    'Next stop: the facade pattern.',
  ];

  readonly section = input<string>();

  readonly nextChallenge: PredictChallenge = {
    question: 'The auth interceptor builds a clone with the Authorization header, but its last line is return next(req). Does the server receive the header?',
    code: 'const cloned = req.clone({ setHeaders: { Authorization: token } });\nreturn next(req);',
    options: [
      { id: 'yes', text: 'Yes, the clone modifies req in place' },
      { id: 'no', text: 'No, the original request without the header is sent' },
      { id: 'error', text: 'It throws because req is immutable' },
    ],
    correct: 'no',
    explanation: 'clone() returns a new request and leaves req untouched. next(req) hands the original on, so the clone is thrown away and the server never sees the header. Pass the clone: return next(cloned).',
  };

  readonly chainSteps = [
    "The component calls http.get('/api/users')",
    'The auth interceptor adds the token to the request',
    'The logging interceptor writes the request to the console',
    'The request reaches the server',
    'The logging interceptor sees the response first',
    'The auth interceptor sees the response last',
    'The component receives the data',
  ];

  readonly stage = signal<Stage>('idle');
  readonly simulateExpired = signal(false);
  readonly log = signal<string[]>([]);

  private readonly token = 'eyJhbGciOiJIUzI1NiJ9.abc123';
  private timers: ReturnType<typeof setTimeout>[] = [];

  readonly useCases = [
    { title: 'Authentication', description: 'Attach the Authorization header to every request automatically.' },
    { title: 'Logging', description: 'Record every request URL and its response status for debugging.' },
    { title: 'Error handling', description: 'Catch 401 / 403 / 500 in one place instead of every component.' },
    { title: 'Loading indicator', description: 'Show a spinner when a request starts, hide it when it finishes.' },
    { title: 'Common headers', description: 'Add Content-Type, Accept-Language, or a Correlation-ID to every call.' },
  ];

  tokenPreview(): string {
    return this.token;
  }

  sendRequest(): void {
    this.log.set([]);
    this.stage.set('built');
    this.pushLog('→ Component: httpClient.get(\'/api/users\')');

    this.after(500, () => {
      this.stage.set('cloned');
      this.pushLog('→ Interceptor: req.clone({ setHeaders: { Authorization } })');
    });

    this.after(1000, () => {
      this.stage.set('sent');
      this.pushLog('→ Interceptor: next(clonedRequest) — sent to backend');
    });

    this.after(1600, () => {
      this.stage.set('response');
      this.pushLog(this.simulateExpired() ? '→ Backend: responds 401 Unauthorized' : '→ Backend: responds 200 OK');
    });

    this.after(2200, () => {
      this.stage.set('handled');
      if (this.simulateExpired()) {
        this.pushLog('✗ Interceptor: catchError sees 401 → clears token → router.navigate([\'/login\'])');
      } else {
        this.pushLog('✓ Interceptor: response passes through untouched → Component gets the users');
      }
    });
  }

  protected pushLog(line: string): void {
    this.log.update((lines) => [...lines, line]);
  }

  protected after(delayMs: number, fn: () => void): void {
    this.timers.push(setTimeout(fn, delayMs));
  }

  nodeClass(node: Stage): string {
    const active = this.stage() === node;
    const failedHandled = node === 'handled' && this.stage() === 'handled' && this.simulateExpired();
    if (failedHandled) {
      return 'border-rose-400/60 bg-rose-500/10 text-rose-300';
    }
    if (active) {
      return 'border-gold-400/60 bg-gold-500/15 text-gold-300 scale-105';
    }
    return 'border-stone-800 bg-stone-950 text-stone-400';
  }

  ngOnDestroy(): void {
    this.timers.forEach((timer) => clearTimeout(timer));
  }

  readonly checkItems: KnowledgeCheckItem[] = [
    {
      question: 'Why does the interceptor call req.clone() instead of modifying req directly?',
      answer: "HttpRequest objects are immutable in Angular — you can't edit one in place, only create a modified copy.",
    },
    {
      question: 'What does calling next(clonedRequest) actually do?',
      answer: 'It continues the request through the pipeline with your modified version — forgetting to pass the clone (using next(req) instead) sends the unmodified request.',
    },
    {
      question: 'Besides attaching auth tokens, name two other things interceptors are commonly used for.',
      answer: 'Logging every request/response, or centralized error handling — e.g. catching a 401 and redirecting to /login.',
    },
  ];
}
