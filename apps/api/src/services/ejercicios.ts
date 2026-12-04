import { toEjercicioDto } from '../lib/dto';
import { ApiError } from '../lib/errors';
import type { UserClient } from '../lib/supabase';
import type {
  ActualizarEjercicioRequest,
  CrearEjercicioRequest,
} from '../schemas/ejercicios';
import type { EjercicioDto } from '../types';

export async function getEjercicios(client: UserClient): Promise<EjercicioDto[]> {
  const { data, error } = await client
    .from('ejercicio')
    .select('*')
    .order('activo', { ascending: false })
    .order('nombre', { ascending: true });

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar los ejercicios');
  }

  return data.map(toEjercicioDto);
}

export async function crearEjercicio(
  client: UserClient,
  input: CrearEjercicioRequest,
): Promise<EjercicioDto> {
  const { data, error } = await client
    .from('ejercicio')
    .insert({
      nombre: input.nombre,
      categoria: input.categoria,
      medida: input.medida,
      ...(input.imagenUrl === undefined ? {} : { imagen_url: input.imagenUrl }),
    })
    .select('*')
    .single();

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo crear el ejercicio');
  }

  return toEjercicioDto(data);
}

export async function actualizarEjercicio(
  client: UserClient,
  id: string,
  input: ActualizarEjercicioRequest,
): Promise<EjercicioDto> {
  const { data, error } = await client
    .from('ejercicio')
    .update({
      nombre: input.nombre,
      ...(input.categoria === undefined ? {} : { categoria: input.categoria }),
      ...(input.medida === undefined ? {} : { medida: input.medida }),
      ...(input.imagenUrl === undefined ? {} : { imagen_url: input.imagenUrl }),
    })
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo actualizar el ejercicio');
  }

  if (!data) {
    throw new ApiError(404, 'EJERCICIO_NO_ENCONTRADO', 'No se encontró el ejercicio');
  }

  return toEjercicioDto(data);
}

export async function duplicarEjercicio(
  client: UserClient,
  id: string,
): Promise<EjercicioDto> {
  const { data: origen, error: errorOrigen } = await client
    .from('ejercicio')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (errorOrigen) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo duplicar el ejercicio');
  }

  if (!origen) {
    throw new ApiError(404, 'EJERCICIO_NO_ENCONTRADO', 'No se encontró el ejercicio');
  }

  const { data, error } = await client
    .from('ejercicio')
    .insert({
      nombre: `${origen.nombre} (copia)`,
      categoria: origen.categoria,
      medida: origen.medida,
      ...(origen.imagen_url === null ? {} : { imagen_url: origen.imagen_url }),
    })
    .select('*')
    .single();

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo duplicar el ejercicio');
  }

  return toEjercicioDto(data);
}

export async function archivarEjercicio(
  client: UserClient,
  id: string,
): Promise<EjercicioDto> {
  const { data, error } = await client
    .from('ejercicio')
    .update({ activo: false })
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo archivar el ejercicio');
  }

  if (!data) {
    throw new ApiError(404, 'EJERCICIO_NO_ENCONTRADO', 'No se encontró el ejercicio');
  }

  return toEjercicioDto(data);
}
