import { z } from 'zod';
import { boundedText, hasContentPath, hexColorSchema, pathCovers, profileMetadataShape } from './common.js';
import { onboardingFieldSchema } from './company.js';
const text = boundedText(2_000);
const list = z.array(boundedText(300)).max(24);
const identityObjectSchema = z.object({
  knowledge: z.object({
    summary: text, industry: text, offerings: list.min(1), audience: text, values: list.min(1),
    purpose: text.nullable(), differentiators: list.min(1), marketContext: text.nullable(), knownFacts: list,
  }).strict(),
  personality: z.object({ archetype: boundedText(120), traits: list.min(1), description: text }).strict(),
  communication: z.object({ tone: list.min(1), vocabulary: list, avoid: list, examplePhrases: list }).strict(),
  creativeCriteria: z.object({ principles: list.min(1), preferredDirections: list.min(1), avoid: list }).strict(),
  visualDirection: z.object({ styleKeywords: list.min(1), palette: z.array(hexColorSchema).min(1).max(6), shapes: list.min(1), materials: list.min(1), avoid: list }).strict(),
  behavior: z.object({ role: text, interactionStyle: list.min(1), boundaries: list }).strict(),
}).strict();
export const brandDNAContentSchema = identityObjectSchema.extend({
  provenance: z.array(z.object({
    path: boundedText(200), onboardingFields: z.array(onboardingFieldSchema).min(1).max(19),
    kind: z.enum(['provided', 'inferred']), rationale: boundedText(1_000),
  }).strict()).min(1).max(100),
  unknowns: list,
}).strict().superRefine((data, context) => {
  const identity = {
    knowledge: data.knowledge, personality: data.personality, communication: data.communication,
    creativeCriteria: data.creativeCriteria, visualDirection: data.visualDirection, behavior: data.behavior,
  };
  data.provenance.forEach((source, index) => {
    if (!hasContentPath(identity, source.path)) context.addIssue({ code: z.ZodIssueCode.custom, path: ['provenance', index, 'path'], message: 'Provenance must reference existing identity content' });
  });
  for (const [field, value] of Object.entries(data.knowledge)) {
    if (value === null || (Array.isArray(value) && value.length === 0)) continue;
    const path = 'knowledge.' + field;
    if (!data.provenance.some((source) => pathCovers(source.path, path))) context.addIssue({ code: z.ZodIssueCode.custom, path: ['provenance'], message: 'Missing provenance for ' + path });
  }
});
export const brandDNADtoSchema = z.object({ ...profileMetadataShape, content: brandDNAContentSchema }).strict();

export type BrandDNAContent = z.infer<typeof brandDNAContentSchema>;
export type BrandDNADTO = z.infer<typeof brandDNADtoSchema>;
