import type { SyzygyError } from './SyzygyError';
import { SyzygyErrorCode } from './SyzygyErrorCode';

const RETRYABLE = new Set(
  [SyzygyErrorCode.timeout, SyzygyErrorCode.serverError, SyzygyErrorCode.networkUnavailable].map(
    (code) => code.rawValue,
  ),
);

/** True only for `timeout`, `server_error` and `network_unavailable`. */
export function isRetryable(errorOrCode: SyzygyError | SyzygyErrorCode): boolean {
  const code = 'code' in errorOrCode ? errorOrCode.code : errorOrCode;
  return RETRYABLE.has(code.rawValue);
}
