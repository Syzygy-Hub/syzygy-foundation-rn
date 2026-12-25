import { SyzygyTimestamp, type SyzygyTimestamp as SyzygyTimestampType } from '../../primitives/time/SyzygyTimestamp';
import { deepEqual } from '../../internal/deepEqual';

/**
 * A value for event properties and identify traits: string, number (integer or
 * decimal), boolean, list or object. `null` and `undefined` are not values.
 *
 * Contrast with LogEntry.metadata which uses Record<string, string>.
 */
export type AnalyticsValue =
  | string
  | number
  | boolean
  | readonly AnalyticsValue[]
  | { readonly [key: string]: AnalyticsValue };

/** Named values, used for both event properties and identify traits. */
export type AnalyticsProperties = { readonly [key: string]: AnalyticsValue };

export interface AnalyticsEvent {
  readonly name: string;
  readonly properties: AnalyticsProperties;
  readonly timestamp: SyzygyTimestampType;
}

export function createAnalyticsEvent(
  name: string,
  properties: AnalyticsProperties = {},
): AnalyticsEvent {
  return { name, properties, timestamp: SyzygyTimestamp.now() };
}

/** Deep equality of two analytics values. Object key order does not matter. */
export function analyticsValuesEqual(a: AnalyticsValue, b: AnalyticsValue): boolean {
  return deepEqual(a, b);
}

/** Deep equality of name, properties and timestamp. */
export function analyticsEventsEqual(a: AnalyticsEvent, b: AnalyticsEvent): boolean {
  return (
    a.name === b.name &&
    a.timestamp.millisecondsSinceEpoch === b.timestamp.millisecondsSinceEpoch &&
    deepEqual(a.properties, b.properties)
  );
}
