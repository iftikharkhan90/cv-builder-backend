import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

/**
 * Fail-fast env validation.
 *
 * Architectural decision: we parse + validate environment variables ONCE at boot
 * and export a typed, frozen config object. The rest of the codebase never reads
 * `process.env` directly — it imports `env`. This gives us:
 *   - a single source of truth,
 *   - compile-time types for config,
 *   - a crash-on-misconfiguration guarantee (better than failing at runtime under load).
 */
const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(5000),

  // Optional in development: when empty we fall back to in-memory MongoDB/Redis so the
  // backend runs with zero local setup. In production these MUST be real (see refine).
  MONGO_URI: z.string().optional(),
  REDIS_URL: z.string().optional(),

  JWT_ACCESS_SECRET: z.string().min(16, 'JWT_ACCESS_SECRET too short'),
  JWT_REFRESH_SECRET: z.string().min(16, 'JWT_REFRESH_SECRET too short'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  COOKIE_DOMAIN: z.string().default('localhost'),

  CLIENT_URL: z.string().default('http://localhost'),

  AI_PROVIDER: z.enum(['claude', 'openai']).default('claude'),
  ANTHROPIC_API_KEY: z.string().optional(),
  ANTHROPIC_MODEL: z.string().default('claude-opus-4-8'),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default('gpt-4o'),

  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
}).superRefine((val, ctx) => {
  // Real datastores are mandatory in production — never silently use in-memory there.
  if (val.NODE_ENV === 'production') {
    if (!val.MONGO_URI) ctx.addIssue({ code: 'custom', path: ['MONGO_URI'], message: 'MONGO_URI is required in production' });
    if (!val.REDIS_URL) ctx.addIssue({ code: 'custom', path: ['REDIS_URL'], message: 'REDIS_URL is required in production' });
  }
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  // eslint-disable-next-line no-console
  console.error('❌ Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

// `memory` sentinel = use the in-memory dev fallbacks in database.ts / redis.ts.
export const env = Object.freeze({
  ...parsed.data,
  MONGO_URI: parsed.data.MONGO_URI || 'memory',
  REDIS_URL: parsed.data.REDIS_URL || 'memory',
});
export const isProd = env.NODE_ENV === 'production';
export const useMemoryMongo = env.MONGO_URI === 'memory';
export const useMemoryRedis = env.REDIS_URL === 'memory';
