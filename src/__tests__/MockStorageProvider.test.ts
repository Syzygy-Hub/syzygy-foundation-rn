import { MockStorageProvider } from '../testing/mocks/MockStorageProvider';
import {
  createStorageKey,
  decodeStorageValue,
  encodeStorageValue,
  stringStorageCodec,
  type StorageCodec,
} from '../contracts/storage/StorageKey';
import { SyzygyStorageError } from '../contracts/storage/SyzygyStorageError';
import { SyzygyErrorCode } from '../errors/SyzygyErrorCode';

const key = createStorageKey<string>('test-key');

describe('MockStorageProvider', () => {
  let store: MockStorageProvider;
  beforeEach(() => {
    store = new MockStorageProvider();
  });

  it('set then get returns stored value', async () => {
    await store.set('hello', key);
    const result = await store.get<string>(key);
    expect(result).toBe('hello');
  });

  it('get returns undefined for missing key', async () => {
    const result = await store.get<string>(key);
    expect(result).toBeUndefined();
  });

  it('remove deletes the value', async () => {
    await store.set('hello', key);
    await store.remove(key);
    const result = await store.get<string>(key);
    expect(result).toBeUndefined();
  });

  it('clear empties all storage', async () => {
    await store.set('a', createStorageKey<string>('key1'));
    await store.set('b', createStorageKey<string>('key2'));
    await store.clear();
    expect(store.inspect()).toEqual({});
  });

  it('stores multiple keys independently', async () => {
    await store.set('valueA', createStorageKey<string>('keyA'));
    await store.set('valueB', createStorageKey<string>('keyB'));
    expect(await store.get<string>(createStorageKey<string>('keyA'))).toBe('valueA');
    expect(await store.get<string>(createStorageKey<string>('keyB'))).toBe('valueB');
  });
});

describe('storage behaviour cases', () => {
  let store: MockStorageProvider;
  beforeEach(() => {
    store = new MockStorageProvider();
  });

  it('storage.missing-returns-default', async () => {
    expect(await store.get(createStorageKey('missing', 7))).toBe(7);
  });

  it('storage.missing-no-default-returns-null', async () => {
    expect(await store.get(createStorageKey<number>('missing'))).toBeUndefined();
  });

  it('storage.roundtrip stores the encoded string', async () => {
    const key = createStorageKey<{ a: number[] }>('object');
    await store.set({ a: [1, 2] }, key);
    expect(await store.get(key)).toEqual({ a: [1, 2] });
    expect(store.inspect()).toEqual({ object: '{"a":[1,2]}' });
  });

  it('uses the codec of the key', async () => {
    const dateCodec: StorageCodec<Date> = {
      encode: (value) => String(value.getTime()),
      decode: (raw) => new Date(Number(raw)),
    };
    const key = createStorageKey('date', undefined, dateCodec);
    await store.set(new Date(5), key);
    expect(store.inspect()).toEqual({ date: '5' });
    expect(await store.get(key)).toEqual(new Date(5));
  });

  it('reads and writes raw strings with stringStorageCodec', async () => {
    const key = createStorageKey('token', undefined, stringStorageCodec);
    store.setRaw('token', 'abc.def');
    expect(await store.get(key)).toBe('abc.def');
    await store.set('xyz', key);
    expect(store.inspect()).toEqual({ token: 'xyz' });
  });

  it('storage.corrupt-value-fails-decoding_failed', async () => {
    const key = createStorageKey('corrupt', 1);
    store.setRaw('corrupt', '{not json');
    const error = await store.get(key).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(SyzygyStorageError);
    expect((error as SyzygyStorageError).code).toBe(SyzygyErrorCode.decodingFailed);
    expect((error as SyzygyStorageError).underlyingError).toBeDefined();
  });

  it('fails with encoding_failed for a value that cannot be encoded', async () => {
    const key = createStorageKey<unknown>('bad');
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    for (const value of [circular, undefined]) {
      await expect(store.set(value, key)).rejects.toMatchObject({
        code: SyzygyErrorCode.encodingFailed,
      });
    }
    expect(store.inspect()).toEqual({});
  });

  it('storage.remove-missing-ok', async () => {
    await expect(store.remove(createStorageKey('nothing'))).resolves.toBeUndefined();
  });

  it('exposes the same conversion for other providers', () => {
    const key = createStorageKey<number>('n');
    expect(decodeStorageValue(key, encodeStorageValue(key, 3))).toBe(3);
  });
});
