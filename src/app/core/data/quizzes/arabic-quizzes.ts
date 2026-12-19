import type { TopicId } from '../../models/learning.models';

/** Arabic for one quiz question: same id and choice ids as English; code stays English. */
export interface ArabicQuizQuestion {
  prompt: string;
  choices: { id: string; text: string }[];
  explanation: string;
}

export interface ArabicQuizBank {
  questions: ArabicQuizQuestion[];
}

/**
 * Lazy loaders for Arabic quiz banks. Missing topics fall back to English
 * question text (still pinned) until registered.
 */
export const ARABIC_QUIZ_LOADERS: Partial<Record<TopicId, () => Promise<ArabicQuizBank>>> = {
  'getting-started': () =>
    import('./getting-started.quiz.ar').then((m) => m.GETTING_STARTED_QUIZ_AR),
  components: () => import('./components.quiz.ar').then((m) => m.COMPONENTS_QUIZ_AR),
  binding: () => import('./binding.quiz.ar').then((m) => m.BINDING_QUIZ_AR),
  pipes: () => import('./pipes.quiz.ar').then((m) => m.PIPES_QUIZ_AR),
  directives: () => import('./directives.quiz.ar').then((m) => m.DIRECTIVES_QUIZ_AR),
  'template-tools': () =>
    import('./template-tools.quiz.ar').then((m) => m.TEMPLATE_TOOLS_QUIZ_AR),
  communication: () =>
    import('./communication.quiz.ar').then((m) => m.COMMUNICATION_QUIZ_AR),
  'content-projection': () =>
    import('./content-projection.quiz.ar').then((m) => m.CONTENT_PROJECTION_QUIZ_AR),
  lifecycle: () => import('./lifecycle.quiz.ar').then((m) => m.LIFECYCLE_QUIZ_AR),
  forms: () => import('./forms.quiz.ar').then((m) => m.FORMS_QUIZ_AR),
  routing: () => import('./routing.quiz.ar').then((m) => m.ROUTING_QUIZ_AR),
  guards: () => import('./guards.quiz.ar').then((m) => m.GUARDS_QUIZ_AR),
  signals: () => import('./signals.quiz.ar').then((m) => m.SIGNALS_QUIZ_AR),
  'signal-forms': () =>
    import('./signal-forms.quiz.ar').then((m) => m.SIGNAL_FORMS_QUIZ_AR),
  rxjs: () => import('./rxjs.quiz.ar').then((m) => m.RXJS_QUIZ_AR),
  di: () => import('./di.quiz.ar').then((m) => m.DI_QUIZ_AR),
  http: () => import('./movies.quiz.ar').then((m) => m.MOVIES_QUIZ_AR),
  resource: () => import('./resource.quiz.ar').then((m) => m.RESOURCE_QUIZ_AR),
  interceptor: () =>
    import('./interceptor.quiz.ar').then((m) => m.INTERCEPTOR_QUIZ_AR),
  facade: () => import('./facade.quiz.ar').then((m) => m.FACADE_QUIZ_AR),
  images: () => import('./images.quiz.ar').then((m) => m.IMAGES_QUIZ_AR),
  testing: () => import('./testing.quiz.ar').then((m) => m.TESTING_QUIZ_AR),
  accessibility: () =>
    import('./accessibility.quiz.ar').then((m) => m.ACCESSIBILITY_QUIZ_AR),
  security: () => import('./security.quiz.ar').then((m) => m.SECURITY_QUIZ_AR),
  'error-handling': () =>
    import('./error-handling.quiz.ar').then((m) => m.ERROR_HANDLING_QUIZ_AR),
  'change-detection': () =>
    import('./change-detection.quiz.ar').then((m) => m.CHANGE_DETECTION_QUIZ_AR),
  'lazy-loading': () =>
    import('./lazy-loading.quiz.ar').then((m) => m.LAZY_LOADING_QUIZ_AR),
  defer: () => import('./defer.quiz.ar').then((m) => m.DEFER_QUIZ_AR),
  animations: () => import('./animations.quiz.ar').then((m) => m.ANIMATIONS_QUIZ_AR),
  'dynamic-components': () =>
    import('./dynamic-components.quiz.ar').then((m) => m.DYNAMIC_COMPONENTS_QUIZ_AR),
  'drag-drop': () => import('./drag-drop.quiz.ar').then((m) => m.DRAG_DROP_QUIZ_AR),
  i18n: () => import('./i18n.quiz.ar').then((m) => m.I18N_QUIZ_AR),
  ssr: () => import('./ssr.quiz.ar').then((m) => m.SSR_QUIZ_AR),
  devtools: () => import('./devtools.quiz.ar').then((m) => m.DEVTOOLS_QUIZ_AR),
  deploy: () => import('./deploy.quiz.ar').then((m) => m.DEPLOY_QUIZ_AR),
  'state-management': () => import('./state-management.quiz.ar').then((m) => m.STATE_MANAGEMENT_QUIZ_AR),
  migration: () => import('./migration.quiz.ar').then((m) => m.MIGRATION_QUIZ_AR),
  'reading-errors': () => import('./reading-errors.quiz.ar').then((m) => m.READING_ERRORS_QUIZ_AR),
};

export function hasArabicQuiz(topicId: TopicId): boolean {
  return topicId in ARABIC_QUIZ_LOADERS;
}
