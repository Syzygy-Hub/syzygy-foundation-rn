import { SyzygyStorageError } from './SyzygyStorageError';
import { SyzygyErrorCode } from '../../errors/SyzygyErrorCode';

/** Converts a value to and from the string that is persisted. */
export interface StorageCodec<T> {
  encode(value: T): string;
  decode(raw: string): T;
}

/**
 * The default codec. It does not check the decoded shape, and only round-trips
 * JSON values (a `Date`, for example, comes back as a string): pass your own
 * codec for anything else.
 */
export function jsonStorageCodec<T>(): StorageCodec<T> {
  return {
    encode(value: T): string {
      const raw: string | undefined = JSON.stringify(value);
      if (raw === undefined) throw new TypeError('Value has no JSON representation');
      return raw;
    },
    decode(raw: string): T {
      return JSON.parse(raw) as T;
    },
  };
}

/**
 * Stores a string as is, without JSON quoting. Use it for text values, including
 * raw strings written before 3.5.0.
 */
export const stringStorageCodec: StorageCodec<string> = {
  encode: (value: string): string => value,
  decode: (raw: string): string => raw,
};

/** A typed key. Two keys with the same identifier refer to the same entry. */
export interface StorageKey<T> {
  readonly identifier: string;
  readonly defaultValue?: T;
  readonly codec: StorageCodec<T>;
}

export function createStorageKey<T>(
  identifier: string,
  defaultValue?: T,
  codec: StorageCodec<T> = jsonStorageCodec<T>(),
): StorageKey<T> {
  return { identifier, defaultValue, codec };
}

/**
 * Encodes `value` with the key's codec, for use in `StorageProvider` implementations.
 * @throws {@link SyzygyStorageError} with code `encoding_failed`.
 */
export function encodeStorageValue<T>(key: StorageKey<T>, value: T): string {
  try {
    return key.codec.encode(value);
  } catch (error) {
    throw new SyzygyStorageError(
      SyzygyErrorCode.encodingFailed,
      `Could not encode the value for "${key.identifier}"`,
      error as Error,
    );
  }
}

/**
 * Decodes `raw` with the key's codec, for use in `StorageProvider` implementations.
 * @throws {@link SyzygyStorageError} with code `decoding_failed`.
 */
export function decodeStorageValue<T>(key: StorageKey<T>, raw: string): T {
  try {
    return key.codec.decode(raw);
  } catch (error) {
    throw new SyzygyStorageError(
      SyzygyErrorCode.decodingFailed,
      `Could not decode the value for "${key.identifier}"`,
      error as Error,
    );
  }
}
