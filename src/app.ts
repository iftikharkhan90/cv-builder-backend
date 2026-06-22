import express, { type Application } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import { apiLimiter } from './middleware/rateLimit.middleware';
import { errorHandler } from './middleware/error.middleware';
import { notFound } from './middleware/notFound.middleware';
import apiRouter from './routes';

/**
 * Express app composition (kept separate from server bootstrap so it can be imported
 * directly in integration tests without binding a port).
 *
 * Middleware order is deliberate:
 *   security headers → CORS → body/cookie parsing → compression → rate limit → routes → 404 → error.
 */
export function createApp(): Application {
  const app = express();

  // Trust the reverse proxy (Nginx) so req.ip / secure cookies behave behind the LB.
  app.set('trust proxy', 1);

  // Hardened HTTP headers (CSP, HSTS, etc.).
  app.use(helmet());

  // CORS: credentials enabled so the refresh-token cookie flows; origin is allow-listed.
  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true,
    }),
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(compression());

  // Global throttle (auth/AI routes layer stricter limiters on top).
  app.use('/api', apiLimiter);

  app.use('/api/v1', apiRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
