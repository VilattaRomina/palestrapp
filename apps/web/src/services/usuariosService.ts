import type { UsuarioRow } from '@pale/shared';
import { supabase } from './supabase';
import type { AccesoUsuario, Usuario } from './types';

function toUsuario(row: UsuarioRow): Usuario {
  return {
    id: row.id,
    nombre: row.nombre,
    email: row.email,
    rol: row.rol,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getAccesoUsuario(id: string): Promise<AccesoUsuario> {
  const { data: usuario, error } = await supabase
    .from('usuario')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw new Error('No se pudo cargar el usuario');
  }

  if (!usuario) {
    return { usuario: null, alumnoActivo: null };
  }

  const usuarioMapeado = toUsuario(usuario);

  if (usuario.rol !== 'alumno') {
    return { usuario: usuarioMapeado, alumnoActivo: null };
  }

  const { data: alumno, error: alumnoError } = await supabase
    .from('alumno')
    .select('activo')
    .eq('usuario_id', id)
    .maybeSingle();

  if (alumnoError) {
    throw new Error('No se pudo verificar el acceso del alumno');
  }

  return { usuario: usuarioMapeado, alumnoActivo: alumno?.activo ?? false };
}
