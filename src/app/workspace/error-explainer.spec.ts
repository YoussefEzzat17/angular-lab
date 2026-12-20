import { explainError, firstError } from './error-explainer';

describe('explainError', () => {
  it('reads an unknown element, with its selector and the component that used it', () => {
    const help = explainError("NG0304: 'app-order-card' is not a known element (used in the 'OrderPage' component template):\n1. If ...", 'en')!;
    expect(help.code).toBe('NG0304');
    expect(help.means).toContain('<app-order-card>');
    expect(help.look).toContain('imports of OrderPage');
  });

  it('names FormsModule for ngModel before the general unknown-property rule', () => {
    expect(explainError("NG0303: Can't bind to 'ngModel' since it isn't a known property of 'input'", 'en')!.look).toContain('FormsModule');
    const general = explainError("NG0303: Can't bind to 'titel' since it isn't a known property of 'app-card'", 'en')!;
    expect(general.code).toBe('NG0303');
    expect(general.means).toContain('[titel]');
  });

  it('reads a missing pipe, a missing provider and a wrong method name', () => {
    expect(explainError("NG0302: The pipe 'currency' could not be found in the 'OrderCard' component.", 'en')!.means).toContain('currency');
    const modern = explainError('NG0201: No provider found for `BookApi`. Source: Environment Injector.', 'en')!;
    expect(modern.code).toBe('NG0201');
    expect(modern.means).toContain('BookApi');
    expect(explainError('NullInjectorError: R3InjectorError(Standalone[_App])[_BookApi -> _BookApi]: No provider for _BookApi!', 'en')!.means).toContain('BookApi');
    const fn = explainError('ctx.totl is not a function', 'en')!;
    expect(fn.code).toBe('TypeError');
    expect(fn.means).toContain('totl()');
  });

  it('reads undefined values, missing names, routes and syntax errors', () => {
    expect(explainError("TypeError: Cannot read properties of undefined (reading 'name')", 'en')!.means).toContain('.name');
    expect(explainError('ReferenceError: signal is not defined', 'en')!.look).toContain('import for signal');
    expect(explainError("NG04002: Cannot match any routes. URL Segment: 'orders/7'", 'en')!.means).toContain('orders/7');
    expect(explainError("app.ts:12: ',' expected.", 'en')!.look).toContain('line 12');
  });

  it('answers in Arabic', () => {
    expect(explainError('ctx.totl is not a function', 'ar')!.means).toContain('لا توجد دالة');
  });

  it('says nothing about an error it does not know', () => {
    expect(explainError('Something odd happened', 'en')).toBeNull();
  });
});

describe('firstError', () => {
  it('prefers the error that stopped the preview, then the first one logged', () => {
    const lines = [
      { level: 'log', text: 'hello' },
      { level: 'error', text: 'first' },
      { level: 'error', text: 'second' },
    ];
    expect(firstError('stopped', lines)).toBe('stopped');
    expect(firstError(null, lines)).toBe('first');
    expect(firstError(null, [{ level: 'log', text: 'fine' }])).toBeNull();
  });
});
