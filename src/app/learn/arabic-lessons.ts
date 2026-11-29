import type { Type } from '@angular/core';

import type { TopicId } from '../core/models/learning.models';

/**
 * Arabic lesson bodies, loaded only when the UI language is Arabic. Missing topics fall back to the English
 * `TOPIC_LOADERS` entry and stay pinned `lang="en"` inside the player.
 */
export const ARABIC_LESSON_LOADERS: Partial<Record<TopicId, () => Promise<Type<unknown>>>> = {
  'getting-started': () =>
    import('../pages/getting-started/getting-started.component.ar').then((m) => m.GettingStartedArComponent),
  components: () =>
    import('../pages/components/components.component.ar').then((m) => m.ComponentsArComponent),
  binding: () => import('../pages/binding/binding.component.ar').then((m) => m.BindingArComponent),
  pipes: () => import('../pages/pipes/pipes.component.ar').then((m) => m.PipesArComponent),
  directives: () =>
    import('../pages/directives/directives.component.ar').then((m) => m.DirectivesArComponent),
  'template-tools': () =>
    import('../pages/template-tools/template-tools.component.ar').then((m) => m.TemplateToolsArComponent),
  communication: () =>
    import('../pages/component-communication/component-communication.component.ar').then(
      (m) => m.ComponentCommunicationArComponent,
    ),
  'content-projection': () =>
    import('../pages/content-projection/content-projection.component.ar').then(
      (m) => m.ContentProjectionArComponent,
    ),
  lifecycle: () => import('../pages/lifecycle/lifecycle.component.ar').then((m) => m.LifecycleArComponent),
  forms: () => import('../pages/forms/forms.component.ar').then((m) => m.FormsArComponent),
  routing: () => import('../pages/routing/routing.component.ar').then((m) => m.RoutingArComponent),
  guards: () => import('../pages/guards/guards.component.ar').then((m) => m.GuardsArComponent),
  signals: () =>
    import('../pages/signals-playground/signals-playground.component.ar').then(
      (m) => m.SignalsPlaygroundArComponent,
    ),
  'signal-forms': () =>
    import('../pages/signal-forms/signal-forms.component.ar').then((m) => m.SignalFormsArComponent),
  rxjs: () => import('../pages/rxjs/rxjs.component.ar').then((m) => m.RxjsArComponent),
  di: () => import('../pages/di/di.component.ar').then((m) => m.DiArComponent),
  http: () => import('../pages/movies/movies.component.ar').then((m) => m.MoviesArComponent),
  resource: () =>
    import('../pages/resource/resource.component.ar').then((m) => m.ResourceArComponent),
  interceptor: () =>
    import('../pages/interceptor/interceptor.component.ar').then((m) => m.InterceptorArComponent),
  facade: () => import('../pages/facade/facade.component.ar').then((m) => m.FacadeArComponent),
  images: () => import('../pages/images/images.component.ar').then((m) => m.ImagesArComponent),
  testing: () => import('../pages/testing/testing.component.ar').then((m) => m.TestingArComponent),
  accessibility: () =>
    import('../pages/accessibility/accessibility.component.ar').then((m) => m.AccessibilityArComponent),
  security: () => import('../pages/security/security.component.ar').then((m) => m.SecurityArComponent),
  'error-handling': () =>
    import('../pages/error-handling/error-handling.component.ar').then((m) => m.ErrorHandlingArComponent),
};

export function hasArabicLesson(topicId: TopicId): boolean {
  return topicId in ARABIC_LESSON_LOADERS;
}

export function arabicLessonLoader(topicId: TopicId): (() => Promise<Type<unknown>>) | undefined {
  return ARABIC_LESSON_LOADERS[topicId];
}
