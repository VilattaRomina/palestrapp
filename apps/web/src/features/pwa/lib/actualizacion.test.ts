import { describe, expect, it } from 'vitest';
import {
  debeMostrarAvisoActualizacion,
  detalleAvisoActualizacion,
  TITULO_AVISO_ACTUALIZACION,
} from './actualizacion';
import {
  CLAVE_RECARGA_PRELOAD,
  debeRecargarPorPreloadError,
  limpiarGuardaPreloadError,
  type AlmacenSesion,
} from './preloadError';

function crearAlmacen(): AlmacenSesion {
  const datos = new Map<string, string>();

  return {
    getItem: (clave) => datos.get(clave) ?? null,
    setItem: (clave, valor) => {
      datos.set(clave, valor);
    },
    removeItem: (clave) => {
      datos.delete(clave);
    },
  };
}

describe('aviso de actualización', () => {
  it('usa el título pedido', () => {
    expect(TITULO_AVISO_ACTUALIZACION).toBe('Hay una versión nueva');
  });

  it('menciona los cambios sin guardar cuando los hay', () => {
    expect(detalleAvisoActualizacion(true)).toBe(
      'Tenés cambios sin guardar; se van a perder si actualizás ahora.',
    );
  });

  it('no menciona cambios sin guardar cuando no los hay', () => {
    expect(detalleAvisoActualizacion(false)).toBe('Actualizá para usar la última versión.');
  });

  it('se muestra solo si hay una actualización y no se descartó en la sesión', () => {
    expect(debeMostrarAvisoActualizacion(true, false)).toBe(true);
    expect(debeMostrarAvisoActualizacion(true, true)).toBe(false);
    expect(debeMostrarAvisoActualizacion(false, false)).toBe(false);
  });

  it('vuelve a aparecer en la siguiente apertura tras descartarlo', () => {
    const descartadoEnLaAperturaAnterior = true;
    expect(debeMostrarAvisoActualizacion(true, descartadoEnLaAperturaAnterior)).toBe(false);
    expect(debeMostrarAvisoActualizacion(true, false)).toBe(true);
  });
});

describe('guarda de vite:preloadError', () => {
  it('permite recargar una sola vez por sesión', () => {
    const almacen = crearAlmacen();

    expect(debeRecargarPorPreloadError(almacen, 1000)).toBe(true);
    expect(almacen.getItem(CLAVE_RECARGA_PRELOAD)).toBe('1000');
    expect(debeRecargarPorPreloadError(almacen, 2000)).toBe(false);
    expect(debeRecargarPorPreloadError(almacen, 3000)).toBe(false);
  });

  it('vuelve a permitir recargar si se limpia la guarda', () => {
    const almacen = crearAlmacen();

    expect(debeRecargarPorPreloadError(almacen, 1000)).toBe(true);
    limpiarGuardaPreloadError(almacen);
    expect(debeRecargarPorPreloadError(almacen, 2000)).toBe(true);
  });
});
