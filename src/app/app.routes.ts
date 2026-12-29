import { Routes } from '@angular/router';
import { membersGuard } from './core/guards/members.guard';
import { SiteLayoutComponent } from './core/layout/site-layout.component';
import { TOPICS } from './core/data/topics';
import { arabicGuard } from './core/i18n/arabic-routes';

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

  // ── The demo app was removed: its old links land on the home page ──────
  ...['products', 'products/:id', 'favorites', 'watchlist'].map((path) => ({ path, redirectTo: '', pathMatch: 'full' as const })),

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

  // ── Taking the final exam: full screen, with its own timer, like the workspace. ──
  {
    path: 'exam/attempt/:id',
    loadComponent: () => import('./exam/attempt-page.component').then((m) => m.AttemptPageComponent),
    canDeactivate: [(page: { beforeLeave(): Promise<boolean> }) => page.beforeLeave()],
    title: 'Final exam',
  },

  // ── Home landing page (navbar + footer, no sidebar) ─────────────────────
  {
    path: '',
    component: SiteLayoutComponent,
    children: [
      // Loaded on demand: the home page is written as HTML at build time, so it does not have to be in the first download.
      { path: '', loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent), title: 'Angular Lab' },
      { path: 'admin', loadComponent: () => import('./pages/admin/admin.component').then((m) => m.AdminComponent), title: 'Analytics', data: { savePrompt: false } },
      // Public and open to anyone: this is the page a certificate's QR code and LinkedIn entry lead to.
      { path: 'certificate/:id', loadComponent: () => import('./exam/certificate-page.component').then((m) => m.CertificatePageComponent), title: 'Certificate', data: { savePrompt: false } },
      { path: 'privacy', loadComponent: () => import('./pages/privacy/privacy.component').then((m) => m.PrivacyComponent), title: 'Privacy policy', data: { savePrompt: false } },
      { path: 'whats-new', loadComponent: () => import('./pages/whats-new/whats-new.component').then((m) => m.WhatsNewComponent), title: "What's new", data: { savePrompt: false } },
      // One page per Angular error. The same routes serve /ar/errors below.
      { path: 'errors', loadChildren: () => import('./errors/errors.routes').then((m) => m.ERRORS_ROUTES) },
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
      { path: 'exam',         loadComponent: () => import('./exam/exam-page.component').then((m) => m.ExamPageComponent),                    title: 'Final exam' },
      { path: 'exam/result/:id', loadComponent: () => import('./exam/result-page.component').then((m) => m.ResultPageComponent),     title: 'Exam result' },
      { path: 'placement',    loadComponent: () => import('./pages/placement/placement-page.component').then((m) => m.PlacementPageComponent), title: 'Check what you know' },
      { path: 'review',       loadComponent: () => import('./pages/review/review-page.component').then((m) => m.ReviewPageComponent),          title: "Today's review" },
      { path: 'capstone',     loadComponent: () => import('./capstone/capstone-page.component').then((m) => m.CapstonePageComponent), title: 'Capstone: My Library', data: { savePrompt: false } },
      { path: 'drills',      loadComponent: () => import('./drills/drills-list.component').then((m) => m.DrillsListComponent), title: 'Drills' },
      { path: 'drills/:id',  loadComponent: () => import('./drills/drill-page.component').then((m) => m.DrillPageComponent), title: 'Drill', data: { savePrompt: false } },
      { path: 'bookmarks',    loadComponent: () => import('./pages/bookmarks/bookmarks.component').then((m) => m.BookmarksComponent),            title: 'My Bookmarks' },
      { path: 'learn',        loadChildren: () => import('./learn/learn.routes').then((m) => m.LEARN_ROUTES) },
      { path: 'feedback',     loadComponent: () => import('./pages/feedback/feedback.component').then((m) => m.FeedbackComponent),              title: 'Feedback', data: { savePrompt: false } },
      { path: 'guards/members', canActivate: [membersGuard], loadComponent: () => import('./pages/guards/members.component').then((m) => m.MembersComponent), title: 'Members Area', data: { savePrompt: false } },
    ],
  },

  // ── Arabic twins of the public pages: /ar, /ar/learn/... and /ar/errors/... (written as Arabic HTML at build time) ──
  {
    path: 'ar',
    canActivate: [arabicGuard],
    children: [
      {
        path: '',
        component: SiteLayoutComponent,
        children: [
          { path: '', pathMatch: 'full', loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent), title: 'Angular Lab' },
          { path: 'errors', loadChildren: () => import('./errors/errors.routes').then((m) => m.ERRORS_ROUTES) },
        ],
      },
      {
        path: '',
        loadComponent: () => import('./learn/layout/learn-layout.component').then((m) => m.LearnLayoutComponent),
        children: [{ path: 'learn', loadChildren: () => import('./learn/learn.routes').then((m) => m.LEARN_ROUTES) }],
      },
    ],
  },

  // ── 404 — must be last ───────────────────────────────────────────────────
  {
    path: '**',
    component: SiteLayoutComponent,
    children: [
      { path: '', loadComponent: () => import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent), title: 'Not Found', data: { savePrompt: false } },
    ],
  },
];
