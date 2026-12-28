import { describe, expect, it } from 'vitest';
import { guardarBoulderSchema, tipoMarcadorSchema } from './boulders';

describe('tipoMarcadorSchema', () => {
  it('acepta salida, mano, pie y top', () => {
    expect(tipoMarcadorSchema.options).toEqual(['salida', 'mano', 'pie', 'top']);
  });

  it('acepta secuencia opcional positiva en un marcador', () => {
    const resultado = guardarBoulderSchema.parse({
      muroFotoId: '00000000-0000-4000-8000-000000000000',
      nombre: 'Boulder',
      grado: '6a',
      marcadores: [{ tipo: 'mano', x: 0.5, y: 0.5, rx: 0.05, ry: 0.05, secuencia: 2 }],
    });

    expect(resultado.marcadores[0]?.secuencia).toBe(2);
  });

  it('rechaza secuencia no positiva o decimal', () => {
    expect(() => guardarBoulderSchema.parse({
      muroFotoId: '00000000-0000-4000-8000-000000000000',
      nombre: 'Boulder',
      grado: '6a',
      marcadores: [{ tipo: 'mano', x: 0.5, y: 0.5, rx: 0.05, ry: 0.05, secuencia: 0 }],
    })).toThrow();
    expect(() => guardarBoulderSchema.parse({
      muroFotoId: '00000000-0000-4000-8000-000000000000',
      nombre: 'Boulder',
      grado: '6a',
      marcadores: [{ tipo: 'mano', x: 0.5, y: 0.5, rx: 0.05, ry: 0.05, secuencia: 1.5 }],
    })).toThrow();
  });

  it('rechaza el viejo tipo final', () => {
    expect(() => guardarBoulderSchema.parse({
      muroFotoId: '00000000-0000-4000-8000-000000000000',
      nombre: 'Boulder',
      grado: '6a',
      marcadores: [{ tipo: 'final', x: 0.5, y: 0.5, rx: 0.05, ry: 0.05 }],
    })).toThrow();
  });
});
