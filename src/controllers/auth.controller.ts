import type { CookieOptions, Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiResponse } from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';
import { REFRESH_COOKIE_NAME } from '../utils/constants';
import { env, isProd } from '../config/env';
import type { AuthedRequest } from '../types';
import { userRepository } from '../repositories/user.repository';

/**
 * Auth controller — owns the HTTP/cookie concerns only. Business rules live in
 * authService. The refresh token is delivered as an HttpOnly, Secure, SameSite
 * cookie so it is inaccessible to JS (XSS-resistant); the access token is returned
 * in the JSON body for the SPA to hold in memory.
 */
const refreshCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProd, // HTTPS-only in prod
  sameSite: 'strict',
  domain: env.COOKIE_DOMAIN,
  path: '/api/v1/auth',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function setRefreshCookie(res: Response, token: string) {
  res.cookie(REFRESH_COOKIE_NAME, token, refreshCookieOptions);
}

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { user, tokens } = await authService.register(req.body);
  setRefreshCookie(res, tokens.refreshToken);
  res.status(201).json(
    new ApiResponse({ user, accessToken: tokens.accessToken }, 'Account created'),
  );
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { user, tokens } = await authService.login(req.body.email, req.body.password);
  setRefreshCookie(res, tokens.refreshToken);
  res.json(new ApiResponse({ user, accessToken: tokens.accessToken }, 'Logged in'));
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const token = req.cookies?.[REFRESH_COOKIE_NAME];
  if (!token) throw ApiError.unauthorized('No refresh token');
  const { user, tokens } = await authService.refresh(token);
  setRefreshCookie(res, tokens.refreshToken);
  res.json(new ApiResponse({ user, accessToken: tokens.accessToken }, 'Token refreshed'));
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  await authService.logout(req.cookies?.[REFRESH_COOKIE_NAME]);
  res.clearCookie(REFRESH_COOKIE_NAME, { ...refreshCookieOptions, maxAge: undefined });
  res.json(new ApiResponse(null, 'Logged out'));
});

/** Current authenticated user profile (from DB, not the token, so it's always fresh). */
export const me = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const user = await userRepository.findById(req.user!.sub);
  if (!user) throw ApiError.unauthorized();
  res.json(new ApiResponse({ user }));
});
