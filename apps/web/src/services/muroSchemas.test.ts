import { describe, expect, it } from 'vitest';
import {
  guardarBoulderSchema,
  marcadorInputSchema,
  muroSchema,
  visibilidadBoulderSchema,
} from './muroSchemas';

const muroFotoId = '00000000-0000-4000-8000-000000000000';

describe('muroSchema', () => {
  it('recorta el nombre y acepta descripción vacía', () => {
    expect(muroSchema.parse({ nombre: '  Placa  ', descripcion: '' })).toEqual({
      nombre: 'Placa',
      descripcion: '',
    });
  });

  it('rechaza nombres vacíos', () => {
    expect(() => muroSchema.parse({ nombre: '   ' })).toThrow();
  });
});

describe('marcadorInputSchema', () => {
  it('acepta coordenadas y radios normalizados', () => {
    const marcador = { tipo: 'mano', x: 0.2, y: 0.8, rx: 0.05, ry: 0.04 };

    expect(marcadorInputSchema.parse(marcador)).toEqual(marcador);
  });

  it('acepta top y rechaza el viejo tipo final', () => {
    const marcador = { tipo: 'top', x: 0.2, y: 0.8, rx: 0.05, ry: 0.04 };

    expect(marcadorInputSchema.parse(marcador)).toEqual(marcador);
    expect(() =>
      marcadorInputSchema.parse({ ...marcador, tipo: 'final' }),
    ).toThrow();
  });

  it('rechaza coordenadas fuera de la imagen', () => {
    expect(() =>
      marcadorInputSchema.parse({ tipo: 'pie', x: 1.2, y: 0.5, rx: 0.05, ry: 0.04 }),
    ).toThrow();
  });

  it('rechaza radios no positivos o demasiado grandes', () => {
    expect(() =>
      marcadorInputSchema.parse({ tipo: 'top', x: 0.5, y: 0.5, rx: 0, ry: 0.04 }),
    ).toThrow();
    expect(() =>
      marcadorInputSchema.parse({ tipo: 'top', x: 0.5, y: 0.5, rx: 0.6, ry: 0.04 }),
    ).toThrow();
  });
});

describe('guardarBoulderSchema', () => {
  it('acepta un boulder válido con grado canónico', () => {
    const input = {
      muroFotoId,
      nombre: 'El del diedro',
      grado: '6b+',
      marcadores: [{ tipo: 'salida', x: 0.5, y: 0.9, rx: 0.05, ry: 0.04 }],
    };

    expect(guardarBoulderSchema.parse(input)).toEqual(input);
  });

  it('rechaza grados fuera de la escala francesa', () => {
    expect(() =>
      guardarBoulderSchema.parse({
        muroFotoId,
        nombre: 'Boulder',
        grado: 'V5',
        marcadores: [],
      }),
    ).toThrow();
  });

  it('valida el cuerpo de visibilidad', () => {
    expect(visibilidadBoulderSchema.parse({ visible: false })).toEqual({ visible: false });
    expect(() => visibilidadBoulderSchema.parse({ visible: 'no' })).toThrow();
  });

  it('permite un boulder sin marcadores', () => {
    expect(() =>
      guardarBoulderSchema.parse({
        muroFotoId,
        nombre: 'Boulder',
        grado: '4',
        marcadores: [],
      }),
    ).not.toThrow();
  });
});
