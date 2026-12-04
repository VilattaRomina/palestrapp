import type { Json } from '@pale/shared';
import {
  toAlumnoOpcionDto,
  toRutinaDto,
  toRutinaEjercicioDto,
} from '../lib/dto';
import { ApiError } from '../lib/errors';
import type { UserClient } from '../lib/supabase';
import type {
  AsignarRutinaRequest,
  GuardarRutinaRequest,
} from '../schemas/rutinas';
import type {
  AlumnoOpcionDto,
  RutinaDetalleDto,
  RutinaDto,
  RutinaEjercicioDto,
  RutinaConAlumnoDto,
} from '../types';

const mensajesError: Record<string, string> = {
  FORBIDDEN: 'No tenés permiso para modificar rutinas',
  ALUMNO_NO_ENCONTRADO: 'No se encontró el alumno o está dado de baja',
  RUTINA_NO_ENCONTRADA: 'No se encontró la rutina',
  RUTINA_INVALIDA: 'La rutina tiene datos inválidos',
  NOMBRE_REQUERIDO: 'El nombre de la rutina es obligatorio',
};

function estadoError(code: string): 400 | 403 | 404 {
  if (code === 'FORBIDDEN') {
    return 403;
  }

  if (code === 'ALUMNO_NO_ENCONTRADO' || code === 'RUTINA_NO_ENCONTRADA') {
    return 404;
  }

  return 400;
}

function lanzarErrorRpc(code: string, fallback: string): never {
  throw new ApiError(
    estadoError(code),
    code as ApiError['code'],
    mensajesError[code] ?? fallback,
  );
}

export async function getAlumnosParaAsignar(
  client: UserClient,
): Promise<AlumnoOpcionDto[]> {
  const { data, error } = await client
    .from('alumno_estado')
    .select('*')
    .eq('activo', true)
    .order('nombre', { ascending: true });

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar los alumnos');
  }

  return data.map(toAlumnoOpcionDto);
}

export async function getRutinas(
  client: UserClient,
  alumnoId: string,
): Promise<RutinaDto[]> {
  const { data, error } = await client
    .from('rutina')
    .select('*')
    .eq('alumno_id', alumnoId)
    .order('updated_at', { ascending: false });

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar las rutinas');
  }

  return data.map(toRutinaDto);
}

export async function getRutinasConAlumno(
  client: UserClient,
): Promise<RutinaConAlumnoDto[]> {
  const { data: alumnos, error: alumnosError } = await client
    .from('alumno_estado')
    .select('*');

  if (alumnosError || !alumnos) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar los nombres de los alumnos');
  }

  const nombres = new Map(alumnos.map((alumno) => [alumno.id, alumno.nombre]));

  const { data, error } = await client
    .from('rutina')
    .select('*')
    .order('updated_at', { ascending: false });

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar las rutinas');
  }

  return data.map((row) => ({
    ...toRutinaDto(row),
    alumnoNombre: nombres.get(row.alumno_id) ?? 'Alumno',
  }));
}

export async function getRutina(
  client: UserClient,
  id: string,
): Promise<RutinaDto> {
  const { data, error } = await client
    .from('rutina')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo cargar la rutina');
  }

  if (!data) {
    throw new ApiError(404, 'RUTINA_NO_ENCONTRADA', 'No se encontró la rutina');
  }

  return toRutinaDto(data);
}

export async function getRutinaEjercicios(
  client: UserClient,
  rutinaId: string,
): Promise<RutinaEjercicioDto[]> {
  const { data: items, error: itemsError } = await client
    .from('rutina_ejercicio')
    .select('*')
    .eq('rutina_id', rutinaId)
    .order('orden', { ascending: true });

  if (itemsError || !items) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar los ejercicios de la rutina');
  }

  if (items.length === 0) {
    return [];
  }

  const { data: ejercicios, error: ejerciciosError } = await client
    .from('ejercicio')
    .select('id, nombre, activo, imagen_url')
    .in('id', items.map((item) => item.ejercicio_id));

  if (ejerciciosError || !ejercicios) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar los ejercicios');
  }

  const ejerciciosPorId = new Map(
    ejercicios.map((ejercicio) => [
      ejercicio.id,
      {
        nombre: ejercicio.nombre,
        activo: ejercicio.activo,
        imagenUrl: ejercicio.imagen_url,
      },
    ]),
  );

  return items.map((item) => toRutinaEjercicioDto(item, ejerciciosPorId.get(item.ejercicio_id)));
}

export async function getRutinaActivaAlumno(
  client: UserClient,
  alumnoId: string,
): Promise<RutinaDetalleDto> {
  const { data, error } = await client
    .from('rutina')
    .select('*')
    .eq('alumno_id', alumnoId)
    .eq('activa', true)
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo cargar tu rutina');
  }

  if (!data) {
    throw new ApiError(404, 'RUTINA_NO_ENCONTRADA', 'No se encontró la rutina');
  }

  return {
    rutina: toRutinaDto(data),
    ejercicios: await getRutinaEjercicios(client, data.id),
  };
}

export async function getRutinaDetalle(
  client: UserClient,
  id: string,
): Promise<RutinaDetalleDto> {
  const [rutina, ejercicios] = await Promise.all([
    getRutina(client, id),
    getRutinaEjercicios(client, id),
  ]);

  return { rutina, ejercicios };
}

export async function guardarRutina(
  client: UserClient,
  input: GuardarRutinaRequest,
): Promise<RutinaDto> {
  const items: Json = input.ejercicios.map((item) => ({
    ejercicioId: item.ejercicioId,
    series: item.series,
    repeticiones: item.repeticiones ?? null,
    duracionSegundos: item.duracionSegundos ?? null,
    descansoSegundos: item.descansoSegundos ?? null,
    notas: item.notas && item.notas.length > 0 ? item.notas : null,
  }));

  const { data, error } = await client.rpc('guardar_rutina', {
    p_rutina_id: input.id ?? null,
    p_alumno_id: input.alumnoId,
    p_nombre: input.nombre,
    p_items: items,
  });

  if (error) {
    lanzarErrorRpc(error.message, 'No se pudo guardar la rutina');
  }

  if (!data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo guardar la rutina');
  }

  return toRutinaDto(data);
}

export async function duplicarRutina(
  client: UserClient,
  id: string,
): Promise<RutinaDto> {
  const { data, error } = await client.rpc('duplicar_rutina', {
    p_rutina_id: id,
  });

  if (error) {
    lanzarErrorRpc(error.message, 'No se pudo duplicar la rutina');
  }

  if (!data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo duplicar la rutina');
  }

  return toRutinaDto(data);
}

export async function asignarRutina(
  client: UserClient,
  input: AsignarRutinaRequest,
  rutinaId: string,
): Promise<RutinaDto> {
  const { data, error } = await client.rpc('asignar_rutina', {
    p_rutina_id: rutinaId,
    p_alumno_id: input.alumnoId,
  });

  if (error) {
    lanzarErrorRpc(error.message, 'No se pudo asignar la rutina');
  }

  if (!data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo asignar la rutina');
  }

  return toRutinaDto(data);
}
