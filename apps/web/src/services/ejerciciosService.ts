import type { EjercicioRow } from '@pale/shared';
import { supabase } from './supabase';
import { actualizarEjercicioSchema, crearEjercicioSchema } from './rutinasSchemas';
import type { ActualizarEjercicioInput, CrearEjercicioInput, Ejercicio } from './types';

function toEjercicio(row: EjercicioRow): Ejercicio {
  return {
    id: row.id,
    nombre: row.nombre,
    activo: row.activo,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getEjercicios(): Promise<Ejercicio[]> {
  const { data, error } = await supabase
    .from('ejercicio')
    .select('*')
    .order('activo', { ascending: false })
    .order('nombre', { ascending: true });

  if (error) {
    throw new Error('No se pudieron cargar los ejercicios');
  }

  return data.map(toEjercicio);
}

export async function crearEjercicio(input: CrearEjercicioInput): Promise<Ejercicio> {
  const parsed = crearEjercicioSchema.parse(input);
  const { data, error } = await supabase
    .from('ejercicio')
    .insert({ nombre: parsed.nombre })
    .select('*')
    .single();

  if (error || !data) {
    throw new Error('No se pudo crear el ejercicio');
  }

  return toEjercicio(data);
}

export async function actualizarEjercicio(
  id: string,
  input: ActualizarEjercicioInput,
): Promise<Ejercicio> {
  const parsed = actualizarEjercicioSchema.parse(input);
  const { data, error } = await supabase
    .from('ejercicio')
    .update({ nombre: parsed.nombre })
    .eq('id', id)
    .select('*')
    .single();

  if (error || !data) {
    throw new Error('No se pudo actualizar el ejercicio');
  }

  return toEjercicio(data);
}

export async function archivarEjercicio(id: string): Promise<Ejercicio> {
  const { data, error } = await supabase
    .from('ejercicio')
    .update({ activo: false })
    .eq('id', id)
    .select('*')
    .single();

  if (error || !data) {
    throw new Error('No se pudo archivar el ejercicio');
  }

  return toEjercicio(data);
}
