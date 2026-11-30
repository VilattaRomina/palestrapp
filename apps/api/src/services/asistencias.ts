import { ApiError } from '../lib/errors';
import { toAsistenciaDto } from '../lib/dto';
import type { AdminClient } from '../lib/supabase';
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
