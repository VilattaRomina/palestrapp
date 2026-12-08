import type { MarcadorInput, TipoMarcador } from '@/services/types';
import { crearMarcador } from './marcadores';

export type HerramientaMarcador = 'mover' | TipoMarcador;

export interface EstadoEditorMarcadores {
  herramienta: HerramientaMarcador;
  seleccionado: number | null;
  marcadores: MarcadorInput[];
}

export type ToqueMarcador =
  | { tipo: 'vacio'; x: number; y: number }
  | { tipo: 'marcador'; indice: number };

export type AccionEditorMarcadores =
  | { tipo: 'cargar'; marcadores: MarcadorInput[] }
  | { tipo: 'elegir-herramienta'; herramienta: HerramientaMarcador }
  | { tipo: 'tocar'; toque: ToqueMarcador }
  | { tipo: 'mover'; indice: number; marcador: MarcadorInput }
  | { tipo: 'eliminar-seleccionado' }
  | { tipo: 'reemplazar-marcadores'; marcadores: MarcadorInput[] };

export const ESTADO_INICIAL_EDITOR: EstadoEditorMarcadores = {
  herramienta: 'mover',
  seleccionado: null,
  marcadores: [],
};

function esHerramientaAgregar(
  herramienta: HerramientaMarcador,
): herramienta is TipoMarcador {
  return herramienta !== 'mover';
}

function indiceValido(estado: EstadoEditorMarcadores, indice: number): boolean {
  return indice >= 0 && indice < estado.marcadores.length;
}

export function puedeEliminarMarcador(estado: EstadoEditorMarcadores): boolean {
  return estado.seleccionado !== null && indiceValido(estado, estado.seleccionado);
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
    };
  }

  if (!esHerramientaAgregar(estado.herramienta)) {
    return {
      ...estado,
      seleccionado: null,
    };
  }

  const nuevo = crearMarcador(estado.herramienta, toque.x, toque.y);
  const marcadores = [...estado.marcadores, nuevo];

  return {
    herramienta: 'mover',
    seleccionado: marcadores.length - 1,
    marcadores,
  };
}

export function reducirEditorMarcadores(
  estado: EstadoEditorMarcadores,
  accion: AccionEditorMarcadores,
): EstadoEditorMarcadores {
  switch (accion.tipo) {
    case 'cargar':
      return {
        herramienta: 'mover',
        seleccionado: null,
        marcadores: accion.marcadores,
      };
    case 'elegir-herramienta':
      return {
        ...estado,
        herramienta: accion.herramienta,
        seleccionado: null,
      };
    case 'tocar':
      return tocar(estado, accion.toque);
    case 'mover':
      if (!indiceValido(estado, accion.indice)) {
        return estado;
      }

      return {
        ...estado,
        seleccionado: accion.indice,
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
        marcadores: estado.marcadores.filter(
          (_, indice) => indice !== estado.seleccionado,
        ),
      };
    }
    case 'reemplazar-marcadores':
      return {
        herramienta: 'mover',
        seleccionado: null,
        marcadores: accion.marcadores,
      };
  }
}
