import mongoose from 'mongoose';
import { env, useMemoryMongo } from './env';
import { logger } from './logger';

// Holds the dev-only in-memory Mongo instance so we can stop it on shutdown.
let memoryServer: { getUri: () => string; stop: () => Promise<boolean> } | null = null;

/**
 * MongoDB connection manager.
 *
 * Tuning for 100k+ users:
 *  - maxPoolSize keeps a bounded set of sockets per process; with N API replicas
 *    behind the LB this multiplies, so we keep it modest per instance.
 *  - We register process-level handlers so a dropped connection is observable.
 *  - Strict query mode prevents silently-ignored unknown fields.
 */
export async function connectDatabase(): Promise<void> {
  mongoose.set('strictQuery', true);

  mongoose.connection.on('connected', () => logger.info('MongoDB connected'));
  mongoose.connection.on('error', (err) => logger.error('MongoDB error', err));
  mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));

  let uri = env.MONGO_URI;

  // Dev fallback: spin up an ephemeral in-memory MongoDB (no install needed).
  if (useMemoryMongo) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const server = await MongoMemoryServer.create();
    memoryServer = server;
    uri = server.getUri();
    logger.warn('Using in-memory MongoDB (dev only — data is not persisted across restarts)');
  }

  await mongoose.connect(uri, {
    maxPoolSize: 20,
    minPoolSize: 2,
    serverSelectionTimeoutMS: 8000,
    socketTimeoutMS: 45000,
  });
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.connection.close();
  if (memoryServer) await memoryServer.stop();
  logger.info('MongoDB connection closed');
}
