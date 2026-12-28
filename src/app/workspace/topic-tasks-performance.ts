import type { TopicId } from '../core/models/learning.models';
import { CARD_AFTER_BINDING, MAIN_WITH_ROUTER, STYLES_LATER, SHOW_IN_APP, has, type TopicTask } from './task-kit';

const BASE = {
  'task-card.ts': CARD_AFTER_BINDING,
  'styles.css': STYLES_LATER,
};

const HEAVY_CHART = `import { Component } from '@angular/core';

/** Pretends to be a big widget: it announces when it is created, so you can see when it loads. */
@Component({
  selector: 'app-heavy-chart',
  template: \`<div class="card">The chart is ready</div>\`,
})
export class HeavyChart {
  constructor() {
    console.log('heavy chart created');
  }
}
`;

const REPORTS = `import { Component } from '@angular/core';

console.log('reports file loaded');

@Component({
  selector: 'app-reports',
  template: \`<h2>Reports</h2><p class="hint">A page you rarely open.</p>\`,
})
export class Reports {}
`;

/** Performance lessons: change detection, lazy loading, @defer and optimized images. */
export const PERFORMANCE_TASKS: Partial<Record<TopicId, TopicTask>> = {
  'change-detection': {
    topicId: 'change-detection',
    lessonSection: 'onpush',
    nudge: 'Which setting makes a component get re-checked only when it has a reason to, and where does it come from?',
    title: 'Make the price tag OnPush',
    intro: 'By default Angular re-checks a component whenever anything might have changed. An OnPush component is re-checked only when an input gets a new value, an event happens inside it, or a signal it reads changes. Switch the tag to OnPush, then make the app change the price the OnPush way.',
    files: ['price-tag.ts', 'app.ts'],
    checkpoint: {
      ...BASE,
      'price-tag.ts': `import { Component, input } from '@angular/core';

@Component({
  selector: 'app-price-tag',
  template: \`<div class="card">{{ item().name }}: {{ item().price }} USD</div>\`,
})
export class PriceTag {
  item = input.required<{ name: string; price: number }>();
}
`,
      'app.ts': `import { Component } from '@angular/core';
import { PriceTag } from './price-tag';

@Component({
  selector: 'app-root',
  imports: [PriceTag],
  template: \`
    <h1>{{ title }}</h1>
    <button type="button" (click)="raise()">Raise the price</button>
    <app-price-tag [item]="item" />
  \`,
})
export class App {
  title = 'Task Board';
  item = { name: 'Notebook', price: 10 };

  raise() {
    this.item.price = this.item.price + 1;
  }
}
`,
    },
    checks: [
      { label: 'In price-tag.ts, import ChangeDetectionStrategy from @angular/core', passes: (f) => has(f, 'price-tag.ts', /import\s*\{[^}]*\bChangeDetectionStrategy\b[^}]*\}\s*from\s*'@angular\/core'/) },
      { label: 'Set changeDetection: ChangeDetectionStrategy.OnPush in the component', passes: (f) => has(f, 'price-tag.ts', /changeDetection\s*:\s*ChangeDetectionStrategy\.OnPush/) },
      { label: 'In app.ts, stop changing the price in place (no this.item.price = ...)', passes: (f) => has(f, 'app.ts', /\braise\s*\(\s*\)\s*\{/) && !/this\.item\.price\s*(=[^=]|\+=|\+\+)/.test(f['app.ts'] ?? '') },
      { label: 'Give the tag a new object instead: this.item = { ...this.item, price: ... }', passes: (f) => has(f, 'app.ts', /this\.item\s*=\s*\{\s*\.\.\.this\.item\b/) },
    ],
    hint: 'An OnPush component compares the input by reference, so changing a property inside the same object looks like "nothing changed". Replace the object:  this.item = { ...this.item, price: this.item.price + 1 };  Try pressing the button after step 2 but before step 4 to see why.',
    solution: {
      'price-tag.ts': `import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-price-tag',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`<div class="card">{{ item().name }}: {{ item().price }} USD</div>\`,
})
export class PriceTag {
  item = input.required<{ name: string; price: number }>();
}
`,
      'app.ts': `import { Component } from '@angular/core';
import { PriceTag } from './price-tag';

@Component({
  selector: 'app-root',
  imports: [PriceTag],
  template: \`
    <h1>{{ title }}</h1>
    <button type="button" (click)="raise()">Raise the price</button>
    <app-price-tag [item]="item" />
  \`,
})
export class App {
  title = 'Task Board';
  item = { name: 'Notebook', price: 10 };

  raise() {
    this.item = { ...this.item, price: this.item.price + 1 };
  }
}
`,
    },
  },

  'lazy-loading': {
    topicId: 'lazy-loading',
    lessonSection: 'basics',
    nudge: 'Why does a normal import at the top of the routes file load the page code together with the app?',
    title: 'Load the reports page later',
    intro: 'The Reports page is imported at the top of the routes file, so its code is loaded with the app even if nobody visits it. Load it only when the route is opened. Watch the console: the "reports file loaded" line should appear when you open the page, not when the app starts.',
    files: ['app.routes.ts', 'app.ts'],
    checkpoint: {
      ...BASE,
      'pages.ts': `import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  template: \`<h2>Home</h2><p class="hint">Your tasks live here.</p>\`,
})
export class Home {}
`,
      'reports.ts': REPORTS,
      'main.ts': MAIN_WITH_ROUTER,
      'app.routes.ts': `import { Routes } from '@angular/router';
import { Home } from './pages';
import { Reports } from './reports';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'reports', component: Reports },
];
`,
      'app.ts': `import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: \`
    <h1>{{ title }}</h1>
    <nav class="nav">
      <a routerLink="/">Home</a>
      <a routerLink="/reports">Reports</a>
    </nav>
    <router-outlet />
  \`,
})
export class App {
  title = 'Task Board';
}
`,
    },
    checks: [
      { label: 'In app.routes.ts, remove the top-level import of Reports', passes: (f) => !/import\s*\{[^}]*\bReports\b[^}]*\}\s*from/.test(f['app.routes.ts'] ?? '') && has(f, 'app.routes.ts', /path\s*:\s*['"]reports['"]/) },
      { label: 'Load it on demand: loadComponent: () => import("./reports")', passes: (f) => has(f, 'app.routes.ts', /loadComponent\s*:\s*\(\)\s*=>\s*import\s*\(\s*['"]\.\/reports['"]\s*\)/) },
      { label: 'Pick the component out of the module with .then((m) => m.Reports)', passes: (f) => has(f, 'app.routes.ts', /\.then\s*\(\s*\(?\s*\w+\s*\)?\s*=>\s*\w+\.Reports\s*\)/) },
    ],
    hint: 'A lazy route has no component: key. It has  loadComponent: () => import("./reports").then((m) => m.Reports).  The import(...) call is what makes the browser fetch the file only when the route opens. Once Reports is not imported at the top, you must delete that import line too.',
    solution: {
      'app.routes.ts': `import { Routes } from '@angular/router';
import { Home } from './pages';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'reports', loadComponent: () => import('./reports').then((m) => m.Reports) },
];
`,
    },
  },

  defer: {
    topicId: 'defer',
    lessonSection: 'triggers',
    nudge: 'Which block delays creating its content, and what decides when it starts loading?',
    title: 'Defer the heavy chart',
    intro: 'The chart below is created as soon as the app starts, even though nobody needs it yet. Wrap it in an @defer block that loads after a short wait, with a placeholder while it waits and a loading message while it loads. Watch the console for when the chart is created.',
    files: ['app.ts'],
    checkpoint: {
      ...BASE,
      'heavy-chart.ts': HEAVY_CHART,
      'app.ts': `import { Component } from '@angular/core';
import { HeavyChart } from './heavy-chart';

@Component({
  selector: 'app-root',
  imports: [HeavyChart],
  template: \`
    <h1>{{ title }}</h1>
    <p class="hint">The chart is below.</p>
    <app-heavy-chart />
  \`,
})
export class App {
  title = 'Task Board';
}
`,
    },
    checks: [
      { label: 'Wrap <app-heavy-chart /> in @defer (on timer(1s)) { ... }', passes: (f) => has(f, 'app.ts', /@defer\s*\([^{]*\bon\s+\w+[\s\S]*?\{[\s\S]*?<app-heavy-chart\b/) },
      { label: 'Add a @placeholder { ... } block that shows while it waits', passes: (f) => has(f, 'app.ts', /\}\s*@placeholder\s*(\([^)]*\))?\s*\{/) },
      { label: 'Add a @loading { ... } block that shows while it loads', passes: (f) => has(f, 'app.ts', /\}\s*@loading\s*(\([^)]*\))?\s*\{/) },
    ],
    hint: '@defer takes a trigger:  @defer (on timer(1s)) { <app-heavy-chart /> } @placeholder { <p>Chart coming…</p> } @loading { <p>Loading the chart…</p> }.  Other triggers are on viewport, on idle, on interaction and on hover. The component is created only when the trigger fires.',
    solution: {
      'app.ts': `import { Component } from '@angular/core';
import { HeavyChart } from './heavy-chart';

@Component({
  selector: 'app-root',
  imports: [HeavyChart],
  template: \`
    <h1>{{ title }}</h1>
    <p class="hint">The chart is below.</p>
    @defer (on timer(1s)) {
      <app-heavy-chart />
    } @placeholder {
      <p class="hint">Chart coming…</p>
    } @loading {
      <p class="hint">Loading the chart…</p>
    }
  \`,
})
export class App {
  title = 'Task Board';
}
`,
    },
  },

  images: {
    topicId: 'images',
    lessonSection: 'ngsrc',
    nudge: 'Which directive replaces a plain image to give you size warnings and lazy loading, and how does a component get to use it?',
    title: 'Optimize the cover image',
    intro: 'A plain <img> without a size makes the page jump when the image arrives, and loads late even when it is the first thing people see. Use NgOptimizedImage: give it the size, and mark the cover as a priority. Angular may then warn (NG02956) that there is no preconnect link: in a real app you add <link rel="preconnect" href="https://dummyjson.com"> to index.html. The preview has no index.html, so you can leave that warning.',
    files: ['gallery.ts', 'app.ts'],
    checkpoint: {
      ...BASE,
      'app.ts': SHOW_IN_APP('app-gallery', 'Gallery', 'gallery'),
      'gallery.ts': `import { Component } from '@angular/core';

@Component({
  selector: 'app-gallery',
  template: \`
    <img src="https://dummyjson.com/image/300x200/e7e5e4/78716c?text=Cover" alt="Cover of the board" />
    <img src="https://dummyjson.com/image/300x200/ecfdf5/047857?text=Done" alt="Finished tasks" />
  \`,
})
export class Gallery {}
`,
    },
    checks: [
      { label: 'Import NgOptimizedImage from @angular/common and add it to imports: [ ]', passes: (f) => has(f, 'gallery.ts', /import\s*\{[^}]*\bNgOptimizedImage\b[^}]*\}\s*from\s*'@angular\/common'/) && has(f, 'gallery.ts', /imports\s*:\s*\[[^\]]*\bNgOptimizedImage\b/) },
      { label: 'Change src to ngSrc on both images', passes: (f) => (f['gallery.ts']?.match(/\bngSrc\s*=/g) ?? []).length >= 2 && !/\bsrc\s*=/.test((f['gallery.ts'] ?? '').replace(/ngSrc\s*=/g, '')) },
      { label: 'Give each image width="300" and height="200"', passes: (f) => (f['gallery.ts']?.match(/\bwidth\s*=\s*"\d+"/g) ?? []).length >= 2 && (f['gallery.ts']?.match(/\bheight\s*=\s*"\d+"/g) ?? []).length >= 2 },
      { label: 'Mark the cover image as a priority: add the priority attribute', passes: (f) => has(f, 'gallery.ts', /<img[^>]*\bpriority\b/) },
    ],
    hint: 'NgOptimizedImage replaces src with ngSrc and needs the real size so the browser can reserve the space:  <img ngSrc="..." width="300" height="200" alt="..." />.  Only the image that is visible first gets priority, because priority loads it eagerly. The other one keeps loading lazily by itself.',
    solution: {
      'gallery.ts': `import { NgOptimizedImage } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-gallery',
  imports: [NgOptimizedImage],
  template: \`
    <img ngSrc="https://dummyjson.com/image/300x200/e7e5e4/78716c?text=Cover" width="300" height="200" priority alt="Cover of the board" />
    <img ngSrc="https://dummyjson.com/image/300x200/ecfdf5/047857?text=Done" width="300" height="200" alt="Finished tasks" />
  \`,
})
export class Gallery {}
`,
    },
  },
};
