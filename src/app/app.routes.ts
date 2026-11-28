import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { membersGuard } from './core/guards/members.guard';
import { SiteLayoutComponent } from './core/layout/site-layout.component';
import { TOPICS } from './core/data/topics';

export const routes: Routes = [
  // ── Legacy redirects: /binding → /learn/binding, etc. ───────────────────
  ...TOPICS.map((t) => ({
    path: t.legacyPath.slice(1),
    redirectTo: `learn/${t.id}`,
    pathMatch: 'full' as const,
  })),

  // ── The HTTP lesson used to live at /learn/movies ───────────────────────
  { path: 'learn/movies', redirectTo: 'learn/http', pathMatch: 'full' },
  { path: 'learn/movies/:section', redirectTo: 'learn/http/:section' },

  // ── Sign in / create account: a page of its own, no navbar or sidebar ────
  {
    path: 'login',
    loadComponent: () => import('./account/account-page.component').then((m) => m.AccountPageComponent),
    data: { mode: 'login' },
    title: 'Sign in',
  },
  {
    path: 'register',
    loadComponent: () => import('./account/account-page.component').then((m) => m.AccountPageComponent),
    data: { mode: 'register' },
    title: 'Create account',
  },

  // ── Workspace: the learner's own project, with an editor and a live preview. A page of its own, like sign in. ──
  {
    path: 'workspace',
    loadComponent: () => import('./workspace/workspace-page.component').then((m) => m.WorkspacePageComponent),
    title: 'Workspace',
  },

  // ── Home landing page (navbar + footer, no sidebar) ─────────────────────
  {
    path: '',
    component: SiteLayoutComponent,
    children: [
      { path: '', component: HomeComponent, title: 'Angular Lab' },
    ],
  },

  // ── Learn layout (sidebar) — all app pages ───────────────────────────────
  {
    path: '',
    loadComponent: () => import('./learn/layout/learn-layout.component').then((m) => m.LearnLayoutComponent),
    children: [
      { path: 'dashboard',    loadComponent: () => import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),            title: 'Dashboard' },
      { path: 'journey',      loadComponent: () => import('./pages/journey/journey.component').then((m) => m.JourneyComponent),                  title: 'My Journey' },
      { path: 'history',      loadComponent: () => import('./pages/history/history.component').then((m) => m.HistoryComponent),                  title: 'History' },
      { path: 'bookmarks',    loadComponent: () => import('./pages/bookmarks/bookmarks.component').then((m) => m.BookmarksComponent),            title: 'My Bookmarks' },
      { path: 'learn',        loadChildren: () => import('./learn/learn.routes').then((m) => m.LEARN_ROUTES) },
      { path: 'products',     loadComponent: () => import('./pages/products/products.component').then((m) => m.ProductsComponent),              title: 'Demo app: Browse titles' },
      { path: 'products/:id', loadComponent: () => import('./pages/product-details/product-details.component').then((m) => m.ProductDetailsComponent), title: 'Demo app: Title details' },
      { path: 'favorites',    loadComponent: () => import('./pages/favorites/favorites.component').then((m) => m.FavoritesComponent),           title: 'Demo app: My List' },
      { path: 'watchlist',    loadComponent: () => import('./pages/watchlist/watchlist.component').then((m) => m.WatchlistComponent),           title: 'Demo app: Watchlist' },
      { path: 'feedback',     loadComponent: () => import('./pages/feedback/feedback.component').then((m) => m.FeedbackComponent),              title: 'Feedback' },
      { path: 'guards/members', canActivate: [membersGuard], loadComponent: () => import('./pages/guards/members.component').then((m) => m.MembersComponent), title: 'Members Area' },
    ],
  },

  // ── 404 — must be last ───────────────────────────────────────────────────
  {
    path: '**',
    component: SiteLayoutComponent,
    children: [
      { path: '', loadComponent: () => import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent), title: 'Not Found' },
    ],
  },
];
