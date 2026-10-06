import { describe, expect, it } from 'vitest';
import {
  avatarProfileContentSchema, avatarProfileDtoSchema, brandDNAContentSchema, brandOnboardingSchema,
  companyDetailSchema, createCompanyRequestSchema, createCreativeMemoryRequestSchema,
  healthResponseSchema, loginRequestSchema, publicUserSchema, sendMessageRequestSchema,
  utcDateTimeSchema, validateAvatarAgainstBrandDNA,
} from './index.js';

const id = '507f1f77bcf86cd799439011';
const uuid = '86ac916a-2b70-4bbc-921c-f90f954f24e1';
const timestamp = '2026-10-06T10:00:00.000Z';
const onboarding = {
  brandName: 'Pixel', industry: 'Tecnología', description: 'Dirección creativa para empresas',
  offerings: ['Herramientas creativas'], audience: 'Equipos de marca',
  values: ['Claridad'], differentiators: ['Criterio basado en identidad'],
};
const dna = {
  knowledge: {
    summary: 'Una marca tecnológica precisa', industry: 'Tecnología', offerings: ['Software'],
    audience: 'Equipos creativos', values: ['Claridad'], purpose: null,
    differentiators: ['Identidad contextual'], marketContext: null, knownFacts: [],
  },
  personality: { archetype: 'Creador', traits: ['Preciso'], description: 'Expresivo y claro' },
  communication: { tone: ['Directo'], vocabulary: ['Crear'], avoid: [], examplePhrases: [] },
  creativeCriteria: { principles: ['Claridad'], preferredDirections: ['Minimalismo'], avoid: [] },
  visualDirection: { styleKeywords: ['Geométrico'], palette: ['#00D5FF'], shapes: ['Esfera'], materials: ['Metal'], avoid: [] },
  behavior: { role: 'Director creativo', interactionStyle: ['Cercano'], boundaries: ['No inventar hechos'] },
  provenance: [
    { path: 'knowledge', onboardingFields: ['description'], kind: 'provided', rationale: 'Descripción del usuario' },
    { path: 'visualDirection', onboardingFields: ['values'], kind: 'inferred', rationale: 'La claridad inspira geometría simple' },
  ],
  unknowns: ['Historia de la empresa'],
};
const avatar = {
  displayName: 'Pixel', concept: 'Geometría clara y expresiva', preset: 'geometric',
  palette: { primary: '#00D5FF', secondary: '#091020', accent: '#FFFFFF' },
  geometry: { scale: 1, width: 1, height: 1, roundness: 0.5 },
  material: { finish: 'metallic', roughness: 0.5, metalness: 0.3 },
  expression: 'confident', idleMotion: 'still', interactionTraits: ['Preciso'],
  visualRationale: ['preset', 'palette', 'geometry', 'material', 'expression'].map((decision) => ({
    decision, brandDNAPaths: ['visualDirection'], reason: 'Traduce el criterio de claridad',
  })),
};

describe('public contract boundaries', () => {
  it('rejects injected ownership and assistant roles', () => {
    expect(createCompanyRequestSchema.safeParse({ name: 'Pixel', companyId: id }).success).toBe(false);
    expect(sendMessageRequestSchema.safeParse({ content: 'Hola', clientRequestId: uuid, role: 'assistant' }).success).toBe(false);
    expect(createCreativeMemoryRequestSchema.safeParse({ kind: 'preference', content: 'Claridad', expectedRevision: 1, companyId: id }).success).toBe(false);
  });
  it('normalizes email without trimming passwords', () => {
    const password = '  una clave larga  ';
    expect(loginRequestSchema.parse({ email: ' USER@EXAMPLE.COM ', password })).toEqual({ email: 'user@example.com', password });
  });
  it('rejects private user fields and non-UTC timestamps', () => {
    const user = { id, email: 'user@example.com', displayName: 'Persona', createdAt: timestamp, updatedAt: timestamp };
    expect(publicUserSchema.safeParse(user).success).toBe(true);
    expect(publicUserSchema.safeParse({ ...user, passwordHash: 'private' }).success).toBe(false);
    expect(utcDateTimeSchema.safeParse('2026-10-06T12:00:00+02:00').success).toBe(false);
  });
  it('keeps the health response exact without secrets', () => {
    expect(healthResponseSchema.parse({ status: 'ok', service: 'pixel-api' })).toEqual({ status: 'ok', service: 'pixel-api' });
    expect(healthResponseSchema.safeParse({ status: 'ok', service: 'pixel-api', mongodbUri: 'private' }).success).toBe(false);
  });
});

describe('onboarding and identity integrity', () => {
  it('normalizes optional data and requires brand substance', () => {
    const parsed = brandOnboardingSchema.parse(onboarding);
    expect(parsed.purpose).toBeNull();
    expect(parsed.colors).toEqual([]);
    expect(brandOnboardingSchema.safeParse({ ...onboarding, values: [] }).success).toBe(false);
    expect(brandOnboardingSchema.safeParse({ ...onboarding, purpose: '' }).success).toBe(false);
  });
  it('enforces the aggregate budget despite valid field sizes', () => {
    const list = Array.from({ length: 12 }, () => 'a'.repeat(300));
    const result = brandOnboardingSchema.safeParse({ ...onboarding, offerings: list, values: list,
      differentiators: list, desiredPersonality: list, vocabularyToAvoid: list, visualReferences: list });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues.some((issue) => issue.message.includes('total text limit'))).toBe(true);
  });
  it('rejects ready with a partial active profile pair', () => {
    expect(companyDetailSchema.safeParse({ id, name: 'Pixel', onboardingRevision: 1, analysisStatus: 'ready',
      onboarding, errorCode: null, activeBrandDNAId: id, activeAvatarProfileId: null,
      createdAt: timestamp, updatedAt: timestamp }).success).toBe(false);
  });
  it('requires actual factual provenance paths', () => {
    expect(brandDNAContentSchema.safeParse(dna).success).toBe(true);
    expect(brandDNAContentSchema.safeParse({ ...dna, provenance: [{ path: 'knowledge.nonexistent', onboardingFields: ['description'], kind: 'provided', rationale: 'Invalid' }] }).success).toBe(false);
    expect(brandDNAContentSchema.safeParse({ ...dna, provenance: [dna.provenance[1]] }).success).toBe(false);
  });
  it('rejects geometry outside preset limits and missing reasons', () => {
    expect(avatarProfileContentSchema.safeParse(avatar).success).toBe(true);
    expect(avatarProfileContentSchema.safeParse({ ...avatar, geometry: { ...avatar.geometry, scale: 10 } }).success).toBe(false);
    expect(avatarProfileContentSchema.safeParse({ ...avatar, visualRationale: avatar.visualRationale.slice(1) }).success).toBe(false);
  });
  it('checks reasons against actual DNA rather than trusting strings', () => {
    expect(validateAvatarAgainstBrandDNA(dna, avatar).success).toBe(true);
    expect(validateAvatarAgainstBrandDNA(dna, { ...avatar, visualRationale: avatar.visualRationale.map((reason) => ({ ...reason, brandDNAPaths: ['visualDirection.nonexistent'] })) }).success).toBe(false);
  });
  it('rejects malformed references and provider metadata leakage', () => {
    const dto = { id, companyId: id, brandDNAId: id, schemaVersion: 1, onboardingRevision: 1,
      generationId: uuid, seed: 123, content: avatar, createdAt: timestamp, updatedAt: timestamp };
    expect(avatarProfileDtoSchema.safeParse(dto).success).toBe(true);
    expect(avatarProfileDtoSchema.safeParse({ ...dto, brandDNAId: 'other-company' }).success).toBe(false);
    expect(avatarProfileDtoSchema.safeParse({ ...dto, generation: { provider: 'private' } }).success).toBe(false);
  });
});
