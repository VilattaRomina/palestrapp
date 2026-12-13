import type { Json } from '@pale/shared';
import {
  toAlumnoOpcionDto,
  toRutinaDto,
  toRutinaEjercicioDto,
  toRutinaGrupoDto,
  toRutinaResumenDto,
} from '../lib/dto';
import { ApiError } from '../lib/errors';
import type { UserClient } from '../lib/supabase';
import type {
  ActualizarRutinaActivaRequest,
  AsignarRutinaRequest,
  DuplicarRutinaRequest,
  GuardarRutinaRequest,
} from '../schemas/rutinas';
import type {
  AlumnoOpcionDto,
  RutinaConAlumnoDto,
  RutinaDetalleDto,
  RutinaDto,
  RutinaEjercicioDto,
  RutinaGrupoDto,
  RutinaResumenDto,
} from '../types';

const mensajesError: Record<string, string> = {
  FORBIDDEN: 'No tenés permiso para modificar rutinas',
  ALUMNO_NO_ENCONTRADO: 'No se encontró el alumno o está dado de baja',
  RUTINA_NO_ENCONTRADA: 'No se encontró la rutina',
  RUTINA_INVALIDA: 'La rutina tiene datos inválidos',
  NOMBRE_REQUERIDO: 'El nombre de la rutina es obligatorio',
  GRUPO_REQUERIDO: 'La rutina debe tener al menos un grupo',
  EJERCICIOS_REQUERIDOS: 'La rutina debe tener al menos un ejercicio',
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

function ordenarPorGrupo(
  ejercicios: RutinaEjercicioDto[],
  grupos: RutinaGrupoDto[],
): RutinaEjercicioDto[] {
  const ordenGrupo = new Map(grupos.map((grupo) => [grupo.id, grupo.orden]));

  return [...ejercicios].sort(
    (a, b) =>
      (ordenGrupo.get(a.grupoId) ?? 0) - (ordenGrupo.get(b.grupoId) ?? 0) ||
      a.orden - b.orden,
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
): Promise<RutinaResumenDto[]> {
  const { data, error } = await client
    .from('rutina')
    .select('*')
    .eq('alumno_id', alumnoId)
    .order('updated_at', { ascending: false });

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar las rutinas');
  }

  if (data.length === 0) {
    return [];
  }

  const { data: items, error: itemsError } = await client
    .from('rutina_ejercicio')
    .select('rutina_id')
    .in(
      'rutina_id',
      data.map((rutina) => rutina.id),
    );

  if (itemsError || !items) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar los ejercicios');
  }

  const porRutina = new Map<string, number>();

  for (const item of items) {
    porRutina.set(item.rutina_id, (porRutina.get(item.rutina_id) ?? 0) + 1);
  }

  return data.map((rutina) => toRutinaResumenDto(rutina, porRutina.get(rutina.id) ?? 0));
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

  const datosAlumno = new Map(
    alumnos.map((alumno) => [
      alumno.id,
      {
        nombre: [alumno.nombre, alumno.apellido].filter(Boolean).join(' '),
        email: alumno.email,
      },
    ]),
  );

  const { data, error } = await client
    .from('rutina')
    .select('*')
    .order('updated_at', { ascending: false });

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar las rutinas');
  }

  return data.map((row) => {
    const alumno = datosAlumno.get(row.alumno_id);

    return {
      ...toRutinaDto(row),
      alumnoNombre: alumno?.nombre ?? 'Alumno',
      alumnoEmail: alumno?.email ?? '',
    };
  });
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

export async function getRutinaGrupos(
  client: UserClient,
  rutinaId: string,
): Promise<RutinaGrupoDto[]> {
  const { data, error } = await client
    .from('rutina_grupo')
    .select('*')
    .eq('rutina_id', rutinaId)
    .order('orden', { ascending: true });

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar los grupos de la rutina');
  }

  return data.map(toRutinaGrupoDto);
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

  const ejercicioIds = [
    ...new Set(
      items
        .map((item) => item.ejercicio_id)
        .filter((id): id is string => id !== null),
    ),
  ];

  let ejercicios: { id: string; nombre: string }[] = [];

  if (ejercicioIds.length > 0) {
    const { data, error } = await client
      .from('ejercicio')
      .select('id, nombre')
      .in('id', ejercicioIds);

    if (error || !data) {
      throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar los ejercicios');
    }

    ejercicios = data;
  }

  const ejerciciosPorId = new Map(
    ejercicios.map((ejercicio) => [ejercicio.id, { nombre: ejercicio.nombre }]),
  );

  return items.map((item) =>
    toRutinaEjercicioDto(
      item,
      item.ejercicio_id === null ? undefined : ejerciciosPorId.get(item.ejercicio_id),
    ),
  );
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
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo cargar tu rutina');
  }

  if (!data) {
    throw new ApiError(404, 'RUTINA_NO_ENCONTRADA', 'No se encontró la rutina');
  }

  const [grupos, ejercicios] = await Promise.all([
    getRutinaGrupos(client, data.id),
    getRutinaEjercicios(client, data.id),
  ]);

  return {
    rutina: toRutinaDto(data),
    grupos,
    ejercicios: ordenarPorGrupo(ejercicios, grupos),
  };
}

export async function getRutinaDetalle(
  client: UserClient,
  id: string,
): Promise<RutinaDetalleDto> {
  const [rutina, grupos, ejercicios] = await Promise.all([
    getRutina(client, id),
    getRutinaGrupos(client, id),
    getRutinaEjercicios(client, id),
  ]);

  return {
    rutina,
    grupos,
    ejercicios: ordenarPorGrupo(ejercicios, grupos),
  };
}

export async function guardarRutina(
  client: UserClient,
  input: GuardarRutinaRequest,
): Promise<RutinaDto> {
  const grupos: Json = input.grupos.map((grupo) => ({
    titulo: grupo.titulo,
    nota: grupo.nota && grupo.nota.length > 0 ? grupo.nota : null,
    ejercicios: grupo.ejercicios.map((item) => ({
      ejercicioId: item.ejercicioId ?? null,
      nombreLibre: item.nombreLibre ?? null,
      guardarEnBiblioteca: item.guardarEnBiblioteca ?? false,
      categoria: item.categoria ?? null,
      medida: item.medida ?? null,
      series: item.series,
      repeticiones: item.repeticiones ?? null,
      duracionSegundos: item.duracionSegundos ?? null,
      descansoSegundos: item.descansoSegundos ?? null,
      notas: item.notas && item.notas.length > 0 ? item.notas : null,
    })),
  }));

  const { data, error } = await client.rpc('guardar_rutina', {
    p_rutina_id: input.id ?? null,
    p_alumno_id: input.alumnoId,
    p_nombre: input.nombre,
    p_etiqueta: input.etiqueta ?? null,
    p_grupos: grupos,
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
  input: DuplicarRutinaRequest,
): Promise<RutinaDto> {
  const { data, error } = await client.rpc('duplicar_rutina', {
    p_rutina_id: id,
    p_alumno_id: input.alumnoId,
  });

  if (error) {
    lanzarErrorRpc(error.message, 'No se pudo duplicar la rutina');
  }

  if (!data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo duplicar la rutina');
  }

  return toRutinaDto(data);
}

export async function eliminarRutina(client: UserClient, id: string): Promise<void> {
  const { data, error } = await client
    .from('rutina')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo eliminar la rutina');
  }

  if (!data) {
    throw new ApiError(404, 'RUTINA_NO_ENCONTRADA', 'No se encontró la rutina');
  }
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

export async function actualizarRutinaActiva(
  client: UserClient,
  id: string,
  input: ActualizarRutinaActivaRequest,
): Promise<RutinaDto> {
  const { data, error } = await client
    .from('rutina')
    .update({ activa: input.activa })
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo actualizar la rutina');
  }

  if (!data) {
    throw new ApiError(404, 'RUTINA_NO_ENCONTRADA', 'No se encontró la rutina');
  }

  return toRutinaDto(data);
}
