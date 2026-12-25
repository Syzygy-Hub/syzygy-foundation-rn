import type { SyzygyError } from '../errors/SyzygyError';
import { SyzygyErrorCode } from '../errors/SyzygyErrorCode';
import { SyzygyErrorSeverity } from '../errors/SyzygyErrorSeverity';

export type SyzygyFoundationErrorKind =
  | 'network'
  | 'authentication'
  | 'not_found'
  | 'timeout'
  | 'cancelled'
  | 'unknown';

const CODES: Record<SyzygyFoundationErrorKind, SyzygyErrorCode> = {
  network: SyzygyErrorCode.networkUnavailable,
  authentication: SyzygyErrorCode.unauthenticated,
  not_found: SyzygyErrorCode.notFound,
  timeout: SyzygyErrorCode.timeout,
  cancelled: SyzygyErrorCode.cancelled,
  unknown: SyzygyErrorCode.unknown,
};

export class SyzygyFoundationError extends Error implements SyzygyError {
  readonly kind: SyzygyFoundationErrorKind;
  readonly code: SyzygyErrorCode;
  readonly severity: SyzygyErrorSeverity;
  readonly underlyingError?: Error;

  /** `message` defaults to the error code, for example `network_unavailable`. */
  constructor(kind: SyzygyFoundationErrorKind, message?: string, underlyingError?: Error) {
    super(message ?? CODES[kind].rawValue);
    this.name = 'SyzygyFoundationError';
    this.kind = kind;
    this.code = CODES[kind];
    this.severity = kind === 'cancelled' ? SyzygyErrorSeverity.Info : SyzygyErrorSeverity.Error;
    this.underlyingError = underlyingError;
  }
}
