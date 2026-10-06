import type { Express } from 'express';
import type { Server } from 'node:http';
import { ZodError } from 'zod';
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { loadEnvironment } from './config/env.js';
import { writeLog } from './lib/logger.js';

let server: Server | undefined;
let shuttingDown = false;
function listen(app: Express, port: number, host: string): Promise<Server> {
  return new Promise((resolve, reject) => {
    const candidate = app.listen(port, host);
    candidate.once('error', reject);
    candidate.once('listening', () => { candidate.off('error', reject); resolve(candidate); });
  });
}
async function shutdown(exitCode: number): Promise<void> {
  if (shuttingDown) return;
  shuttingDown = true;
  writeLog({ event: 'api_shutdown_started', severity: 'info' });
  const deadline = setTimeout(() => {
    server?.closeAllConnections();
    writeLog({ event: 'api_shutdown_timeout', severity: 'error' });
    process.exit(1);
  }, 10_000);
  deadline.unref();
  try {
    const activeServer = server;
    if (activeServer !== undefined) {
      await new Promise<void>((resolve, reject) => {
        activeServer.close((error) => { if (error !== undefined) reject(error); else resolve(); });
        activeServer.closeIdleConnections();
      });
    }
    await disconnectDatabase();
    clearTimeout(deadline);
    writeLog({ event: 'api_shutdown_complete', severity: 'info' });
    process.exit(exitCode);
  } catch {
    clearTimeout(deadline);
    writeLog({ event: 'api_shutdown_failed', severity: 'error' });
    process.exit(1);
  }
}
async function start(): Promise<void> {
  try {
    const environment = loadEnvironment();
    await connectDatabase(environment.MONGODB_URI);
    if (shuttingDown) return;
    server = await listen(createApp(environment), environment.PORT, environment.HOST);
    server.on('error', () => { writeLog({ event: 'api_server_error', severity: 'error' }); void shutdown(1); });
    writeLog({ event: 'api_started', severity: 'info' });
  } catch (error: unknown) {
    writeLog({ event: error instanceof ZodError ? 'environment_invalid' : 'api_start_failed', severity: 'error' });
    await shutdown(1);
  }
}
process.once('SIGINT', () => { void shutdown(0); });
process.once('SIGTERM', () => { void shutdown(0); });
process.once('unhandledRejection', () => { writeLog({ event: 'process_unhandled_rejection', severity: 'error' }); void shutdown(1); });
process.once('uncaughtException', () => { writeLog({ event: 'process_uncaught_exception', severity: 'error' }); void shutdown(1); });
void start();
