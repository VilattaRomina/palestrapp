import type { Context } from 'hono';
import { ApiError } from './errors';
import type { UserClient } from './supabase';
import type { ApiBindings, AuthContext } from '../types';

export function getAuth(c: Context<ApiBindings>): AuthContext {
  const auth = c.get('auth');

  if (!auth) {
    throw new ApiError(401, 'UNAUTHENTICATED', 'Falta autenticación');
  }

  return auth;
}

export function verificarAccesoUsuario(auth: AuthContext, usuarioId: string): void {
  if (auth.rol !== 'profe' && auth.userId !== usuarioId) {
    throw new ApiError(403, 'FORBIDDEN', 'No tenés permiso para ver este estado');
  }
}

export async function verificarAccesoAlumno(
  client: UserClient,
  auth: AuthContext,
  alumnoId: string,
): Promise<void> {
  if (auth.rol === 'profe') {
    return;
  }

  const { data, error } = await client
    .from('alumno')
    .select('id')
    .eq('id', alumnoId)
    .eq('usuario_id', auth.userId)
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo verificar el acceso');
  }

  if (!data) {
    throw new ApiError(403, 'FORBIDDEN', 'No tenés permiso para ver estos datos');
  }
}
