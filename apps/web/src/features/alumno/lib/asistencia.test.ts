import { describe, expect, it } from 'vitest';
import { ApiRequestError } from '@/services/api/errors';
import {
  MENSAJE_ERROR_CONEXION_ASISTENCIA,
  mensajeErrorAsistencia,
} from './asistencia';

describe('mensajeErrorAsistencia', () => {
  it('usa un mensaje claro ante un error de conexión', () => {
    const error = new ApiRequestError(0, 'NETWORK_ERROR', 'No se pudo conectar con la API');

    expect(mensajeErrorAsistencia(error)).toBe(MENSAJE_ERROR_CONEXION_ASISTENCIA);
  });

  it('muestra el mensaje público de la API para otros errores', () => {
    const error = new ApiRequestError(
      409,
      'SIN_PAGO_VIGENTE',
      'El período actual no está pagado. Regularizá el pago con tu profe.',
    );

    expect(mensajeErrorAsistencia(error)).toBe(error.message);
  });

  it('usa un fallback ante errores desconocidos', () => {
    expect(mensajeErrorAsistencia(new Error('detalle interno'))).toBe(
      'No se pudo registrar la asistencia. Intentá de nuevo.',
    );
  });
});
