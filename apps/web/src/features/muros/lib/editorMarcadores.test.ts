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

describe('tocar la foto', () => {
  it('al tocar vacío crea un borrador y abre el panel sin agregar el marcador', () => {
    const nuevo = reducirEditorMarcadores(ESTADO_INICIAL_EDITOR, {
      tipo: 'tocar',
      toque: { tipo: 'vacio', x: 0.25, y: 0.75 },
    });

    expect(nuevo.marcadores).toHaveLength(0);
    expect(nuevo.seleccionado).toBeNull();
    expect(nuevo.panelAbierto).toBe(true);
    expect(nuevo.borrador).toMatchObject({ tipo: 'mano', x: 0.25, y: 0.75 });
    expect(puedeEliminarMarcador(nuevo)).toBe(false);
  });

  it('elegir un tipo confirma el borrador, lo selecciona y cierra el panel', () => {
    const conBorrador = reducirEditorMarcadores(ESTADO_INICIAL_EDITOR, {
      tipo: 'tocar',
      toque: { tipo: 'vacio', x: 0.25, y: 0.75 },
    });
    const nuevo = reducirEditorMarcadores(conBorrador, {
      tipo: 'elegir-tipo',
      marcadorTipo: 'top',
    });

    expect(nuevo.marcadores).toHaveLength(1);
    expect(nuevo.marcadores[0]).toMatchObject({ tipo: 'top', x: 0.25, y: 0.75 });
    expect(nuevo.seleccionado).toBe(0);
    expect(nuevo.borrador).toBeNull();
    expect(nuevo.panelAbierto).toBe(false);
    expect(puedeEliminarMarcador(nuevo)).toBe(true);
  });

  it('cerrar el panel descarta el borrador sin agregar marcadores', () => {
    const conBorrador = reducirEditorMarcadores(ESTADO_INICIAL_EDITOR, {
      tipo: 'tocar',
      toque: { tipo: 'vacio', x: 0.25, y: 0.75 },
    });
    const nuevo = reducirEditorMarcadores(conBorrador, { tipo: 'cerrar-panel' });

    expect(nuevo.marcadores).toHaveLength(0);
    expect(nuevo.borrador).toBeNull();
    expect(nuevo.panelAbierto).toBe(false);
  });

  it('al tocar un marcador existente lo selecciona y abre el panel con su tipo', () => {
    const estado = estadoCon({ marcadores: [marcador('salida'), marcador('top')] });
    const nuevo = reducirEditorMarcadores(estado, {
      tipo: 'tocar',
      toque: { tipo: 'marcador', indice: 1 },
    });

    expect(nuevo.seleccionado).toBe(1);
    expect(nuevo.panelAbierto).toBe(true);
    expect(nuevo.borrador).toBeNull();
  });

  it('cambiar el tipo de un marcador existente lo actualiza y cierra el panel', () => {
    const estado = estadoCon({
      seleccionado: 0,
      panelAbierto: true,
      marcadores: [marcador('salida')],
    });
    const nuevo = reducirEditorMarcadores(estado, {
      tipo: 'elegir-tipo',
      marcadorTipo: 'pie',
    });

    expect(nuevo.marcadores[0]?.tipo).toBe('pie');
    expect(nuevo.seleccionado).toBe(0);
    expect(nuevo.panelAbierto).toBe(false);
  });

  it('tocar otro marcador descarta el borrador abierto', () => {
    const estado = estadoCon({
      borrador: marcador('mano', 0.2, 0.3),
      panelAbierto: true,
      marcadores: [marcador('salida')],
    });
    const nuevo = reducirEditorMarcadores(estado, {
      tipo: 'tocar',
      toque: { tipo: 'marcador', indice: 0 },
    });

    expect(nuevo.borrador).toBeNull();
    expect(nuevo.seleccionado).toBe(0);
    expect(nuevo.marcadores).toHaveLength(1);
  });
});

describe('selección y arrastre', () => {
  it('seleccionar un marcador para arrastrarlo cierra el panel', () => {
    const estado = estadoCon({
      seleccionado: 0,
      panelAbierto: true,
      marcadores: [marcador('salida'), marcador('mano')],
    });
    const nuevo = reducirEditorMarcadores(estado, { tipo: 'seleccionar', indice: 1 });

    expect(nuevo.seleccionado).toBe(1);
    expect(nuevo.panelAbierto).toBe(false);
    expect(nuevo.borrador).toBeNull();
  });

  it('mover actualiza solo el marcador indicado y lo selecciona', () => {
    const estado = estadoCon({
      marcadores: [marcador('salida'), marcador('mano')],
    });
    const movido = marcador('mano', 0.8, 0.2);
    const nuevo = reducirEditorMarcadores(estado, {
      tipo: 'mover',
      indice: 1,
      marcador: movido,
    });

    expect(nuevo.marcadores).toEqual([marcador('salida'), movido]);
    expect(nuevo.seleccionado).toBe(1);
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

  it('elimina solo el marcador seleccionado y cierra el panel', () => {
    const estado = estadoCon({
      seleccionado: 1,
      panelAbierto: true,
      marcadores: [marcador('salida'), marcador('mano'), marcador('top')],
    });

    expect(puedeEliminarMarcador(estado)).toBe(true);
    const nuevo = reducirEditorMarcadores(estado, {
      tipo: 'eliminar-seleccionado',
    });

    expect(nuevo.marcadores.map((item) => item.tipo)).toEqual(['salida', 'top']);
    expect(nuevo.seleccionado).toBeNull();
    expect(nuevo.panelAbierto).toBe(false);
  });
});

describe('secuencia de las tomas de mano', () => {
  it('crea una mano con la secuencia cargada en el borrador', () => {
    const conBorrador = reducirEditorMarcadores(ESTADO_INICIAL_EDITOR, {
      tipo: 'tocar',
      toque: { tipo: 'vacio', x: 0.25, y: 0.75 },
    });
    const conSecuencia = reducirEditorMarcadores(conBorrador, {
      tipo: 'cambiar-secuencia',
      secuencia: 2,
    });
    const nuevo = reducirEditorMarcadores(conSecuencia, {
      tipo: 'elegir-tipo',
      marcadorTipo: 'mano',
    });

    expect(nuevo.marcadores[0]).toMatchObject({ tipo: 'mano', secuencia: 2 });
  });

  it('descarta la secuencia si el borrador se confirma como otro tipo', () => {
    const conBorrador = reducirEditorMarcadores(ESTADO_INICIAL_EDITOR, {
      tipo: 'tocar',
      toque: { tipo: 'vacio', x: 0.25, y: 0.75 },
    });
    const conSecuencia = reducirEditorMarcadores(conBorrador, {
      tipo: 'cambiar-secuencia',
      secuencia: 3,
    });
    const nuevo = reducirEditorMarcadores(conSecuencia, {
      tipo: 'elegir-tipo',
      marcadorTipo: 'pie',
    });

    expect(nuevo.marcadores[0]).toMatchObject({ tipo: 'pie' });
    expect(nuevo.marcadores[0]).not.toHaveProperty('secuencia');
  });

  it('actualiza la secuencia de una mano existente', () => {
    const estado = estadoCon({
      seleccionado: 0,
      panelAbierto: true,
      marcadores: [{ ...marcador('mano'), secuencia: 1 }],
    });
    const nuevo = reducirEditorMarcadores(estado, {
      tipo: 'cambiar-secuencia',
      secuencia: 4,
    });

    expect(nuevo.marcadores[0]?.secuencia).toBe(4);
  });

  it('quitar la secuencia de una mano existente la elimina del marcador', () => {
    const estado = estadoCon({
      seleccionado: 0,
      panelAbierto: true,
      marcadores: [{ ...marcador('mano'), secuencia: 1 }],
    });
    const nuevo = reducirEditorMarcadores(estado, {
      tipo: 'cambiar-secuencia',
      secuencia: undefined,
    });

    expect(nuevo.marcadores[0]).not.toHaveProperty('secuencia');
  });

  it('no asigna secuencia a un marcador que no es mano', () => {
    const estado = estadoCon({
      seleccionado: 0,
      panelAbierto: true,
      marcadores: [marcador('pie')],
    });
    const nuevo = reducirEditorMarcadores(estado, {
      tipo: 'cambiar-secuencia',
      secuencia: 2,
    });

    expect(nuevo.marcadores[0]).not.toHaveProperty('secuencia');
  });

  it('cambiar el tipo de una mano a otro descarta la secuencia', () => {
    const estado = estadoCon({
      seleccionado: 0,
      panelAbierto: true,
      marcadores: [{ ...marcador('mano'), secuencia: 1 }],
    });
    const nuevo = reducirEditorMarcadores(estado, {
      tipo: 'elegir-tipo',
      marcadorTipo: 'pie',
    });

    expect(nuevo.marcadores[0]?.tipo).toBe('pie');
    expect(nuevo.marcadores[0]).not.toHaveProperty('secuencia');
  });
});

describe('carga y reemplazo', () => {
  it('carga marcadores sin selección ni panel abierto', () => {
    const nuevo = reducirEditorMarcadores(
      estadoCon({ seleccionado: 0, panelAbierto: true, borrador: marcador('pie') }),
      { tipo: 'cargar', marcadores: [marcador('mano')] },
    );

    expect(nuevo.seleccionado).toBeNull();
    expect(nuevo.panelAbierto).toBe(false);
    expect(nuevo.borrador).toBeNull();
    expect(nuevo.marcadores).toHaveLength(1);
  });

  it('reemplaza marcadores limpiando toda la interacción', () => {
    const nuevo = reducirEditorMarcadores(
      estadoCon({ seleccionado: 0, panelAbierto: true, borrador: marcador('pie') }),
      { tipo: 'reemplazar-marcadores', marcadores: [] },
    );

    expect(nuevo).toEqual(ESTADO_INICIAL_EDITOR);
  });
});
