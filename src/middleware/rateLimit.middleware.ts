import rateLimit, { type Store } from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import { redis } from '../config/redis';
import { useMemoryRedis } from '../config/env';

/**
 * Distributed rate limiting backed by Redis so limits are enforced ACROSS all API
 * replicas (an in-memory limiter would reset per-process and be trivially bypassed
 * by a load balancer). Two tiers: a strict auth limiter to blunt credential stuffing,
 * and a general API limiter.
 */
// In dev (mocked Redis) we use express-rate-limit's built-in in-memory store, since the
// Redis store relies on Lua scripts the mock doesn't execute. Prod uses the shared store.
const store = (): Store | undefined =>
  useMemoryRedis
    ? undefined
    : new RedisStore({
        // ioredis call signature adapter expected by rate-limit-redis.
        sendCommand: (command: string, ...args: string[]) =>
          redis.call(command, ...args) as Promise<never>,
      });

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120, // per IP per minute
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  store: store(),
  message: { success: false, message: 'Too many requests, slow down.' },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10, // login/register attempts per IP per 15 min
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  store: store(),
  message: { success: false, message: 'Too many auth attempts. Try again later.' },
});

/** AI endpoints are expensive; throttle harder per IP. */
export const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  store: store(),
  message: { success: false, message: 'AI rate limit reached. Please wait.' },
});
