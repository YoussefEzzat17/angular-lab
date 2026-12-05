/** Left-to-right isolate and pop directional isolate: the text form of `<bdi dir="ltr">`. */
const LRI = '⁦';
const PDI = '⁩';

/** A stretch with no Arabic letters in it: English words, code, numbers, and the spaces and punctuation between them. */
const NON_ARABIC = /[^؀-ۿ]+/g;
/** Sentence punctuation at the end of a stretch belongs to the Arabic sentence, not to the code before it. */
const TRAILING = /[\s.,:;!?]+$/;
const LEADING = /^\s+/;
/** Code, not a plain word: brackets, `@`, `*` or `=` are what the right-to-left order would move to the wrong side. */
const CODE = /[A-Za-z][\s\S]*[()[\]{}<>=]|[()[\]{}<>@*=][\s\S]*[A-Za-z]/;

/**
 * Wraps each code stretch inside Arabic text in a left-to-right isolate, so `computed()`, `@defer` or
 * `[disabled]="isLoading"` keep their own order and their brackets and `@` stay on the right side.
 * A choice that is code only is wrapped whole. Plain English words ("Signals", "Data Binding") read correctly on
 * their own and are left as they are, and so are stretches without letters (numbers, `{{ }}`).
 */
export function isolateLatin(text: string): string {
  return text.replace(NON_ARABIC, (run) => {
    const lead = LEADING.exec(run)?.[0] ?? '';
    const trail = TRAILING.exec(run.slice(lead.length))?.[0] ?? '';
    const core = run.slice(lead.length, run.length - trail.length);
    return CODE.test(core) ? `${lead}${LRI}${core}${PDI}${trail}` : run;
  });
}
