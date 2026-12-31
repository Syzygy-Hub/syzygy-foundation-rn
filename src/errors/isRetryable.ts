import type { SyzygyError } from './SyzygyError';
import { SyzygyErrorCode } from './SyzygyErrorCode';

const RETRYABLE = new Set(
  [SyzygyErrorCode.timeout, SyzygyErrorCode.serverError, SyzygyErrorCode.networkUnavailable].map(
    (code) => code.rawValue,
  ),
);

const SERVER_ERROR_5NN = /^server_error_5\d\d$/;

/**
 * True only for `timeout`, `server_error`, `server_error_500` to `server_error_599`
 * and `network_unavailable`.
 */
export function isRetryable(errorOrCode: SyzygyError | SyzygyErrorCode): boolean {
  const code = 'code' in errorOrCode ? errorOrCode.code : errorOrCode;
  return RETRYABLE.has(code.rawValue) || SERVER_ERROR_5NN.test(code.rawValue);
}
