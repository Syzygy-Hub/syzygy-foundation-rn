import { SystemTimeProvider } from '../primitives/time/SystemTimeProvider';
import { createSyzygyTimestamp } from '../primitives/time/SyzygyTimestamp';

describe('SystemTimeProvider', () => {
  afterEach(() => jest.restoreAllMocks());

  it('reads the system clock', () => {
    jest.spyOn(Date, 'now').mockReturnValue(5000);
    const time = new SystemTimeProvider();
    expect(time.now().millisecondsSinceEpoch).toBe(5000);
    expect(time.since(createSyzygyTimestamp(2000)).milliseconds).toBe(3000);
  });
});
