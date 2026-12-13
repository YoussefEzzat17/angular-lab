import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

import { LessonPlayerComponent } from '../../learn/player/lesson-player.component';
import { LessonSectionDirective } from '../../learn/player/lesson-section.directive';
import { CodeBlockDirective } from '../../shared/code-block.directive';
import { CommonMistakeComponent } from '../../shared/common-mistake.component';
import { KnowledgeCheckComponent, KnowledgeCheckItem } from '../../shared/knowledge-check.component';
import { LessonCardComponent } from '../../shared/lesson-card.component';
import { PageHeaderComponent } from '../../shared/page-header.component';
import { PredictChallenge, PredictOutputComponent } from '../../shared/predict-output.component';
import { RecapComponent } from '../../shared/recap.component';

export interface Candidate {
  id: string;
  text: string;
  real: boolean;
  why: string;
}

/** One file of a build. `usedBy` lists the files that name it, so a change in it travels up to them. */
export interface BuildPart {
  id: 'index' | 'main' | 'home' | 'about' | 'styles';
  role: string;
  /** Files that mention this one by name: when this file changes, they change too. */
  usedBy: BuildPart['id'][];
}

export type HostRequest = { path: string; kind: 'file' | 'route' | 'nothing' };
export type Outcome = 'file' | 'route-404' | 'route-fallback' | 'nothing-404' | 'nothing-soft';

/** A short fingerprint of a file's content, like the one Angular puts in a file name. */
function fingerprint(text: string): string {
  let h = 2166136261;
  for (const c of text) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36).toUpperCase().padStart(7, '0').slice(0, 8);
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CodeBlockDirective,
    CommonMistakeComponent,
    KnowledgeCheckComponent,
    LessonCardComponent,
    LessonPlayerComponent,
    LessonSectionDirective,
    PageHeaderComponent,
    PredictOutputComponent,
    RecapComponent,
  ],
  template: `
    <app-lesson-player [topicId]="'deploy'" [section]="section()">
      <!-- ── Why ── -->
      <ng-template appLessonSection="why">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-page-header title="Build and Deploy" illustration="deploy">
            Until now your app has lived on your own computer. A <em>deploy</em> is how everyone else gets to use it: you turn the project into plain files, and put them on a computer that is always on.
          </app-page-header>

          <app-lesson-card class="mt-10" label="1 · THE PROBLEM" heading="ng serve is for you, not for visitors">
            <p class="mt-2 text-sm text-stone-400">
              <code class="text-gold-300">ng serve</code> rebuilds on every save, keeps everything in memory, and only answers on your own machine. Close the terminal and the app is gone. Nobody else can open it.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="2 · THE MENTAL MODEL" heading="Cook once, serve many times">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">Build</strong> is the cooking: <code class="text-gold-300">ng build</code> turns your TypeScript and templates into plain HTML, JavaScript and CSS, small and fast.</li>
              <li><strong class="text-stone-100">Host</strong> is the counter: a computer that is always on and hands those files to anyone who asks.</li>
              <li><strong class="text-stone-100">Deploy</strong> is carrying the finished files to the counter. Many hosts do it for you: connect your Git repository, and they run the build on every push.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="PREDICT" heading="Which command makes the files you upload?">
            <app-predict-output [challenge]="commandChallenge" />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapWhy" />
        </section>
      </ng-template>

      <!-- ── Build ── -->
      <ng-template appLessonSection="output">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="THE COMMAND" heading="ng build writes a folder of files">
            <pre class="mt-3" [appCode]="buildCode" data-lang="shell" data-file="Terminal"></pre>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              A plain <code class="text-gold-300">ng build</code> makes a production build: code is minified, unused code is dropped, and each lazy route becomes its own file. The result goes into <code class="text-gold-300">dist/my-app/browser/</code>.
              If the project also renders on a server, there is a <code class="text-gold-300">server/</code> folder next to it, and that one is only for a Node server.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="WHAT IS INSIDE" heading="The files a browser downloads">
            <div class="mt-3 overflow-x-auto rounded-xl border border-stone-800">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">File</th><th class="px-4 py-2 font-semibold">What it is</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800 text-stone-400">
                  @for (row of buildFiles; track row.file) {
                    <tr>
                      <td class="whitespace-nowrap px-4 py-2 font-mono text-xs text-gold-300">{{ row.file }}</td>
                      <td class="px-4 py-2">{{ row.what }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="TRY IT" heading="Edit one file and rebuild">
            <p class="mt-2 text-sm text-stone-400">
              Each file name carries a fingerprint of its content. Change something, press rebuild, and watch which names change. A file whose content did not change keeps its name, so a browser that already has it does not download it again.
            </p>
            <div class="mt-3 flex flex-wrap gap-2" role="group" aria-label="Edit a file">
              @for (edit of edits; track edit.id) {
                <button type="button" (click)="toggleEdit(edit.id)"
                  [attr.aria-pressed]="pending().has(edit.id)"
                  class="min-h-11 rounded-xl border px-4 text-sm font-semibold hover:bg-stone-800"
                  [class]="pending().has(edit.id) ? 'border-gold-400 text-gold-300' : 'border-stone-600 text-stone-200'">{{ edit.label }}</button>
              }
            </div>
            <div class="mt-3 flex flex-wrap items-center gap-3">
              <button type="button" (click)="rebuild()" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover" data-testid="rebuild">Rebuild</button>
              <button type="button" (click)="resetBuild()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">Start again</button>
              <span class="text-xs text-stone-500">Build number {{ buildNumber() }}</span>
            </div>
            <div class="mt-4 overflow-x-auto rounded-xl border border-stone-700" aria-live="polite" data-testid="build-table">
              <table class="w-full text-start text-sm">
                <thead class="bg-stone-800 text-stone-300">
                  <tr><th class="px-4 py-2 font-semibold">Part</th><th class="px-4 py-2 font-semibold">File name</th><th class="px-4 py-2 font-semibold">Browser</th></tr>
                </thead>
                <tbody class="divide-y divide-stone-800">
                  @for (row of rows(); track row.id) {
                    <tr>
                      <td class="px-4 py-2 text-stone-200">{{ row.role }}</td>
                      <td class="whitespace-nowrap px-4 py-2 font-mono text-xs" [class]="row.changed ? 'text-gold-300' : 'text-stone-400'">{{ row.name }}</td>
                      <td class="px-4 py-2 text-xs" [class]="row.changed ? 'text-amber-300' : 'text-emerald-300'">{{ row.changed ? 'downloads it' : 'already has it' }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            <p class="mt-3 max-w-[60ch] text-xs text-stone-500">
              Notice the chain: a page's file is named inside <code class="text-gold-300">main</code>, and <code class="text-gold-300">main</code> is named inside <code class="text-gold-300">index.html</code>. So one change reaches up to <code class="text-gold-300">index.html</code>, which keeps its name.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="CACHING" heading="Why the fingerprints matter">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>A file with a fingerprint never changes under the same name, so the host can tell browsers to keep it for a year.</li>
              <li><code class="text-gold-300">index.html</code> is the one file with a fixed name. It must not be cached for long, or visitors would never learn about the new file names.</li>
              <li>This is why a new deploy reaches users on their next visit, without anyone clearing a cache.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="PREDICT" heading="Which folder do you upload?">
            <app-predict-output [challenge]="folderChallenge" />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapBuild" />
        </section>
      </ng-template>

      <!-- ── Host ── -->
      <ng-template appLessonSection="host">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="THE CATCH" heading="A host looks for files, but Angular draws pages">
            <p class="mt-2 text-sm text-stone-400">
              A static host maps an address to a file. <code class="text-gold-300">/logo.png</code> is a file, so it works. But <code class="text-gold-300">/about</code> is not a file: it is a page that Angular's router draws in the browser, after <code class="text-gold-300">index.html</code> has loaded.
              Click a link inside the app and it works. Refresh the page, or share the link, and the host goes looking for a file called <code class="text-gold-300">about</code>.
            </p>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="TRY IT" heading="Ask the host for an address">
            <p class="mt-2 text-sm text-stone-400">Pick an address, then switch the fallback on and off, and watch the answer.</p>
            <div class="mt-3 flex flex-wrap gap-2" role="group" aria-label="Address to request">
              @for (r of requests; track r.path) {
                <button type="button" (click)="request.set(r)"
                  [attr.aria-pressed]="request().path === r.path"
                  class="min-h-11 rounded-xl border px-4 font-mono text-xs font-semibold hover:bg-stone-800"
                  [class]="request().path === r.path ? 'border-gold-400 text-gold-300' : 'border-stone-600 text-stone-200'">{{ r.path }}</button>
              }
            </div>
            <label class="mt-3 flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-xl border border-stone-700 px-3 text-sm text-stone-200">
              <input type="checkbox" [checked]="fallback()" (change)="fallback.set(!fallback())" class="h-4 w-4 accent-[rgb(var(--gold-400))]" data-testid="fallback" />
              Send index.html when there is no such file
            </label>
            <div class="mt-4 rounded-xl border border-stone-700 bg-stone-900 p-4" aria-live="polite" data-testid="host-answer">
              <p class="font-semibold" [class]="status() === 200 ? 'text-emerald-300' : 'text-rose-300'">
                <span class="font-mono">{{ request().path }}</span> → {{ status() }}
              </p>
              <p class="mt-1 text-sm text-stone-300">{{ messages[outcome()] }}</p>
            </div>
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="THE FIX" heading="Tell the host what to do when there is no file">
            <p class="mt-2 text-sm text-stone-400">
              Every host has a setting for it, often called a rewrite or a fallback: <em>when no file matches, send <code class="text-gold-300">index.html</code></em>. Angular then starts, reads the address, and draws the right page.
            </p>
            <div class="mt-3 grid gap-4 lg:grid-cols-2">
              <div>
                <p class="text-xs font-semibold text-stone-300">Vercel: vercel.json</p>
                <pre class="mt-1" [appCode]="vercelCode" data-file="vercel.json"></pre>
              </div>
              <div>
                <p class="text-xs font-semibold text-stone-300">Netlify: public/_redirects</p>
                <pre class="mt-1" [appCode]="netlifyCode" data-lang="shell" data-file="public/_redirects"></pre>
              </div>
              <div>
                <p class="text-xs font-semibold text-stone-300">Firebase Hosting: firebase.json</p>
                <pre class="mt-1" [appCode]="firebaseCode" data-file="firebase.json"></pre>
              </div>
              <div>
                <p class="text-xs font-semibold text-stone-300">GitHub Pages: no rewrites, so copy the file</p>
                <pre class="mt-1" [appCode]="pagesCode" data-lang="shell" data-file="Terminal"></pre>
              </div>
            </div>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              A project site on GitHub Pages lives under <code class="text-gold-300">/my-app/</code>, not at the root. Tell the build with <code class="text-gold-300">ng build --base-href /my-app/</code>, or its files and links will point to the wrong place.
              Another way around all of this is <code class="text-gold-300">withHashLocation()</code> in the router, which puts the page after a <code class="text-gold-300">#</code> that the host never sees. Addresses look less clean, so prefer a rewrite when you can.
            </p>
          </app-lesson-card>

          <app-common-mistake class="mt-5" title="A rewrite that catches the API" [wrong]="mistakeRewriteWrong" [right]="mistakeRewriteRight">
            Rules are checked from the top and the first match wins. If the catch-all comes first, calls to your API get <code class="text-gold-300">index.html</code> back instead of data.
            Put specific rules first and the catch-all last.
          </app-common-mistake>

          <app-lesson-card class="mt-5" variant="highlight" label="PREDICT" heading="A refresh on /about">
            <app-predict-output [challenge]="refreshChallenge" />
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapHost" />
        </section>
      </ng-template>

      <!-- ── Config ── -->
      <ng-template appLessonSection="config">
        <section class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <app-lesson-card class="mt-10" label="SETTINGS" heading="Development and production need different values">
            <p class="mt-2 text-sm text-stone-400">
              On your machine the API is at <code class="text-gold-300">http://localhost:3000</code>. In production it is somewhere else. Do not edit the code for each case: keep the values in environment files, and let the build choose.
            </p>
            <pre class="mt-3" [appCode]="envCode" data-file="environment.ts"></pre>
            <p class="mt-3 max-w-[60ch] text-sm text-stone-400">
              <code class="text-gold-300">ng generate environments</code> creates both files and wires the swap: <code class="text-gold-300">ng serve</code> and the development configuration use <code class="text-gold-300">environment.development.ts</code>, and a production build uses <code class="text-gold-300">environment.ts</code>.
              Your code always imports <code class="text-gold-300">environment</code> from the same place.
            </p>
            <pre class="mt-3" [appCode]="serviceCode" data-file="product.service.ts"></pre>
          </app-lesson-card>

          <app-lesson-card class="mt-5" tone="amber" label="THE RULE" heading="Everything in the bundle is public">
            <p class="mt-2 text-sm text-stone-400">
              The build is made of files that every visitor downloads. Anyone can open the browser's developer tools, or save <code class="text-gold-300">main-….js</code> and search it. Minifying makes it harder to read, not impossible.
            </p>
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li><strong class="text-stone-100">Never in the bundle:</strong> database passwords, private API keys, anything that can write or spend.</li>
              <li><strong class="text-stone-100">Fine in the bundle:</strong> values made to be public, such as a Google sign-in client ID or a publishable payments key.</li>
              <li>A secret belongs on a server you run. The browser asks your server, and your server uses the secret.</li>
            </ul>
          </app-lesson-card>

          <app-lesson-card class="mt-5" variant="highlight" label="TRY IT" heading="Is this ready to ship?">
            <p class="mt-2 text-sm text-stone-400">
              Tick everything that should stop a deploy. Some of the lines are fine. Then press "Check my review".
            </p>
            <fieldset class="mt-4">
              <legend class="text-sm font-semibold text-stone-100">What is wrong?</legend>
              <ul class="mt-2 space-y-2">
                @for (c of candidates; track c.id) {
                  <li>
                    <label class="flex min-h-11 cursor-pointer items-start gap-2 rounded-xl border border-stone-700 px-3 py-2 text-sm text-stone-200 hover:bg-stone-800">
                      <input type="checkbox" [checked]="ticked().has(c.id)" (change)="toggle(c.id)" class="mt-0.5 h-4 w-4 accent-[rgb(var(--gold-400))]" />
                      <span>{{ c.text }}</span>
                    </label>
                  </li>
                }
              </ul>
            </fieldset>
            <div class="mt-3 flex flex-wrap items-center gap-3">
              <button type="button" (click)="checked.set(true)" class="min-h-11 rounded-xl bg-gold-solid px-4 text-sm font-semibold text-white hover:bg-gold-solid-hover">Check my review</button>
              <button type="button" (click)="reset()" class="min-h-11 rounded-xl border border-stone-600 px-4 text-sm font-semibold text-stone-200 hover:bg-stone-800">Start again</button>
            </div>
            @if (checked()) {
              <div class="mt-4 rounded-xl border border-stone-700 bg-stone-900 p-4" aria-live="polite" data-testid="feedback">
                <p class="font-semibold text-stone-100">You found {{ score().found }} of {{ score().total }} real problems.</p>
                @if (score().falseAlarms > 0) { <p class="mt-1 text-sm text-amber-300">{{ score().falseAlarms }} of your ticks were not problems.</p> }
                <ul class="mt-3 space-y-2 text-sm">
                  @for (c of candidates; track c.id) {
                    <li [class]="c.real ? (ticked().has(c.id) ? 'text-emerald-300' : 'text-rose-300') : (ticked().has(c.id) ? 'text-amber-300' : 'text-stone-400')">
                      {{ c.real ? (ticked().has(c.id) ? '✓ Found:' : '✕ Missed:') : (ticked().has(c.id) ? '! Not a problem:' : 'Fine:') }} {{ c.why }}
                    </li>
                  }
                </ul>
              </div>
            }
          </app-lesson-card>

          <app-lesson-card class="mt-5" label="BEFORE YOU DEPLOY" heading="A short checklist">
            <ul class="mt-3 list-disc space-y-2 ps-5 text-sm text-stone-300">
              <li>Run <code class="text-gold-300">ng build</code> and fix every error. A production build is stricter than <code class="text-gold-300">ng serve</code>.</li>
              <li>Try the build the way a host serves it. A tool such as <code class="text-gold-300">npx serve -s dist/my-app/browser</code> does the fallback for you.</li>
              <li>Open a deep link directly and refresh it.</li>
              <li>Open the browser's console on the live site and look for failed requests, often a wrong API address or a blocked cross-origin call (CORS).</li>
            </ul>
          </app-lesson-card>

          <app-recap class="mt-5" [items]="recapConfig" />
          <app-knowledge-check [items]="checkItems" />
        </section>
      </ng-template>
    </app-lesson-player>
  `,
})
export class DeployComponent {
  readonly section = input<string>();

  // ── Build: a pretend build whose file names change with their content ──────────────────────────
  protected readonly parts: BuildPart[] = [
    { id: 'index', role: 'The page that loads the rest', usedBy: [] },
    { id: 'main', role: 'Your app and its router', usedBy: ['index'] },
    { id: 'home', role: 'Home page (lazy route)', usedBy: ['main'] },
    { id: 'about', role: 'About page (lazy route)', usedBy: ['main'] },
    { id: 'styles', role: 'Global styles', usedBy: ['index'] },
  ];
  protected readonly edits: { id: BuildPart['id']; label: string }[] = [
    { id: 'about', label: 'Edit the About page' },
    { id: 'home', label: 'Edit the Home page' },
    { id: 'styles', label: 'Edit the styles' },
  ];

  protected readonly pending = signal<ReadonlySet<BuildPart['id']>>(new Set());
  protected readonly versions = signal<Record<BuildPart['id'], number>>({ index: 0, main: 0, home: 0, about: 0, styles: 0 });
  /** The first build is all new: a first-time visitor downloads every file. */
  protected readonly changedLastBuild = signal<ReadonlySet<BuildPart['id']>>(new Set(['index', 'main', 'home', 'about', 'styles']));
  protected readonly buildNumber = signal(1);

  protected readonly rows = computed(() =>
    this.parts.map((part) => ({
      id: part.id,
      role: part.role,
      name: this.fileName(part.id),
      changed: this.changedLastBuild().has(part.id),
    })),
  );

  private fileName(id: BuildPart['id']): string {
    const hash = fingerprint(`${id}:${this.versions()[id]}`);
    switch (id) {
      case 'index': return 'index.html';
      case 'main': return `main-${hash}.js`;
      case 'styles': return `styles-${hash}.css`;
      default: return `chunk-${hash}.js`;
    }
  }

  /** The files whose content changed, and every file that names one of them, all the way up. */
  private withReferrers(ids: ReadonlySet<BuildPart['id']>): Set<BuildPart['id']> {
    const all = new Set(ids);
    for (let grew = true; grew;) {
      grew = false;
      for (const part of this.parts) {
        if (all.has(part.id)) continue;
        // A file changes when a file it names has changed.
        if (this.parts.some((other) => all.has(other.id) && other.usedBy.includes(part.id))) {
          all.add(part.id);
          grew = true;
        }
      }
    }
    return all;
  }

  protected toggleEdit(id: BuildPart['id']): void {
    this.pending.update((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  protected rebuild(): void {
    const changed = this.withReferrers(this.pending());
    this.versions.update((v) => {
      const next = { ...v };
      for (const id of changed) next[id] += 1;
      return next;
    });
    this.changedLastBuild.set(changed);
    this.pending.set(new Set());
    this.buildNumber.update((n) => n + 1);
  }

  protected resetBuild(): void {
    this.versions.set({ index: 0, main: 0, home: 0, about: 0, styles: 0 });
    this.changedLastBuild.set(new Set(['index', 'main', 'home', 'about', 'styles']));
    this.pending.set(new Set());
    this.buildNumber.set(1);
  }

  protected readonly buildFiles = [
    { file: 'index.html', what: 'The one page the browser opens first. It names the other files.' },
    { file: 'main-XXXXXXXX.js', what: 'Your app: components, router and services.' },
    { file: 'chunk-XXXXXXXX.js', what: 'A lazy route, or code shared by several files. Loaded only when needed.' },
    { file: 'styles-XXXXXXXX.css', what: 'Your global styles.' },
    { file: 'favicon.ico, images', what: 'Whatever was in your public folder, copied as it is.' },
    { file: '3rdpartylicenses.txt', what: 'The licences of the libraries inside the build.' },
  ];

  protected readonly buildCode = `ng build                         # production build, same as: ng build --configuration production
ng build --configuration development   # readable, not minified, for debugging a build

# result
dist/my-app/
  browser/        <- everything a visitor downloads: upload this
    index.html
    main-4F2A9C1B.js
    chunk-7D31E0AA.js
    styles-B90C41F2.css`;

  // ── Host: a pretend static host ───────────────────────────────────────────────────────────────
  protected readonly requests: HostRequest[] = [
    { path: '/', kind: 'file' },
    { path: '/logo.png', kind: 'file' },
    { path: '/about', kind: 'route' },
    { path: '/learn/signals', kind: 'route' },
    { path: '/missing.png', kind: 'nothing' },
  ];
  protected readonly request = signal<HostRequest>(this.requests[2]);
  protected readonly fallback = signal(false);

  protected readonly outcome = computed<Outcome>(() => {
    const kind = this.request().kind;
    if (kind === 'file') return 'file';
    if (kind === 'route') return this.fallback() ? 'route-fallback' : 'route-404';
    return this.fallback() ? 'nothing-soft' : 'nothing-404';
  });
  protected readonly status = computed(() => (this.outcome() === 'route-404' || this.outcome() === 'nothing-404' ? 404 : 200));

  protected readonly messages: Record<Outcome, string> = {
    'file': 'The host finds a file with that name and sends it. Nothing special is needed.',
    'route-404': 'There is no file called that, so the host answers 404. Angular never even starts. This is what a refresh or a shared link does without a fallback.',
    'route-fallback': 'No file matches, so the host sends index.html. Angular starts, reads the address from the bar, and the router draws the right page.',
    'nothing-404': 'Nothing is there, and the host says so with a real 404. That is the right answer for a file that does not exist.',
    'nothing-soft': 'The host sent index.html with status 200 for a file that does not exist. A browser gets HTML where it wanted an image, and a search engine sees a page that is not there (a soft 404). Real hosts let you limit the rule to routes.',
  };

  protected readonly vercelCode = `{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}`;
  protected readonly netlifyCode = `/*    /index.html   200`;
  protected readonly firebaseCode = `{
  "hosting": {
    "public": "dist/my-app/browser",
    "rewrites": [{ "source": "**", "destination": "/index.html" }]
  }
}`;
  protected readonly pagesCode = `ng build --base-href /my-app/
cp dist/my-app/browser/index.html dist/my-app/browser/404.html`;

  protected readonly mistakeRewriteWrong = `"rewrites": [
  { "source": "/(.*)", "destination": "/index.html" },
  { "source": "/api/:path*", "destination": "https://api.example.com/api/:path*" }
]`;
  protected readonly mistakeRewriteRight = `"rewrites": [
  { "source": "/api/:path*", "destination": "https://api.example.com/api/:path*" },
  { "source": "/(.*)", "destination": "/index.html" }
]`;

  // ── Config ─────────────────────────────────────────────────────────────────────────────────────
  protected readonly envCode = `// src/environments/environment.ts            (used by ng build)
export const environment = {
  production: true,
  apiUrl: '/api',
};

// src/environments/environment.development.ts  (used by ng serve)
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
};`;

  protected readonly serviceCode = `import { environment } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);

  list() {
    return this.http.get<Product[]>(\`\${environment.apiUrl}/products\`);
  }
}`;

  protected readonly candidates: Candidate[] = [
    { id: 'secret', real: true, text: "environment.ts contains stripeSecretKey: 'sk_live_…'", why: 'A secret key in the bundle is public. Keep it on your server and let the browser ask the server.' },
    { id: 'localhost', real: true, text: "The production environment has apiUrl: 'http://localhost:3000'", why: "Visitors' browsers would look for an API on their own machine. Production needs the real address." },
    { id: 'dotenv', real: true, text: 'A .env file with the database password is committed to Git', why: 'Anything committed is shared, and often public. Set it as an environment variable on the host instead.' },
    { id: 'log', real: true, text: 'console.log(user) prints the whole user, with email, in production', why: 'Logs are visible to every visitor and may leak personal data.' },
    { id: 'client', real: false, text: 'A Google sign-in client ID is in environment.ts', why: 'A client ID is made to be public. It identifies the app and cannot act on its own.' },
    { id: 'flag', real: false, text: 'environment.ts has production: true', why: 'That is correct: environment.ts is the production file.' },
    { id: 'hashed', real: false, text: 'The built files have fingerprints in their names', why: 'That is the point: it lets browsers keep unchanged files.' },
  ];
  protected readonly ticked = signal<ReadonlySet<string>>(new Set());
  protected readonly checked = signal(false);
  protected readonly score = computed(() => {
    const real = this.candidates.filter((c) => c.real);
    const found = real.filter((c) => this.ticked().has(c.id)).length;
    const falseAlarms = this.candidates.filter((c) => !c.real && this.ticked().has(c.id)).length;
    return { found, total: real.length, falseAlarms };
  });

  protected toggle(id: string): void {
    this.ticked.update((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    this.checked.set(false);
  }

  protected reset(): void {
    this.ticked.set(new Set());
    this.checked.set(false);
  }

  // ── Challenges, recaps, questions ──────────────────────────────────────────────────────────────
  protected readonly commandChallenge: PredictChallenge = {
    question: 'You want the files to put on a host. Which command makes them?',
    options: [
      { id: 'a', text: 'ng serve' },
      { id: 'b', text: 'ng build' },
      { id: 'c', text: 'ng generate component' },
      { id: 'd', text: 'ng test' },
    ],
    correct: 'b',
    explanation: 'ng build writes the finished files into dist/. ng serve only runs a temporary server for you while you work.',
  };

  protected readonly folderChallenge: PredictChallenge = {
    question: 'You are putting a plain Angular app on a static host. What do you upload?',
    options: [
      { id: 'a', text: 'The src/ folder' },
      { id: 'b', text: 'The node_modules/ folder' },
      { id: 'c', text: 'The contents of dist/my-app/browser/' },
      { id: 'd', text: 'The whole project folder, as it is' },
    ],
    correct: 'c',
    explanation: 'browser/ holds exactly what a visitor downloads. The source and node_modules are for building, and are never needed on the host.',
  };

  protected readonly refreshChallenge: PredictChallenge = {
    question: 'A visitor opens yoursite.com/about directly. The host has no file called about and no fallback. What happens?',
    options: [
      { id: 'a', text: 'The About page appears, because Angular knows the route' },
      { id: 'b', text: 'The home page appears' },
      { id: 'c', text: 'The host answers 404 and Angular never starts' },
      { id: 'd', text: 'A blank page appears while Angular loads' },
    ],
    correct: 'c',
    explanation: 'The router only runs after index.html has loaded, and the host never sent it. Add a fallback so unknown addresses get index.html.',
  };

  protected readonly recapWhy = [
    'ng build turns your project into plain files; a host serves them.',
    'Deploying means putting the build on the host. Many hosts build for you on every Git push.',
    'ng serve is for you while you work, not for visitors.',
  ];
  protected readonly recapBuild = [
    'ng build writes into dist/my-app/browser/. Upload its contents.',
    'File names carry a fingerprint of their content, so unchanged files are not downloaded again.',
    'index.html keeps its name and must not be cached for long.',
  ];
  protected readonly recapHost = [
    'A host looks for files; Angular draws pages. A refresh on /about asks for a file that does not exist.',
    'Fix it with a fallback to index.html (a rewrite), and put specific rules such as /api first.',
    'On GitHub Pages copy index.html to 404.html, and set --base-href for a project site.',
  ];
  protected readonly recapConfig = [
    'Keep values that differ between development and production in environment files.',
    'Everything in the bundle is public, so secrets stay on a server.',
    'Build, serve it the way a host does, and refresh a deep link before you call it done.',
  ];

  protected readonly checkItems: KnowledgeCheckItem[] = [
    { question: 'Why does refreshing /about give 404 on a host with no rewrite?', answer: 'The host looks for a file called about and finds none. Angular only draws the page after index.html is loaded, and it was never sent.' },
    { question: 'Why do built files have fingerprints in their names?', answer: 'A new name for changed content lets the host tell browsers to keep files for a year, while a deploy still reaches users: the new index.html names the new files.' },
    { question: 'Where does a private API key belong?', answer: 'On a server you control. Anything in the Angular bundle can be read by every visitor, so the browser should ask your server and the server uses the key.' },
  ];
}
