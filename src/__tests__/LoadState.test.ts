import { LoadState, SyzygyFoundationError } from '../index';

const error = new SyzygyFoundationError('timeout');

const states = (): Record<string, LoadState<number>> => ({
  loading: LoadState.loading<number>(),
  refreshing: LoadState.loading(1),
  loaded: LoadState.loaded(2),
  empty: LoadState.empty<number>(),
  failed: LoadState.failed<number>(error),
  failedWithPrevious: LoadState.failed(error, 3),
});

describe('LoadState', () => {
  it('starts as loading with no previous value', () => {
    const state = LoadState.loading<number>();
    expect(state.status).toBe('loading');
    expect(state.previous).toBeUndefined();
    expect(state.value).toBeUndefined();
  });

  it('value is the loaded value, else previous, else nothing', () => {
    const values = Object.values(states()).map((s) => s.value);
    expect(values).toEqual([undefined, 1, 2, undefined, undefined, 3]);
  });

  it('error is set only when failed', () => {
    const errors = Object.values(states()).map((s) => s.error);
    expect(errors).toEqual([undefined, undefined, undefined, undefined, error, error]);
  });

  it('isLoading only when loading', () => {
    const loading = Object.values(states()).map((s) => s.isLoading);
    expect(loading).toEqual([true, true, false, false, false, false]);
  });

  it('startLoading keeps the value as previous', () => {
    for (const state of Object.values(states())) {
      expect(state.startLoading()).toEqual(LoadState.loading(state.value));
    }
  });

  it('succeed returns loaded, or empty when isEmpty', () => {
    for (const state of Object.values(states())) {
      expect(state.succeed(9)).toEqual(LoadState.loaded(9));
      expect(state.succeed(9, false)).toEqual(LoadState.loaded(9));
      expect(state.succeed(9, true)).toEqual(LoadState.empty());
      expect(state.succeed(9, true).value).toBeUndefined();
    }
  });

  it('fail keeps the value as previous', () => {
    for (const state of Object.values(states())) {
      expect(state.fail(error)).toEqual(LoadState.failed(error, state.value));
    }
  });

  it('map transforms value and previous and keeps the state and error', () => {
    const double = (n: number): string => `${n * 2}`;
    const s = states();
    expect(s.loading.map(double)).toEqual(LoadState.loading());
    expect(s.refreshing.map(double)).toEqual(LoadState.loading('2'));
    expect(s.loaded.map(double)).toEqual(LoadState.loaded('4'));
    expect(s.empty.map(double)).toEqual(LoadState.empty());
    expect(s.failed.map(double)).toEqual(LoadState.failed(error));
    expect(s.failedWithPrevious.map(double)).toEqual(LoadState.failed(error, '6'));
  });
});
