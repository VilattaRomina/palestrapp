import { toAsistenciaDto } from '../lib/dto';
import { ApiError } from '../lib/errors';
import type { UserClient } from '../lib/supabase';
import type {
  AnularAsistenciaRequest,
  RegistrarMiAsistenciaRequest,
} from '../schemas/asistencias';
import type { AsistenciaDto } from '../types';

type CodigoRegistro =
  | 'FORBIDDEN'
  | 'SIN_PAGO_VIGENTE'
  | 'RUTINA_NO_DISPONIBLE'
  | 'RUTINA_REQUERIDA'
  | 'ASISTENCIA_ANULADA';

const erroresRegistro: Record<CodigoRegistro, { status: 403 | 409; message: string }> = {
  FORBIDDEN: {
    status: 403,
    message: 'No tenés permiso para registrar la asistencia',
  },
  SIN_PAGO_VIGENTE: {
    status: 409,
    message: 'El período actual no está pagado. Regularizá el pago con tu profe.',
  },
  RUTINA_NO_DISPONIBLE: {
    status: 409,
    message: 'La rutina no está disponible para registrar la asistencia',
  },
  RUTINA_REQUERIDA: {
    status: 409,
    message: 'Elegí una rutina activa para registrar la asistencia',
  },
  ASISTENCIA_ANULADA: {
    status: 409,
    message: 'La asistencia de hoy fue anulada. Consultá con tu profe.',
  },
};

const codigosRegistro = Object.keys(erroresRegistro) as CodigoRegistro[];

function errorDeRegistro(mensaje: string): ApiError {
  const codigo = codigosRegistro.find((candidate) => mensaje.includes(candidate));

  if (!codigo) {
    return new ApiError(500, 'INTERNAL_ERROR', 'No se pudo registrar la asistencia');
  }

  const { status, message } = erroresRegistro[codigo];
  return new ApiError(status, codigo, message);
}

export async function registrarMiAsistencia(
  client: UserClient,
  input: RegistrarMiAsistenciaRequest,
): Promise<AsistenciaDto> {
  const { data, error } = await client.rpc('registrar_mi_asistencia', {
    p_rutina_id: input.rutinaId ?? null,
  });

  if (error) {
    throw errorDeRegistro(error.message);
  }

  if (!data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo registrar la asistencia');
  }

  return toAsistenciaDto(data);
}

export async function getAsistencias(
  client: UserClient,
  alumnoId: string,
): Promise<AsistenciaDto[]> {
  const { data, error } = await client
    .from('asistencia')
    .select('*')
    .eq('alumno_id', alumnoId)
    .order('fecha', { ascending: false })
    .order('created_at', { ascending: false });

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar las asistencias');
  }

  return data.map(toAsistenciaDto);
}

export async function anularAsistencia(
  client: UserClient,
  id: string,
  input: AnularAsistenciaRequest,
  anuladaPor: string,
): Promise<AsistenciaDto> {
  const { data, error } = await client
    .from('asistencia')
    .update({
      anulada_en: new Date().toISOString(),
      anulada_por: anuladaPor,
      motivo_anulacion: input.motivo ?? null,
    })
    .eq('id', id)
    .is('anulada_en', null)
    .select('*')
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo anular la asistencia');
  }

  if (data) {
    return toAsistenciaDto(data);
  }

  const { data: actual, error: errorActual } = await client
    .from('asistencia')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (errorActual) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo anular la asistencia');
  }

  if (!actual) {
    throw new ApiError(404, 'ASISTENCIA_NO_ENCONTRADO', 'No se encontró la asistencia');
  }

  throw new ApiError(409, 'ASISTENCIA_YA_ANULADA', 'La asistencia ya estaba anulada');
}
