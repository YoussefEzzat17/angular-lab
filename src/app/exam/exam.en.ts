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
  /** One question on the exam screen. */
  q: {
    counter: 'Question {{n}} of {{total}}',
    single: 'Choose one answer',
    multi: 'Choose all that apply',
    /** Letters for the choices, comma separated. */
    letters: 'A,B,C,D,E,F',
    clear: 'Clear my answer',
    flag: 'Flag for review',
    unflag: 'Remove flag',
    code: 'Code',
    type: {
      single: 'Multiple choice',
      multi: 'Select all',
      predict: 'Predict the output',
      bug: 'Find the bug',
      refactor: 'Improve the code',
    },
    save: {
      saving: 'Saving…',
      saved: 'Saved',
      retrying: 'Not saved, retrying',
    },
  },
  /** The exam screen around the question. */
  take: {
    timeLeft: 'Time left',
    tenMinutes: '10 minutes left',
    oneMinute: 'One minute left',
    navigator: 'Questions',
    goTo: 'Go to question {{n}}',
    answered: 'answered',
    unanswered: 'not answered',
    flagged: 'flagged',
    legend: {
      answered: 'Answered',
      open: 'Not answered',
      flagged: 'Flagged',
    },
    previous: 'Previous',
    next: 'Next',
    submit: 'Submit exam',
    confirm: {
      title: 'Submit your exam?',
      body: 'You cannot change your answers after you submit.',
      allAnswered: 'You answered every question.',
      unanswered: {
        one: 'One question has no answer.',
        other: '{{count}} questions have no answer.',
      },
      flagged: {
        one: 'One question is flagged for review.',
        other: '{{count}} questions are flagged for review.',
      },
      submit: 'Yes, submit',
      keep: 'Keep working',
      submitting: 'Submitting…',
    },
    leave: {
      title: 'Leave the exam?',
      body: 'Your answers are saved, but the clock keeps running on our server while you are away. When the time is over, the exam is submitted for you.',
      timeLeft: 'Time left:',
      stay: 'Stay in the exam',
      go: 'Leave for now',
    },
    timeUp: 'Time is up. Sending your answers…',
    submitFailed: 'We could not send your answers yet. Check your connection and try again. Your saved answers are safe.',
    submitAgain: 'Try submitting again',
    notFound: 'We could not find this exam. It may belong to another account.',
    back: 'Back to the exam page',
    signIn: 'Sign in',
  },
  /** The result page, after the server has graded. It says how the learner did, never which question was wrong. */
  result: {
    title: 'Your result',
    loading: 'Loading your result…',
    score: 'Score',
    outOf: '{{correct}} of {{total}} questions correct',
    passed: 'You passed',
    failed: 'Not passed this time',
    distinction: 'With distinction',
    certificate: 'View certificate',
    back: 'Back to the exam page',
    groups: {
      title: 'How you did in each part of the course',
      score: '{{correct}} of {{total}}',
    },
    study: {
      title: 'Topics to study',
      body: 'Read these sections again. They cover the questions you missed.',
      missed: {
        one: 'One question missed',
        other: '{{count}} questions missed',
      },
    },
    again: {
      ready: 'You can take the exam again now.',
      button: 'Take the exam again',
    },
    inProgress: 'This exam is still in progress, so there is no result yet.',
    resume: 'Go back to the exam',
    notFound: 'We could not find this result. It may belong to another account.',
  },
  /** The page around the public certificate. The certificate itself is English on purpose and is not here. */
  cert: {
    title: 'Angular Lab certificate',
    loading: 'Checking the certificate…',
    verified: 'Verified certificate',
    issued: 'Issued on {{date}}',
    download: 'Download PDF',
    linkedin: 'Add to LinkedIn',
    copy: 'Copy link',
    copied: 'Link copied',
    copyFailed: 'We could not copy it for you. Copy the address below instead.',
    linkLabel: 'Link to this certificate',
    notFound: {
      title: "We couldn't find this certificate",
      body: 'Check the certificate ID in the address. It looks like AL-7K2M-9QXD.',
      home: 'Go to Angular Lab',
    },
  },
};
