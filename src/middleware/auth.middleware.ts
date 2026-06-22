import type { NextFunction, Response } from 'express';
import { tokenService } from '../services/token.service';
import { ApiError } from '../utils/ApiError';
import type { AuthedRequest } from '../types';

/**
 * Authentication guard. Extracts the Bearer access token, verifies it, and attaches
 * the decoded payload to `req.user`. Stateless — no DB hit on the hot path (the JWT
 * is self-contained), which is what lets the API scale horizontally.
 */
export function authenticate(req: AuthedRequest, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    throw ApiError.unauthorized('Missing or malformed Authorization header');
  }
  const token = header.slice('Bearer '.length).trim();
  req.user = tokenService.verifyAccessToken(token);
  next();
}
