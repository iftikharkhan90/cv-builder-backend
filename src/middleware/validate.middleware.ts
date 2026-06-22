import type { NextFunction, Request, Response } from 'express';
import { ZodError, type ZodSchema } from 'zod';
import { ApiError } from '../utils/ApiError';

/**
 * Schema-driven request validation + sanitization. We validate body/query/params
 * against a Zod schema and REPLACE the request values with the parsed (typed,
 * coerced, stripped) output — so controllers receive clean, trusted data and
 * unknown fields never reach the service layer (mass-assignment protection).
 */
interface Schemas {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

export function validate(schemas: Schemas) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schemas.body) req.body = schemas.body.parse(req.body);
      if (schemas.query) Object.assign(req.query, schemas.query.parse(req.query));
      if (schemas.params) Object.assign(req.params, schemas.params.parse(req.params));
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        throw ApiError.badRequest('Validation failed', err.flatten().fieldErrors);
      }
      throw err;
    }
  };
}
