import type { AsistenciaRow } from '@pale/shared';
import { apiRequest } from './api/client';
import { asistenciaSchema } from './api/schemas';
import { registrarAsistenciaFormSchema } from './asistenciaSchemas';
import { supabase } from './supabase';
import type { Asistencia, RegistrarAsistenciaInput } from './types';

function toAsistencia(row: AsistenciaRow): Asistencia {
  return {
    id: row.id,
    alumnoId: row.alumno_id,
    fecha: row.fecha,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getAsistencias(alumnoId: string): Promise<Asistencia[]> {
  const { data, error } = await supabase
    .from('asistencia')
    .select('*')
    .eq('alumno_id', alumnoId)
    .order('fecha', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error('No se pudieron cargar las asistencias');
  }

  return data.map(toAsistencia);
}

export function registrarAsistencia(input: RegistrarAsistenciaInput): Promise<Asistencia> {
  registrarAsistenciaFormSchema.parse({ fecha: input.fecha });
  return apiRequest('/asistencias', asistenciaSchema, { method: 'POST', body: input });
}

export async function eliminarAsistencia(id: string): Promise<void> {
  const { error } = await supabase.from('asistencia').delete().eq('id', id);

  if (error) {
    throw new Error('No se pudo eliminar la asistencia');
  }
}
