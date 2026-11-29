import type { Json, RutinaEjercicioRow, RutinaRow } from '@pale/shared';
import { supabase } from './supabase';
import { guardarRutinaSchema } from './rutinasSchemas';
import type {
  AlumnoOpcion,
  GuardarRutinaInput,
  Rutina,
  RutinaConAlumno,
  RutinaDetalle,
  RutinaEjercicio,
} from './types';

const mensajesError: Record<string, string> = {
  FORBIDDEN: 'No tenés permiso para modificar rutinas',
  ALUMNO_NO_ENCONTRADO: 'No se encontró el alumno o está dado de baja',
  RUTINA_NO_ENCONTRADA: 'No se encontró la rutina',
  RUTINA_INVALIDA: 'La rutina tiene datos inválidos',
  NOMBRE_REQUERIDO: 'El nombre de la rutina es obligatorio',
};

function errorRutina(message: string, fallback: string): Error {
  return new Error(mensajesError[message] ?? fallback);
}

function toRutina(row: RutinaRow): Rutina {
  return {
    id: row.id,
    alumnoId: row.alumno_id,
    nombre: row.nombre,
    activa: row.activa,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toRutinaEjercicio(row: RutinaEjercicioRow, ejercicio?: { nombre: string; activo: boolean }): RutinaEjercicio {
  return {
    id: row.id,
    rutinaId: row.rutina_id,
    ejercicioId: row.ejercicio_id,
    ejercicioNombre: ejercicio?.nombre ?? 'Ejercicio',
    ejercicioActivo: ejercicio?.activo ?? false,
    orden: row.orden,
    series: row.series,
    ...(row.repeticiones === null ? {} : { repeticiones: row.repeticiones }),
    ...(row.duracion_segundos === null ? {} : { duracionSegundos: row.duracion_segundos }),
    ...(row.descanso_segundos === null ? {} : { descansoSegundos: row.descanso_segundos }),
    ...(row.notas === null ? {} : { notas: row.notas }),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getAlumnosConNombre(): Promise<Map<string, { nombre: string; activo: boolean }>> {
  const { data: alumnos, error } = await supabase
    .from('alumno')
    .select('id, usuario_id, activo');

  if (error) {
    throw new Error('No se pudieron cargar los alumnos');
  }

  if (alumnos.length === 0) {
    return new Map();
  }

  const { data: usuarios, error: usuariosError } = await supabase
    .from('usuario')
    .select('id, nombre')
    .in('id', alumnos.map((alumno) => alumno.usuario_id));

  if (usuariosError) {
    throw new Error('No se pudieron cargar los nombres de los alumnos');
  }

  const nombres = new Map(usuarios.map((usuario) => [usuario.id, usuario.nombre]));

  return new Map(
    alumnos.map((alumno) => [
      alumno.id,
      {
        nombre: nombres.get(alumno.usuario_id) ?? 'Alumno',
        activo: alumno.activo,
      },
    ]),
  );
}

export async function getAlumnosParaAsignar(): Promise<AlumnoOpcion[]> {
  const alumnos = await getAlumnosConNombre();

  return [...alumnos.entries()]
    .filter(([, alumno]) => alumno.activo)
    .map(([id, alumno]) => ({ id, nombre: alumno.nombre }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre));
}

export async function getRutinas(alumnoId: string): Promise<Rutina[]> {
  const { data, error } = await supabase
    .from('rutina')
    .select('*')
    .eq('alumno_id', alumnoId)
    .order('updated_at', { ascending: false });

  if (error) {
    throw new Error('No se pudieron cargar las rutinas');
  }

  return data.map(toRutina);
}

export async function getRutinasConAlumno(): Promise<RutinaConAlumno[]> {
  const [{ data, error }, alumnos] = await Promise.all([
    supabase.from('rutina').select('*').order('updated_at', { ascending: false }),
    getAlumnosConNombre(),
  ]);

  if (error) {
    throw new Error('No se pudieron cargar las rutinas');
  }

  return data.map((row) => ({
    ...toRutina(row),
    alumnoNombre: alumnos.get(row.alumno_id)?.nombre ?? 'Alumno',
  }));
}

export async function getRutina(id: string): Promise<Rutina | null> {
  const { data, error } = await supabase
    .from('rutina')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw new Error('No se pudo cargar la rutina');
  }

  return data ? toRutina(data) : null;
}

export async function getRutinaEjercicios(rutinaId: string): Promise<RutinaEjercicio[]> {
  const { data: items, error } = await supabase
    .from('rutina_ejercicio')
    .select('*')
    .eq('rutina_id', rutinaId)
    .order('orden', { ascending: true });

  if (error) {
    throw new Error('No se pudieron cargar los ejercicios de la rutina');
  }

  if (items.length === 0) {
    return [];
  }

  const { data: ejercicios, error: ejerciciosError } = await supabase
    .from('ejercicio')
    .select('id, nombre, activo')
    .in('id', items.map((item) => item.ejercicio_id));

  if (ejerciciosError) {
    throw new Error('No se pudieron cargar los ejercicios');
  }

  const ejerciciosPorId = new Map(ejercicios.map((ejercicio) => [ejercicio.id, ejercicio]));

  return items.map((item) => toRutinaEjercicio(item, ejerciciosPorId.get(item.ejercicio_id)));
}

export async function getRutinaActivaAlumno(
  alumnoId: string,
): Promise<RutinaDetalle | null> {
  const { data, error } = await supabase
    .from('rutina')
    .select('*')
    .eq('alumno_id', alumnoId)
    .eq('activa', true)
    .maybeSingle();

  if (error) {
    throw new Error('No se pudo cargar tu rutina');
  }

  if (!data) {
    return null;
  }

  return {
    rutina: toRutina(data),
    ejercicios: await getRutinaEjercicios(data.id),
  };
}

export async function getRutinaDetalle(id: string): Promise<RutinaDetalle> {
  const [rutina, ejercicios] = await Promise.all([getRutina(id), getRutinaEjercicios(id)]);

  if (!rutina) {
    throw new Error('No se encontró la rutina');
  }

  return { rutina, ejercicios };
}

export async function guardarRutina(input: GuardarRutinaInput): Promise<Rutina> {
  const parsed = guardarRutinaSchema.parse(input);

  const items: Json = parsed.ejercicios.map((item) => ({
    ejercicioId: item.ejercicioId,
    series: item.series,
    repeticiones: item.repeticiones ?? null,
    duracionSegundos: item.duracionSegundos ?? null,
    descansoSegundos: item.descansoSegundos ?? null,
    notas: item.notas && item.notas.length > 0 ? item.notas : null,
  }));

  const { data, error } = await supabase.rpc('guardar_rutina', {
    p_rutina_id: parsed.id ?? null,
    p_alumno_id: parsed.alumnoId,
    p_nombre: parsed.nombre,
    p_items: items,
  });

  if (error || !data) {
    throw errorRutina(error?.message ?? '', 'No se pudo guardar la rutina');
  }

  return toRutina(data);
}

export async function duplicarRutina(id: string): Promise<Rutina> {
  const { data, error } = await supabase.rpc('duplicar_rutina', {
    p_rutina_id: id,
  });

  if (error || !data) {
    throw errorRutina(error?.message ?? '', 'No se pudo duplicar la rutina');
  }

  return toRutina(data);
}

export async function asignarRutina(alumnoId: string, rutinaId: string): Promise<Rutina> {
  const { data, error } = await supabase.rpc('asignar_rutina', {
    p_rutina_id: rutinaId,
    p_alumno_id: alumnoId,
  });

  if (error || !data) {
    throw errorRutina(error?.message ?? '', 'No se pudo asignar la rutina');
  }

  return toRutina(data);
}
