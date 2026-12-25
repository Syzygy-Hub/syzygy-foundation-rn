import { SyzygyFoundationError } from '../sharedtypes/SyzygyFoundationError';
import type { SyzygyError } from '../errors/SyzygyError';
import { SyzygyErrorCode } from '../errors/SyzygyErrorCode';
import { SyzygyErrorSeverity } from '../errors/SyzygyErrorSeverity';

describe('SyzygyFoundationError', () => {
  it('errors.foundation-mapping', () => {
    const cases = [
      ['network', 'network_unavailable', SyzygyErrorSeverity.Error],
      ['authentication', 'unauthenticated', SyzygyErrorSeverity.Error],
      ['not_found', 'not_found', SyzygyErrorSeverity.Error],
      ['timeout', 'timeout', SyzygyErrorSeverity.Error],
      ['cancelled', 'cancelled', SyzygyErrorSeverity.Info],
      ['unknown', 'unknown', SyzygyErrorSeverity.Error],
    ] as const;
    for (const [kind, code, severity] of cases) {
      const error: SyzygyError = new SyzygyFoundationError(kind);
      expect(error.code).toBeInstanceOf(SyzygyErrorCode);
      expect(error.code.rawValue).toBe(code);
      expect(error.severity).toBe(severity);
      expect(error.message).toBe(code);
    }
  });

  it('keeps the message and underlying error', () => {
    const cause = new Error('cause');
    const error = new SyzygyFoundationError('timeout', 'too slow', cause);
    expect(error.message).toBe('too slow');
    expect(error.underlyingError).toBe(cause);
  });
});
