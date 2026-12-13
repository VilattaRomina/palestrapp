import { toEjercicioDto } from '../lib/dto';
import { ApiError } from '../lib/errors';
import type { UserClient } from '../lib/supabase';
import type {
  ActualizarEjercicioRequest,
  CrearEjercicioRequest,
} from '../schemas/ejercicios';
import type { EjercicioDto } from '../types';

function lanzarErrorBase(): never {
  throw new ApiError(
    403,
    'EJERCICIO_BASE_FIJO',
    'Los ejercicios base no se pueden modificar. Duplicalo para editarlo.',
  );
}

function lanzarErrorEnUso(cantidad: number): never {
  throw new ApiError(
    409,
    'EJERCICIO_EN_USO',
    `El ejercicio se usa en ${cantidad} ${
      cantidad === 1 ? 'rutina' : 'rutinas'
    }. Archivalo para dejar de usarlo en nuevas rutinas.`,
  );
}

function esErrorBase(error: { message: string }): boolean {
  return error.message.includes('EJERCICIO_BASE_FIJO');
}

export async function getEjercicios(client: UserClient): Promise<EjercicioDto[]> {
  const [{ data, error }, { data: usos, error: usosError }] = await Promise.all([
    client
      .from('ejercicio')
      .select('*')
      .order('es_base', { ascending: false })
      .order('activo', { ascending: false })
      .order('nombre', { ascending: true }),
    client.from('rutina_ejercicio').select('ejercicio_id, rutina_id'),
  ]);

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar los ejercicios');
  }

  if (usosError || !usos) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron contar los usos de los ejercicios');
  }

  const rutinasPorEjercicio = new Map<string, Set<string>>();

  for (const uso of usos) {
    if (uso.ejercicio_id === null) {
      continue;
    }

    const rutinas = rutinasPorEjercicio.get(uso.ejercicio_id) ?? new Set<string>();
    rutinas.add(uso.rutina_id);
    rutinasPorEjercicio.set(uso.ejercicio_id, rutinas);
  }

  return data.map((row) =>
    toEjercicioDto(row, rutinasPorEjercicio.get(row.id)?.size ?? 0),
  );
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
      es_base: false,
      activo: true,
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
  const { data: actual, error: errorActual } = await client
    .from('ejercicio')
    .select('id, es_base')
    .eq('id', id)
    .maybeSingle();

  if (errorActual) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo actualizar el ejercicio');
  }

  if (!actual) {
    throw new ApiError(404, 'EJERCICIO_NO_ENCONTRADO', 'No se encontró el ejercicio');
  }

  if (actual.es_base) {
    lanzarErrorBase();
  }

  const { data, error } = await client
    .from('ejercicio')
    .update({
      nombre: input.nombre,
      categoria: input.categoria,
      medida: input.medida,
    })
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) {
    if (esErrorBase(error)) {
      lanzarErrorBase();
    }

    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo actualizar el ejercicio');
  }

  if (!data) {
    throw new ApiError(404, 'EJERCICIO_NO_ENCONTRADO', 'No se encontró el ejercicio');
  }

  return toEjercicioDto(data);
}

export async function archivarEjercicio(
  client: UserClient,
  id: string,
): Promise<EjercicioDto> {
  const { data: actual, error: errorActual } = await client
    .from('ejercicio')
    .select('id, es_base')
    .eq('id', id)
    .maybeSingle();

  if (errorActual) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo archivar el ejercicio');
  }

  if (!actual) {
    throw new ApiError(404, 'EJERCICIO_NO_ENCONTRADO', 'No se encontró el ejercicio');
  }

  if (actual.es_base) {
    lanzarErrorBase();
  }

  const { data, error } = await client
    .from('ejercicio')
    .update({ activo: false })
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) {
    if (esErrorBase(error)) {
      lanzarErrorBase();
    }

    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo archivar el ejercicio');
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
      es_base: false,
      activo: true,
    })
    .select('*')
    .single();

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo duplicar el ejercicio');
  }

  return toEjercicioDto(data);
}

export async function eliminarEjercicio(client: UserClient, id: string): Promise<void> {
  const { data: actual, error: errorActual } = await client
    .from('ejercicio')
    .select('id, es_base')
    .eq('id', id)
    .maybeSingle();

  if (errorActual) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo eliminar el ejercicio');
  }

  if (!actual) {
    throw new ApiError(404, 'EJERCICIO_NO_ENCONTRADO', 'No se encontró el ejercicio');
  }

  if (actual.es_base) {
    lanzarErrorBase();
  }

  const { data: usos, error: errorUsos } = await client
    .from('rutina_ejercicio')
    .select('rutina_id')
    .eq('ejercicio_id', id);

  if (errorUsos || !usos) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo verificar el uso del ejercicio');
  }

  const rutinas = new Set(usos.map((uso) => uso.rutina_id)).size;

  if (rutinas > 0) {
    lanzarErrorEnUso(rutinas);
  }

  const { data, error } = await client
    .from('ejercicio')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo eliminar el ejercicio');
  }

  if (!data) {
    throw new ApiError(404, 'EJERCICIO_NO_ENCONTRADO', 'No se encontró el ejercicio');
  }
}
