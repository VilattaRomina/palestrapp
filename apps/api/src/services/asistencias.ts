import { toAsistenciaDto } from '../lib/dto';
import { ApiError } from '../lib/errors';
import type { AdminClient, UserClient } from '../lib/supabase';
import type { RegistrarAsistenciaRequest } from '../schemas/asistencias';
import type { AsistenciaDto } from '../types';

const mensajes: Record<string, string> = {
  ALUMNO_NO_ENCONTRADO: 'No se encontró el alumno o está dado de baja',
  SIN_PAGO_VIGENTE: 'El alumno no tiene el período actual pagado',
  FECHA_FUERA_DEL_PERIODO: 'La fecha no corresponde al mes actual',
  SIN_CLASES_DISPONIBLES: 'Al alumno no le quedan clases en el período',
  ASISTENCIA_DUPLICADA: 'Ya hay una asistencia registrada para esa fecha',
};

export async function registrarAsistencia(
  admin: AdminClient,
  input: RegistrarAsistenciaRequest,
): Promise<AsistenciaDto> {
  const { data, error } = await admin.rpc('registrar_asistencia', {
    p_alumno_id: input.alumnoId,
    p_fecha: input.fecha,
  });

  if (error) {
    const code = error.message;

    if (code in mensajes) {
      const status = code === 'ALUMNO_NO_ENCONTRADO' ? 404 : 409;
      throw new ApiError(status, code as ApiError['code'], mensajes[code] ?? 'Operación rechazada');
    }

    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo registrar la asistencia');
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

export async function eliminarAsistencia(client: UserClient, id: string): Promise<void> {
  const { data, error } = await client
    .from('asistencia')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo eliminar la asistencia');
  }

  if (!data) {
    throw new ApiError(404, 'ASISTENCIA_NO_ENCONTRADO', 'No se encontró la asistencia');
  }
}
