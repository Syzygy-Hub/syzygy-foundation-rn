import type { StorageProvider } from '../../contracts/storage/StorageProvider';
import {
  decodeStorageValue,
  encodeStorageValue,
  type StorageKey,
} from '../../contracts/storage/StorageKey';

/** In-memory storage that keeps encoded strings, so key codecs are exercised. */
export class MockStorageProvider implements StorageProvider {
  private storage = new Map<string, string>();

  async get<T>(key: StorageKey<T>): Promise<T | undefined> {
    const raw = this.storage.get(key.identifier);
    return raw === undefined ? key.defaultValue : decodeStorageValue(key, raw);
  }

  async set<T>(value: T, key: StorageKey<T>): Promise<void> {
    this.storage.set(key.identifier, encodeStorageValue(key, value));
  }

  async remove<T>(key: StorageKey<T>): Promise<void> {
    this.storage.delete(key.identifier);
  }

  async clear(): Promise<void> {
    this.storage.clear();
  }

  /** Stores an encoded string directly, for example to simulate a corrupt value. */
  setRaw(identifier: string, raw: string): void {
    this.storage.set(identifier, raw);
  }

  /** The encoded strings by identifier. */
  inspect(): Record<string, string> {
    return Object.fromEntries(this.storage);
  }
}
