import { config as loadDotenv } from 'dotenv';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const allowedOriginsSchema = z.string().trim().min(1).default('http://localhost:5173')
  .transform((value) => value.split(',').map((origin) => origin.trim()))
  .superRefine((origins, context) => {
    for (const origin of origins) {
      let valid = false;
      try {
        const url = new URL(origin);
        valid = ['http:', 'https:'].includes(url.protocol) && url.origin === origin;
      } catch { valid = false; }
      if (!valid) context.addIssue({ code: z.ZodIssueCode.custom, message: 'WEB_ORIGIN debe contener orígenes HTTP(S) exactos, sin rutas ni comodines.' });
    }
  }).transform((origins) => [...new Set(origins)]);

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  HOST: z.string().trim().min(1).default('127.0.0.1'),
  MONGODB_URI: z.string().trim().min(1).regex(/^mongodb(?:\+srv)?:\/\/[^\s]+$/u, 'MONGODB_URI debe usar mongodb:// o mongodb+srv://.'),
  WEB_ORIGIN: allowedOriginsSchema,
}).strict();
export type ApiEnvironment = z.infer<typeof envSchema>;
type EnvironmentInput = Readonly<Record<string, string | undefined>>;
const environmentKeys = ['NODE_ENV', 'PORT', 'HOST', 'MONGODB_URI', 'WEB_ORIGIN'] as const;
export function loadEnv(input: EnvironmentInput): ApiEnvironment {
  const selected: Record<string, string> = {};
  for (const key of environmentKeys) {
    const value = input[key];
    if (value !== undefined) selected[key] = value;
  }
  return envSchema.parse(selected);
}
export function loadEnvironment(): ApiEnvironment {
  loadDotenv({ path: fileURLToPath(new URL('../../../../.env', import.meta.url)) });
  return loadEnv(process.env);
}
