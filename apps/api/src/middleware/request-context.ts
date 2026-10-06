import type { RequestHandler, Response } from 'express';
import { randomUUID } from 'node:crypto';
import type { Logger, LogSeverity } from '../lib/logger.js';
import { writeLog } from '../lib/logger.js';

export function getRequestId(response: Response): string {
  const value: unknown = response.locals['requestId'];
  return typeof value === 'string' ? value : randomUUID();
}
export function requestContext(logger: Logger = writeLog): RequestHandler {
  return (request, response, next) => {
    const requestId = randomUUID();
    const startedAt = process.hrtime.bigint();
    let logged = false;
    response.locals['requestId'] = requestId;
    response.setHeader('X-Request-Id', requestId);
    const logRequest = (): void => {
      if (logged) return;
      logged = true;
      const status = response.statusCode;
      const severity: LogSeverity = status >= 500 ? 'error' : status >= 400 ? 'warn' : 'info';
      logger({ event: 'http_request', severity, requestId, method: request.method, pathname: request.path,
        status, durationMs: Math.round(Number(process.hrtime.bigint() - startedAt) / 1_000_000 * 100) / 100 });
    };
    response.once('finish', logRequest);
    response.once('close', logRequest);
    next();
  };
}
