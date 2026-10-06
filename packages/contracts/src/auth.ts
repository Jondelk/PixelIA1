import { z } from 'zod';
import { boundedText, entityShape, LIMITS } from './common.js';
export const emailSchema = z.string().trim().toLowerCase().email().max(LIMITS.email);
export const passwordSchema = z.string().min(12).max(128);
export const registerRequestSchema = z.object({ email: emailSchema, displayName: boundedText(100), password: passwordSchema }).strict();
export const loginRequestSchema = z.object({ email: emailSchema, password: passwordSchema }).strict();
export const publicUserSchema = z.object({ ...entityShape, email: emailSchema, displayName: boundedText(100) }).strict();
export const csrfResponseSchema = z.object({ token: boundedText(256) }).strict();

export type RegisterRequest = z.infer<typeof registerRequestSchema>;
export type LoginRequest = z.infer<typeof loginRequestSchema>;
export type PublicUser = z.infer<typeof publicUserSchema>;
export type CsrfResponse = z.infer<typeof csrfResponseSchema>;
