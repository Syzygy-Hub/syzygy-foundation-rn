import {
  isRetryable,
  SyzygyErrorCode,
  SyzygyErrorSeverity,
  SyzygyFoundationError,
  type SyzygyError,
} from '../index';

const codes = Object.values(SyzygyErrorCode).filter(
  (value): value is SyzygyErrorCode => value instanceof SyzygyErrorCode,
);
const retryable = ['timeout', 'server_error', 'network_unavailable'];

describe('isRetryable', () => {
  it('covers every built-in code', () => {
    expect(codes).toHaveLength(10);
    expect(codes.filter((c) => isRetryable(c)).map((c) => c.rawValue)).toEqual(retryable);
  });

  it('judges a custom code by its raw value', () => {
    expect(isRetryable(new SyzygyErrorCode('timeout'))).toBe(true);
    expect(isRetryable(new SyzygyErrorCode('quota_exceeded'))).toBe(false);
  });

  it('judges an error through its code', () => {
    expect(isRetryable(new SyzygyFoundationError('network'))).toBe(true);
    expect(isRetryable(new SyzygyFoundationError('cancelled'))).toBe(false);
    const custom: SyzygyError = Object.assign(new Error('down'), {
      code: SyzygyErrorCode.serverError,
      severity: SyzygyErrorSeverity.Error,
    });
    expect(isRetryable(custom)).toBe(true);
  });
});
