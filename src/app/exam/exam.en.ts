/**
 * English for the final exam: the exam page, the exam itself, the result page and the public certificate page. Imported
 * only by them, so it stays out of the first download. Arabic: `exam.ar.ts`. The certificate itself (the sheet and the
 * PDF) is English on purpose and is not in here.
 */
export const examEn = {
  examTitle: 'Final exam',
  lead: 'Show what you have learned across the whole course and earn a certificate you can share.',
  rules: {
    title: 'How it works',
    questions: '{{questions}} questions, mixed from every part of the course',
    minutes: '{{minutes}} minutes. Our server keeps the time, so closing the page does not stop the clock',
    pass: 'Score {{pass}}% or more to pass, and {{distinction}}% or more to pass with distinction',
    saved: 'Every answer is saved the moment you choose it. You can change answers and flag questions until you submit',
    retake: 'If you do not pass, you can try again after a wait: 1 day, then 3 days, then 7 days',
    certificate: 'Pass and you get a certificate, with its own page and PDF, that anyone can check',
  },
  /** Units for a wait or a time left, e.g. "1d 4h 12m". */
  time: {
    days: '{{n}}d',
    hours: '{{n}}h',
    minutes: '{{n}}m',
    seconds: '{{n}}s',
  },
  guest: {
    title: 'Sign in to take the exam',
    body: 'Your attempts and your certificate belong to your account, so you need one to start.',
    signIn: 'Sign in to take the exam',
  },
  loading: 'Loading the exam…',
  retry: 'Try again',
  waking: 'Waking up the server. It sleeps when nobody is using it, so this first request can take up to a minute.',
  /** Why a call failed, by the code the API client gives. */
  errors: {
    unreachable: 'We could not reach the server. Check your connection and try again.',
    server: 'Something went wrong on our side. Please try again in a moment.',
    limited: 'Too many tries. Please wait a moment and try again.',
    unauthorized: 'Please sign in again to take the exam.',
    validation: 'Check the name and try again.',
  },
  soon: {
    title: 'Coming soon',
    body: 'The question bank is still being written. The exam opens as soon as it is ready.',
  },
  start: {
    title: 'Ready when you are',
    body: 'You have {{minutes}} minutes once you begin, and the clock keeps running if you leave.',
    button: 'Start the exam',
  },
  name: {
    title: 'Confirm the name for your certificate',
    body: 'Your certificate will show this name, in English letters. You cannot change it afterwards.',
    label: 'Name on the certificate',
    hint: 'English letters, spaces, apostrophes, dots and hyphens.',
    placeholder: 'For example: Sara Ali',
    begin: 'Begin the exam',
    starting: 'Starting…',
    cancel: 'Cancel',
    errorLatin: 'Write your name in English letters (A to Z). Spaces, apostrophes, dots and hyphens are fine.',
    errorLength: 'The name must be 2 to 60 letters long.',
  },
  cooldown: {
    title: 'Next attempt in',
    at: 'You can try again on {{date}}.',
    body: 'After an attempt that does not pass there is a short wait. Use it to read the topics you missed.',
  },
  resume: {
    title: 'Your exam is in progress',
    timeLeft: 'Time left',
    button: 'Resume the exam',
    over: 'The time for this exam has run out. Open it to see your result.',
  },
  distinction: {
    title: 'You passed with distinction',
    body: 'That is the highest mark, so there is nothing more to take. Your certificate is below.',
  },
  last: {
    title: 'Your last result',
    passed: 'Passed with {{percent}}%',
    failed: 'Not passed: {{percent}}%',
    view: 'See the result',
  },
  certs: {
    title: 'Your certificates',
    distinction: 'With distinction',
    score: 'Score {{percent}}%',
    issued: 'Issued {{date}}',
    open: 'View certificate',
  },
};
