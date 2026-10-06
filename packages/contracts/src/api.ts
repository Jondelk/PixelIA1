import { z } from 'zod';
import { boundedText, LIMITS, uuidSchema } from './common.js';
export const healthResponseSchema = z.object({ status: z.literal('ok'), service: z.literal('pixel-api') }).strict();
export const readyResponseSchema = z.object({ status: z.literal('ready'), service: z.literal('pixel-api'), database: z.literal('connected') }).strict();
export const apiErrorResponseSchema = z.object({
  error: z.object({
    code: boundedText(80).regex(/^[A-Z][A-Z0-9_]*$/), message: boundedText(500),
    requestId: uuidSchema, fields: z.record(z.array(boundedText(500)).max(12)).optional(),
  }).strict(),
}).strict();
export const paginationQuerySchema = z.object({
  cursor: boundedText(1_024).optional(), limit: z.coerce.number().int().min(1).max(LIMITS.pageSize).default(20),
}).strict();
export function apiDataSchema<T extends z.ZodTypeAny>(data: T) { return z.object({ data }).strict(); }
export function paginatedResponseSchema<T extends z.ZodTypeAny>(item: T) {
  return apiDataSchema(z.object({ items: z.array(item).max(LIMITS.pageSize), nextCursor: boundedText(1_024).nullable() }).strict());
}

export type HealthResponse = z.infer<typeof healthResponseSchema>;
export type ReadyResponse = z.infer<typeof readyResponseSchema>;
export type ApiErrorResponse = z.infer<typeof apiErrorResponseSchema>;
export type PaginationQuery = z.infer<typeof paginationQuerySchema>;
