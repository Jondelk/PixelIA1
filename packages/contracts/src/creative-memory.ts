import { z } from 'zod';
import { boundedText, entityShape, LIMITS, objectIdSchema, revisionSchema, utcDateTimeSchema } from './common.js';
export const memoryKindSchema = z.enum(['preference', 'approved-decision', 'constraint']);
export const createCreativeMemoryRequestSchema = z.object({
  kind: memoryKindSchema, content: boundedText(LIMITS.memory),
  sourceMessageId: objectIdSchema.nullable().optional(), expectedRevision: revisionSchema,
}).strict();
export const creativeMemoryDtoSchema = z.object({
  ...entityShape, companyId: objectIdSchema, kind: memoryKindSchema, content: boundedText(LIMITS.memory),
  sourceMessageId: objectIdSchema.nullable(), onboardingRevision: revisionSchema, confirmedAt: utcDateTimeSchema,
}).strict();

export type MemoryKind = z.infer<typeof memoryKindSchema>;
export type CreateCreativeMemoryRequest = z.infer<typeof createCreativeMemoryRequestSchema>;
export type CreativeMemoryDTO = z.infer<typeof creativeMemoryDtoSchema>;
