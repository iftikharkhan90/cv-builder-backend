import crypto from 'node:crypto';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { redis } from '../config/redis';
import { ApiError } from '../utils/ApiError';
import type { AccessTokenPayload, RefreshTokenPayload, UserRole } from '../types';

/**
 * Token service — the single place that mints/verifies JWTs.
 *
 * Security model:
 *  - ACCESS token: short-lived (15m), carries role+email, sent in the Authorization
 *    header by the SPA and kept in memory only.
 *  - REFRESH token: long-lived (7d), random `jti`, delivered via HttpOnly+Secure cookie.
 *    Each issued jti is recorded in Redis ("allowlist"); refresh rotates it (old jti
 *    deleted, new one stored). This makes logout and theft-detection enforceable across
 *    a stateless, horizontally-scaled API.
 */
class TokenService {
  private readonly accessSecret = env.JWT_ACCESS_SECRET;
  private readonly refreshSecret = env.JWT_REFRESH_SECRET;

  signAccessToken(payload: AccessTokenPayload): string {
    return jwt.sign(payload, this.accessSecret, {
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    } as SignOptions);
  }

  verifyAccessToken(token: string): AccessTokenPayload {
    try {
      return jwt.verify(token, this.accessSecret) as AccessTokenPayload;
    } catch {
      throw ApiError.unauthorized('Invalid or expired access token');
    }
  }

  /** Issues a refresh token and records its jti in Redis with a matching TTL. */
  async issueRefreshToken(userId: string): Promise<string> {
    const jti = crypto.randomUUID();
    const token = jwt.sign({ sub: userId, jti } satisfies RefreshTokenPayload, this.refreshSecret, {
      expiresIn: env.JWT_REFRESH_EXPIRES_IN,
    } as SignOptions);
    await redis.set(this.key(userId, jti), '1', 'EX', this.refreshTtlSeconds());
    return token;
  }

  /** Verifies a refresh token AND that its jti is still active (not rotated/revoked). */
  async verifyRefreshToken(token: string): Promise<RefreshTokenPayload> {
    let decoded: RefreshTokenPayload;
    try {
      decoded = jwt.verify(token, this.refreshSecret) as RefreshTokenPayload;
    } catch {
      throw ApiError.unauthorized('Invalid or expired refresh token');
    }
    const active = await redis.get(this.key(decoded.sub, decoded.jti));
    if (!active) throw ApiError.unauthorized('Refresh token has been revoked');
    return decoded;
  }

  /** Rotation: invalidate the presented jti and mint a fresh refresh token. */
  async rotateRefreshToken(userId: string, oldJti: string): Promise<string> {
    await redis.del(this.key(userId, oldJti));
    return this.issueRefreshToken(userId);
  }

  async revoke(userId: string, jti: string): Promise<void> {
    await redis.del(this.key(userId, jti));
  }

  /** "Logout everywhere": drop all refresh tokens for a user. */
  async revokeAll(userId: string): Promise<void> {
    const keys = await redis.keys(this.key(userId, '*'));
    if (keys.length) await redis.del(...keys);
  }

  buildAccessPayload(userId: string, role: UserRole, email: string): AccessTokenPayload {
    return { sub: userId, role, email };
  }

  private key(userId: string, jti: string) {
    return `refresh:${userId}:${jti}`;
  }

  private refreshTtlSeconds(): number {
    // Parse a "7d"/"15m"/"3600" style duration into seconds for the Redis TTL.
    const v = env.JWT_REFRESH_EXPIRES_IN;
    const m = /^(\d+)([smhd])?$/.exec(v.trim());
    if (!m) return 7 * 24 * 3600;
    const n = Number(m[1]);
    const unit = m[2] ?? 's';
    const mult = unit === 'd' ? 86400 : unit === 'h' ? 3600 : unit === 'm' ? 60 : 1;
    return n * mult;
  }
}

export const tokenService = new TokenService();
