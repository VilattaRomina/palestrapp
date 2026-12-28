import type { Json } from '@pale/shared';
import {
  toBoulderDto,
  toBoulderListadoDto,
  toMarcadorDto,
  type BoulderListadoJoinRow,
} from '../lib/dto';
import { ApiError } from '../lib/errors';
import type { UserClient } from '../lib/supabase';
import type { GuardarBoulderRequest } from '../schemas/boulders';
import type { BoulderConMarcadoresDto, BoulderDto, BoulderListadoDto } from '../types';

const SELECCION_LISTADO =
  'id, muro_foto_id, nombre, grado, activo, visible, fecha_vencimiento, created_at, updated_at, muro_foto!inner(id, muro_id, orden, path, thumb_path, muro!inner(id, nombre, activo)), boulder_marcador(id, boulder_id, tipo, x, y, rx, ry, created_at, updated_at)';

const mensajesError: Record<string, string> = {
  FORBIDDEN: 'No tenés permiso para modificar boulders',
  MURO_NO_ENCONTRADO: 'No se encontró el muro o está dado de baja',
  BOULDER_NO_ENCONTRADO: 'No se encontró el boulder',
  BOULDER_INVALIDO: 'El boulder tiene datos inválidos',
  NOMBRE_REQUERIDO: 'El nombre del boulder es obligatorio',
};

function estadoError(code: string): 400 | 403 | 404 {
  if (code === 'FORBIDDEN') {
    return 403;
  }

  if (code === 'MURO_NO_ENCONTRADO' || code === 'BOULDER_NO_ENCONTRADO') {
    return 404;
  }

  return 400;
}

function lanzarErrorRpc(code: string, fallback: string): never {
  throw new ApiError(
    estadoError(code),
    code as ApiError['code'],
    mensajesError[code] ?? fallback,
  );
}

export async function getBoulders(
  client: UserClient,
  muroFotoId: string,
): Promise<BoulderConMarcadoresDto[]> {
  const { data: boulders, error } = await client
    .from('boulder')
    .select('*')
    .eq('muro_foto_id', muroFotoId)
    .eq('activo', true)
    .order('created_at', { ascending: true });

  if (error || !boulders) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar los boulders');
  }

  if (boulders.length === 0) {
    return [];
  }

  const { data: marcadores, error: errorMarcadores } = await client
    .from('boulder_marcador')
    .select('*')
    .in(
      'boulder_id',
      boulders.map((boulder) => boulder.id),
    )
    .order('created_at', { ascending: true });

  if (errorMarcadores || !marcadores) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar los marcadores');
  }

  const marcadoresPorBoulder = new Map<string, ReturnType<typeof toMarcadorDto>[]>();

  for (const marcador of marcadores) {
    const lista = marcadoresPorBoulder.get(marcador.boulder_id) ?? [];
    lista.push(toMarcadorDto(marcador));
    marcadoresPorBoulder.set(marcador.boulder_id, lista);
  }

  return boulders.map((row) => ({
    ...toBoulderDto(row),
    marcadores: marcadoresPorBoulder.get(row.id) ?? [],
  }));
}

export async function getBouldersDisponibles(client: UserClient): Promise<BoulderDto[]> {
  const hoy = new Date().toISOString().slice(0, 10);
  const { data, error } = await client
    .from('boulder')
    .select('*')
    .eq('activo', true)
    .eq('visible', true)
    .or(`fecha_vencimiento.is.null,fecha_vencimiento.gte.${hoy}`)
    .order('created_at', { ascending: false });

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar los boulders');
  }

  return data.map(toBoulderDto);
}

export async function getBouldersListado(client: UserClient): Promise<BoulderListadoDto[]> {
  const { data, error } = await client
    .from('boulder')
    .select(SELECCION_LISTADO)
    .eq('activo', true)
    .eq('muro_foto.muro.activo', true)
    .order('created_at', { ascending: false })
    .returns<BoulderListadoJoinRow[]>();

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar los boulders');
  }

  return data
    .map((row) => toBoulderListadoDto(row))
    .filter((boulder): boulder is BoulderListadoDto => boulder !== null);
}

export async function getBoulder(client: UserClient, id: string): Promise<BoulderListadoDto> {
  const { data, error } = await client
    .from('boulder')
    .select(SELECCION_LISTADO)
    .eq('id', id)
    .eq('activo', true)
    .limit(1)
    .returns<BoulderListadoJoinRow[]>();

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo cargar el boulder');
  }

  const row = data[0];
  const boulder = row ? toBoulderListadoDto(row) : null;

  if (!boulder) {
    throw new ApiError(404, 'BOULDER_NO_ENCONTRADO', 'No se encontró el boulder');
  }

  return boulder;
}

export async function guardarBoulder(
  client: UserClient,
  input: GuardarBoulderRequest,
  id?: string,
): Promise<BoulderDto> {
  const marcadores: Json = input.marcadores.map((marcador) => ({
    tipo: marcador.tipo,
    x: marcador.x,
    y: marcador.y,
    rx: marcador.rx,
    ry: marcador.ry,
    ...(marcador.secuencia === undefined ? {} : { secuencia: marcador.secuencia }),
  }));

  const { data, error } = await client.rpc('guardar_boulder', {
    p_boulder_id: id ?? null,
    p_muro_foto_id: input.muroFotoId,
    p_nombre: input.nombre,
    p_grado: input.grado,
    p_marcadores: marcadores,
    p_fecha_vencimiento: input.fechaVencimiento ?? null,
  });

  if (error) {
    lanzarErrorRpc(error.message, 'No se pudo guardar el boulder');
  }

  if (!data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo guardar el boulder');
  }

  return toBoulderDto(data);
}

export async function setBoulderVisible(
  client: UserClient,
  id: string,
  visible: boolean,
): Promise<BoulderDto> {
  const { data, error } = await client
    .from('boulder')
    .update({ visible })
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo cambiar la visibilidad del boulder');
  }

  if (!data) {
    throw new ApiError(404, 'BOULDER_NO_ENCONTRADO', 'No se encontró el boulder');
  }

  return toBoulderDto(data);
}

export async function eliminarBoulder(client: UserClient, id: string): Promise<void> {
  const { data, error } = await client
    .from('boulder')
    .update({ activo: false })
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo eliminar el boulder');
  }

  if (!data) {
    throw new ApiError(404, 'BOULDER_NO_ENCONTRADO', 'No se encontró el boulder');
  }
}
