import type { SyzygyError } from '../../errors/SyzygyError';
import type { SyzygyErrorCode } from '../../errors/SyzygyErrorCode';
import { SyzygyErrorSeverity } from '../../errors/SyzygyErrorSeverity';

/**
 * Failure of a storage operation. Stored values that cannot be decoded use
 * `SyzygyErrorCode.decodingFailed`; values that cannot be encoded use
 * `SyzygyErrorCode.encodingFailed`.
 */
export class SyzygyStorageError extends Error implements SyzygyError {
  readonly code: SyzygyErrorCode;
  readonly severity: SyzygyErrorSeverity = SyzygyErrorSeverity.Error;
  readonly underlyingError?: Error;

  constructor(code: SyzygyErrorCode, message: string, underlyingError?: Error) {
    super(message);
    this.name = 'SyzygyStorageError';
    this.code = code;
    this.underlyingError = underlyingError;
  }
}
