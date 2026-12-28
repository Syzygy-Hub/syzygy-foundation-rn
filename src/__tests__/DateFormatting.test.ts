import {
  createSyzygyTimestamp,
  type DateFormatting,
  type SyzygyDateStyle,
  type SyzygyTimestamp,
} from '../index';

class EchoFormatting implements DateFormatting {
  format(timestamp: SyzygyTimestamp, style: SyzygyDateStyle, now: SyzygyTimestamp): string {
    const age = now.millisecondsSinceEpoch - timestamp.millisecondsSinceEpoch;
    return style === 'relative' ? `${age}ms ago` : `${style}:${timestamp.millisecondsSinceEpoch}`;
  }
}

describe('DateFormatting', () => {
  it('has the four styles, and only relative uses now', () => {
    const formatter: DateFormatting = new EchoFormatting();
    const at = createSyzygyTimestamp(1000);
    const now = createSyzygyTimestamp(5000);
    const styles: SyzygyDateStyle[] = ['short', 'medium', 'time', 'relative'];
    expect(styles.map((style) => formatter.format(at, style, now))).toEqual([
      'short:1000',
      'medium:1000',
      'time:1000',
      '4000ms ago',
    ]);
  });
});
