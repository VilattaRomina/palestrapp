import { z } from 'zod';
import type { Env } from '../types';

function esLocalhost(url: URL): boolean {
  return (
    url.hostname === 'localhost' ||
    url.hostname === '127.0.0.1' ||
    url.hostname === '[::1]' ||
    url.hostname === '::1'
  );
}

function protocoloPermitido(url: URL): boolean {
  return url.protocol === 'https:' || (url.protocol === 'http:' && esLocalhost(url));
}

function etiquetaValida(etiqueta: string): boolean {
  return /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(etiqueta);
}

/**
 * Un patrón de previews solo puede apuntar a un subdominio acotado al proyecto:
 * `https://*.palestrapp.pages.dev` sí, `https://*.pages.dev` no. Exigimos al
 * menos tres etiquetas en el dominio base para evitar wildcards sobre dominios
 * públicos compartidos por otros proyectos.
 */
function patronSubdominio(valor: string): string | null {
  const match = valor.match(/^https:\/\/\*\.([a-z0-9.-]+)$/i);

  if (!match?.[1]) {
    return null;
  }

  const dominio = match[1].toLowerCase();
  const etiquetas = dominio.split('.');

  if (etiquetas.length < 3 || !etiquetas.every(etiquetaValida)) {
    return null;
  }

  return `https://*.${dominio}`;
}

function normalizarOrigen(valor: string): string | null {
  const patron = patronSubdominio(valor);

  if (patron) {
    return patron;
  }

  try {
    const url = new URL(valor);

    if (
      !protocoloPermitido(url) ||
      url.hostname.includes('*') ||
      url.username !== '' ||
      url.password !== '' ||
      url.pathname !== '/' ||
      url.search !== '' ||
      url.hash !== ''
    ) {
      return null;
    }

    return url.origin;
  } catch {
    return null;
  }
}

const mensajeOrigen =
  'Debe ser una URL https (o http://localhost en desarrollo) o un patrón https://*.proyecto.pages.dev';

const origenPermitidoSchema = z
  .string()
  .refine((valor) => normalizarOrigen(valor) !== null, { message: mensajeOrigen })
  .transform((valor) => normalizarOrigen(valor) as string);

const frontendUrlSchema = z
  .string()
  .refine(
    (valor) => {
      const normalizado = normalizarOrigen(valor);

      return normalizado !== null && !normalizado.includes('*');
    },
    { message: 'FRONTEND_URL debe ser un origen https (o localhost en desarrollo)' },
  )
  .transform((valor) => normalizarOrigen(valor) as string);

const supabaseUrlSchema = z
  .string()
  .refine(
    (valor) => {
      const normalizado = normalizarOrigen(valor);

      return normalizado !== null && !normalizado.includes('*');
    },
    { message: 'SUPABASE_URL debe ser un origen https (o localhost en desarrollo)' },
  )
  .transform((valor) => normalizarOrigen(valor) as string);

const envSchema = z.object({
  SUPABASE_URL: supabaseUrlSchema,
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  SUPABASE_ANON_KEY: z.string().min(1),
  CORS_ORIGIN: z
    .string()
    .transform((valor) => valor.split(',').map((origen) => origen.trim()).filter(Boolean))
    .pipe(z.array(origenPermitidoSchema).min(1, 'CORS_ORIGIN no puede estar vacío')),
  FRONTEND_URL: frontendUrlSchema,
  INVITACION_ENVIA_EMAIL: z.enum(['true', 'false']).default('false'),
});

export function parseEnv(raw: unknown): Env {
  return envSchema.parse(raw);
}
