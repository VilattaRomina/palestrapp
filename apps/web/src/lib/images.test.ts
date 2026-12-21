import { describe, expect, it } from 'vitest';
import {
  escalarDimensiones,
  escalarParaContenedor,
  escalarParaCubrir,
  extensionDeBlob,
} from './images';

describe('escalarDimensiones', () => {
  it('reduce manteniendo la proporción cuando supera el máximo', () => {
    expect(escalarDimensiones(3200, 1600, 1600)).toEqual({ width: 1600, height: 800 });
  });

  it('no agranda imágenes más chicas que el máximo', () => {
    expect(escalarDimensiones(800, 600, 1600)).toEqual({ width: 800, height: 600 });
  });

  it('escala por el lado más largo en imágenes verticales', () => {
    expect(escalarDimensiones(1200, 2400, 1600)).toEqual({ width: 800, height: 1600 });
  });

  it('nunca devuelve dimensiones menores a 1', () => {
    expect(escalarDimensiones(1, 10000, 100)).toEqual({ width: 1, height: 100 });
  });

  it('falla con dimensiones inválidas', () => {
    expect(() => escalarDimensiones(0, 100, 1600)).toThrow();
    expect(() => escalarDimensiones(100, 100, 0)).toThrow();
  });
});

describe('escalarParaContenedor', () => {
  it('ajusta por ancho cuando la imagen es apaisada', () => {
    expect(escalarParaContenedor(1600, 800, 360, 520)).toEqual({ width: 360, height: 180 });
  });

  it('ajusta por alto cuando la imagen es vertical', () => {
    expect(escalarParaContenedor(800, 1600, 360, 520)).toEqual({ width: 260, height: 520 });
  });

  it('no agranda imágenes más chicas que el contenedor', () => {
    expect(escalarParaContenedor(300, 200, 360, 520)).toEqual({ width: 300, height: 200 });
  });
});

describe('escalarParaCubrir', () => {
  it('ajusta por alto y recorta el ancho cuando la imagen es apaisada', () => {
    expect(escalarParaCubrir(1600, 800, 360, 520)).toEqual({ width: 1040, height: 520 });
  });

  it('ajusta por ancho y recorta el alto cuando la imagen es vertical', () => {
    expect(escalarParaCubrir(800, 1600, 360, 520)).toEqual({ width: 360, height: 720 });
  });

  it('agranda imágenes más chicas para cubrir el contenedor', () => {
    expect(escalarParaCubrir(300, 200, 360, 520)).toEqual({ width: 780, height: 520 });
  });

  it('nunca deja una dimensión menor a la vista', () => {
    const dimensiones = escalarParaCubrir(1200, 799, 361, 520);

    expect(dimensiones.width).toBeGreaterThanOrEqual(361);
    expect(dimensiones.height).toBeGreaterThanOrEqual(520);
  });

  it('falla con dimensiones inválidas', () => {
    expect(() => escalarParaCubrir(0, 100, 320, 500)).toThrow();
    expect(() => escalarParaCubrir(100, 100, 0, 500)).toThrow();
  });
});

describe('extensionDeBlob', () => {
  it('elige la extensión según el tipo del blob', () => {
    expect(extensionDeBlob(new Blob([], { type: 'image/png' }))).toBe('png');
    expect(extensionDeBlob(new Blob([], { type: 'image/jpeg' }))).toBe('jpg');
    expect(extensionDeBlob(new Blob([], { type: 'image/webp' }))).toBe('webp');
  });
});
