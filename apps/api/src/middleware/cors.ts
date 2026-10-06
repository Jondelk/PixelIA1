import cors from 'cors';
import type { RequestHandler } from 'express';
import { AppError } from '../lib/app-error.js';
export function corsMiddleware(allowedOrigins: readonly string[]): RequestHandler {
  const middleware = cors({
    origin: (origin, callback) => {
      if (origin === undefined) callback(null, false);
      else if (allowedOrigins.includes(origin)) callback(null, true);
      else callback(new AppError(403, 'CORS_FORBIDDEN', 'Origen no permitido.'));
    },
    credentials: true, methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-CSRF-Token'], exposedHeaders: ['X-Request-Id'],
    optionsSuccessStatus: 204, maxAge: 600,
  });
  return (request, response, next) => { response.vary('Origin'); middleware(request, response, next); };
}
