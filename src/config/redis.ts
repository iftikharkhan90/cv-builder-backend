import Redis from 'ioredis';
import { env, useMemoryRedis } from './env';
import { logger } from './logger';

/**
 * Single shared ioredis client. Used for:
 *  - distributed rate limiting (rate-limit-redis),
 *  - refresh-token rotation/denylist (so logout is enforceable across replicas),
 *  - read caching of hot, expensive resources (templates, ATS results).
 *
 * lazyConnect=false so connection errors surface at boot. Reconnection is automatic.
 */
// Dev fallback: an in-process Redis mock (drop-in API) so no Redis install is needed.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const RedisImpl: typeof Redis = useMemoryRedis ? require('ioredis-mock') : Redis;

export const redis = useMemoryRedis
  ? new RedisImpl()
  : new RedisImpl(env.REDIS_URL, { maxRetriesPerRequest: 3, enableReadyCheck: true });

if (useMemoryRedis) {
  logger.warn('Using in-memory Redis mock (dev only)');
} else {
  redis.on('connect', () => logger.info('Redis connected'));
  redis.on('error', (err) => logger.error('Redis error', err));
}

export async function disconnectRedis(): Promise<void> {
  await redis.quit();
  logger.info('Redis connection closed');
}
