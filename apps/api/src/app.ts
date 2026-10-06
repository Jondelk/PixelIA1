import { healthResponseSchema, readyResponseSchema } from '@pixel/contracts';
import express, { type Express } from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import type { ApiEnvironment } from './config/env.js';
import { AppError } from './lib/app-error.js';
import type { Logger } from './lib/logger.js';
import { writeLog } from './lib/logger.js';
import { corsMiddleware } from './middleware/cors.js';
import { errorHandler } from './middleware/error-handler.js';
import { requestContext } from './middleware/request-context.js';
import { authRouter } from './modules/auth/router.js';
import { companiesRouter } from './modules/companies/router.js';
import { brandDNARouter } from './modules/brand-dna/router.js';
import { avatarsRouter } from './modules/avatars/router.js';
import { conversationsRouter } from './modules/conversations/router.js';
import { creativeMemoryRouter } from './modules/creative-memory/router.js';

export type AppOptions = { readiness?: () => boolean; logger?: Logger };
export function createApp(config: Pick<ApiEnvironment, 'WEB_ORIGIN'>, options: AppOptions = {}): Express {
  const { readiness = () => mongoose.connection.readyState === 1, logger = writeLog } = options;
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', false);
  app.use(requestContext(logger));
  app.use(helmet());
  app.use(corsMiddleware(config.WEB_ORIGIN));
  app.use(express.json({ limit: '128kb' }));
  app.get('/api/health', (_request, response) => {
    response.json(healthResponseSchema.parse({ status: 'ok', service: 'pixel-api' }));
  });
  app.get('/api/ready', (_request, response) => {
    if (!readiness()) throw new AppError(503, 'DATABASE_NOT_READY', 'La base de datos todavía no está disponible.');
    response.json(readyResponseSchema.parse({ status: 'ready', service: 'pixel-api', database: 'connected' }));
  });
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/companies', companiesRouter);
  app.use('/api/v1/brand-dna', brandDNARouter);
  app.use('/api/v1/avatars', avatarsRouter);
  app.use('/api/v1/conversations', conversationsRouter);
  app.use('/api/v1/creative-memory', creativeMemoryRouter);
  app.use((_request, _response, next) => { next(new AppError(404, 'NOT_FOUND', 'Ruta no encontrada.')); });
  app.use(errorHandler);
  return app;
}
