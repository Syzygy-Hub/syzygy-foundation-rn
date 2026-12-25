import type { AnalyticsEvent, AnalyticsProperties } from './AnalyticsEvent';

export interface AnalyticsProvider {
  track(event: AnalyticsEvent): void;
  identify(userId: string, traits: AnalyticsProperties): void;
  reset(): void;
}
