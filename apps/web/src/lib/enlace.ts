import { z } from 'zod';

export const TIPOS_ENLACE = ['invite', 'recovery'] as const;

export type TipoEnlace = (typeof TIPOS_ENLACE)[number];

const parametrosEnlaceSchema = z.object({
  token_hash: z.string().min(1),
  type: z.enum(TIPOS_ENLACE),
});

export type ParametrosEnlace = z.infer<typeof parametrosEnlaceSchema>;

/**
 * Lee y valida token_hash y type desde la query del enlace. No verifica el
 * token: eso ocurre recién cuando la persona toca "Continuar".
 */
export function leerParametrosEnlace(search: URLSearchParams): ParametrosEnlace | null {
  const resultado = parametrosEnlaceSchema.safeParse({
    token_hash: search.get('token_hash') ?? undefined,
    type: search.get('type') ?? undefined,
  });

  return resultado.success ? resultado.data : null;
}

export type MotivoErrorEnlace = 'vencido' | 'invalido' | 'limite';

export interface ErrorEnlaceInfo {
  motivo: MotivoErrorEnlace;
  mensaje: string;
}

/**
 * Traduce el error de verifyOtp a un mensaje claro. Supabase usa el mismo
 * código para un token vencido y uno ya consumido, por eso unificamos ambos
 * casos en "venció o ya se usó".
 */
export function clasificarErrorEnlace(error: unknown): ErrorEnlaceInfo {
  const detalle = error as { code?: unknown; message?: unknown };
  const codigo = typeof detalle.code === 'string' ? detalle.code.toLowerCase() : '';
  const mensaje =
    typeof detalle.message === 'string' ? detalle.message.toLowerCase() : String(error).toLowerCase();

  if (
    codigo === 'otp_expired' ||
    mensaje.includes('expired') ||
    mensaje.includes('has already been used')
  ) {
    return {
      motivo: 'vencido',
      mensaje: 'El enlace venció o ya se usó. Pedí uno nuevo.',
    };
  }

  if (mensaje.includes('rate limit') || mensaje.includes('too many')) {
    return {
      motivo: 'limite',
      mensaje: 'Demasiados intentos. Probá de nuevo en unos minutos.',
    };
  }

  return {
    motivo: 'invalido',
    mensaje: 'El enlace no es válido. Pedí uno nuevo.',
  };
}

/**
 * Envuelve una verificación para que se ejecute una sola vez, aunque se toque
 * el botón dos veces o React monte el componente dos veces (StrictMode).
 */
export function ejecutarUnaVez<T>(fn: () => Promise<T>): () => Promise<T> {
  let ejecucion: Promise<T> | null = null;

  return () => {
    if (!ejecucion) {
      ejecucion = fn();
    }

    return ejecucion;
  };
}
