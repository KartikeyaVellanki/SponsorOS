import mixpanel from 'mixpanel-browser';

const token = import.meta.env.VITE_MIXPANEL_TOKEN;

if (token) {
  mixpanel.init(token, { track_pageview: false, persistence: 'localStorage' });
}

export const trackEvent = (event: string, props?: Record<string, unknown>) => {
  if (!token) return;
  mixpanel.track(event, props || {});
};
