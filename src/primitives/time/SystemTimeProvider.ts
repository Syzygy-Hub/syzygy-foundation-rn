import type { TimeProvider } from './TimeProvider';
import { SyzygyTimestamp } from './SyzygyTimestamp';
import { SyzygyDuration } from './SyzygyDuration';

/** `TimeProvider` backed by the system clock. */
export class SystemTimeProvider implements TimeProvider {
  now(): SyzygyTimestamp {
    return SyzygyTimestamp.now();
  }

  since(timestamp: SyzygyTimestamp): SyzygyDuration {
    return SyzygyDuration.milliseconds(
      this.now().millisecondsSinceEpoch - timestamp.millisecondsSinceEpoch,
    );
  }
}
