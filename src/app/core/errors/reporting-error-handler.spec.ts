import { toReport } from './reporting-error-handler';

describe('toReport', () => {
  it('keeps the name, message, path and the start of the stack', () => {
    const error = new TypeError('x is undefined');
    const report = toReport(error, '/learn/signals/intro')!;
    expect(report.message).toBe('TypeError: x is undefined');
    expect(report.path).toBe('/learn/signals/intro');
    expect(report.stack!.length).toBeLessThanOrEqual(2000);
  });

  it('unwraps a rejected promise and drops a path the server would refuse', () => {
    const report = toReport({ rejection: new Error('boom') }, '/weird path?x=1')!;
    expect(report.message).toBe('Error: boom');
    expect(report.path).toBeUndefined();
  });

  it('cuts long messages to what the server accepts', () => {
    expect(toReport('x'.repeat(500), '/')!.message.length).toBe(300);
  });
});
