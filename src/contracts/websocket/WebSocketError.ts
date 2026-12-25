import type { SyzygyError } from '../../errors/SyzygyError';
import { SyzygyErrorCode } from '../../errors/SyzygyErrorCode';
import { SyzygyErrorSeverity } from '../../errors/SyzygyErrorSeverity';

/** Failure of a WebSocket operation. */
export class WebSocketError extends Error implements SyzygyError {
  readonly code: SyzygyErrorCode;
  readonly severity: SyzygyErrorSeverity = SyzygyErrorSeverity.Error;
  readonly underlyingError?: Error;

  constructor(
    message: string,
    code: SyzygyErrorCode = SyzygyErrorCode.unknown,
    underlyingError?: Error,
  ) {
    super(message);
    this.name = 'WebSocketError';
    this.code = code;
    this.underlyingError = underlyingError;
  }

  static notConnected(): WebSocketError {
    return new WebSocketError('WebSocket is not connected', SyzygyErrorCode.networkUnavailable);
  }

  static disposed(): WebSocketError {
    return new WebSocketError(
      'WebSocketProvider has been disposed',
      SyzygyErrorCode.networkUnavailable,
    );
  }
}
