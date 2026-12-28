import { useCallback, useReducer } from 'react';
import type { MarcadorInput, TipoMarcador } from '@/services/types';
import {
  ESTADO_INICIAL_EDITOR,
  puedeEliminarMarcador,
  reducirEditorMarcadores,
  type ToqueMarcador,
} from '../lib/editorMarcadores';

export function useEditorMarcadores() {
  const [estado, dispatch] = useReducer(
    reducirEditorMarcadores,
    ESTADO_INICIAL_EDITOR,
  );

  const cargar = useCallback((marcadores: MarcadorInput[]) => {
    dispatch({ tipo: 'cargar', marcadores });
  }, []);

  const tocar = useCallback((toque: ToqueMarcador) => {
    dispatch({ tipo: 'tocar', toque });
  }, []);

  const seleccionar = useCallback((indice: number) => {
    dispatch({ tipo: 'seleccionar', indice });
  }, []);

  const elegirTipo = useCallback((marcadorTipo: TipoMarcador) => {
    dispatch({ tipo: 'elegir-tipo', marcadorTipo });
  }, []);

  const cerrarPanel = useCallback(() => {
    dispatch({ tipo: 'cerrar-panel' });
  }, []);

  const mover = useCallback((indice: number, marcador: MarcadorInput) => {
    dispatch({ tipo: 'mover', indice, marcador });
  }, []);

  const cambiarSecuencia = useCallback((secuencia: number | undefined) => {
    dispatch({ tipo: 'cambiar-secuencia', secuencia });
  }, []);

  const eliminarSeleccionado = useCallback(() => {
    dispatch({ tipo: 'eliminar-seleccionado' });
  }, []);

  const reemplazarMarcadores = useCallback((marcadores: MarcadorInput[]) => {
    dispatch({ tipo: 'reemplazar-marcadores', marcadores });
  }, []);

  return {
    seleccionado: estado.seleccionado,
    panelAbierto: estado.panelAbierto,
    borrador: estado.borrador,
    marcadores: estado.marcadores,
    puedeEliminar: puedeEliminarMarcador(estado),
    cargar,
    tocar,
    seleccionar,
    elegirTipo,
    cerrarPanel,
    mover,
    cambiarSecuencia,
    eliminarSeleccionado,
    reemplazarMarcadores,
  };
}
