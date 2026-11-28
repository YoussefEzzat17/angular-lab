import type { KeyOf } from './types';

/**
 * English for the chrome that every page shows (navbar, sidebar, shared labels). It ships in the main bundle, so the
 * prerendered pages and the first paint never wait for it. Strings used by one lazy area live next to that area.
 */
export const en = {
  nav: {
    homeAria: 'Angular Lab home',
    progressTitle: 'Progress: {{percent}}% — {{done}} of {{total}} topics complete',
    topicsUnit: { one: 'topic', other: 'topics' },
    start: 'Start →',
    continue: 'Continue →',
    searchAria: 'Search topics (⌘K)',
    search: 'Search',
    searchTopics: 'Search topics…',
    journey: 'Journey',
    dashboard: 'Dashboard',
    workspace: 'Workspace',
    savedTopics: 'Saved Topics',
    feedback: 'Feedback',
    primaryAria: 'Site sections',
    toLight: 'Switch to light mode',
    toDark: 'Switch to dark mode',
  },
  account: {
    signIn: 'Sign in',
    menu: 'Account menu',
    signOut: 'Sign out',
  },
  lang: {
    /** Always the other language, in its own script. */
    switchTo: 'العربية',
    switchHint: 'Switch the interface to Arabic',
  },
  sidebar: {
    curriculum: 'Course curriculum',
    topicsCompleted: 'topics completed',
    buildIt: 'Build it',
    buildItTitle: 'Write the code yourself and watch it run. Optional.',
    new: 'New',
    optional: 'optional',
    quiz: 'Quiz',
    quizLockedTitle: 'Finish the sections to unlock the quiz',
    quizLockedSr: ', locked: finish the sections to unlock it',
  },
  feedback: {
    prompt: 'Found something unclear or wrong in this lesson?',
    link: 'Send feedback',
  },
  common: {
    doneSuffix: ', done',
    minutes: { other: '{{count}} min' },
  },
};

export type CoreKey = KeyOf<typeof en>;
