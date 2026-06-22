import type { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';
import { logger } from '../config/logger';
import { isProd } from '../config/env';

/**
 * Global error handler — the single exit point for all errors. Operational ApiErrors
 * pass their status/message through; unexpected errors are logged with stack and
 * reported as a generic 500 (never leak internals to clients in production).
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.details ? { errors: err.details } : {}),
    });
    return;
  }

  // Mongoose duplicate key → 409 with a friendly message.
  if (typeof err === 'object' && err && (err as { code?: number }).code === 11000) {
    res.status(409).json({ success: false, message: 'Duplicate value violates a unique constraint' });
    return;
  }

  logger.error('Unhandled error', { path: req.path, err });
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    ...(isProd ? {} : { detail: (err as Error)?.message }),
  });
}
