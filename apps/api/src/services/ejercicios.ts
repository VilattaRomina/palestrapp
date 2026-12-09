import { toEjercicioDto } from '../lib/dto';
import { ApiError } from '../lib/errors';
import type { UserClient } from '../lib/supabase';
import type { EjercicioDto } from '../types';

export async function getEjercicios(client: UserClient): Promise<EjercicioDto[]> {
  const { data, error } = await client
    .from('ejercicio')
    .select('*')
    .order('nombre', { ascending: true });

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar los ejercicios');
  }

  return data.map(toEjercicioDto);
}
