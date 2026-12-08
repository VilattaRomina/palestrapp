import { useCallback, useReducer } from 'react';
import type { MarcadorInput } from '@/services/types';
import {
  ESTADO_INICIAL_EDITOR,
  puedeEliminarMarcador,
  reducirEditorMarcadores,
  type HerramientaMarcador,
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

  const elegirHerramienta = useCallback((herramienta: HerramientaMarcador) => {
    dispatch({ tipo: 'elegir-herramienta', herramienta });
  }, []);

  const tocar = useCallback((toque: ToqueMarcador) => {
    dispatch({ tipo: 'tocar', toque });
  }, []);

  const mover = useCallback((indice: number, marcador: MarcadorInput) => {
    dispatch({ tipo: 'mover', indice, marcador });
  }, []);

  const eliminarSeleccionado = useCallback(() => {
    dispatch({ tipo: 'eliminar-seleccionado' });
  }, []);

  const reemplazarMarcadores = useCallback((marcadores: MarcadorInput[]) => {
    dispatch({ tipo: 'reemplazar-marcadores', marcadores });
  }, []);

  return {
    herramienta: estado.herramienta,
    seleccionado: estado.seleccionado,
    marcadores: estado.marcadores,
    puedeEliminar: puedeEliminarMarcador(estado),
    cargar,
    elegirHerramienta,
    tocar,
    mover,
    eliminarSeleccionado,
    reemplazarMarcadores,
  };
}
