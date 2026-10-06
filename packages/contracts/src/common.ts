import { z } from 'zod';

export const LIMITS = Object.freeze({
  email: 254, companyName: 120, onboardingField: 2_000, onboardingItems: 12,
  onboardingItem: 300, onboardingColors: 6, onboardingTotal: 20_000,
  userMessage: 4_000, assistantMessage: 8_000, memory: 1_000,
  historyMessages: 20, contextMemories: 20, pageSize: 50,
});
export const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid resource ID');
export const uuidSchema = z.string().uuid();
export const utcDateTimeSchema = z.string().datetime({ offset: false });
export const revisionSchema = z.number().int().nonnegative();
export const hexColorSchema = z.string().regex(/^#[a-f\d]{6}$/i, 'Expected #RRGGBB');
export const contentPathSchema = z.string().max(200).regex(/^[A-Za-z][A-Za-z0-9]*(?:\.(?:[A-Za-z][A-Za-z0-9]*|0|[1-9]\d*))*$/);
export const boundedText = (max: number) => z.string().trim().min(1).max(max);
export const timestampsShape = { createdAt: utcDateTimeSchema, updatedAt: utcDateTimeSchema };
export const entityShape = { id: objectIdSchema, ...timestampsShape };
export const profileMetadataShape = {
  ...entityShape, companyId: objectIdSchema, schemaVersion: z.literal(1),
  onboardingRevision: revisionSchema.positive(), generationId: uuidSchema,
};
export function textLength(value: unknown): number {
  if (typeof value === 'string') return value.length;
  if (Array.isArray(value)) return value.reduce<number>((sum, item: unknown) => sum + textLength(item), 0);
  if (value !== null && typeof value === 'object') return Object.values(value).reduce<number>((sum, item: unknown) => sum + textLength(item), 0);
  return 0;
}
export function hasContentPath(value: unknown, path: string): boolean {
  if (!contentPathSchema.safeParse(path).success) return false;
  let current: unknown = value;
  for (const segment of path.split('.')) {
    if (current === null || typeof current !== 'object') return false;
    const entry = Object.entries(current).find(([key]) => key === segment);
    if (!entry) return false;
    current = entry[1];
  }
  return true;
}
export const pathCovers = (parent: string, child: string) => parent === child || child.startsWith(parent + '.');
export type ObjectId = z.infer<typeof objectIdSchema>;
export type HexColor = z.infer<typeof hexColorSchema>;
