import type { AlumnoEstadoRow } from '@pale/shared';
import { supabase } from './supabase';
import { actualizarAlumnoSchema, crearAlumnoSchema } from './alumnosSchemas';
import { apiRequest } from './api/client';
import { alumnoSchema } from './api/schemas';
import type { ActualizarAlumnoInput, Alumno, AlumnoEstado, CrearAlumnoInput } from './types';

function toAlumnoEstado(row: AlumnoEstadoRow): AlumnoEstado {
  return {
    id: row.id,
    usuarioId: row.usuario_id,
    nombre: row.nombre,
    email: row.email,
    plan: row.plan,
    clasesPorPeriodo: row.clases_por_periodo,
    fechaAlta: row.fecha_alta,
    activo: row.activo,
    clasesRestantes: row.clases_restantes,
    periodoVigente: row.periodo_vigente,
    estadoPeriodoVigente: row.estado_periodo_vigente,
    alDia: row.al_dia,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getAlumnos(): Promise<AlumnoEstado[]> {
  const { data, error } = await supabase
    .from('alumno_estado')
    .select('*')
    .order('nombre', { ascending: true });

  if (error) {
    throw new Error('No se pudieron cargar los alumnos');
  }

  return data.map(toAlumnoEstado);
}

export async function getAlumno(id: string): Promise<AlumnoEstado | null> {
  const { data, error } = await supabase
    .from('alumno_estado')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw new Error('No se pudo cargar el alumno');
  }

  return data ? toAlumnoEstado(data) : null;
}

export async function getAlumnoEstadoPorUsuario(
  usuarioId: string,
): Promise<AlumnoEstado | null> {
  const { data, error } = await supabase
    .from('alumno_estado')
    .select('*')
    .eq('usuario_id', usuarioId)
    .maybeSingle();

  if (error) {
    throw new Error('No se pudo cargar tu estado');
  }

  return data ? toAlumnoEstado(data) : null;
}

export function crearAlumno(input: CrearAlumnoInput): Promise<Alumno> {
  const parsed = crearAlumnoSchema.parse(input);
  return apiRequest('/alumnos', alumnoSchema, { method: 'POST', body: parsed });
}

export async function actualizarAlumno(
  id: string,
  input: ActualizarAlumnoInput,
): Promise<AlumnoEstado> {
  const parsed = actualizarAlumnoSchema.parse(input);

  const { data, error } = await supabase
    .from('alumno')
    .update({
      plan: parsed.plan,
      clases_por_periodo: parsed.clasesPorPeriodo,
      fecha_alta: parsed.fechaAlta,
    })
    .eq('id', id)
    .select('id')
    .single();

  if (error || !data) {
    throw new Error('No se pudo actualizar el alumno');
  }

  const alumno = await getAlumno(id);

  if (!alumno) {
    throw new Error('No se pudo cargar el alumno actualizado');
  }

  return alumno;
}

export async function darDeBajaAlumno(id: string): Promise<void> {
  const { error } = await supabase.from('alumno').update({ activo: false }).eq('id', id);

  if (error) {
    throw new Error('No se pudo dar de baja al alumno');
  }
}
