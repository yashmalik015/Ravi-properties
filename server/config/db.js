import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

// Global cache survives across warm serverless invocations on Vercel
const cached =
  globalThis.__rpMongooseCache ||
  (globalThis.__rpMongooseCache = { conn: null, promise: null });

export const getDatabaseState = () => {
  switch (mongoose.connection.readyState) {
    case 1:
      return 'connected';
    case 2:
      return 'connecting';
    case 3:
      return 'disconnecting';
    default:
      return 'disconnected';
  }
};

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1 && cached.conn) {
    return cached.conn;
  }

  if (!env.mongoUri) {
    throw new Error('MONGODB_URI is not configured in server environment variables.');
  }

  mongoose.set('strictQuery', true);
  mongoose.set('bufferCommands', false);

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(env.mongoUri, {
        serverSelectionTimeoutMS: 8000,
        socketTimeoutMS: 20000,
        maxPoolSize: 10,
      })
      .then((m) => {
        logger.info('MongoDB connected');
        return m;
      })
      .catch((err) => {
        cached.promise = null;
        cached.conn = null;
        logger.error('MongoDB connection failed:', err.message);
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
};
