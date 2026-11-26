import { describe, expect, it } from 'vitest';
import { registrarAsistenciaFormSchema } from './asistenciaSchemas';

describe('registrarAsistenciaFormSchema', () => {
  it('acepta una fecha ISO', () => {
    expect(registrarAsistenciaFormSchema.safeParse({ fecha: '2026-11-17' }).success).toBe(true);
  });

  it('rechaza formatos que no son fecha ISO', () => {
    expect(registrarAsistenciaFormSchema.safeParse({ fecha: '17/11/2026' }).success).toBe(false);
    expect(registrarAsistenciaFormSchema.safeParse({ fecha: 'ayer' }).success).toBe(false);
  });
});
