import { userRepository } from '../repositories/user.repository';
import { subscriptionRepository } from '../repositories/subscription.repository';
import { tokenService } from './token.service';
import { ApiError } from '../utils/ApiError';
import { SubscriptionPlan, SubscriptionStatus, UserRole } from '../types';
import { PLAN_LIMITS } from '../utils/constants';
import type { IUser } from '../models/user.model';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResult {
  user: IUser;
  tokens: AuthTokens;
}

/**
 * Auth service — owns the registration/login/refresh/logout business rules.
 * Controllers handle cookies/HTTP; this layer is transport-agnostic.
 */
class AuthService {
  async register(input: { name: string; email: string; password: string }): Promise<AuthResult> {
    const exists = await userRepository.exists({ email: input.email.toLowerCase() });
    if (exists) throw ApiError.conflict('An account with this email already exists');

    const user = await userRepository.create({
      name: input.name,
      email: input.email,
      password: input.password, // hashed by the model pre-save hook
      role: UserRole.USER,
      subscription: SubscriptionPlan.FREE,
      aiCredits: PLAN_LIMITS[SubscriptionPlan.FREE].credits,
    });

    // Provision a default subscription record (keeps billing state consistent from day 1).
    await subscriptionRepository.upsertForUser(user.id, {
      plan: SubscriptionPlan.FREE,
      status: SubscriptionStatus.ACTIVE,
      credits: PLAN_LIMITS[SubscriptionPlan.FREE].credits,
    });

    return { user, tokens: await this.issueTokens(user) };
  }

  async login(email: string, password: string): Promise<AuthResult> {
    const user = await userRepository.findByEmailWithPassword(email);
    // Same error for unknown email vs wrong password — avoids account enumeration.
    if (!user || !(await user.comparePassword(password))) {
      throw ApiError.unauthorized('Invalid email or password');
    }
    return { user, tokens: await this.issueTokens(user) };
  }

  /** Refresh-token rotation: verify, rotate jti, mint a new access token. */
  async refresh(refreshToken: string): Promise<AuthResult> {
    const decoded = await tokenService.verifyRefreshToken(refreshToken);
    const user = await userRepository.findById(decoded.sub);
    if (!user) throw ApiError.unauthorized('User no longer exists');

    const newRefresh = await tokenService.rotateRefreshToken(decoded.sub, decoded.jti);
    const accessToken = tokenService.signAccessToken(
      tokenService.buildAccessPayload(user.id, user.role, user.email),
    );
    return { user, tokens: { accessToken, refreshToken: newRefresh } };
  }

  async logout(refreshToken?: string): Promise<void> {
    if (!refreshToken) return;
    try {
      const decoded = await tokenService.verifyRefreshToken(refreshToken);
      await tokenService.revoke(decoded.sub, decoded.jti);
    } catch {
      // Already invalid/expired — nothing to revoke.
    }
  }

  private async issueTokens(user: IUser): Promise<AuthTokens> {
    const accessToken = tokenService.signAccessToken(
      tokenService.buildAccessPayload(user.id, user.role, user.email),
    );
    const refreshToken = await tokenService.issueRefreshToken(user.id);
    return { accessToken, refreshToken };
  }
}

export const authService = new AuthService();
