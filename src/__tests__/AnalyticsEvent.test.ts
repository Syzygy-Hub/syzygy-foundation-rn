import {
  analyticsEventsEqual,
  analyticsValuesEqual,
  createAnalyticsEvent,
  type AnalyticsEvent,
  type AnalyticsProperties,
} from '../contracts/analytics/AnalyticsEvent';
import { createSyzygyTimestamp } from '../primitives/time/SyzygyTimestamp';

const event = (properties: AnalyticsProperties): AnalyticsEvent => ({
  name: 'e',
  properties,
  timestamp: createSyzygyTimestamp(1),
});

const sample = (deep: number): AnalyticsProperties => ({
  s: 'x',
  n: 1.5,
  b: true,
  list: [1, { deep }],
  object: { inner: ['a'] },
});

describe('AnalyticsEvent equality', () => {
  it('analytics.equal-when-properties-deep-equal', () => {
    expect(analyticsEventsEqual(event(sample(2)), event(sample(2)))).toBe(true);
    expect(analyticsValuesEqual({ a: 1, b: 2 }, { b: 2, a: 1 })).toBe(true);
  });

  it('analytics.unequal-when-nested-value-differs', () => {
    expect(analyticsEventsEqual(event(sample(2)), event(sample(3)))).toBe(false);
  });

  it('distinguishes types, lengths, keys, names and timestamps', () => {
    expect(analyticsValuesEqual(1, '1')).toBe(false);
    expect(analyticsValuesEqual([1], [1, 2])).toBe(false);
    expect(analyticsValuesEqual([], {})).toBe(false);
    expect(analyticsValuesEqual({ a: 1 }, { b: 1 })).toBe(false);
    expect(analyticsEventsEqual(event({}), { ...event({}), name: 'other' })).toBe(false);
    const later = { ...event({}), timestamp: createSyzygyTimestamp(2) };
    expect(analyticsEventsEqual(event({}), later)).toBe(false);
  });

  it('createAnalyticsEvent defaults to empty properties', () => {
    expect(createAnalyticsEvent('e').properties).toEqual({});
  });
});
