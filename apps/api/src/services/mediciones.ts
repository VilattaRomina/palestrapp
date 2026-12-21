import { toMedicionDto, toTipoMedicionDto } from '../lib/dto';
import { ApiError } from '../lib/errors';
import { validarMedicionContraTipo } from '../lib/mediciones';
import type { UserClient } from '../lib/supabase';
import type {
  ActualizarMedicionRequest,
  CrearMedicionRequest,
} from '../schemas/mediciones';
import type { FichaMedicionesDto, MedicionDto } from '../types';

function errorDeNegocio(error: { message: string }): ApiError | null {
  if (error.message.includes('MEDICION_TIPO_INVALIDO')) {
    return new ApiError(
      400,
      'MEDICION_TIPO_INVALIDO',
      'El tipo de medición no existe',
    );
  }

  if (error.message.includes('MEDICION_TIPO_INACTIVO')) {
    return new ApiError(
      400,
      'MEDICION_TIPO_INACTIVO',
      'El tipo de medición está desactivado',
    );
  }

  if (error.message.includes('MEDICION_INVALIDA')) {
    return new ApiError(400, 'MEDICION_INVALIDA', 'La medición no es válida');
  }

  return null;
}

function lanzarErrorDeEscritura(
  error: { message: string },
  mensaje: string,
): never {
  throw errorDeNegocio(error) ?? new ApiError(500, 'INTERNAL_ERROR', mensaje);
}

async function getTipoParaMedicion(
  client: UserClient,
  codigo: string,
  opciones: { requiereActivo: boolean },
) {
  const { data, error } = await client
    .from('medicion_tipo')
    .select('*')
    .eq('codigo', codigo)
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo cargar el tipo de medición');
  }

  if (!data) {
    throw new ApiError(
      400,
      'MEDICION_TIPO_INVALIDO',
      'El tipo de medición no existe',
    );
  }

  if (opciones.requiereActivo && !data.activo) {
    throw new ApiError(
      400,
      'MEDICION_TIPO_INACTIVO',
      'El tipo de medición está desactivado',
    );
  }

  return data;
}

export async function getMediciones(
  client: UserClient,
  alumnoId: string,
): Promise<FichaMedicionesDto> {
  const [{ data: tipos, error: errorTipos }, { data: mediciones, error: errorMediciones }] =
    await Promise.all([
      client
        .from('medicion_tipo')
        .select('*')
        .order('orden', { ascending: true })
        .order('codigo', { ascending: true }),
      client
        .from('medicion')
        .select('*')
        .eq('alumno_id', alumnoId)
        .order('fecha', { ascending: false })
        .order('created_at', { ascending: false }),
    ]);

  if (errorTipos || !tipos) {
    throw new ApiError(
      500,
      'INTERNAL_ERROR',
      'No se pudieron cargar los tipos de medición',
    );
  }

  if (errorMediciones || !mediciones) {
    throw new ApiError(
      500,
      'INTERNAL_ERROR',
      'No se pudieron cargar las mediciones',
    );
  }

  return {
    tipos: tipos.map(toTipoMedicionDto),
    mediciones: mediciones.map(toMedicionDto),
  };
}

export async function crearMedicion(
  client: UserClient,
  input: CrearMedicionRequest,
  createdBy: string,
): Promise<MedicionDto> {
  const tipo = await getTipoParaMedicion(client, input.tipo, { requiereActivo: true });
  const normalizada = validarMedicionContraTipo(tipo, input);

  const { data, error } = await client
    .from('medicion')
    .insert({
      alumno_id: input.alumnoId,
      fecha: input.fecha,
      tipo: input.tipo,
      ...normalizada,
      created_by: createdBy,
    })
    .select('*')
    .single();

  if (error) {
    lanzarErrorDeEscritura(error, 'No se pudo crear la medición');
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
  const { data: actual, error: errorActual } = await client
    .from('medicion')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (errorActual) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo actualizar la medición');
  }

  if (!actual) {
    throw new ApiError(404, 'MEDICION_NO_ENCONTRADA', 'No se encontró la medición');
  }

  const tipo = await getTipoParaMedicion(client, input.tipo, {
    requiereActivo: input.tipo !== actual.tipo,
  });
  const normalizada = validarMedicionContraTipo(tipo, input);

  const { data, error } = await client
    .from('medicion')
    .update({
      fecha: input.fecha,
      tipo: input.tipo,
      ...normalizada,
    })
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) {
    lanzarErrorDeEscritura(error, 'No se pudo actualizar la medición');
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
