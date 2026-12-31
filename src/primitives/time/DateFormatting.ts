import type { SyzygyTimestamp } from './SyzygyTimestamp';

export type SyzygyDateStyle = 'short' | 'medium' | 'time' | 'relative';

/** Contract only: the UI layer or the app supplies the implementation. */
export interface DateFormatting {
  /** `now` is used by the `relative` style only, so results can be tested. */
  format(timestamp: SyzygyTimestamp, style: SyzygyDateStyle, now: SyzygyTimestamp): string;
}
