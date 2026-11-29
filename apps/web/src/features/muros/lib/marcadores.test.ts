import { describe, expect, it } from 'vitest';
import {
  RADIO_MAXIMO,
  RADIO_MINIMO,
  crearMarcador,
  limitarMarcador,
  normalizar,
} from './marcadores';

describe('limitarMarcador', () => {
  it('mantiene un marcador dentro de la imagen', () => {
    const marcador = limitarMarcador({ tipo: 'mano', x: 1.2, y: -0.3, rx: 0.1, ry: 0.05 });

    expect(marcador.x).toBe(0.9);
    expect(marcador.y).toBe(0.05);
  });

  it('limita los radios al rango permitido', () => {
    const marcador = limitarMarcador({ tipo: 'pie', x: 0.5, y: 0.5, rx: 0, ry: 0.9 });

    expect(marcador.rx).toBe(RADIO_MINIMO);
    expect(marcador.ry).toBe(RADIO_MAXIMO);
  });

  it('no cambia un marcador ya válido', () => {
    const marcador = { tipo: 'final' as const, x: 0.4, y: 0.6, rx: 0.08, ry: 0.05 };

    expect(limitarMarcador(marcador)).toEqual(marcador);
  });
});

describe('crearMarcador', () => {
  it('crea el marcador centrado y con radios por defecto', () => {
    const marcador = crearMarcador('salida');

    expect(marcador).toMatchObject({ tipo: 'salida', x: 0.5, y: 0.5 });
    expect(marcador.rx).toBeGreaterThan(0);
    expect(marcador.ry).toBeGreaterThan(0);
  });
});

describe('normalizar', () => {
  it('convierte píxeles a coordenadas 0–1', () => {
    expect(normalizar(250, 1000)).toBe(0.25);
  });

  it('devuelve 0 si el total no es válido', () => {
    expect(normalizar(250, 0)).toBe(0);
  });

  it('recorta valores fuera de rango', () => {
    expect(normalizar(1200, 1000)).toBe(1);
    expect(normalizar(-10, 1000)).toBe(0);
  });
});
