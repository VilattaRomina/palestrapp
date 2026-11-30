import { periodoActual } from '@pale/shared';
import { describe, expect, it } from 'vitest';
import { registrarAsistenciaFormSchema } from './asistenciaSchemas';

describe('registrarAsistenciaFormSchema', () => {
  it('acepta una fecha ISO del mes actual', () => {
    expect(registrarAsistenciaFormSchema.safeParse({ fecha: `${periodoActual()}-01` }).success).toBe(
      true,
    );
  });

  it('rechaza formatos que no son fecha ISO', () => {
    expect(registrarAsistenciaFormSchema.safeParse({ fecha: '17/11/2026' }).success).toBe(false);
    expect(registrarAsistenciaFormSchema.safeParse({ fecha: 'ayer' }).success).toBe(false);
  });

  it('rechaza fechas de otro mes', () => {
    expect(registrarAsistenciaFormSchema.safeParse({ fecha: '2020-01-01' }).success).toBe(false);
  });
});
