import { describe, expect, it } from 'vitest';
import {
  alumnoEstadoSchema,
  alumnosEstadoSchema,
  asistenciaSchema,
  muroSchema,
  pagoSchema,
} from './schemas';

const offsetPostgres = '2026-11-29T22:54:24.617665+00:00';

const alumnoReal = {
  id: '620008ea-e018-467f-8d4c-493b45488d73',
  usuarioId: 'f6b073dd-31b7-4a5d-af86-6ca729d763fb',
  nombre: 'Alumno Test',
  apellido: 'E2E',
  email: 'alumno.e2e@test.com',
  plan: 'Boulder mensual',
  clasesPorPeriodo: 8,
  fechaAlta: '2026-11-29',
  activo: true,
  clasesRestantes: 7,
  periodoVigente: '2026-11',
  estadoPeriodoVigente: 'pagado',
  alDia: true,
  asistioHoy: true,
  asistenciasPeriodo: 3,
  createdAt: offsetPostgres,
  updatedAt: offsetPostgres,
};

describe('schemas de respuestas', () => {
  it('acepta los timestamps con offset que devuelve PostgREST', () => {
    expect(alumnoEstadoSchema.safeParse(alumnoReal).success).toBe(true);
  });

  it('acepta una lista real de alumnos', () => {
    const resultado = alumnosEstadoSchema.safeParse([
      alumnoReal,
      {
        ...alumnoReal,
        id: '59571e82-ee7c-49c5-86bd-5eab1db23179',
        usuarioId: 'c9e98114-efad-445d-a7e8-720ad10a1413',
        nombre: 'Lucía',
        apellido: 'Paz',
        email: 'lucia@test.com',
        estadoPeriodoVigente: null,
        alDia: false,
      },
    ]);

    expect(resultado.success).toBe(true);
  });

  it('sigue aceptando timestamps con Z', () => {
    const conZ = { ...alumnoReal, createdAt: '2026-11-29T22:54:24Z', updatedAt: '2026-11-29T22:54:24.617Z' };

    expect(alumnoEstadoSchema.safeParse(conZ).success).toBe(true);
  });

  it('acepta pagos y muros con el mismo formato de fecha', () => {
    const pago = {
      id: 'c1a9e2f4-5b6d-4a8e-9f0b-2d3c4e5f6a70',
      alumnoId: '620008ea-e018-467f-8d4c-493b45488d73',
      periodo: '2026-11',
      monto: 25000,
      fecha: '2026-11-01',
      estado: 'pagado',
      createdAt: offsetPostgres,
      updatedAt: offsetPostgres,
    };
    const muro = {
      id: 'b1a9e2f4-5b6d-4a8e-9f0b-2d3c4e5f6a70',
      nombre: 'Muro 1',
      activo: true,
      createdAt: offsetPostgres,
      updatedAt: offsetPostgres,
    };

    expect(pagoSchema.safeParse(pago).success).toBe(true);
    expect(muroSchema.safeParse(muro).success).toBe(true);
  });

  it('acepta asistencias activas y anuladas', () => {
    const asistencia = {
      id: '3f2504e0-4f89-41d3-9a0c-0305e82c3301',
      alumnoId: '620008ea-e018-467f-8d4c-493b45488d73',
      fecha: '2026-11-29',
      createdAt: offsetPostgres,
      updatedAt: offsetPostgres,
    };

    expect(asistenciaSchema.safeParse(asistencia).success).toBe(true);
    expect(
      asistenciaSchema.safeParse({
        ...asistencia,
        anuladaEn: '2026-11-29T23:00:00.000Z',
        anuladaPor: 'f6b073dd-31b7-4a5d-af86-6ca729d763fb',
        motivoAnulacion: 'Error de carga',
      }).success,
    ).toBe(true);
  });
});
