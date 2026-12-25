import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type IllustrationName =
  | 'directives'
  | 'binding'
  | 'routing'
  | 'signals'
  | 'pipes'
  | 'forms'
  | 'rxjs'
  | 'lazy'
  | 'interceptor'
  | 'http'
  | 'communication'
  | 'guards'
  | 'di'
  | 'change-detection'
  | 'facade'
  | 'projection'
  | 'resource'
  | 'defer'
  | 'getting-started'
  | 'components'
  | 'lifecycle'
  | 'template-tools'
  | 'signal-forms'
  | 'testing'
  | 'accessibility'
  | 'security'
  | 'error-handling'
  | 'animations'
  | 'images'
  | 'dynamic-components'
  | 'drag-drop'
  | 'i18n'
  | 'ssr'
  | 'devtools'
  | 'deploy'
  | 'state-management'
  | 'migration'
  | 'reading-errors';

/**
 * Small animated diagram that sits beside a topic's intro. Drawn with the theme tokens, so it follows
 * light/dark mode, and decorative only (the page text already explains the idea).
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-topic-illustration',
  host: { 'aria-hidden': 'true', class: 'block', dir: 'ltr' },
  template: `
    <svg viewBox="0 0 240 170" class="h-auto w-full" fill="none" xmlns="http://www.w3.org/2000/svg">
      @switch (name()) {
        @case ('directives') {
          <!-- a tiny DOM tree: one branch is added/removed by *ngIf -->
          <rect class="node" x="85" y="14" width="70" height="28" rx="8" />
          <text class="mono" x="120" y="32" text-anchor="middle">&lt;div&gt;</text>
          <path class="edge" d="M105 42 L60 82 M135 42 L180 82" />
          <rect class="node" x="22" y="82" width="76" height="28" rx="8" />
          <text class="mono" x="60" y="100" text-anchor="middle">&lt;p&gt;</text>
          <g class="toggle">
            <rect class="node gold" x="142" y="82" width="76" height="28" rx="8" />
            <text class="mono gold-text" x="180" y="100" text-anchor="middle">&lt;tips&gt;</text>
          </g>
          <rect class="ghost" x="142" y="82" width="76" height="28" rx="8" />
          <rect class="chip" x="76" y="132" width="88" height="24" rx="12" />
          <text class="mono gold-text" x="120" y="148" text-anchor="middle">*ngIf="show"</text>
        }
        @case ('binding') {
          <!-- typing in the input updates the text on the right, and back -->
          <rect class="node" x="10" y="26" width="92" height="34" rx="9" />
          <text class="mono dim" x="18" y="16">[(ngModel)]</text>
          <g class="typed"><text class="mono bright" x="20" y="48">Ada</text></g>
          <rect class="caret" x="52" y="37" width="2" height="14" />
          <rect class="node" x="138" y="26" width="92" height="34" rx="9" />
          <text class="mono dim" x="146" y="16">{{ '{{ name }}' }}</text>
          <g class="typed"><text class="mono bright" x="148" y="48">Hi Ada</text></g>
          <path class="edge" d="M104 36 H136 M104 50 H136" />
          <path class="head" d="M130 31 L137 36 L130 41 M110 45 L103 50 L110 55" />
          <circle class="packet right" cx="104" cy="36" r="3" />
          <circle class="packet left" cx="136" cy="50" r="3" />
          <rect class="chip" x="62" y="104" width="116" height="24" rx="12" />
          <text class="mono gold-text" x="120" y="120" text-anchor="middle">two-way binding</text>
        }
        @case ('routing') {
          <!-- the URL changes, the matching page lights up -->
          <rect class="node" x="14" y="14" width="212" height="30" rx="9" />
          <circle class="dot" cx="30" cy="29" r="3" />
          <circle class="dot" cx="42" cy="29" r="3" />
          <text class="mono gold-text url u1" x="60" y="33">/home</text>
          <text class="mono gold-text url u2" x="60" y="33">/products</text>
          <text class="mono gold-text url u3" x="60" y="33">/about</text>
          <rect class="node page p1" x="14" y="62" width="64" height="70" rx="9" />
          <rect class="node page p2" x="88" y="62" width="64" height="70" rx="9" />
          <rect class="node page p3" x="162" y="62" width="64" height="70" rx="9" />
          <text class="mono dim" x="46" y="102" text-anchor="middle">Home</text>
          <text class="mono dim" x="120" y="102" text-anchor="middle">Products</text>
          <text class="mono dim" x="194" y="102" text-anchor="middle">About</text>
          <rect class="chip" x="62" y="142" width="116" height="22" rx="11" />
          <text class="mono gold-text" x="120" y="157" text-anchor="middle">&lt;router-outlet /&gt;</text>
        }

        @case ('signals') {
          <!-- one signal changes, everything that reads it updates -->
          <rect class="node gold" x="70" y="12" width="100" height="40" rx="10" />
          <text class="mono dim" x="120" y="27" text-anchor="middle">count = signal()</text>
          <text class="bright n n1" x="120" y="45" text-anchor="middle">0</text>
          <text class="bright n n2" x="120" y="45" text-anchor="middle">1</text>
          <text class="bright n n3" x="120" y="45" text-anchor="middle">2</text>
          <path class="edge" d="M100 52 L56 100 M140 52 L184 100" />
          <circle class="packet sig-l" cx="100" cy="52" r="3" />
          <circle class="packet sig-r" cx="140" cy="52" r="3" />
          <rect class="node react" x="14" y="100" width="84" height="34" rx="9" />
          <text class="mono" x="56" y="121" text-anchor="middle">computed()</text>
          <rect class="node react" x="142" y="100" width="84" height="34" rx="9" />
          <text class="mono" x="184" y="121" text-anchor="middle">effect()</text>
          <rect class="chip" x="62" y="144" width="116" height="22" rx="11" />
          <text class="mono gold-text" x="120" y="159" text-anchor="middle">auto-updates</text>
        }
        @case ('pipes') {
          <!-- a value goes into the pipe and comes out transformed -->
          <rect class="node" x="8" y="62" width="70" height="36" rx="9" />
          <text class="mono bright2" x="43" y="85" text-anchor="middle">'angular'</text>
          <rect class="node gold" x="84" y="66" width="72" height="28" rx="14" />
          <text class="mono gold-text" x="120" y="84" text-anchor="middle">| upper</text>
          <rect class="node" x="162" y="62" width="70" height="36" rx="9" />
          <text class="mono bright2" x="197" y="85" text-anchor="middle">ANGULAR</text>
          <path class="edge" d="M78 80 H84 M156 80 H162" />
          <circle class="packet pipe" cx="20" cy="80" r="3.5" />
          <rect class="chip" x="62" y="118" width="116" height="24" rx="12" />
          <text class="mono gold-text" x="120" y="134" text-anchor="middle">{{ '{{ value | pipe }}' }}</text>
        }
        @case ('forms') {
          <!-- validation flips a field between invalid and valid; the button follows -->
          <rect class="node" x="40" y="10" width="160" height="30" rx="8" />
          <text class="mono dim" x="52" y="29">name</text>
          <text class="mono ok" x="180" y="30">✓</text>
          <rect class="node field" x="40" y="52" width="160" height="30" rx="8" />
          <text class="mono dim" x="52" y="71">email</text>
          <text class="mono bad" x="180" y="72">✗</text>
          <text class="mono good" x="180" y="72">✓</text>
          <rect class="btn" x="70" y="100" width="100" height="30" rx="15" />
          <text class="mono btn-text" x="120" y="119" text-anchor="middle">Submit</text>
          <rect class="chip" x="62" y="142" width="116" height="22" rx="11" />
          <text class="mono gold-text" x="120" y="157" text-anchor="middle">FormControl</text>
        }
        @case ('rxjs') {
          <!-- values flow through an operator to a subscriber -->
          <path class="edge" d="M10 62 H230" />
          <path class="head" d="M222 56 L230 62 L222 68" />
          <rect class="node gold" x="88" y="40" width="64" height="44" rx="10" />
          <text class="mono gold-text" x="120" y="66" text-anchor="middle">map()</text>
          <circle class="marble m1" cx="10" cy="62" r="6" />
          <circle class="marble m2" cx="10" cy="62" r="6" />
          <circle class="marble m3" cx="10" cy="62" r="6" />
          <text class="mono dim" x="10" y="108">Observable</text>
          <text class="mono dim" x="230" y="108" text-anchor="end">subscribe()</text>
          <rect class="chip" x="62" y="128" width="116" height="24" rx="12" />
          <text class="mono gold-text" x="120" y="144" text-anchor="middle">.pipe( … )</text>
        }
        @case ('lazy') {
          <!-- the admin chunk stays unloaded until the user opens /admin -->
          <rect class="node nav-home" x="14" y="10" width="62" height="24" rx="12" />
          <text class="mono" x="45" y="26" text-anchor="middle">Home</text>
          <rect class="node nav-admin" x="84" y="10" width="62" height="24" rx="12" />
          <text class="mono" x="115" y="26" text-anchor="middle">Admin</text>
          <circle class="cursor" cx="124" cy="30" r="4" />
          <rect class="node" x="10" y="46" width="100" height="44" rx="10" />
          <text class="mono" x="60" y="66" text-anchor="middle">main.js</text>
          <text class="mono dim" x="60" y="80" text-anchor="middle">loaded</text>
          <rect class="ghost2" x="130" y="46" width="100" height="44" rx="10" />
          <g class="chunk-solid">
            <rect class="node gold" x="130" y="46" width="100" height="44" rx="10" />
          </g>
          <text class="mono lz-name" x="180" y="66" text-anchor="middle">admin.js</text>
          <text class="mono dim lz-not" x="180" y="80" text-anchor="middle">not loaded</text>
          <text class="mono gold-text lz-dl" x="180" y="80" text-anchor="middle">downloading…</text>
          <text class="mono gold-text lz-done" x="180" y="80" text-anchor="middle">loaded ✓</text>
          <rect class="progress" x="138" y="85" width="84" height="3" rx="1.5" />
          <rect class="node page-box" x="10" y="102" width="220" height="34" rx="9" />
          <text class="mono dim page-home" x="120" y="123" text-anchor="middle">&lt;Home /&gt;</text>
          <text class="mono gold-text page-admin" x="120" y="123" text-anchor="middle">&lt;Admin /&gt; renders</text>
          <rect class="chip" x="20" y="144" width="200" height="22" rx="11" />
          <text class="mono gold-text" x="120" y="159" text-anchor="middle">loadComponent: () =&gt; import(…)</text>
        }
        @case ('interceptor') {
          <!-- the request leaves the app bare; the interceptor attaches the token before it reaches the API -->
          <rect class="node" x="4" y="60" width="52" height="40" rx="9" />
          <text class="mono" x="30" y="84" text-anchor="middle">App</text>
          <rect class="node gold" x="84" y="42" width="72" height="76" rx="10" />
          <text class="mono gold-text" x="120" y="108" text-anchor="middle">Interceptor</text>
          <rect class="node" x="184" y="60" width="52" height="40" rx="9" />
          <text class="mono" x="210" y="84" text-anchor="middle">API</text>
          <path class="edge" d="M56 80 H84 M156 80 H184" />
          <g class="icp-key">
            <rect class="node gold" x="98" y="6" width="44" height="18" rx="9" />
            <text class="mono gold-text" x="120" y="19" text-anchor="middle">token</text>
          </g>
          <path class="icp-drop" d="M120 26 V50" />
          <g class="icp-req">
            <g class="icp-tok">
              <rect class="tok-pill" x="-24" y="-30" width="48" height="16" rx="8" />
              <text class="mono tok-text" x="0" y="-18.5" text-anchor="middle">Bearer</text>
            </g>
            <rect class="req-pill" x="-15" y="-9" width="30" height="18" rx="9" />
            <text class="mono req-text" x="0" y="4" text-anchor="middle">GET</text>
          </g>
          <text class="mono gold-text icp-auth" x="210" y="116" text-anchor="middle">+ token ✓</text>
          <rect class="chip" x="30" y="134" width="180" height="24" rx="12" />
          <text class="mono gold-text" x="120" y="150" text-anchor="middle">{{ 'req.clone({ setHeaders })' }}</text>
        }
        @case ('http') {
          <!-- request goes out, JSON comes back -->
          <rect class="node" x="8" y="42" width="64" height="60" rx="10" />
          <text class="mono" x="40" y="76" text-anchor="middle">Angular</text>
          <rect class="node gold" x="168" y="42" width="64" height="60" rx="10" />
          <text class="mono gold-text" x="200" y="76" text-anchor="middle">Server</text>
          <path class="edge" d="M72 58 H168 M72 86 H168" />
          <circle class="packet req2" cx="72" cy="58" r="3.5" />
          <circle class="packet res2" cx="168" cy="86" r="3.5" />
          <text class="mono dim" x="120" y="52" text-anchor="middle">GET</text>
          <text class="mono dim" x="120" y="104" text-anchor="middle">{{ '{ json }' }}</text>
          <rect class="chip" x="62" y="124" width="116" height="24" rx="12" />
          <text class="mono gold-text" x="120" y="140" text-anchor="middle">HttpClient</text>
        }
        @case ('communication') {
          <!-- data goes down with @Input, events come back up with @Output -->
          <rect class="node" x="40" y="10" width="160" height="40" rx="10" />
          <text class="mono" x="120" y="35" text-anchor="middle">Parent</text>
          <rect class="node gold" x="40" y="110" width="160" height="40" rx="10" />
          <text class="mono gold-text" x="120" y="135" text-anchor="middle">Child</text>
          <path class="edge" d="M92 50 V110 M148 50 V110" />
          <circle class="packet dn" cx="92" cy="50" r="3.5" />
          <circle class="packet up" cx="148" cy="110" r="3.5" />
          <text class="mono dim" x="84" y="84" text-anchor="end">&#64;Input</text>
          <text class="mono dim" x="156" y="84">&#64;Output</text>
        }
        @case ('guards') {
          <!-- the guard lets one request through and bounces the other back -->
          <rect class="chip" x="62" y="6" width="116" height="22" rx="11" />
          <text class="mono gold-text" x="120" y="21" text-anchor="middle">canActivate</text>
          <rect class="node" x="4" y="60" width="52" height="40" rx="9" />
          <text class="mono" x="30" y="84" text-anchor="middle">User</text>
          <rect class="node gold" x="96" y="40" width="48" height="80" rx="10" />
          <text class="mono gold-text" x="120" y="86" text-anchor="middle">guard</text>
          <rect class="node" x="184" y="60" width="52" height="40" rx="9" />
          <text class="mono" x="210" y="84" text-anchor="middle">Page</text>
          <path class="edge" d="M56 80 H96 M144 80 H184" />
          <path class="edge redirect" d="M120 120 Q120 150 40 150 L34 150" />
          <text class="mono dim" x="130" y="150">redirect</text>
          <text class="mono ok-mark" x="120" y="36" text-anchor="middle">✓</text>
          <text class="mono no-mark" x="120" y="36" text-anchor="middle">✗</text>
          <circle class="pk pk-ok" r="5" />
          <circle class="pk pk-no" r="5" />
        }
        @case ('di') {
          <!-- one injector, one service instance, handed to every component that asks -->
          <rect class="node gold" x="50" y="8" width="140" height="52" rx="12" />
          <text class="mono dim" x="120" y="24" text-anchor="middle">Injector</text>
          <rect class="svc" x="78" y="30" width="84" height="22" rx="11" />
          <text class="mono svc-text" x="120" y="45" text-anchor="middle">CartService #1</text>
          <path class="edge" d="M90 60 L56 108 M150 60 L184 108" />
          <rect class="node" x="14" y="108" width="84" height="34" rx="9" />
          <text class="mono" x="56" y="129" text-anchor="middle">CompA</text>
          <rect class="node" x="142" y="108" width="84" height="34" rx="9" />
          <text class="mono" x="184" y="129" text-anchor="middle">CompB</text>
          <circle class="pk di-l" r="5" />
          <circle class="pk di-r" r="5" />
          <rect class="chip" x="40" y="148" width="160" height="20" rx="10" />
          <text class="mono gold-text" x="120" y="162" text-anchor="middle">inject(CartService)</text>
        }
        @case ('change-detection') {
          <!-- a check passes through the Default branch and skips the OnPush branch -->
          <path class="edge" d="M110 40 L60 78 M130 40 L180 78 M50 98 L30 124 M70 98 L90 124 M170 98 L150 124 M190 98 L210 124" />
          <rect class="node cd" style="animation-delay: 0s" x="92" y="12" width="56" height="28" rx="8" />
          <text class="mono" x="120" y="30" text-anchor="middle">Root</text>
          <rect class="node cd" style="animation-delay: 0.5s" x="32" y="70" width="56" height="28" rx="8" />
          <text class="mono" x="60" y="88" text-anchor="middle">Default</text>
          <rect class="node skip" x="152" y="70" width="56" height="28" rx="8" />
          <text class="mono dim" x="180" y="88" text-anchor="middle">OnPush</text>
          <rect class="node cd" style="animation-delay: 1s" x="6" y="124" width="48" height="26" rx="8" />
          <rect class="node cd" style="animation-delay: 1s" x="66" y="124" width="48" height="26" rx="8" />
          <rect class="node skip" x="126" y="124" width="48" height="26" rx="8" />
          <rect class="node skip" x="186" y="124" width="48" height="26" rx="8" />
          <text class="mono gold-text" x="60" y="164" text-anchor="middle">checked</text>
          <text class="mono dim" x="180" y="164" text-anchor="middle">skipped</text>
        }
        @case ('facade') {
          <!-- one request in, the facade fans it out to every subsystem in order -->
          <rect class="node" x="4" y="62" width="56" height="40" rx="9" />
          <text class="mono" x="32" y="86" text-anchor="middle">UI</text>
          <rect class="node gold" x="84" y="22" width="56" height="120" rx="10" />
          <text class="mono gold-text" x="112" y="78" text-anchor="middle">Facade</text>
          <path class="edge" d="M60 82 H84" />
          <path class="edge" d="M140 82 L170 29 M140 82 L170 67 M140 82 L170 105 M140 82 L170 143" />
          <rect class="node fc-svc" style="animation-delay: 0s" x="170" y="14" width="66" height="30" rx="8" />
          <text class="mono dim" x="203" y="33" text-anchor="middle">cart</text>
          <rect class="node fc-svc" style="animation-delay: 0.15s" x="170" y="52" width="66" height="30" rx="8" />
          <text class="mono dim" x="203" y="71" text-anchor="middle">stock</text>
          <rect class="node fc-svc" style="animation-delay: 0.3s" x="170" y="90" width="66" height="30" rx="8" />
          <text class="mono dim" x="203" y="109" text-anchor="middle">payment</text>
          <rect class="node fc-svc" style="animation-delay: 0.45s" x="170" y="128" width="66" height="30" rx="8" />
          <text class="mono dim" x="203" y="147" text-anchor="middle">receipt</text>
          <circle class="pk fc-in" r="5" />
          <circle class="pk fc-out" style="--y: 29px" r="4" />
          <circle class="pk fc-out" style="--y: 67px" r="4" />
          <circle class="pk fc-out" style="--y: 105px" r="4" />
          <circle class="pk fc-out" style="--y: 143px" r="4" />
        }
        @case ('projection') {
          <!-- the parent's content slides into the slot the child left open -->
          <rect class="node" x="70" y="14" width="156" height="104" rx="12" />
          <text class="mono dim" x="82" y="32">&lt;app-card&gt;</text>
          <rect class="ghost2" x="84" y="46" width="128" height="52" rx="9" />
          <text class="mono gold-text" x="148" y="76" text-anchor="middle">&lt;ng-content /&gt;</text>
          <g class="slot-fill">
            <rect class="node gold" x="84" y="46" width="128" height="52" rx="9" />
            <text class="bright" x="148" y="77" text-anchor="middle">your content</text>
          </g>
          <rect class="node gold" x="8" y="48" width="48" height="48" rx="9" />
          <text class="mono dim" x="32" y="76" text-anchor="middle">parent</text>
          <rect class="chip" x="40" y="132" width="160" height="24" rx="12" />
          <text class="mono gold-text" x="120" y="148" text-anchor="middle">reusable wrapper</text>
        }
        @case ('resource') {
          <!-- a signal feeds the resource; its status moves from loading to resolved -->
          <rect class="node" x="10" y="26" width="84" height="34" rx="9" />
          <text class="mono dim" x="52" y="47" text-anchor="middle">params()</text>
          <path class="edge" d="M96 43 H136" />
          <path class="head" d="M130 38 L137 43 L130 48" />
          <rect class="node gold" x="138" y="14" width="92" height="58" rx="10" />
          <text class="mono dim" x="184" y="32" text-anchor="middle">resource()</text>
          <text class="bright n1" x="184" y="56" text-anchor="middle">loading</text>
          <text class="bright n2" x="184" y="56" text-anchor="middle">resolved</text>
          <text class="bright n3" x="184" y="56" text-anchor="middle">reloading</text>
          <path class="edge" d="M184 74 V102" />
          <rect class="node" x="64" y="102" width="112" height="30" rx="9" />
          <text class="mono" x="120" y="121" text-anchor="middle">value() / error()</text>
          <rect class="chip" x="52" y="144" width="136" height="22" rx="11" />
          <text class="mono gold-text" x="120" y="159" text-anchor="middle">async data as signals</text>
        }
        @case ('defer') {
          <!-- a placeholder holds the spot, then the real block downloads and appears -->
          <rect class="node" x="14" y="14" width="212" height="30" rx="9" />
          <text class="mono gold-text" x="120" y="33" text-anchor="middle">&#64;defer (on viewport)</text>
          <rect class="ghost2" x="14" y="58" width="212" height="62" rx="10" />
          <g class="chunk-solid">
            <rect class="node gold" x="14" y="58" width="212" height="62" rx="10" />
          </g>
          <text class="mono dim lz-not" x="120" y="93" text-anchor="middle">&#64;placeholder</text>
          <text class="mono gold-text lz-dl" x="120" y="93" text-anchor="middle">&#64;loading…</text>
          <text class="bright lz-done" x="120" y="93" text-anchor="middle">heavy content ✓</text>
          <rect class="progress" x="22" y="112" width="196" height="3" rx="1.5" />
          <rect class="chip" x="40" y="136" width="160" height="24" rx="12" />
          <text class="mono gold-text" x="120" y="152" text-anchor="middle">loads only when needed</text>
        }
        @case ('getting-started') {
          <!-- a terminal: create the app, serve it, open it in the browser -->
          <rect class="node" x="10" y="12" width="150" height="104" rx="10" />
          <circle class="dot" cx="24" cy="26" r="3" />
          <circle class="dot" cx="35" cy="26" r="3" />
          <text class="mono gold-text" x="22" y="52">$ ng new my-app</text>
          <text class="mono gold-text" x="22" y="72">$ ng serve</text>
          <text class="mono dim" x="22" y="92">Local: :4200</text>
          <rect class="caret" x="22" y="98" width="7" height="2" />
          <path class="edge" d="M162 64 H182" />
          <path class="head" d="M176 59 L183 64 L176 69" />
          <rect class="node gold" x="184" y="34" width="48" height="60" rx="8" />
          <text class="mono dim" x="208" y="60" text-anchor="middle">your</text>
          <text class="mono gold-text" x="208" y="74" text-anchor="middle">app</text>
          <rect class="chip" x="44" y="132" width="152" height="24" rx="12" />
          <text class="mono gold-text" x="120" y="148" text-anchor="middle">CLI does the setup</text>
        }
        @case ('components') {
          <!-- three parts make one component -->
          <rect class="node react" x="14" y="14" width="64" height="30" rx="9" />
          <text class="mono" x="46" y="33" text-anchor="middle">class</text>
          <rect class="node react" x="88" y="14" width="64" height="30" rx="9" />
          <text class="mono" x="120" y="33" text-anchor="middle">template</text>
          <rect class="node react" x="162" y="14" width="64" height="30" rx="9" />
          <text class="mono" x="194" y="33" text-anchor="middle">styles</text>
          <path class="edge" d="M46 44 L100 78 M120 44 V78 M194 44 L140 78" />
          <rect class="node gold" x="62" y="78" width="116" height="40" rx="10" />
          <text class="mono gold-text" x="120" y="102" text-anchor="middle">&lt;app-card /&gt;</text>
          <rect class="chip" x="48" y="134" width="144" height="24" rx="12" />
          <text class="mono gold-text" x="120" y="150" text-anchor="middle">one reusable piece</text>
        }
        @case ('lifecycle') {
          <!-- a component moves through created, rendered, updated and destroyed -->
          <path class="edge" d="M20 64 H220" />
          <circle class="node gold" cx="20" cy="64" r="7" />
          <circle class="node" cx="87" cy="64" r="7" />
          <circle class="node" cx="153" cy="64" r="7" />
          <circle class="node gold" cx="220" cy="64" r="7" />
          <circle class="marble" cx="20" cy="64" r="4" />
          <text class="mono dim" x="20" y="44" text-anchor="middle">created</text>
          <text class="mono dim" x="87" y="44" text-anchor="middle">shown</text>
          <text class="mono dim" x="153" y="44" text-anchor="middle">updated</text>
          <text class="mono dim" x="214" y="44" text-anchor="middle">destroyed</text>
          <text class="mono gold-text" x="20" y="92" text-anchor="middle">ngOnInit</text>
          <text class="mono gold-text" x="100" y="92" text-anchor="middle">afterNextRender</text>
          <text class="mono gold-text" x="212" y="92" text-anchor="middle">ngOnDestroy</text>
          <rect class="chip" x="44" y="124" width="152" height="24" rx="12" />
          <text class="mono gold-text" x="120" y="140" text-anchor="middle">hooks run at each step</text>
        }
        @case ('template-tools') {
          <!-- one ng-template is stamped into two places -->
          <rect class="ghost2" x="70" y="12" width="100" height="36" rx="9" />
          <text class="mono gold-text" x="120" y="34" text-anchor="middle">&lt;ng-template&gt;</text>
          <path class="edge" d="M100 48 L56 92 M140 48 L184 92" />
          <rect class="node react" x="12" y="92" width="88" height="34" rx="9" />
          <text class="mono" x="56" y="113" text-anchor="middle">outlet A</text>
          <rect class="node react" x="140" y="92" width="88" height="34" rx="9" />
          <text class="mono" x="184" y="113" text-anchor="middle">outlet B</text>
          <rect class="chip" x="40" y="140" width="160" height="22" rx="11" />
          <text class="mono gold-text" x="120" y="155" text-anchor="middle">write once, use twice</text>
        }
        @case ('signal-forms') {
          <!-- one signal model feeds typed fields that validate themselves -->
          <rect class="node gold" x="64" y="10" width="112" height="32" rx="9" />
          <text class="mono gold-text" x="120" y="30" text-anchor="middle">model = signal()</text>
          <path class="edge" d="M96 42 L56 70 M144 42 L184 70" />
          <rect class="node react" x="12" y="70" width="90" height="30" rx="9" />
          <text class="mono" x="50" y="89" text-anchor="middle">email</text>
          <text class="mono good" x="92" y="90">✓</text>
          <rect class="node react" x="138" y="70" width="90" height="30" rx="9" />
          <text class="mono" x="176" y="89" text-anchor="middle">password</text>
          <text class="mono bad" x="218" y="90">✗</text>
          <rect class="btn" x="70" y="112" width="100" height="26" rx="13" />
          <text class="mono btn-text" x="120" y="129" text-anchor="middle">Submit</text>
          <rect class="chip" x="52" y="146" width="136" height="20" rx="10" />
          <text class="mono gold-text" x="120" y="160" text-anchor="middle">[formField]</text>
        }
        @case ('testing') {
          <!-- a test checks the code and answers pass or fail -->
          <rect class="node" x="12" y="14" width="96" height="56" rx="10" />
          <text class="mono dim" x="60" y="34" text-anchor="middle">your code</text>
          <text class="mono gold-text" x="60" y="54" text-anchor="middle">add(2, 3)</text>
          <path class="edge" d="M110 42 H134" />
          <path class="head" d="M128 37 L135 42 L128 47" />
          <rect class="node gold" x="136" y="14" width="92" height="56" rx="10" />
          <text class="mono dim" x="182" y="34" text-anchor="middle">expect</text>
          <text class="mono gold-text" x="182" y="54" text-anchor="middle">toBe(5)</text>
          <rect class="node" x="40" y="92" width="160" height="30" rx="15" />
          <text class="mono good" x="86" y="112">✓</text>
          <text class="mono bad" x="140" y="112">✗</text>
          <text class="mono dim" x="112" y="112" text-anchor="middle">pass or fail</text>
          <rect class="chip" x="48" y="134" width="144" height="24" rx="12" />
          <text class="mono gold-text" x="120" y="150" text-anchor="middle">arrange, act, assert</text>
        }
        @case ('accessibility') {
          <!-- one page, three ways to use it -->
          <rect class="node" x="70" y="10" width="100" height="44" rx="10" />
          <text class="mono gold-text" x="120" y="36" text-anchor="middle">&lt;button&gt;</text>
          <path class="edge" d="M92 54 L48 92 M120 54 V92 M148 54 L192 92" />
          <rect class="node react" x="8" y="92" width="80" height="34" rx="9" />
          <text class="mono" x="48" y="113" text-anchor="middle">mouse</text>
          <rect class="node react" x="80" y="92" width="80" height="34" rx="9" />
          <text class="mono" x="120" y="113" text-anchor="middle">keyboard</text>
          <rect class="node react" x="152" y="92" width="80" height="34" rx="9" />
          <text class="mono" x="192" y="113" text-anchor="middle">screen reader</text>
          <rect class="chip" x="52" y="140" width="136" height="22" rx="11" />
          <text class="mono gold-text" x="120" y="155" text-anchor="middle">everyone gets in</text>
        }
        @case ('security') {
          <!-- untrusted text is cleaned before it reaches the page -->
          <rect class="node" x="10" y="26" width="84" height="40" rx="10" />
          <text class="mono dim" x="52" y="42" text-anchor="middle">user text</text>
          <text class="mono bad" x="52" y="58" text-anchor="middle">&lt;script&gt;</text>
          <rect class="node gold" x="100" y="22" width="40" height="48" rx="8" />
          <text class="mono gold-text" x="120" y="50" text-anchor="middle">🛡</text>
          <path class="edge" d="M142 46 H166" />
          <path class="head" d="M160 41 L167 46 L160 51" />
          <rect class="node" x="168" y="26" width="64" height="40" rx="10" />
          <text class="mono dim" x="200" y="42" text-anchor="middle">page</text>
          <text class="mono good" x="200" y="58" text-anchor="middle">safe text</text>
          <rect class="chip" x="40" y="96" width="160" height="24" rx="12" />
          <text class="mono gold-text" x="120" y="112" text-anchor="middle">escape and sanitize</text>
          <text class="mono dim" x="120" y="146" text-anchor="middle">never trust input</text>
        }
        @case ('error-handling') {
          <!-- an error is caught near the source, the rest reach one handler -->
          <rect class="node" x="10" y="14" width="84" height="34" rx="9" />
          <text class="mono" x="52" y="35" text-anchor="middle">request</text>
          <path class="edge" d="M96 31 H130" />
          <path class="head" d="M124 26 L131 31 L124 36" />
          <rect class="node react" x="132" y="14" width="100" height="34" rx="9" />
          <text class="mono" x="182" y="35" text-anchor="middle">catchError</text>
          <path class="edge" d="M182 50 V84" />
          <rect class="node gold" x="62" y="84" width="116" height="34" rx="9" />
          <text class="mono gold-text" x="120" y="105" text-anchor="middle">ErrorHandler</text>
          <rect class="chip" x="40" y="132" width="160" height="24" rx="12" />
          <text class="mono gold-text" x="120" y="148" text-anchor="middle">tell the user clearly</text>
        }
        @case ('animations') {
          <!-- a box slides in and fades out -->
          <rect class="node" x="10" y="24" width="220" height="86" rx="12" />
          <g class="toggle">
            <rect class="node gold" x="30" y="44" width="80" height="46" rx="9" />
            <text class="mono gold-text" x="70" y="72" text-anchor="middle">enter</text>
          </g>
          <rect class="ghost" x="130" y="44" width="80" height="46" rx="9" />
          <text class="mono dim" x="170" y="72" text-anchor="middle">leave</text>
          <rect class="chip" x="44" y="128" width="152" height="24" rx="12" />
          <text class="mono gold-text" x="120" y="144" text-anchor="middle">animate.enter / leave</text>
        }
        @case ('images') {
          <!-- the image has a reserved size, so the page does not jump -->
          <rect class="ghost2" x="20" y="14" width="200" height="86" rx="10" />
          <rect class="node gold" x="20" y="14" width="200" height="86" rx="10" />
          <path class="edge" d="M44 82 L82 48 L112 72 L140 56 L196 90" />
          <circle class="dot" cx="172" cy="38" r="8" />
          <text class="mono dim" x="120" y="116" text-anchor="middle">1200 × 800 reserved</text>
          <rect class="chip" x="34" y="130" width="172" height="24" rx="12" />
          <text class="mono gold-text" x="120" y="146" text-anchor="middle">ngSrc width height</text>
        }
        @case ('dynamic-components') {
          <!-- one outlet, a different component each time -->
          <rect class="node gold" x="70" y="12" width="100" height="40" rx="10" />
          <text class="mono gold-text" x="120" y="36" text-anchor="middle">outlet</text>
          <path class="edge" d="M96 52 L52 92 M120 52 V92 M144 52 L188 92" />
          <rect class="node react" x="10" y="92" width="84" height="34" rx="9" />
          <text class="mono" x="52" y="113" text-anchor="middle">Chart</text>
          <rect class="node react" x="78" y="92" width="84" height="34" rx="9" />
          <text class="mono" x="120" y="113" text-anchor="middle">Table</text>
          <rect class="node react" x="146" y="92" width="84" height="34" rx="9" />
          <text class="mono" x="188" y="113" text-anchor="middle">Form</text>
          <rect class="chip" x="40" y="138" width="160" height="22" rx="11" />
          <text class="mono gold-text" x="120" y="153" text-anchor="middle">chosen at run time</text>
        }
        @case ('drag-drop') {
          <!-- an item moves from one list to another -->
          <rect class="node" x="10" y="14" width="96" height="110" rx="10" />
          <rect class="node" x="134" y="14" width="96" height="110" rx="10" />
          <rect class="node" x="22" y="30" width="72" height="22" rx="7" />
          <rect class="node" x="22" y="60" width="72" height="22" rx="7" />
          <rect class="ghost2" x="146" y="30" width="72" height="22" rx="7" />
          <g class="toggle">
            <rect class="node gold" x="22" y="90" width="72" height="22" rx="7" />
          </g>
          <path class="edge" d="M96 100 H146" />
          <path class="head" d="M140 95 L147 100 L140 105" />
          <rect class="chip" x="44" y="136" width="152" height="22" rx="11" />
          <text class="mono gold-text" x="120" y="151" text-anchor="middle">cdkDropList</text>
        }
        @case ('i18n') {
          <!-- the same value in several locales -->
          <rect class="node" x="10" y="12" width="220" height="30" rx="9" />
          <text class="mono gold-text" x="22" y="32">en  $1,234.50</text>
          <rect class="node react" x="10" y="48" width="220" height="30" rx="9" />
          <text class="mono" x="22" y="68">de  1.234,50 €</text>
          <rect class="node react" x="10" y="84" width="220" height="30" rx="9" />
          <text class="mono" x="22" y="104">fr  1 234,50 €</text>
          <rect class="chip" x="40" y="126" width="160" height="24" rx="12" />
          <text class="mono gold-text" x="120" y="142" text-anchor="middle">same value, local style</text>
        }
        @case ('ssr') {
          <!-- the server sends HTML, the browser makes it alive -->
          <rect class="node" x="10" y="20" width="76" height="52" rx="10" />
          <text class="mono dim" x="48" y="42" text-anchor="middle">server</text>
          <text class="mono gold-text" x="48" y="58" text-anchor="middle">&lt;html&gt;</text>
          <path class="edge" d="M88 46 H122" />
          <path class="head" d="M116 41 L123 46 L116 51" />
          <circle class="packet right" cx="88" cy="46" r="3" />
          <rect class="node gold" x="124" y="20" width="106" height="52" rx="10" />
          <text class="mono dim" x="177" y="42" text-anchor="middle">browser</text>
          <text class="mono gold-text" x="177" y="58" text-anchor="middle">hydrate</text>
          <rect class="chip" x="30" y="92" width="180" height="24" rx="12" />
          <text class="mono gold-text" x="120" y="108" text-anchor="middle">visible fast, then alive</text>
          <text class="mono dim" x="120" y="146" text-anchor="middle">not a blank page</text>
        }
        @case ('devtools') {
          <!-- a component tree with one node selected -->
          <rect class="node" x="10" y="12" width="110" height="130" rx="10" />
          <text class="mono dim" x="20" y="30">&lt;app-root&gt;</text>
          <text class="mono dim" x="30" y="50">&lt;app-list&gt;</text>
          <rect class="chip" x="22" y="58" width="92" height="22" rx="6" />
          <text class="mono gold-text" x="32" y="73">&lt;app-card&gt;</text>
          <text class="mono dim" x="30" y="100">&lt;app-footer&gt;</text>
          <rect class="node gold" x="130" y="12" width="100" height="130" rx="10" />
          <text class="mono gold-text" x="140" y="30">app-card</text>
          <text class="mono dim" x="140" y="52">title: "Ada"</text>
          <text class="mono dim" x="140" y="72">count: 3</text>
          <text class="mono dim" x="140" y="92">OnPush</text>
        }
        @case ('state-management') {
          <!-- components read one store; methods are the only way in -->
          <rect class="node gold" x="84" y="30" width="72" height="84" rx="10" />
          <text class="mono gold-text" x="120" y="54" text-anchor="middle">Store</text>
          <text class="mono dim" x="120" y="74" text-anchor="middle">state</text>
          <text class="mono dim" x="120" y="90" text-anchor="middle">computed</text>
          <text class="mono dim" x="120" y="106" text-anchor="middle">methods</text>
          <rect class="node" x="8" y="22" width="56" height="30" rx="8" />
          <text class="mono" x="36" y="41" text-anchor="middle">cart</text>
          <rect class="node" x="8" y="92" width="56" height="30" rx="8" />
          <text class="mono" x="36" y="111" text-anchor="middle">header</text>
          <rect class="node" x="176" y="57" width="56" height="30" rx="8" />
          <text class="mono" x="204" y="76" text-anchor="middle">page</text>
          <path class="edge" d="M64 37 H84" />
          <path class="edge" d="M64 107 H84" />
          <path class="edge" d="M156 72 H176" />
          <circle class="packet right" cx="68" cy="37" r="3" />
          <rect class="chip" x="30" y="138" width="180" height="24" rx="12" />
          <text class="mono gold-text" x="120" y="154" text-anchor="middle">one place, many readers</text>
        }
        @case ('reading-errors') {
          <!-- an error message pointing at the one line to fix -->
          <rect class="node" x="8" y="22" width="150" height="70" rx="10" />
          <text class="mono err" x="20" y="42">ERROR NG0201</text>
          <text class="mono dim" x="20" y="60">No provider for X</text>
          <text class="mono gold-text" x="20" y="80">app.ts:12:5</text>
          <rect class="node gold" x="176" y="40" width="56" height="36" rx="8" />
          <text class="mono gold-text" x="204" y="62" text-anchor="middle">line 12</text>
          <path class="edge" d="M158 58 H176" />
          <circle class="packet right" cx="162" cy="58" r="3" />
          <rect class="chip" x="30" y="138" width="180" height="24" rx="12" />
          <text class="mono gold-text" x="120" y="154" text-anchor="middle">read it, then fix it</text>
        }
        @case ('migration') {
          <!-- old code goes through ng update and the schematics, and comes out modern -->
          <rect class="node" x="8" y="26" width="70" height="80" rx="10" />
          <text class="mono dim" x="43" y="48" text-anchor="middle">NgModule</text>
          <text class="mono dim" x="43" y="66" text-anchor="middle">*ngIf</text>
          <text class="mono dim" x="43" y="84" text-anchor="middle">&#64;Input</text>
          <rect class="node gold" x="162" y="26" width="70" height="80" rx="10" />
          <text class="mono gold-text" x="197" y="48" text-anchor="middle">standalone</text>
          <text class="mono gold-text" x="197" y="66" text-anchor="middle">&#64;if</text>
          <text class="mono gold-text" x="197" y="84" text-anchor="middle">input()</text>
          <path class="edge" d="M78 66 H162" />
          <text class="mono dim" x="120" y="58" text-anchor="middle">ng update</text>
          <circle class="packet right" cx="84" cy="66" r="3" />
          <rect class="chip" x="30" y="138" width="180" height="24" rx="12" />
          <text class="mono gold-text" x="120" y="154" text-anchor="middle">one version at a time</text>
        }
        @case ('deploy') {
          <!-- source becomes a build, the build is uploaded, and the site is live -->
          <rect class="node" x="8" y="24" width="64" height="52" rx="10" />
          <text class="mono dim" x="40" y="46" text-anchor="middle">source</text>
          <text class="mono gold-text" x="40" y="62" text-anchor="middle">src/</text>
          <path class="edge" d="M74 50 H86" />
          <path class="head" d="M82 45 L88 50 L82 55" />
          <rect class="node gold" x="90" y="24" width="64" height="52" rx="10" />
          <text class="mono dim" x="122" y="46" text-anchor="middle">ng build</text>
          <text class="mono gold-text" x="122" y="62" text-anchor="middle">dist/</text>
          <path class="edge" d="M156 50 H168" />
          <path class="head" d="M164 45 L170 50 L164 55" />
          <circle class="packet right" cx="76" cy="50" r="3" />
          <rect class="node" x="172" y="24" width="60" height="52" rx="10" />
          <text class="mono dim" x="202" y="46" text-anchor="middle">host</text>
          <text class="mono gold-text" x="202" y="62" text-anchor="middle">live</text>
          <rect class="chip" x="30" y="100" width="180" height="24" rx="12" />
          <text class="mono gold-text" x="120" y="116" text-anchor="middle">build once, serve files</text>
          <text class="mono dim" x="120" y="146" text-anchor="middle">/about  →  index.html</text>
        }
      }
    </svg>
  `,
  styles: [
    `
      svg {
        --line: rgb(var(--stone-700));
        --gold: rgb(var(--gold-400));
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      }
      .node {
        fill: rgb(var(--stone-900));
        stroke: var(--line);
        stroke-width: 1.5;
      }
      .node.gold {
        stroke: var(--gold);
      }
      .chip {
        fill: rgb(var(--gold-500) / 0.15);
      }
      .edge,
      .head {
        stroke: var(--line);
        stroke-width: 1.5;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      .head {
        stroke: var(--gold);
      }
      .mono {
        font-size: 11px;
        font-weight: 600;
        fill: rgb(var(--stone-300));
      }
      .dim {
        fill: rgb(var(--stone-400));
        font-size: 10px;
      }
      .bright {
        fill: rgb(var(--stone-100));
        font-size: 13px;
      }
      .gold-text {
        fill: rgb(var(--gold-300));
      }
      .dot {
        fill: var(--line);
      }

      /* directives: the branch leaves the DOM and comes back */
      .toggle {
        animation: presence 5s ease-in-out infinite;
      }
      .ghost {
        fill: none;
        stroke: var(--line);
        stroke-width: 1.5;
        stroke-dasharray: 4 4;
        animation: ghost 5s ease-in-out infinite;
        opacity: 0;
      }
      @keyframes presence {
        0%, 40% { opacity: 1; }
        50%, 90% { opacity: 0; }
        100% { opacity: 1; }
      }
      @keyframes ghost {
        0%, 40% { opacity: 0; }
        50%, 90% { opacity: 1; }
        100% { opacity: 0; }
      }

      /* binding: the same text grows on both sides, packets run both ways */
      .typed {
        animation: typing 4s steps(1, end) infinite;
      }
      .caret {
        fill: var(--gold);
        animation: blink 1s steps(1) infinite;
      }
      .packet {
        fill: var(--gold);
      }
      .packet.right {
        animation: to-right 2s ease-in-out infinite;
      }
      .packet.left {
        animation: to-left 2s ease-in-out infinite;
      }
      @keyframes typing {
        0%, 100% { opacity: 1; }
        90% { opacity: 0.35; }
      }
      @keyframes blink {
        50% { opacity: 0; }
      }
      @keyframes to-right {
        0% { transform: translateX(0); opacity: 0; }
        20%, 80% { opacity: 1; }
        100% { transform: translateX(32px); opacity: 0; }
      }
      @keyframes to-left {
        0% { transform: translateX(0); opacity: 0; }
        20%, 80% { opacity: 1; }
        100% { transform: translateX(-32px); opacity: 0; }
      }

      /* routing: three URLs take turns, the matching page card highlights */
      .url {
        opacity: 0;
        font-size: 12px;
      }
      .u1 { animation: step1 9s infinite; opacity: 1; }
      .u2 { animation: step2 9s infinite; }
      .u3 { animation: step3 9s infinite; }
      .p1 { animation: page1 9s infinite; }
      .p2 { animation: page2 9s infinite; }
      .p3 { animation: page3 9s infinite; }
      @keyframes step1 { 0%, 30% { opacity: 1; } 33%, 100% { opacity: 0; } }
      @keyframes step2 { 0%, 30% { opacity: 0; } 33%, 63% { opacity: 1; } 66%, 100% { opacity: 0; } }
      @keyframes step3 { 0%, 63% { opacity: 0; } 66%, 97% { opacity: 1; } 100% { opacity: 0; } }
      @keyframes page1 { 0%, 30% { stroke: rgb(var(--gold-400)); } 33%, 100% { stroke: rgb(var(--stone-700)); } }
      @keyframes page2 { 0%, 30% { stroke: rgb(var(--stone-700)); } 33%, 63% { stroke: rgb(var(--gold-400)); } 66%, 100% { stroke: rgb(var(--stone-700)); } }
      @keyframes page3 { 0%, 63% { stroke: rgb(var(--stone-700)); } 66%, 97% { stroke: rgb(var(--gold-400)); } 100% { stroke: rgb(var(--stone-700)); } }


      /* shared bits for the diagrams below */
      .bright2 { fill: rgb(var(--stone-100)); font-size: 11px; }
      .react { animation: react 3s ease-in-out infinite; }
      .n { opacity: 0; }
      .n1 { animation: num1 3s infinite; opacity: 1; }
      .n2 { animation: num2 3s infinite; }
      .n3 { animation: num3 3s infinite; }
      @keyframes num1 { 0%, 30% { opacity: 1; } 33%, 100% { opacity: 0; } }
      @keyframes num2 { 0%, 30% { opacity: 0; } 33%, 63% { opacity: 1; } 66%, 100% { opacity: 0; } }
      @keyframes num3 { 0%, 63% { opacity: 0; } 66%, 97% { opacity: 1; } 100% { opacity: 0; } }
      @keyframes react { 0%, 30% { stroke: var(--line); } 36%, 60% { stroke: var(--gold); } 66%, 100% { stroke: var(--line); } }
      .sig-l { animation: sig-l 3s var(--ease-in-out) infinite; }
      .sig-r { animation: sig-r 3s var(--ease-in-out) infinite; }
      @keyframes sig-l { 0%, 30% { transform: translate(0, 0); opacity: 0; } 33% { opacity: 1; } 60%, 100% { transform: translate(-44px, 48px); opacity: 0; } }
      @keyframes sig-r { 0%, 30% { transform: translate(0, 0); opacity: 0; } 33% { opacity: 1; } 60%, 100% { transform: translate(44px, 48px); opacity: 0; } }

      .pipe { animation: pipe 3.5s ease-in-out infinite; }
      @keyframes pipe { 0% { transform: translateX(0); opacity: 0; } 15% { opacity: 1; } 85% { opacity: 1; } 100% { transform: translateX(178px); opacity: 0; } }

      .ok { fill: rgb(var(--status-emerald)); }
      .err { fill: rgb(var(--panel-danger-heading)); }
      .bad { fill: rgb(var(--panel-danger-heading)); animation: show-bad 4s infinite; }
      .good { fill: rgb(var(--status-emerald)); opacity: 0; animation: show-good 4s infinite; }
      .field { animation: field 4s infinite; }
      .btn { fill: rgb(var(--stone-800)); animation: btn 4s infinite; }
      .btn-text { fill: rgb(var(--stone-500)); animation: btn-text 4s infinite; }
      @keyframes show-bad { 0%, 45% { opacity: 1; } 50%, 100% { opacity: 0; } }
      @keyframes show-good { 0%, 45% { opacity: 0; } 50%, 95% { opacity: 1; } 100% { opacity: 0; } }
      @keyframes field { 0%, 45% { stroke: rgb(var(--panel-danger-heading)); } 50%, 95% { stroke: var(--gold); } 100% { stroke: rgb(var(--panel-danger-heading)); } }
      @keyframes btn { 0%, 45% { fill: rgb(var(--stone-800)); } 50%, 95% { fill: rgb(var(--gold-500)); } 100% { fill: rgb(var(--stone-800)); } }
      @keyframes btn-text { 0%, 45% { fill: rgb(var(--stone-500)); } 50%, 95% { fill: #fff; } 100% { fill: rgb(var(--stone-500)); } }

      .marble { fill: var(--gold); opacity: 0; animation: marble 4.5s linear infinite; }
      .m2 { animation-delay: 1.5s; }
      .m3 { animation-delay: 3s; }
      @keyframes marble { 0% { transform: translateX(0); opacity: 0; } 8% { opacity: 1; } 92% { opacity: 1; } 100% { transform: translateX(212px); opacity: 0; } }


      .req2 { animation: req2 3s ease-in-out infinite; }
      .res2 { animation: res2 3s ease-in-out infinite; }
      @keyframes req2 { 0% { transform: translateX(0); opacity: 0; } 10% { opacity: 1; } 45% { transform: translateX(96px); opacity: 1; } 50%, 100% { transform: translateX(96px); opacity: 0; } }
      @keyframes res2 { 0%, 50% { transform: translateX(0); opacity: 0; } 55% { opacity: 1; } 95% { transform: translateX(-96px); opacity: 1; } 100% { transform: translateX(-96px); opacity: 0; } }

      .dn { animation: dn 3s ease-in-out infinite; }
      .up { animation: up 3s ease-in-out infinite; }
      @keyframes dn { 0% { transform: translateY(0); opacity: 0; } 10% { opacity: 1; } 45% { transform: translateY(60px); opacity: 1; } 50%, 100% { transform: translateY(60px); opacity: 0; } }
      @keyframes up { 0%, 50% { transform: translateY(0); opacity: 0; } 55% { opacity: 1; } 95% { transform: translateY(-60px); opacity: 1; } 100% { transform: translateY(-60px); opacity: 0; } }

      /* lazy loading: click Admin, the chunk downloads, then the page renders */
      .ghost2 { fill: none; stroke: var(--line); stroke-width: 1.5; stroke-dasharray: 4 4; }
      .lz-name { fill: rgb(var(--stone-300)); }
      .nav-home { animation: nav-home 8s infinite; }
      .nav-admin { animation: nav-admin 8s infinite; }
      .cursor { transform-box: fill-box; transform-origin: center; fill: var(--gold); opacity: 0; animation: cursor 8s ease-in-out infinite; }
      .chunk-solid { opacity: 0; animation: chunk-in 8s infinite; }
      .lz-not { animation: lz-not 8s infinite; }
      .lz-dl { opacity: 0; animation: lz-dl 8s infinite; }
      .lz-done { opacity: 0; animation: lz-done 8s infinite; }
      .progress { fill: var(--gold); transform-box: fill-box; transform-origin: left; transform: scaleX(0); animation: progress 8s linear infinite; }
      .page-box { animation: page-box 8s infinite; }
      .page-home { animation: page-home 8s infinite; }
      .page-admin { opacity: 0; animation: page-admin 8s infinite; }
      @keyframes nav-home { 0%, 36% { stroke: var(--gold); } 40%, 100% { stroke: var(--line); } }
      @keyframes nav-admin { 0%, 36% { stroke: var(--line); } 40%, 96% { stroke: var(--gold); } 100% { stroke: var(--line); } }
      @keyframes cursor { 0%, 20% { opacity: 0; transform: translate(0, 18px); } 26% { opacity: 1; transform: translate(0, 18px); } 36% { opacity: 1; transform: translate(-6px, -2px); } 42% { opacity: 1; transform: translate(-6px, -2px) scale(0.6); } 48%, 100% { opacity: 0; transform: translate(-6px, -2px); } }
      @keyframes chunk-in { 0%, 62% { opacity: 0; } 68%, 96% { opacity: 1; } 100% { opacity: 0; } }
      @keyframes lz-not { 0%, 44% { opacity: 1; } 46%, 98% { opacity: 0; } 100% { opacity: 1; } }
      @keyframes lz-dl { 0%, 44% { opacity: 0; } 46%, 62% { opacity: 1; } 64%, 100% { opacity: 0; } }
      @keyframes lz-done { 0%, 62% { opacity: 0; } 64%, 96% { opacity: 1; } 100% { opacity: 0; } }
      @keyframes progress { 0%, 45% { transform: scaleX(0); opacity: 1; } 62% { transform: scaleX(1); opacity: 1; } 66%, 100% { transform: scaleX(1); opacity: 0; } }
      @keyframes page-box { 0%, 68% { stroke: var(--line); } 72%, 96% { stroke: var(--gold); } 100% { stroke: var(--line); } }
      @keyframes page-home { 0%, 68% { opacity: 1; } 70%, 98% { opacity: 0; } 100% { opacity: 1; } }
      @keyframes page-admin { 0%, 68% { opacity: 0; } 72%, 96% { opacity: 1; } 100% { opacity: 0; } }

      /* interceptor: the request is bare until it passes the gate, where the token is attached */
      .req-pill { fill: rgb(var(--stone-800)); stroke: var(--line); stroke-width: 1.5; }
      .req-text { fill: rgb(var(--stone-200)); font-size: 10px; }
      .tok-pill { fill: var(--gold); }
      .tok-text { fill: rgb(var(--stone-950)); font-size: 9px; }
      .icp-req { opacity: 0; animation: icp-req 6s linear infinite; }
      .icp-tok { opacity: 0; animation: icp-tok 6s linear infinite; }
      .icp-key { animation: icp-key 6s ease-in-out infinite; }
      .icp-drop { stroke: var(--gold); stroke-width: 1.5; stroke-dasharray: 3 3; opacity: 0; animation: icp-drop 6s ease-in-out infinite; }
      .icp-auth { opacity: 0; animation: icp-auth 6s ease-in-out infinite; }
      @keyframes icp-req { 0% { transform: translate(56px, 80px); opacity: 0; } 6% { opacity: 1; } 94% { opacity: 1; } 100% { transform: translate(184px, 80px); opacity: 0; } }
      @keyframes icp-tok { 0%, 46% { opacity: 0; transform: translateY(-14px); } 54%, 94% { opacity: 1; transform: translateY(0); } 100% { opacity: 0; transform: translateY(0); } }
      @keyframes icp-key { 0%, 36% { opacity: 0.55; } 44%, 58% { opacity: 1; } 66%, 100% { opacity: 0.55; } }
      @keyframes icp-drop { 0%, 42% { opacity: 0; } 48%, 56% { opacity: 1; } 62%, 100% { opacity: 0; } }
      @keyframes icp-auth { 0%, 86% { opacity: 0; } 92%, 100% { opacity: 1; } }

      /* guards */
      .pk { fill: var(--gold); opacity: 0; }
      .pk-ok { animation: pk-ok 6s linear infinite; }
      .pk-no { animation: pk-no 6s linear infinite; }
      .ok-mark { fill: rgb(var(--status-emerald)); font-size: 18px; opacity: 0; animation: ok-mark 6s infinite; }
      .no-mark { fill: rgb(var(--panel-danger-heading)); font-size: 18px; opacity: 0; animation: no-mark 6s infinite; }
      .redirect { stroke-dasharray: 3 3; }
      @keyframes pk-ok { 0% { transform: translate(56px, 80px); opacity: 0; } 4% { opacity: 1; } 20% { transform: translate(100px, 80px); } 45% { transform: translate(184px, 80px); opacity: 1; } 49%, 100% { transform: translate(184px, 80px); opacity: 0; } }
      @keyframes pk-no { 0%, 50% { transform: translate(56px, 80px); opacity: 0; } 54% { opacity: 1; } 68% { transform: translate(100px, 80px); } 76% { transform: translate(100px, 80px); } 94% { transform: translate(40px, 150px); opacity: 1; } 98%, 100% { transform: translate(40px, 150px); opacity: 0; } }
      @keyframes ok-mark { 0%, 20% { opacity: 0; } 24%, 38% { opacity: 1; } 44%, 100% { opacity: 0; } }
      @keyframes no-mark { 0%, 66% { opacity: 0; } 70%, 84% { opacity: 1; } 90%, 100% { opacity: 0; } }

      /* dependency injection */
      .svc { fill: rgb(var(--gold-500) / 0.2); stroke: var(--gold); stroke-width: 1; }
      .svc-text { fill: rgb(var(--gold-300)); font-size: 10px; }
      .di-l { animation: di-l 3.2s ease-in-out infinite; }
      .di-r { animation: di-r 3.2s ease-in-out infinite; }
      @keyframes di-l { 0% { transform: translate(90px, 60px); opacity: 0; } 12% { opacity: 1; } 85% { transform: translate(56px, 108px); opacity: 1; } 100% { transform: translate(56px, 108px); opacity: 0; } }
      @keyframes di-r { 0% { transform: translate(150px, 60px); opacity: 0; } 12% { opacity: 1; } 85% { transform: translate(184px, 108px); opacity: 1; } 100% { transform: translate(184px, 108px); opacity: 0; } }

      /* change detection */
      .cd { animation: cd 4s ease-in-out infinite; }
      .skip { stroke-dasharray: 4 3; opacity: 0.55; }
      @keyframes cd { 0%, 12% { stroke: var(--line); } 18%, 34% { stroke: var(--gold); } 42%, 100% { stroke: var(--line); } }

      /* facade */
      .fc-in { animation: fc-in 4s linear infinite; }
      .fc-out { animation: fc-out 4s linear infinite; }
      .fc-svc { animation: fc-svc 4s ease-in-out infinite; }
      @keyframes fc-in { 0% { transform: translate(60px, 82px); opacity: 0; } 5% { opacity: 1; } 24% { transform: translate(84px, 82px); opacity: 1; } 28%, 100% { transform: translate(84px, 82px); opacity: 0; } }
      @keyframes fc-out { 0%, 27% { transform: translate(140px, 82px); opacity: 0; } 30% { transform: translate(140px, 82px); opacity: 1; } 52% { transform: translate(170px, var(--y)); opacity: 1; } 56%, 100% { transform: translate(170px, var(--y)); opacity: 0; } }
      @keyframes fc-svc { 0%, 50% { stroke: var(--line); } 56%, 78% { stroke: var(--gold); } 86%, 100% { stroke: var(--line); } }

      .slot-fill { animation: slot-in 6s ease-in-out infinite; }
      @keyframes slot-in { 0%, 15% { transform: translateX(-120px); opacity: 0; } 22% { opacity: 1; } 50%, 90% { transform: translateX(0); opacity: 1; } 100% { transform: translateX(0); opacity: 0; } }

      @media (prefers-reduced-motion: reduce) {
        .slot-fill { animation: none; opacity: 1; transform: none; }
        .toggle, .ghost, .typed, .caret, .packet, .u1, .u2, .u3, .p1, .p2, .p3, .react, .n1, .n2, .n3, .bad, .good, .field, .btn, .btn-text, .marble, .pk, .fc-in, .fc-out, .fc-svc, .ok-mark, .no-mark, .di-l, .di-r, .cd, .nav-home, .nav-admin, .cursor, .chunk-solid, .lz-not, .lz-dl, .lz-done, .progress, .page-box, .page-home, .page-admin, .icp-req, .icp-tok, .icp-key, .icp-drop, .icp-auth {
          animation: none;
        }
        .packet, .marble {
          opacity: 0;
        }
        .chunk-solid, .lz-done, .page-admin, .icp-tok, .icp-auth, .icp-key {
          opacity: 1;
        }
        .lz-not, .lz-dl, .page-home, .cursor, .progress, .icp-drop {
          opacity: 0;
        }
        .icp-req {
          opacity: 1;
          transform: translate(120px, 80px);
        }
        .good {
          opacity: 0;
        }
      }
    `,
  ],
})
export class TopicIllustrationComponent {
  readonly name = input.required<IllustrationName>();
}
