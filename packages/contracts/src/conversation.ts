import { z } from 'zod';
import { boundedText, entityShape, objectIdSchema, revisionSchema } from './common.js';
export const createConversationRequestSchema = z.object({ title: boundedText(120).optional() }).strict();
export const conversationDtoSchema = z.object({
  ...entityShape, companyId: objectIdSchema, title: boundedText(120),
  brandDNAId: objectIdSchema, avatarProfileId: objectIdSchema, onboardingRevision: revisionSchema.positive(),
}).strict();

export type CreateConversationRequest = z.infer<typeof createConversationRequestSchema>;
export type ConversationDTO = z.infer<typeof conversationDtoSchema>;
