import type { SyzygyError } from '../../errors/SyzygyError';

interface LoadStateMembers<T> {
  /** True only while loading. */
  readonly isLoading: boolean;
  /** Starts a load or refresh, keeping the current value. */
  startLoading(): LoadState<T>;
  /** Finishes a load. Pass `isEmpty` when the new value has nothing to show. */
  succeed(newValue: T, isEmpty?: boolean): LoadState<T>;
  /** Fails a load, keeping the current value. */
  fail(error: SyzygyError): LoadState<T>;
  /** Transforms the value or previous value, keeping the state and error. */
  map<U>(transform: (value: T) => U): LoadState<U>;
}

/**
 * The state of a screen's content. Narrow on `status`. `value` is the loaded
 * value, else the previous one, else `undefined`; `error` is set only when failed.
 */
export type LoadState<T> = LoadStateMembers<T> &
  (
    | {
        readonly status: 'loading';
        readonly value: T | undefined;
        readonly previous: T | undefined;
        readonly error: undefined;
      }
    | {
        readonly status: 'loaded';
        readonly value: T;
        readonly previous: undefined;
        readonly error: undefined;
      }
    | {
        readonly status: 'empty';
        readonly value: undefined;
        readonly previous: undefined;
        readonly error: undefined;
      }
    | {
        readonly status: 'failed';
        readonly value: T | undefined;
        readonly previous: T | undefined;
        readonly error: SyzygyError;
      }
  );

class LoadStateValue<T> {
  private constructor(
    readonly status: LoadState<T>['status'],
    readonly value: T | undefined,
    readonly previous: T | undefined,
    readonly error: SyzygyError | undefined,
  ) {}

  static make<T>(
    status: LoadState<T>['status'],
    value?: T,
    previous?: T,
    error?: SyzygyError,
  ): LoadState<T> {
    return new LoadStateValue<T>(status, value, previous, error) as LoadState<T>;
  }

  get isLoading(): boolean {
    return this.status === 'loading';
  }

  startLoading(): LoadState<T> {
    return LoadStateValue.make<T>('loading', this.value, this.value);
  }

  succeed(newValue: T, isEmpty = false): LoadState<T> {
    return isEmpty ? LoadStateValue.make<T>('empty') : LoadStateValue.make('loaded', newValue);
  }

  fail(error: SyzygyError): LoadState<T> {
    return LoadStateValue.make<T>('failed', this.value, this.value, error);
  }

  map<U>(transform: (value: T) => U): LoadState<U> {
    if (this.status === 'loaded') {
      return LoadStateValue.make<U>('loaded', transform(this.value as T));
    }
    const mapped = this.previous === undefined ? undefined : transform(this.previous);
    return LoadStateValue.make<U>(this.status, mapped, mapped, this.error);
  }
}

/** Constructors for each state. A new screen starts as `LoadState.loading()`. */
export const LoadState = {
  loading<T>(previous?: T): LoadState<T> {
    return LoadStateValue.make<T>('loading', previous, previous);
  },
  loaded<T>(value: T): LoadState<T> {
    return LoadStateValue.make<T>('loaded', value);
  },
  empty<T>(): LoadState<T> {
    return LoadStateValue.make<T>('empty');
  },
  failed<T>(error: SyzygyError, previous?: T): LoadState<T> {
    return LoadStateValue.make<T>('failed', previous, previous, error);
  },
};
