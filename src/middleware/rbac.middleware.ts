import type { NextFunction, Response } from 'express';
import { ApiError } from '../utils/ApiError';
import type { AuthedRequest, UserRole } from '../types';

/**
 * Role-Based Access Control guard factory. Must run AFTER `authenticate`.
 * Usage: `router.get('/admin', authenticate, authorize(UserRole.ADMIN), handler)`.
 * Returning a configured middleware keeps route definitions declarative.
 */
export function authorize(...allowed: UserRole[]) {
  return (req: AuthedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) throw ApiError.unauthorized();
    if (!allowed.includes(req.user.role)) {
      throw ApiError.forbidden('You do not have permission to perform this action');
    }
    next();
  };
}
