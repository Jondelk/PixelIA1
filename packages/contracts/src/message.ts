import { z } from 'zod';
import { boundedText, entityShape, LIMITS, objectIdSchema, revisionSchema, utcDateTimeSchema, uuidSchema } from './common.js';
export const sendMessageRequestSchema = z.object({ content: boundedText(LIMITS.userMessage), clientRequestId: uuidSchema }).strict();
export const messageDtoSchema = z.object({
  ...entityShape, companyId: objectIdSchema, conversationId: objectIdSchema,
  role: z.enum(['user', 'assistant']), content: boundedText(LIMITS.assistantMessage),
  status: z.enum(['pending', 'completed', 'failed']), clientRequestId: uuidSchema,
  replyToMessageId: objectIdSchema.nullable(), brandDNAId: objectIdSchema, avatarProfileId: objectIdSchema,
  onboardingRevision: revisionSchema.positive(), completedAt: utcDateTimeSchema.nullable(),
}).strict().superRefine((message, context) => {
  if (message.role === 'user' && message.content.length > LIMITS.userMessage) context.addIssue({ code: z.ZodIssueCode.custom, path: ['content'], message: 'User message exceeds the text limit' });
  if (message.role === 'user' && message.replyToMessageId !== null) context.addIssue({ code: z.ZodIssueCode.custom, path: ['replyToMessageId'], message: 'User messages cannot be assistant replies' });
  if (message.role === 'assistant' && (message.status !== 'completed' || message.replyToMessageId === null)) context.addIssue({ code: z.ZodIssueCode.custom, path: ['status'], message: 'Public assistant messages must be completed replies' });
  if ((message.status === 'completed') !== (message.completedAt !== null)) context.addIssue({ code: z.ZodIssueCode.custom, path: ['completedAt'], message: 'Completion timestamp must match message status' });
});

export type SendMessageRequest = z.infer<typeof sendMessageRequestSchema>;
export type MessageDTO = z.infer<typeof messageDtoSchema>;
