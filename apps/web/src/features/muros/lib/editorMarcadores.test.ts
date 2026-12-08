import { describe, expect, it } from 'vitest';
import type { MarcadorInput } from '@/services/types';
import {
  ESTADO_INICIAL_EDITOR,
  puedeEliminarMarcador,
  reducirEditorMarcadores,
  type EstadoEditorMarcadores,
} from './editorMarcadores';

function marcador(tipo: MarcadorInput['tipo'], x = 0.5, y = 0.5): MarcadorInput {
  return { tipo, x, y, rx: 0.06, ry: 0.045 };
}

function estadoCon(
  cambios: Partial<EstadoEditorMarcadores> = {},
): EstadoEditorMarcadores {
  return {
    ...ESTADO_INICIAL_EDITOR,
    ...cambios,
  };
}

describe('reducirEditorMarcadores al tocar', () => {
  it('no crea un marcador al tocar un espacio vacío en modo Mover', () => {
    const estado = estadoCon({
      seleccionado: 0,
      marcadores: [marcador('mano')],
    });

    const nuevo = reducirEditorMarcadores(estado, {
      tipo: 'tocar',
      toque: { tipo: 'vacio', x: 0.2, y: 0.3 },
    });

    expect(nuevo.marcadores).toHaveLength(1);
    expect(nuevo.seleccionado).toBeNull();
    expect(nuevo.herramienta).toBe('mover');
  });

  it('crea exactamente un marcador al tocar vacío en modo agregar y vuelve a Mover', () => {
    const nuevo = reducirEditorMarcadores(estadoCon({ herramienta: 'mano' }), {
      tipo: 'tocar',
      toque: { tipo: 'vacio', x: 0.25, y: 0.75 },
    });

    expect(nuevo.marcadores).toHaveLength(1);
    expect(nuevo.marcadores[0]).toMatchObject({
      tipo: 'mano',
      x: 0.25,
      y: 0.75,
    });
    expect(nuevo.seleccionado).toBe(0);
    expect(nuevo.herramienta).toBe('mover');
  });

  it('selecciona un marcador existente en modo agregar sin crear otro', () => {
    const estado = estadoCon({
      herramienta: 'pie',
      marcadores: [marcador('salida'), marcador('final')],
    });

    const nuevo = reducirEditorMarcadores(estado, {
      tipo: 'tocar',
      toque: { tipo: 'marcador', indice: 1 },
    });

    expect(nuevo.marcadores).toHaveLength(2);
    expect(nuevo.seleccionado).toBe(1);
    expect(nuevo.herramienta).toBe('pie');
  });

  it('deselecciona al tocar vacío en modo Mover', () => {
    const estado = estadoCon({
      seleccionado: 0,
      marcadores: [marcador('salida')],
    });

    const nuevo = reducirEditorMarcadores(estado, {
      tipo: 'tocar',
      toque: { tipo: 'vacio', x: 0.9, y: 0.1 },
    });

    expect(nuevo.seleccionado).toBeNull();
    expect(nuevo.marcadores).toHaveLength(1);
  });
});

describe('eliminar marcador seleccionado', () => {
  it('no elimina nada ni habilita el botón si no hay selección', () => {
    const estado = estadoCon({ marcadores: [marcador('mano')] });

    expect(puedeEliminarMarcador(estado)).toBe(false);
    expect(
      reducirEditorMarcadores(estado, { tipo: 'eliminar-seleccionado' }),
    ).toBe(estado);
  });

  it('elimina solo el marcador seleccionado', () => {
    const estado = estadoCon({
      seleccionado: 1,
      marcadores: [marcador('salida'), marcador('mano'), marcador('final')],
    });

    expect(puedeEliminarMarcador(estado)).toBe(true);
    const nuevo = reducirEditorMarcadores(estado, {
      tipo: 'eliminar-seleccionado',
    });

    expect(nuevo.marcadores.map((item) => item.tipo)).toEqual([
      'salida',
      'final',
    ]);
    expect(nuevo.seleccionado).toBeNull();
  });
});

describe('cambios de herramienta y carga', () => {
  it('cambia a una herramienta de tipo y quita la selección', () => {
    const estado = estadoCon({
      seleccionado: 0,
      marcadores: [marcador('salida')],
    });

    const nuevo = reducirEditorMarcadores(estado, {
      tipo: 'elegir-herramienta',
      herramienta: 'final',
    });

    expect(nuevo.herramienta).toBe('final');
    expect(nuevo.seleccionado).toBeNull();
  });

  it('carga marcadores en modo Mover sin selección', () => {
    const nuevo = reducirEditorMarcadores(
      estadoCon({ herramienta: 'pie', seleccionado: 0 }),
      { tipo: 'cargar', marcadores: [marcador('mano')] },
    );

    expect(nuevo.herramienta).toBe('mover');
    expect(nuevo.seleccionado).toBeNull();
    expect(nuevo.marcadores).toHaveLength(1);
  });
});
