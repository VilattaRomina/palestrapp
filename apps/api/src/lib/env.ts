import { z } from 'zod';
import type { Env } from '../types';

/**
 * Un origen permitido es una URL exacta (`https://app.example.com`) o un
 * patrón de subdominio (`https://*.example.com`), que cubre todas las
 * previews de Cloudflare Pages del proyecto.
 */
const origenPermitidoSchema = z
  .string()
  .refine(
    (valor) => {
      if (/^https?:\/\/\*\./.test(valor)) {
        return /^https?:\/\/\*\.[a-z0-9.-]+(?::\d+)?$/i.test(valor);
      }

      try {
        const url = new URL(valor);
        return (
          (url.protocol === 'https:' || url.protocol === 'http:') &&
          url.pathname === '/' &&
          url.search === '' &&
          url.hash === ''
        );
      } catch {
        return false;
      }
    },
    { message: 'Debe ser un origen válido (https://app.example.com) o un patrón (https://*.example.com)' },
  );

const envSchema = z.object({
  SUPABASE_URL: z.url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  SUPABASE_ANON_KEY: z.string().min(1),
  CORS_ORIGIN: z
    .string()
    .transform((valor) => valor.split(',').map((origen) => origen.trim()).filter(Boolean))
    .pipe(z.array(origenPermitidoSchema).min(1, 'CORS_ORIGIN no puede estar vacío')),
  FRONTEND_URL: z.url(),
  INVITACION_ENVIA_EMAIL: z.enum(['true', 'false']).default('false'),
});

export function parseEnv(raw: unknown): Env {
  return envSchema.parse(raw);
}
