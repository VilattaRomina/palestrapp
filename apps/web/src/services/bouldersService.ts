import { esGradoValido, type BoulderMarcadorRow, type BoulderRow, type Json } from '@pale/shared';
import { supabase } from './supabase';
import { guardarBoulderSchema } from './muroSchemas';
import type {
  Boulder,
  BoulderConMarcadores,
  GuardarBoulderInput,
  Marcador,
} from './types';

const mensajesError: Record<string, string> = {
  FORBIDDEN: 'No tenés permiso para modificar boulders',
  MURO_NO_ENCONTRADO: 'No se encontró el muro o está dado de baja',
  BOULDER_NO_ENCONTRADO: 'No se encontró el boulder',
  BOULDER_INVALIDO: 'El boulder tiene datos inválidos',
  NOMBRE_REQUERIDO: 'El nombre del boulder es obligatorio',
};

function errorBoulder(message: string, fallback: string): Error {
  return new Error(mensajesError[message] ?? fallback);
}

function toBoulder(row: BoulderRow): Boulder {
  if (!esGradoValido(row.grado)) {
    throw new Error('El boulder tiene un grado inválido');
  }

  return {
    id: row.id,
    muroFotoId: row.muro_foto_id,
    nombre: row.nombre,
    grado: row.grado,
    ...(row.color_toma === null ? {} : { colorToma: row.color_toma }),
    activo: row.activo,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toMarcador(row: BoulderMarcadorRow): Marcador {
  return {
    id: row.id,
    boulderId: row.boulder_id,
    tipo: row.tipo,
    x: row.x,
    y: row.y,
    rx: row.rx,
    ry: row.ry,
  };
}

export async function getBoulders(muroFotoId: string): Promise<BoulderConMarcadores[]> {
  const { data: boulders, error } = await supabase
    .from('boulder')
    .select('*')
    .eq('muro_foto_id', muroFotoId)
    .eq('activo', true)
    .order('created_at', { ascending: true });

  if (error) {
    throw new Error('No se pudieron cargar los boulders');
  }

  if (boulders.length === 0) {
    return [];
  }

  const { data: marcadores, error: errorMarcadores } = await supabase
    .from('boulder_marcador')
    .select('*')
    .in(
      'boulder_id',
      boulders.map((boulder) => boulder.id),
    )
    .order('created_at', { ascending: true });

  if (errorMarcadores) {
    throw new Error('No se pudieron cargar los marcadores');
  }

  const marcadoresPorBoulder = new Map<string, Marcador[]>();

  for (const marcador of marcadores) {
    const lista = marcadoresPorBoulder.get(marcador.boulder_id) ?? [];
    lista.push(toMarcador(marcador));
    marcadoresPorBoulder.set(marcador.boulder_id, lista);
  }

  return boulders.map((row) => ({
    ...toBoulder(row),
    marcadores: marcadoresPorBoulder.get(row.id) ?? [],
  }));
}

export async function guardarBoulder(input: GuardarBoulderInput): Promise<Boulder> {
  const parsed = guardarBoulderSchema.parse(input);

  const marcadores: Json = parsed.marcadores.map((marcador) => ({
    tipo: marcador.tipo,
    x: marcador.x,
    y: marcador.y,
    rx: marcador.rx,
    ry: marcador.ry,
  }));

  const { data, error } = await supabase.rpc('guardar_boulder', {
    p_boulder_id: parsed.id ?? null,
    p_muro_foto_id: parsed.muroFotoId,
    p_nombre: parsed.nombre,
    p_grado: parsed.grado,
    p_color_toma: parsed.colorToma && parsed.colorToma.length > 0 ? parsed.colorToma : null,
    p_marcadores: marcadores,
  });

  if (error || !data) {
    throw errorBoulder(error?.message ?? '', 'No se pudo guardar el boulder');
  }

  return toBoulder(data);
}

export async function eliminarBoulder(id: string): Promise<void> {
  const { error } = await supabase.from('boulder').update({ activo: false }).eq('id', id);

  if (error) {
    throw new Error('No se pudo eliminar el boulder');
  }
}
