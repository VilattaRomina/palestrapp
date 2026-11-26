import { describe, expect, it } from 'vitest';
import { actualizarPagoSchema, registrarPagoSchema } from './pagosSchemas';

const alumnoId = '00000000-0000-4000-8000-000000000001';

const base = {
  periodo: '2026-11',
  monto: 15000,
  fecha: '2026-11-01',
  estado: 'pagado' as const,
};

describe('registrarPagoSchema', () => {
  it('acepta un pago válido', () => {
    expect(registrarPagoSchema.safeParse({ ...base, alumnoId }).success).toBe(true);
  });

  it('acepta estado pendiente', () => {
    expect(
      registrarPagoSchema.safeParse({ ...base, alumnoId, estado: 'pendiente' }).success,
    ).toBe(true);
  });

  it('rechaza un período fuera de AAAA-MM', () => {
    expect(registrarPagoSchema.safeParse({ ...base, alumnoId, periodo: 'noviembre' }).success).toBe(
      false,
    );
    expect(registrarPagoSchema.safeParse({ ...base, alumnoId, periodo: '2026-13' }).success).toBe(
      false,
    );
    expect(registrarPagoSchema.safeParse({ ...base, alumnoId, periodo: '2026-00' }).success).toBe(
      false,
    );
  });

  it('rechaza monto negativo', () => {
    expect(registrarPagoSchema.safeParse({ ...base, alumnoId, monto: -1 }).success).toBe(false);
  });

  it('rechaza monto sin valor (NaN) con mensaje en español', () => {
    const resultado = registrarPagoSchema.safeParse({ ...base, alumnoId, monto: Number.NaN });
    expect(resultado.success).toBe(false);
    if (!resultado.success) {
      expect(resultado.error.issues[0]?.message).toBe('Ingresá el monto');
    }
  });

  it('rechaza estado desconocido', () => {
    expect(
      registrarPagoSchema.safeParse({ ...base, alumnoId, estado: 'cancelado' }).success,
    ).toBe(false);
  });

  it('rechaza alumnoId inválido', () => {
    expect(registrarPagoSchema.safeParse({ ...base, alumnoId: 'no-uuid' }).success).toBe(false);
  });
});

describe('actualizarPagoSchema', () => {
  it('acepta los mismos campos sin alumnoId', () => {
    expect(actualizarPagoSchema.safeParse(base).success).toBe(true);
  });

  it('rechaza fecha inválida', () => {
    expect(actualizarPagoSchema.safeParse({ ...base, fecha: 'ayer' }).success).toBe(false);
  });
});
