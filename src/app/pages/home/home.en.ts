/** English for the home and not-found pages. Imported only by them, so it stays out of the first download. Arabic: `home.ar.ts`. */
export const homeEn = {
  hero: {
    title: 'Learn Angular',
    accent: 'by building.',
    by: 'by',
    intro: "A hands-on playground for Angular's core concepts. Every topic is a real, interactive page you can read, click and experiment with — not just slides.",
    start: 'Start Learning →',
    continue: 'Continue Learning →',
    dashboard: 'View Dashboard',
    progress: 'Your progress',
    progressCount: { other: '{{done}}/{{count}} topics' },
    networkAria: 'Diagram of an RxJS stream flowing through operators to subscribe',
  },
  why: {
    tryTitle: 'Try it live',
    tryBody: 'Every topic has interactive demos you can modify and see update in real time.',
    quizTitle: 'Quiz to complete',
    quizBody: 'Each topic ends with a quiz. Pass 75% to mark it complete and unlock the next.',
    trackTitle: 'Track progress',
    trackBody: 'Your progress is saved locally. Pick up exactly where you left off, any time.',
  },
  curriculum: {
    eyebrow: 'Curriculum',
    heading: { other: '{{count}} topics, one learning path' },
    sub: 'From data binding to performance — each topic builds on the last.',
    completed: ', completed',
    groupMeta: { one: '1 topic', other: '{{count}} topics' },
  },
  exam: {
    eyebrow: 'Final exam',
    heading: 'Finish with a certificate you can share',
    sub: 'Show what you have learned across the whole course. Pass the exam and you get a certificate with its own verified page and PDF.',
    questions: { one: '{{count}} question', other: '{{count}} questions' },
    certificate: 'A shareable, verified certificate',
    cta: 'See the exam',
    sampleName: 'Your Name',
  },
  notFound: {
    title: 'This page drifted away.',
    body: 'The link may be old, or the page may not exist.',
    home: 'Take me home',
  },
};
