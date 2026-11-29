import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

export type Visitor = 'guest' | 'member' | 'admin';
export type Destination = 'home' | 'members' | 'admin';
export type GateOutcome = 'allow' | 'redirect' | 'cancel';

export interface GateResult {
  /** The guard that ran, or null when the route has none. */
  guard: string | null;
  steps: string[];
  /** What the guard function returned, as it would read in code. */
  returned: string;
  outcome: GateOutcome;
  message: string;
}

export interface GateVisitor {
  id: Visitor;
  label: string;
  blurb: string;
}

export interface GateDestination {
  id: Destination;
  path: string;
  guard: string;
}

/** Copy used while the simulator walks the router decisions. English defaults keep unit tests stable. */
export interface GateMessages {
  match: (path: string) => string;
  noGuardStep: string;
  noGuardReturned: string;
  pageOpens: string;
  runs: (guard: string) => string;
  askLoggedIn: (yes: boolean) => string;
  askAdmin: (yes: boolean) => string;
  redirectMessage: string;
  cancelMessage: string;
}

export const VISITORS: GateVisitor[] = [
  { id: 'guest', label: 'Guest', blurb: 'not logged in' },
  { id: 'member', label: 'Member', blurb: 'logged in' },
  { id: 'admin', label: 'Admin', blurb: 'logged in, role admin' },
];

export const DESTINATIONS: GateDestination[] = [
  { id: 'home', path: '/home', guard: 'no guard' },
  { id: 'members', path: '/members', guard: 'membersGuard' },
  { id: 'admin', path: '/admin', guard: 'adminGuard' },
];

export const GUARD_CODE: Record<Destination, string> = {
  home: '{ path: "home", component: HomeComponent }   // nothing to check',
  members: `export const membersGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.loggedIn() ? true : inject(Router).createUrlTree(['/login']);
};`,
  admin: `export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  if (!auth.loggedIn()) return inject(Router).createUrlTree(['/login']);
  return auth.role() === 'admin';   // false = cancel, the user stays where they were
};`,
};

export const EN_GATE_MESSAGES: GateMessages = {
  match: (path) => `The router matches ${path}`,
  noGuardStep: 'The route has no guard',
  noGuardReturned: 'no guard to run',
  pageOpens: 'The page opens.',
  runs: (guard) => `The router runs ${guard}()`,
  askLoggedIn: (yes) => `The guard asks: is the visitor logged in? ${yes ? 'Yes' : 'No'}`,
  askAdmin: (yes) => `The guard asks: is the role admin? ${yes ? 'Yes' : 'No'}`,
  redirectMessage: 'The router sends the visitor to /login instead.',
  cancelMessage:
    'The navigation is cancelled. The visitor stays on the page they were on and nothing seems to happen.',
};

/** What the router does when this visitor tries to open this page. Pure, so it is easy to test. */
export function openGate(
  visitor: Visitor,
  destination: Destination,
  messages: GateMessages = EN_GATE_MESSAGES,
): GateResult {
  const path = DESTINATIONS.find((d) => d.id === destination)!.path;
  const steps = [messages.match(path)];

  if (destination === 'home') {
    steps.push(messages.noGuardStep);
    return {
      guard: null,
      steps,
      returned: messages.noGuardReturned,
      outcome: 'allow',
      message: messages.pageOpens,
    };
  }

  const guard = destination === 'members' ? 'membersGuard' : 'adminGuard';
  steps.push(messages.runs(guard));
  const loggedIn = visitor !== 'guest';
  steps.push(messages.askLoggedIn(loggedIn));

  if (!loggedIn) {
    return {
      guard,
      steps,
      returned: "router.createUrlTree(['/login'])",
      outcome: 'redirect',
      message: messages.redirectMessage,
    };
  }

  if (destination === 'admin') {
    const isAdmin = visitor === 'admin';
    steps.push(messages.askAdmin(isAdmin));
    if (!isAdmin) {
      return {
        guard,
        steps,
        returned: 'false',
        outcome: 'cancel',
        message: messages.cancelMessage,
      };
    }
  }

  return { guard, steps, returned: 'true', outcome: 'allow', message: messages.pageOpens };
}

/** Pick who is visiting and where they are going, and see exactly what the router and the guard do. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-guard-gate-demo',
  standalone: true,
  template: `
    <p class="mt-3 text-xs font-bold tracking-wider text-stone-500">{{ whoHeading() }}</p>
    <div class="mt-2 flex flex-wrap gap-2" role="group" [attr.aria-label]="visitorAria()">
      @for (v of visitors(); track v.id) {
        <button
          type="button"
          [attr.data-testid]="'visitor-' + v.id"
          [attr.aria-pressed]="visitor() === v.id"
          (click)="visitor.set(v.id)"
          class="min-h-11 rounded-xl border px-4 text-start text-sm transition"
          [class]="visitor() === v.id ? 'border-gold-400 bg-gold-500/15 text-gold-300' : 'border-stone-700 text-stone-300 hover:bg-stone-800'"
        >
          <span class="block font-semibold">{{ v.label }}</span>
          <span class="block text-xs text-stone-400">{{ v.blurb }}</span>
        </button>
      }
    </div>

    <p class="mt-4 text-xs font-bold tracking-wider text-stone-500">{{ whereHeading() }}</p>
    <div class="mt-2 flex flex-wrap gap-2" role="group" [attr.aria-label]="destinationAria()">
      @for (d of destinations(); track d.id) {
        <button
          type="button"
          [attr.data-testid]="'dest-' + d.id"
          [attr.aria-pressed]="destination() === d.id"
          (click)="destination.set(d.id)"
          class="min-h-11 rounded-xl border px-4 text-start text-sm transition"
          [class]="destination() === d.id ? 'border-gold-400 bg-gold-500/15 text-gold-300' : 'border-stone-700 text-stone-300 hover:bg-stone-800'"
        >
          <span class="block font-mono font-semibold" dir="ltr">{{ d.path }}</span>
          <span class="block text-xs text-stone-400" dir="ltr">{{ d.guard }}</span>
        </button>
      }
    </div>

    <ol class="mt-5 space-y-2" data-testid="gate-steps">
      @for (step of result().steps; track $index) {
        <li class="flex items-start gap-3 rounded-xl bg-stone-950 px-3 py-2 text-sm text-stone-300">
          <span class="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-stone-800 text-xs font-bold text-stone-300" aria-hidden="true">{{ $index + 1 }}</span>
          <span>{{ step }}</span>
        </li>
      }
    </ol>

    <p class="mt-4 text-xs font-bold tracking-wider text-stone-500">{{ ranHeading() }}</p>
    <pre class="mt-2 overflow-x-auto rounded-xl bg-stone-950 p-4 text-xs text-gold-200" dir="ltr">{{ code() }}</pre>

    <div class="mt-4 rounded-xl p-4 text-sm" [class]="outcomeClass()" role="status" aria-live="polite">
      <p class="font-semibold">
        {{ returnedPrefix() }} <code data-testid="gate-returned" dir="ltr">{{ result().returned }}</code>
      </p>
      <p class="mt-1 font-bold" data-testid="gate-outcome">{{ outcomeLabel() }}</p>
      <p class="mt-1" data-testid="gate-message">{{ result().message }}</p>
    </div>
  `,
})
export class GuardGateDemoComponent {
  readonly visitors = input(VISITORS);
  readonly destinations = input(DESTINATIONS);
  readonly messages = input(EN_GATE_MESSAGES);

  readonly whoHeading = input('WHO IS VISITING?');
  readonly whereHeading = input('WHERE ARE THEY GOING?');
  readonly ranHeading = input('THE GUARD THAT RAN');
  readonly visitorAria = input('Visitor');
  readonly destinationAria = input('Destination');
  readonly returnedPrefix = input('Returned:');
  readonly allowLabel = input('✓ Allowed');
  readonly redirectLabel = input('↪ Redirected');
  readonly cancelLabel = input('✕ Cancelled');

  readonly visitor = signal<Visitor>('guest');
  readonly destination = signal<Destination>('members');

  protected readonly result = computed(() => openGate(this.visitor(), this.destination(), this.messages()));
  protected readonly code = computed(() => GUARD_CODE[this.destination()]);

  protected outcomeLabel(): string {
    switch (this.result().outcome) {
      case 'allow':
        return this.allowLabel();
      case 'redirect':
        return this.redirectLabel();
      default:
        return this.cancelLabel();
    }
  }

  protected outcomeClass(): string {
    switch (this.result().outcome) {
      case 'allow':
        return 'bg-emerald-500/10 text-emerald-200';
      case 'redirect':
        return 'bg-gold-500/10 text-gold-200';
      default:
        return 'bg-rose-500/10 text-rose-200';
    }
  }
}
