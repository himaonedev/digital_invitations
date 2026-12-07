import { createClient } from 'redis';
import { redisUrl } from '../config/env';

export const redis = createClient({ url: redisUrl });

redis.on('error', (err) => {
  console.error('Redis connection error:', err.message);
});
