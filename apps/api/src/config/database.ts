import mongoose from 'mongoose';
import { AppError } from '../lib/app-error.js';
import { writeLog } from '../lib/logger.js';

export async function connectDatabase(uri: string): Promise<void> {
  mongoose.set('bufferCommands', false);
  mongoose.connection.on('error', () => { writeLog({ event: 'database_connection_error', severity: 'error' }); });
  mongoose.connection.on('disconnected', () => { writeLog({ event: 'database_disconnected', severity: 'warn' }); });
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5_000, connectTimeoutMS: 5_000, socketTimeoutMS: 10_000, maxPoolSize: 10 });
    writeLog({ event: 'database_connected', severity: 'info' });
  } catch {
    writeLog({ event: 'database_connection_failed', severity: 'error' });
    throw new AppError(503, 'DATABASE_CONNECTION_FAILED', 'No fue posible conectar con MongoDB.');
  }
}
export async function disconnectDatabase(): Promise<void> { await mongoose.disconnect(); }
