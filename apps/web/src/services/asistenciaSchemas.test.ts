import { describe, expect, it } from 'vitest';
import { anularAsistenciaSchema, registrarMiAsistenciaSchema } from './asistenciaSchemas';

const rutinaId = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';

describe('registrarMiAsistenciaSchema', () => {
  it('acepta un cuerpo vacío o una rutina válida', () => {
    expect(registrarMiAsistenciaSchema.safeParse({}).success).toBe(true);
    expect(registrarMiAsistenciaSchema.safeParse({ rutinaId }).success).toBe(true);
  });

  it('rechaza una rutina que no es UUID', () => {
    expect(registrarMiAsistenciaSchema.safeParse({ rutinaId: 'invalida' }).success).toBe(false);
  });

  it('rechaza datos que el cliente no debe enviar', () => {
    expect(
      registrarMiAsistenciaSchema.safeParse({
        rutinaId,
        alumnoId: rutinaId,
        fecha: '2026-11-23',
      }).success,
    ).toBe(false);
  });
});

describe('anularAsistenciaSchema', () => {
  it('acepta un motivo opcional y lo recorta', () => {
    expect(anularAsistenciaSchema.safeParse({}).success).toBe(true);
    const resultado = anularAsistenciaSchema.safeParse({ motivo: '  Error de carga  ' });
    expect(resultado.success).toBe(true);
    if (resultado.success) {
      expect(resultado.data.motivo).toBe('Error de carga');
    }
  });

  it('rechaza un motivo vacío o demasiado largo', () => {
    expect(anularAsistenciaSchema.safeParse({ motivo: '   ' }).success).toBe(false);
    expect(anularAsistenciaSchema.safeParse({ motivo: 'a'.repeat(501) }).success).toBe(false);
  });

  it('rechaza campos extra', () => {
    expect(anularAsistenciaSchema.safeParse({ motivo: 'ok', alumnoId: rutinaId }).success).toBe(
      false,
    );
  });
});
