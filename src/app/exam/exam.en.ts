/**
 * English for the final exam: the exam page, the exam itself, the result page and the public certificate page. Imported
 * only by them, so it stays out of the first download. Arabic: `exam.ar.ts`. The certificate itself (the sheet and the
 * PDF) is English on purpose and is not in here.
 */
export const examEn = {
  examTitle: 'Final exam',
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
};
