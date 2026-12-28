import { SolveInput, drillSolved } from './drill-rules';

const ok: SolveInput = { checksPass: true, fresh: true, status: 'ready', error: null, lines: [], code: 'NG0304' };

describe('drillSolved', () => {
  it('is true when the checks pass, the files are the ones that ran, and the run was clean', () => {
    expect(drillSolved(ok)).toBeTrue();
  });

  it('is false when a single condition fails', () => {
    expect(drillSolved({ ...ok, checksPass: false })).toBeFalse();
    expect(drillSolved({ ...ok, fresh: false })).toBeFalse();
    expect(drillSolved({ ...ok, status: 'running' })).toBeFalse();
    expect(drillSolved({ ...ok, status: 'error' })).toBeFalse();
    expect(drillSolved({ ...ok, status: 'idle' })).toBeFalse();
    expect(drillSolved({ ...ok, error: "NG0304: 'app-task-card' is not a known element" })).toBeFalse();
    expect(drillSolved({ ...ok, lines: [{ level: 'error', text: "NG0304: 'app-task-card' is not a known element" }] })).toBeFalse();
  });

  it('ignores other errors and console lines that do not hold the drill\'s own code', () => {
    expect(drillSolved({ ...ok, lines: [{ level: 'error', text: 'NG0303: Can\'t bind to x' }] })).toBeTrue();
    expect(drillSolved({ ...ok, lines: [{ level: 'error', text: 'ERROR something else' }, { level: 'log', text: 'hi' }] })).toBeTrue();
  });

  it('ignores the lines when the drill has no error code', () => {
    expect(drillSolved({ ...ok, code: null, lines: [{ level: 'error', text: 'NG0304 anything' }] })).toBeTrue();
    expect(drillSolved({ ...ok, code: null, status: 'error' })).toBeFalse();
  });
});
