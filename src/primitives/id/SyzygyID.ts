import { generateUUID } from './uuid';

let customGenerator: (() => string) | undefined;

export class SyzygyID<T> {
  readonly rawValue: string;

  constructor(rawValue: string) {
    this.rawValue = rawValue;
  }

  /**
   * Returns a new ID. The built-in generator returns a lowercase UUID v4 from
   * `crypto.randomUUID`, else `crypto.getRandomValues`, else `Math.random`.
   *
   * The `Math.random` fallback is **not cryptographically secure**. React Native
   * has no global `crypto` by default, so do not use generated IDs as secrets
   * unless you polyfill `crypto.getRandomValues` or inject a secure generator
   * with {@link SyzygyID.setGenerator}.
   */
  static generate<T>(): SyzygyID<T> {
    return new SyzygyID<T>(customGenerator ? customGenerator() : generateUUID());
  }

  /**
   * Replaces the generator used by {@link SyzygyID.generate}. Its output is used
   * as is. Pass `undefined` to restore the built-in generator.
   */
  static setGenerator(generator: (() => string) | undefined): void {
    customGenerator = generator;
  }

  equals(other: SyzygyID<T>): boolean {
    return this.rawValue === other.rawValue;
  }

  compareTo(other: SyzygyID<T>): number {
    return this.rawValue < other.rawValue ? -1 : this.rawValue > other.rawValue ? 1 : 0;
  }

  toString(): string {
    return this.rawValue;
  }

  toJSON(): string {
    return this.rawValue;
  }
}
