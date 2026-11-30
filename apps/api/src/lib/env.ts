import { z } from 'zod';
import type { Env } from '../types';

const envSchema = z.object({
  SUPABASE_URL: z.url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  SUPABASE_ANON_KEY: z.string().min(1),
  CORS_ORIGIN: z.url(),
});

export function parseEnv(raw: unknown): Env {
  return envSchema.parse(raw);
}
