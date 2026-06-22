import { redis } from '../config/redis';
import { logger } from '../config/logger';

/**
 * Thin JSON cache over Redis. Wrapping it in a service means call sites stay clean
 * and a cache outage degrades gracefully (we log and fall through to the DB) rather
 * than taking the API down — important at scale where Redis is a shared dependency.
 */
class CacheService {
  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = await redis.get(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch (err) {
      logger.warn('Cache get failed', { key, err });
      return null;
    }
  }

  async set(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    try {
      await redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    } catch (err) {
      logger.warn('Cache set failed', { key, err });
    }
  }

  async del(key: string): Promise<void> {
    try {
      await redis.del(key);
    } catch (err) {
      logger.warn('Cache del failed', { key, err });
    }
  }

  /** Cache-aside helper: return cached value or compute, store, and return it. */
  async remember<T>(key: string, ttlSeconds: number, producer: () => Promise<T>): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) return cached;
    const value = await producer();
    await this.set(key, value, ttlSeconds);
    return value;
  }
}

export const cacheService = new CacheService();
