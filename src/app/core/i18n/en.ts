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
    exam: 'Final exam',
    workspace: 'Workspace',
    capstone: 'Capstone',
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
  mobileNav: {
    aria: 'Main navigation',
    home: 'Home',
    topics: 'Topics',
    exam: 'Exam',
  },
  search: {
    placeholder: 'Search topics… (e.g. signals, forms, interceptor)',
    empty: 'Nothing matches "{{query}}". Try a topic or a word from a lesson, like signals or routing.',
    sectionOf: '{{topic}} · section',
  },
  toast: {
    dismiss: 'Dismiss notification',
    signedOutTitle: 'You were signed out',
    signedOutProgress: 'Sign in again to keep saving your progress.',
    signedOutCode: 'Sign in again to keep saving your code.',
    keptOnDevice: 'Your latest progress could not reach your account, so it is kept on this device. Sign in again to save it.',
    saveProgressFail: 'Could not save your progress',
    saveCodeFail: 'Could not save your code',
    saveRetry: 'It is kept on this device and we will try again shortly.',
    saveAccountFail: 'Your code could not be saved to your account',
    saveAccountKept: '{{detail}} It is kept on this device.',
    projectInvalid: 'The project is not valid.',
    conflictTitle: 'Two devices changed the same file',
    conflictBody: "Both versions are kept. This device's version is saved as {{list}}.",
    badgeUnlocked: 'Badge unlocked: {{title}}',
    levelUpTitle: 'Level up!',
    levelUpBody: 'You are now level {{number}}: {{title}}.',
  },
  savePrompt: {
    aria: 'Save your progress',
    title: 'Your progress is saved on this device only.',
    body: 'Create a free account to keep it and pick up on any device.',
    register: 'Create account',
    notNow: 'Not now',
  },
  footer: {
    tagline: 'A hands-on playground for learning Angular.',
    madeBy: 'Made by',
    privacy: 'Privacy',
    errors: 'Angular errors',
    youtubeAria: 'Angular Lab on YouTube (opens in a new tab)',
  },
  whatsNew: {
    title: "What's new",
    intro: 'Every lesson is written for Angular 22. This page lists what changed on the site, newest first.',
  },
  feedback: {
    prompt: 'Found something unclear or wrong in this lesson?',
    link: 'Send feedback',
  },
  common: {
    doneSuffix: ', done',
    minutes: { other: '{{count}} min' },
    /** Banner above English-only lesson bodies, quizzes and Build it tasks. */
  },
};

export type CoreKey = KeyOf<typeof en>;
