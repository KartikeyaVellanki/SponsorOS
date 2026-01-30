import { RateLimiterRedis } from 'rate-limiter-flexible';
import { redis } from '../config/redis';

const limiter = new RateLimiterRedis({
  storeClient: redis,
  keyPrefix: 'sponsoros_rl',
  points: 120,
  duration: 60,
});

export const enforceRateLimit = async (key: string) => {
  try {
    await limiter.consume(key);
    return { allowed: true };
  } catch (error) {
    return { allowed: false };
  }
};
