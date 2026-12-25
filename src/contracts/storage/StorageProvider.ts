import type { StorageKey } from './StorageKey';

/**
 * Async storage contract. Every method may reject.
 *
 * Implementations persist the string produced by the key's codec; use
 * `encodeStorageValue` and `decodeStorageValue` so failures are reported alike.
 */
export interface StorageProvider {
  /**
   * Resolves to the stored value, else `key.defaultValue`, else `undefined`.
   * Rejects with code `decoding_failed` if the stored value cannot be decoded.
   */
  get<T>(key: StorageKey<T>): Promise<T | undefined>;
  /** Rejects with code `encoding_failed` if the value cannot be encoded. */
  set<T>(value: T, key: StorageKey<T>): Promise<void>;
  /** Removing a missing key succeeds. */
  remove<T>(key: StorageKey<T>): Promise<void>;
  clear(): Promise<void>;
}
