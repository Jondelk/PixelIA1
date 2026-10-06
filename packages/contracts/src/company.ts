import { z } from 'zod';
import { boundedText, entityShape, hexColorSchema, LIMITS, objectIdSchema, revisionSchema, textLength } from './common.js';
const textList = z.array(boundedText(LIMITS.onboardingItem)).max(LIMITS.onboardingItems);
const optionalText = boundedText(LIMITS.onboardingField).nullable().default(null);
const onboardingObjectSchema = z.object({
  brandName: boundedText(LIMITS.companyName), industry: boundedText(LIMITS.onboardingField),
  description: boundedText(LIMITS.onboardingField), offerings: textList.min(1),
  audience: boundedText(LIMITS.onboardingField), values: textList.min(1), differentiators: textList.min(1),
  countryContext: optionalText, purpose: optionalText, desiredPersonality: textList.default([]),
  communicationTone: optionalText, vocabularyToAvoid: textList.default([]), visualReferences: textList.default([]),
  colors: z.array(hexColorSchema).max(LIMITS.onboardingColors).default([]),
  visualRestrictions: textList.default([]), creativeGoals: textList.default([]),
  positiveExamples: textList.default([]), negativeExamples: textList.default([]),
}).strict();
export const onboardingFieldSchema = onboardingObjectSchema.keyof();
export const brandOnboardingSchema = onboardingObjectSchema.superRefine((data, context) => {
  if (textLength(data) > LIMITS.onboardingTotal) context.addIssue({ code: z.ZodIssueCode.custom, message: 'Onboarding exceeds the total text limit' });
});
export const analysisStatusSchema = z.enum(['draft', 'analyzing', 'ready', 'failed']);
export const analysisErrorCodeSchema = z.enum(['AI_INVALID_OUTPUT', 'AI_UNAVAILABLE', 'AI_TIMEOUT', 'AI_NOT_CONFIGURED', 'INTERNAL_ERROR']);
export const createCompanyRequestSchema = z.object({ name: boundedText(LIMITS.companyName) }).strict();
export const saveOnboardingRequestSchema = z.object({ onboarding: brandOnboardingSchema, expectedRevision: revisionSchema }).strict();
export const analysisRequestSchema = z.object({ expectedRevision: revisionSchema }).strict();
export const companySummarySchema = z.object({
  ...entityShape, name: boundedText(LIMITS.companyName), onboardingRevision: revisionSchema, analysisStatus: analysisStatusSchema,
}).strict();
export const companyDetailSchema = companySummarySchema.extend({
  onboarding: brandOnboardingSchema.nullable(), errorCode: analysisErrorCodeSchema.nullable(),
  activeBrandDNAId: objectIdSchema.nullable(), activeAvatarProfileId: objectIdSchema.nullable(),
}).strict().superRefine((company, context) => {
  if ((company.activeBrandDNAId === null) !== (company.activeAvatarProfileId === null)) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['activeAvatarProfileId'], message: 'Active profiles must be a pair' });
  }
  if (company.analysisStatus === 'ready' && (company.activeBrandDNAId === null || company.activeAvatarProfileId === null || company.onboarding === null || company.onboardingRevision === 0)) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['analysisStatus'], message: 'Ready requires onboarding and both active profiles' });
  }
});
export const analysisStateSchema = z.object({ status: analysisStatusSchema, onboardingRevision: revisionSchema, errorCode: analysisErrorCodeSchema.nullable() }).strict();

export type BrandOnboarding = z.infer<typeof brandOnboardingSchema>;
export type OnboardingField = z.infer<typeof onboardingFieldSchema>;
export type AnalysisStatus = z.infer<typeof analysisStatusSchema>;
export type CreateCompanyRequest = z.infer<typeof createCompanyRequestSchema>;
export type SaveOnboardingRequest = z.infer<typeof saveOnboardingRequestSchema>;
export type AnalysisRequest = z.infer<typeof analysisRequestSchema>;
export type CompanySummary = z.infer<typeof companySummarySchema>;
export type CompanyDetail = z.infer<typeof companyDetailSchema>;
export type AnalysisState = z.infer<typeof analysisStateSchema>;
