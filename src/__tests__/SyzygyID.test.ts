import { SyzygyID } from '../primitives/id/SyzygyID';

describe('SyzygyID', () => {
  it('generate produces unique IDs', () => {
    const a = SyzygyID.generate<string>();
    const b = SyzygyID.generate<string>();
    expect(a.rawValue).not.toBe(b.rawValue);
  });

  it('rawValue round-trips through constructor', () => {
    const id = new SyzygyID<string>('abc-123');
    expect(id.rawValue).toBe('abc-123');
  });

  it('toString returns rawValue', () => {
    expect(new SyzygyID<string>('abc-123').toString()).toBe('abc-123');
  });

  it('equals returns true for same rawValue', () => {
    const a = new SyzygyID<string>('same');
    const b = new SyzygyID<string>('same');
    expect(a.equals(b)).toBe(true);
  });

  it('equals returns false for different rawValues', () => {
    const a = new SyzygyID<string>('one');
    const b = new SyzygyID<string>('two');
    expect(a.equals(b)).toBe(false);
  });

  it('compareTo returns negative when a < b lexicographically', () => {
    const a = new SyzygyID<string>('aaa');
    const b = new SyzygyID<string>('zzz');
    expect(a.compareTo(b)).toBeLessThan(0);
  });

  it('compareTo returns positive when a > b', () => {
    const a = new SyzygyID<string>('zzz');
    const b = new SyzygyID<string>('aaa');
    expect(a.compareTo(b)).toBeGreaterThan(0);
  });

  it('compareTo returns 0 for equal rawValues', () => {
    const a = new SyzygyID<string>('same');
    const b = new SyzygyID<string>('same');
    expect(a.compareTo(b)).toBe(0);
  });
});

describe('SyzygyID generation sources', () => {
  const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  const original = Object.getOwnPropertyDescriptor(globalThis, 'crypto');

  const setCrypto = (value: unknown): void => {
    Object.defineProperty(globalThis, 'crypto', { value, configurable: true, writable: true });
  };

  afterEach(() => {
    if (original) Object.defineProperty(globalThis, 'crypto', original);
    SyzygyID.setGenerator(undefined);
    jest.restoreAllMocks();
  });

  it('id.generate-unique-and-non-empty with no global crypto', () => {
    setCrypto(undefined);
    const ids = new Set(Array.from({ length: 500 }, () => SyzygyID.generate<string>().rawValue));
    expect(ids.size).toBe(500);
    ids.forEach((id) => expect(id).toMatch(UUID_V4));
  });

  it('prefers crypto.randomUUID and lowercases it', () => {
    setCrypto({ randomUUID: () => 'ABCDEF01-2345-4789-ABCD-EF0123456789' });
    expect(SyzygyID.generate().rawValue).toBe('abcdef01-2345-4789-abcd-ef0123456789');
  });

  it('falls back to crypto.getRandomValues', () => {
    const random = jest.spyOn(Math, 'random');
    setCrypto({ getRandomValues: (bytes: Uint8Array) => bytes.fill(0xff) });
    expect(SyzygyID.generate().rawValue).toBe('ffffffff-ffff-4fff-bfff-ffffffffffff');
    expect(random).not.toHaveBeenCalled();
  });

  it('setGenerator injects a generator and undefined restores the default', () => {
    SyzygyID.setGenerator(() => 'injected');
    expect(SyzygyID.generate().rawValue).toBe('injected');
    SyzygyID.setGenerator(undefined);
    expect(SyzygyID.generate().rawValue).toMatch(UUID_V4);
  });
});
