import { z } from 'zod';
import { boundedText, contentPathSchema, hasContentPath, hexColorSchema, objectIdSchema, pathCovers, profileMetadataShape } from './common.js';
import { brandDNAContentSchema } from './brand-dna.js';
const proportion = z.number().min(0.5).max(1.5);
const unit = z.number().min(0).max(1);
const avatarObjectSchema = z.object({
  displayName: boundedText(120), concept: boundedText(2_000),
  preset: z.enum(['coffee-bean', 'geometric', 'architectural', 'organic']),
  palette: z.object({ primary: hexColorSchema, secondary: hexColorSchema, accent: hexColorSchema }).strict(),
  geometry: z.object({ scale: proportion, width: proportion, height: proportion, roundness: unit }).strict(),
  material: z.object({ finish: z.enum(['matte', 'soft', 'metallic']), roughness: unit, metalness: unit }).strict(),
  expression: z.enum(['warm', 'neutral', 'confident', 'curious']),
  idleMotion: z.enum(['still', 'gentle-float', 'subtle-breathe']),
  interactionTraits: z.array(boundedText(300)).min(1).max(12),
}).strict();
const requiredVisualPaths = ['preset', 'palette.primary', 'palette.secondary', 'palette.accent', 'geometry.scale', 'geometry.width', 'geometry.height', 'geometry.roundness', 'material.finish', 'material.roughness', 'material.metalness', 'expression'];
export const avatarProfileContentSchema = avatarObjectSchema.extend({
  visualRationale: z.array(z.object({ decision: contentPathSchema, brandDNAPaths: z.array(contentPathSchema).min(1).max(12), reason: boundedText(1_000) }).strict()).min(1).max(32),
}).strict().superRefine((data, context) => {
  const { visualRationale, ...appearance } = data;
  visualRationale.forEach((rationale, index) => {
    if (!hasContentPath(appearance, rationale.decision)) context.addIssue({ code: z.ZodIssueCode.custom, path: ['visualRationale', index, 'decision'], message: 'Decision must reference existing avatar content' });
  });
  for (const path of requiredVisualPaths) {
    if (!visualRationale.some((rationale) => pathCovers(rationale.decision, path))) context.addIssue({ code: z.ZodIssueCode.custom, path: ['visualRationale'], message: 'Missing visual rationale for ' + path });
  }
});
export const avatarProfileDtoSchema = z.object({
  ...profileMetadataShape, brandDNAId: objectIdSchema, seed: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER), content: avatarProfileContentSchema,
}).strict();
export const avatarDerivationSchema = z.object({ brandDNA: brandDNAContentSchema, avatarProfile: avatarProfileContentSchema }).strict().superRefine(({ brandDNA, avatarProfile }, context) => {
  const identity = {
    knowledge: brandDNA.knowledge, personality: brandDNA.personality, communication: brandDNA.communication,
    creativeCriteria: brandDNA.creativeCriteria, visualDirection: brandDNA.visualDirection, behavior: brandDNA.behavior,
  };
  avatarProfile.visualRationale.forEach((rationale, index) => {
    rationale.brandDNAPaths.forEach((path, pathIndex) => {
      const issuePath = ['avatarProfile', 'visualRationale', index, 'brandDNAPaths', pathIndex];
      if (!hasContentPath(identity, path)) context.addIssue({ code: z.ZodIssueCode.custom, path: issuePath, message: 'Rationale must reference existing BrandDNA content' });
      else if (!brandDNA.provenance.some((source) => pathCovers(source.path, path))) context.addIssue({ code: z.ZodIssueCode.custom, path: issuePath, message: 'Referenced identity criterion requires provenance' });
    });
  });
});
export function validateAvatarAgainstBrandDNA(brandDNA: unknown, avatarProfile: unknown) {
  return avatarDerivationSchema.safeParse({ brandDNA, avatarProfile });
}

export type AvatarProfileContent = z.infer<typeof avatarProfileContentSchema>;
export type AvatarProfileDTO = z.infer<typeof avatarProfileDtoSchema>;
export type AvatarDerivation = z.infer<typeof avatarDerivationSchema>;
