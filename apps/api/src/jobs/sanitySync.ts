import { syncSanityListings } from '../integrations/sanity';

export const startSanitySyncJob = () => {
  setInterval(async () => {
    try {
      await syncSanityListings();
    } catch (error) {
      console.error('Sanity sync failed', error);
    }
  }, 1000 * 60 * 30);
};
