import type { MarcadorInput, TipoMarcador } from '@/services/types';
import { crearMarcador } from './marcadores';

export interface EstadoEditorMarcadores {
  seleccionado: number | null;
  panelAbierto: boolean;
  borrador: MarcadorInput | null;
  marcadores: MarcadorInput[];
}

export type ToqueMarcador =
  | { tipo: 'vacio'; x: number; y: number }
  | { tipo: 'marcador'; indice: number };

export type AccionEditorMarcadores =
  | { tipo: 'cargar'; marcadores: MarcadorInput[] }
  | { tipo: 'tocar'; toque: ToqueMarcador }
  | { tipo: 'seleccionar'; indice: number }
  | { tipo: 'elegir-tipo'; marcadorTipo: TipoMarcador }
  | { tipo: 'cerrar-panel' }
  | { tipo: 'mover'; indice: number; marcador: MarcadorInput }
  | { tipo: 'eliminar-seleccionado' }
  | { tipo: 'reemplazar-marcadores'; marcadores: MarcadorInput[] };

export const ESTADO_INICIAL_EDITOR: EstadoEditorMarcadores = {
  seleccionado: null,
  panelAbierto: false,
  borrador: null,
  marcadores: [],
};

function indiceValido(estado: EstadoEditorMarcadores, indice: number): boolean {
  return indice >= 0 && indice < estado.marcadores.length;
}

export function puedeEliminarMarcador(estado: EstadoEditorMarcadores): boolean {
  return (
    estado.borrador === null &&
    estado.seleccionado !== null &&
    indiceValido(estado, estado.seleccionado)
  );
}

function tocar(
  estado: EstadoEditorMarcadores,
  toque: ToqueMarcador,
): EstadoEditorMarcadores {
  if (toque.tipo === 'marcador') {
    if (!indiceValido(estado, toque.indice)) {
      return estado;
    }

    return {
      ...estado,
      seleccionado: toque.indice,
      borrador: null,
      panelAbierto: true,
    };
  }

  return {
    ...estado,
    seleccionado: null,
    borrador: crearMarcador('mano', toque.x, toque.y),
    panelAbierto: true,
  };
}

export function reducirEditorMarcadores(
  estado: EstadoEditorMarcadores,
  accion: AccionEditorMarcadores,
): EstadoEditorMarcadores {
  switch (accion.tipo) {
    case 'cargar':
    case 'reemplazar-marcadores':
      return {
        ...ESTADO_INICIAL_EDITOR,
        marcadores: accion.marcadores,
      };
    case 'tocar':
      return tocar(estado, accion.toque);
    case 'seleccionar':
      if (!indiceValido(estado, accion.indice)) {
        return estado;
      }

      return {
        ...estado,
        seleccionado: accion.indice,
        borrador: null,
        panelAbierto: false,
      };
    case 'elegir-tipo': {
      if (estado.borrador) {
        const confirmado = { ...estado.borrador, tipo: accion.marcadorTipo };
        const marcadores = [...estado.marcadores, confirmado];

        return {
          ...estado,
          seleccionado: marcadores.length - 1,
          borrador: null,
          panelAbierto: false,
          marcadores,
        };
      }

      if (!puedeEliminarMarcador(estado) || estado.seleccionado === null) {
        return estado;
      }

      return {
        ...estado,
        borrador: null,
        panelAbierto: false,
        marcadores: estado.marcadores.map((marcador, indice) =>
          indice === estado.seleccionado
            ? { ...marcador, tipo: accion.marcadorTipo }
            : marcador,
        ),
      };
    }
    case 'cerrar-panel':
      return {
        ...estado,
        borrador: null,
        panelAbierto: false,
      };
    case 'mover':
      if (!indiceValido(estado, accion.indice)) {
        return estado;
      }

      return {
        ...estado,
        seleccionado: accion.indice,
        borrador: null,
        panelAbierto: false,
        marcadores: estado.marcadores.map((marcador, indice) =>
          indice === accion.indice ? accion.marcador : marcador,
        ),
      };
    case 'eliminar-seleccionado': {
      if (!puedeEliminarMarcador(estado) || estado.seleccionado === null) {
        return estado;
      }

      return {
        ...estado,
        seleccionado: null,
        borrador: null,
        panelAbierto: false,
        marcadores: estado.marcadores.filter(
          (_, indice) => indice !== estado.seleccionado,
        ),
      };
    }
  }
}
