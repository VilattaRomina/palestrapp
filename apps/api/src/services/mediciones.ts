import { toMedicionDto } from '../lib/dto';
import { ApiError } from '../lib/errors';
import type { UserClient } from '../lib/supabase';
import type {
  ActualizarMedicionRequest,
  CrearMedicionRequest,
} from '../schemas/mediciones';
import type { FichaMedicionesDto, MedicionDto } from '../types';

export async function getMediciones(
  client: UserClient,
  alumnoId: string,
): Promise<FichaMedicionesDto> {
  const { data: mediciones, error } = await client
    .from('medicion')
    .select('*')
    .eq('alumno_id', alumnoId)
    .order('fecha', { ascending: false })
    .order('created_at', { ascending: false });

  if (error || !mediciones) {
    throw new ApiError(
      500,
      'INTERNAL_ERROR',
      'No se pudieron cargar las mediciones',
    );
  }

  return { mediciones: mediciones.map(toMedicionDto) };
}

export async function crearMedicion(
  client: UserClient,
  input: CrearMedicionRequest,
  createdBy: string,
): Promise<MedicionDto> {
  const { data, error } = await client
    .from('medicion')
    .insert({
      alumno_id: input.alumnoId,
      fecha: input.fecha,
      peso_kg: input.pesoKg ?? null,
      fuerza_max_derecha_kg: input.fuerzaMaxDerechaKg ?? null,
      fuerza_max_izquierda_kg: input.fuerzaMaxIzquierdaKg ?? null,
      relacion_fuerza_peso_derecha_pct:
        input.relacionFuerzaPesoDerechaPct ?? null,
      relacion_fuerza_peso_izquierda_pct:
        input.relacionFuerzaPesoIzquierdaPct ?? null,
      simetria_pct: input.simetriaPct ?? null,
      created_by: createdBy,
    })
    .select('*')
    .single();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo crear la medición');
  }

  if (!data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo crear la medición');
  }

  return toMedicionDto(data);
}

export async function actualizarMedicion(
  client: UserClient,
  id: string,
  input: ActualizarMedicionRequest,
): Promise<MedicionDto> {
  const { data, error } = await client
    .from('medicion')
    .update({
      fecha: input.fecha,
      peso_kg: input.pesoKg ?? null,
      fuerza_max_derecha_kg: input.fuerzaMaxDerechaKg ?? null,
      fuerza_max_izquierda_kg: input.fuerzaMaxIzquierdaKg ?? null,
      relacion_fuerza_peso_derecha_pct:
        input.relacionFuerzaPesoDerechaPct ?? null,
      relacion_fuerza_peso_izquierda_pct:
        input.relacionFuerzaPesoIzquierdaPct ?? null,
      simetria_pct: input.simetriaPct ?? null,
    })
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo actualizar la medición');
  }

  if (!data) {
    throw new ApiError(404, 'MEDICION_NO_ENCONTRADA', 'No se encontró la medición');
  }

  return toMedicionDto(data);
}

export async function eliminarMedicion(
  client: UserClient,
  id: string,
): Promise<void> {
  const { data, error } = await client
    .from('medicion')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo eliminar la medición');
  }

  if (!data) {
    throw new ApiError(404, 'MEDICION_NO_ENCONTRADA', 'No se encontró la medición');
  }
}
