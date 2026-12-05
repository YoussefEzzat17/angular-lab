import { isolateLatin } from './bidi';

const ltr = (code: string) => `⁦${code}⁩`;

describe('isolateLatin', () => {
  it('isolates code inside Arabic so its brackets stay in place', () => {
    expect(isolateLatin('ما الذي يميّز linkedSignal() عن computed()؟')).toBe(`ما الذي يميّز ${ltr('linkedSignal()')} عن ${ltr('computed()')}؟`);
    expect(isolateLatin('كتل @defer')).toBe(`كتل ${ltr('@defer')}`);
    expect(isolateLatin('input() وoutput()')).toBe(`${ltr('input()')} و${ltr('output()')}`);
  });

  it('keeps a multi-word English or code stretch as one piece', () => {
    expect(isolateLatin('اربط [disabled]="isLoading" بالزر')).toBe(`اربط ${ltr('[disabled]="isLoading"')} بالزر`);
  });

  it('leaves the sentence punctuation after code to the Arabic sentence', () => {
    expect(isolateLatin('استخدم computed().')).toBe(`استخدم ${ltr('computed()')}.`);
  });

  it('wraps a choice that is code only, and leaves Arabic, plain English words, numbers and bare brackets alone', () => {
    expect(isolateLatin('{{ value }}')).toBe(ltr('{{ value }}'));
    expect(isolateLatin('جرّب بنفسك')).toBe('جرّب بنفسك');
    expect(isolateLatin('الـ Data Binding')).toBe('الـ Data Binding');
    expect(isolateLatin('الأقواس {{ }} و 3 مرات')).toBe('الأقواس {{ }} و 3 مرات');
  });
});
