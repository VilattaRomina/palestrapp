import { describe, expect, it } from 'vitest';
import { guardarBoulderSchema, tipoMarcadorSchema } from './boulders';

describe('tipoMarcadorSchema', () => {
  it('acepta salida, mano, pie y top', () => {
    expect(tipoMarcadorSchema.options).toEqual(['salida', 'mano', 'pie', 'top']);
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
