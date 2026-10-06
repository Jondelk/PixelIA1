import { apiErrorResponseSchema } from '@pixel/contracts';
import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../lib/app-error.js';
import { getRequestId } from './request-context.js';

function parsingErrorType(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null || !('type' in error)) return undefined;
  const type: unknown = error.type;
  return typeof type === 'string' ? type : undefined;
}
function validationFields(error: ZodError): Record<string, string[]> {
  const fields: Record<string, string[]> = Object.create(null);
  for (const issue of error.issues) {
    const field = issue.path.length > 0 ? issue.path.map(String).join('.') : '_root';
    const message = issue.code === 'invalid_type' ? 'Tipo de dato inválido.'
      : issue.code === 'too_small' ? 'Valor demasiado corto o pequeño.'
      : issue.code === 'too_big' ? 'Valor demasiado largo o grande.' : 'Valor inválido.';
    fields[field] = [...(fields[field] ?? []), message].slice(0, 12);
  }
  return fields;
}
function publicError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (error instanceof ZodError) return new AppError(400, 'VALIDATION_ERROR', 'Revisa los datos enviados.', validationFields(error));
  const type = parsingErrorType(error);
  if (type === 'entity.parse.failed') return new AppError(400, 'INVALID_JSON', 'El cuerpo de la petición debe ser JSON válido.');
  if (type === 'entity.too.large') return new AppError(413, 'PAYLOAD_TOO_LARGE', 'El cuerpo de la petición supera el límite permitido.');
  if (type === 'encoding.unsupported' || type === 'charset.unsupported') return new AppError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Codificación no compatible.');
  return new AppError(500, 'INTERNAL_ERROR', 'Ocurrió un error interno.');
}
export const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
  if (response.headersSent) { response.destroy(); return; }
  const safe = publicError(error);
  const payload = apiErrorResponseSchema.parse({ error: {
    code: safe.code, message: safe.message, requestId: getRequestId(response),
    ...(safe.fields !== undefined ? { fields: safe.fields } : {}),
  } });
  response.status(safe.statusCode).json(payload);
};
