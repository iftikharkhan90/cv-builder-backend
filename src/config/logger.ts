import winston from 'winston';
import { env, isProd } from './env';

/**
 * Centralized structured logger. In production we emit JSON (machine-parseable for
 * log aggregators like Datadog/ELK); in dev we use a human-friendly colorized format.
 * Every layer logs through this — never `console.log`.
 */
const { combine, timestamp, printf, colorize, json, errors } = winston.format;

const devFormat = combine(
  colorize(),
  timestamp({ format: 'HH:mm:ss' }),
  errors({ stack: true }),
  printf(({ level, message, timestamp: ts, stack }) => `${ts} ${level}: ${stack || message}`),
);

const prodFormat = combine(timestamp(), errors({ stack: true }), json());

export const logger = winston.createLogger({
  level: isProd ? 'info' : 'debug',
  format: isProd ? prodFormat : devFormat,
  defaultMeta: { service: 'resumai-api', env: env.NODE_ENV },
  transports: [new winston.transports.Console()],
});

/** Express morgan-style stream adapter, if morgan is added later. */
export const httpLogStream = {
  write: (message: string) => logger.http?.(message.trim()) ?? logger.info(message.trim()),
};
