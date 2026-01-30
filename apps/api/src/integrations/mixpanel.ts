import Mixpanel from 'mixpanel';
import { env } from '../config/env';

const mixpanel = env.MIXPANEL_TOKEN ? Mixpanel.init(env.MIXPANEL_TOKEN) : null;

export const trackEvent = (
  distinctId: string,
  event: string,
  properties?: Record<string, unknown>,
) => {
  if (!mixpanel) return;
  mixpanel.track(event, { distinct_id: distinctId, ...properties });
};
