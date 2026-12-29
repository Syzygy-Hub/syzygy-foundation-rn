import { areLoadStatesEqual, LoadState, SyzygyFoundationError } from '../index';

const error = (message = 'down') => new SyzygyFoundationError('network', message);

describe('areLoadStatesEqual', () => {
  it('compares the case and the content', () => {
    expect(areLoadStatesEqual(LoadState.loading(), LoadState.loading())).toBe(true);
    expect(areLoadStatesEqual(LoadState.empty(), LoadState.empty())).toBe(true);
    expect(areLoadStatesEqual(LoadState.loaded([1, 2]), LoadState.loaded([1, 2]))).toBe(true);
    expect(areLoadStatesEqual(LoadState.loaded([1]), LoadState.loaded([2]))).toBe(false);
    expect(areLoadStatesEqual(LoadState.loading(1), LoadState.loading(2))).toBe(false);
    expect(areLoadStatesEqual(LoadState.loading(1), LoadState.loaded(1))).toBe(false);
  });

  it('compares failures by error code, message and previous value', () => {
    expect(areLoadStatesEqual(LoadState.failed(error(), 1), LoadState.failed(error(), 1))).toBe(true);
    expect(areLoadStatesEqual(LoadState.failed(error(), 1), LoadState.failed(error(), 2))).toBe(
      false,
    );
    expect(areLoadStatesEqual(LoadState.failed(error()), LoadState.failed(error('other')))).toBe(
      false,
    );
    expect(
      areLoadStatesEqual(
        LoadState.failed(error()),
        LoadState.failed(new SyzygyFoundationError('timeout', 'down')),
      ),
    ).toBe(false);
  });
});
