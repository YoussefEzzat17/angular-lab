import type { Type } from '@angular/core';

import type { TopicId } from '../core/models/learning.models';

/** English lesson page for each topic. Always the prerendered / default body. */
export const TOPIC_LOADERS: Record<TopicId, () => Promise<Type<unknown>>> = {
  binding: () => import('../pages/binding/binding.component').then((m) => m.BindingComponent),
  pipes: () => import('../pages/pipes/pipes.component').then((m) => m.PipesComponent),
  directives: () => import('../pages/directives/directives.component').then((m) => m.DirectivesComponent),
  communication: () =>
    import('../pages/component-communication/component-communication.component').then((m) => m.ComponentCommunicationComponent),
  forms: () => import('../pages/forms/forms.component').then((m) => m.FormsComponent),
  routing: () => import('../pages/routing/routing.component').then((m) => m.RoutingComponent),
  guards: () => import('../pages/guards/guards.component').then((m) => m.GuardsComponent),
  signals: () => import('../pages/signals-playground/signals-playground.component').then((m) => m.SignalsPlaygroundComponent),
  rxjs: () => import('../pages/rxjs/rxjs.component').then((m) => m.RxjsComponent),
  di: () => import('../pages/di/di.component').then((m) => m.DiComponent),
  http: () => import('../pages/movies/movies.component').then((m) => m.MoviesComponent),
  interceptor: () => import('../pages/interceptor/interceptor.component').then((m) => m.InterceptorComponent),
  facade: () => import('../pages/facade/facade.component').then((m) => m.FacadeComponent),
  'change-detection': () => import('../pages/change-detection/change-detection.component').then((m) => m.ChangeDetectionComponent),
  'lazy-loading': () => import('../pages/lazy-loading/lazy-loading.component').then((m) => m.LazyLoadingComponent),
  'content-projection': () =>
    import('../pages/content-projection/content-projection.component').then((m) => m.ContentProjectionComponent),
  resource: () => import('../pages/resource/resource.component').then((m) => m.ResourceComponent),
  defer: () => import('../pages/defer/defer.component').then((m) => m.DeferComponent),
  'getting-started': () => import('../pages/getting-started/getting-started.component').then((m) => m.GettingStartedComponent),
  components: () => import('../pages/components/components.component').then((m) => m.ComponentsComponent),
  lifecycle: () => import('../pages/lifecycle/lifecycle.component').then((m) => m.LifecycleComponent),
  'template-tools': () => import('../pages/template-tools/template-tools.component').then((m) => m.TemplateToolsComponent),
  'signal-forms': () => import('../pages/signal-forms/signal-forms.component').then((m) => m.SignalFormsComponent),
  testing: () => import('../pages/testing/testing.component').then((m) => m.TestingComponent),
  accessibility: () => import('../pages/accessibility/accessibility.component').then((m) => m.AccessibilityComponent),
  security: () => import('../pages/security/security.component').then((m) => m.SecurityComponent),
  'error-handling': () => import('../pages/error-handling/error-handling.component').then((m) => m.ErrorHandlingComponent),
  animations: () => import('../pages/animations/animations.component').then((m) => m.AnimationsComponent),
  images: () => import('../pages/images/images.component').then((m) => m.ImagesComponent),
  'dynamic-components': () =>
    import('../pages/dynamic-components/dynamic-components.component').then((m) => m.DynamicComponentsComponent),
  'drag-drop': () => import('../pages/drag-drop/drag-drop.component').then((m) => m.DragDropComponent),
  i18n: () => import('../pages/i18n/i18n.component').then((m) => m.I18nComponent),
  ssr: () => import('../pages/ssr/ssr.component').then((m) => m.SsrComponent),
  devtools: () => import('../pages/devtools/devtools.component').then((m) => m.DevtoolsComponent),
  deploy: () => import('../pages/deploy/deploy.component').then((m) => m.DeployComponent),
  'state-management': () => import('../pages/state-management/state-management.component').then((m) => m.StateManagementComponent),
  migration: () => import('../pages/migration/migration.component').then((m) => m.MigrationComponent),
  'reading-errors': () => import('../pages/reading-errors/reading-errors.component').then((m) => m.ReadingErrorsComponent),
};
