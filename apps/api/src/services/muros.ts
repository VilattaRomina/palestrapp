import {
  toMuroDto,
  toMuroFotoDto,
  toMuroFotoGaleriaDto,
  type MuroFotoGaleriaJoinRow,
} from '../lib/dto';
import { ApiError } from '../lib/errors';
import type { UserClient } from '../lib/supabase';
import type { CrearFotoRequest, MuroInput } from '../schemas/muros';
import type {
  MuroDto,
  MuroFotoDto,
  MuroFotoGaleriaDto,
  MuroResumenDto,
} from '../types';

const BUCKET = 'muros';

function descripcionONull(descripcion: string | undefined): string | null {
  return descripcion && descripcion.length > 0 ? descripcion : null;
}

export async function getMuros(client: UserClient): Promise<MuroDto[]> {
  const { data, error } = await client
    .from('muro')
    .select('*')
    .eq('activo', true)
    .order('nombre', { ascending: true });

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar los muros');
  }

  return data.map(toMuroDto);
}

export async function getMurosResumen(client: UserClient): Promise<MuroResumenDto[]> {
  const muros = await getMuros(client);

  if (muros.length === 0) {
    return [];
  }

  const { data: fotos, error: fotosError } = await client
    .from('muro_foto')
    .select('id, muro_id, thumb_path, orden')
    .in(
      'muro_id',
      muros.map((muro) => muro.id),
    )
    .order('orden', { ascending: true });

  if (fotosError || !fotos) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar las fotos de los muros');
  }

  const fotoIds = fotos.map((foto) => foto.id);
  const conteoPorFoto = new Map<string, number>();

  if (fotoIds.length > 0) {
    const { data: boulders, error: bouldersError } = await client
      .from('boulder')
      .select('muro_foto_id')
      .eq('activo', true)
      .in('muro_foto_id', fotoIds);

    if (bouldersError || !boulders) {
      throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron contar los boulders');
    }

    for (const boulder of boulders) {
      conteoPorFoto.set(
        boulder.muro_foto_id,
        (conteoPorFoto.get(boulder.muro_foto_id) ?? 0) + 1,
      );
    }
  }

  const fotosPorMuro = new Map<string, typeof fotos>();

  for (const foto of fotos) {
    const actuales = fotosPorMuro.get(foto.muro_id) ?? [];
    actuales.push(foto);
    fotosPorMuro.set(foto.muro_id, actuales);
  }

  return muros.map((muro) => {
    const fotosMuro = fotosPorMuro.get(muro.id) ?? [];
    const portada = fotosMuro[0];
    const totalBoulders = fotosMuro.reduce(
      (total, foto) => total + (conteoPorFoto.get(foto.id) ?? 0),
      0,
    );

    return {
      ...muro,
      ...(portada ? { thumbPath: portada.thumb_path } : {}),
      totalBoulders,
    };
  });
}

export async function getMuro(client: UserClient, id: string): Promise<MuroDto> {
  const { data, error } = await client.from('muro').select('*').eq('id', id).maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo cargar el muro');
  }

  if (!data) {
    throw new ApiError(404, 'MURO_NO_ENCONTRADO', 'No se encontró el muro');
  }

  return toMuroDto(data);
}

export async function crearMuro(client: UserClient, input: MuroInput): Promise<MuroDto> {
  const { data, error } = await client
    .from('muro')
    .insert({ nombre: input.nombre, descripcion: descripcionONull(input.descripcion) })
    .select('*')
    .single();

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo crear el muro');
  }

  return toMuroDto(data);
}

export async function actualizarMuro(
  client: UserClient,
  id: string,
  input: MuroInput,
): Promise<MuroDto> {
  const { data, error } = await client
    .from('muro')
    .update({ nombre: input.nombre, descripcion: descripcionONull(input.descripcion) })
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo actualizar el muro');
  }

  if (!data) {
    throw new ApiError(404, 'MURO_NO_ENCONTRADO', 'No se encontró el muro');
  }

  return toMuroDto(data);
}

export async function darDeBajaMuro(client: UserClient, id: string): Promise<void> {
  const { data, error } = await client
    .from('muro')
    .update({ activo: false })
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo dar de baja el muro');
  }

  if (!data) {
    throw new ApiError(404, 'MURO_NO_ENCONTRADO', 'No se encontró el muro');
  }
}

export async function getFotosGaleria(
  client: UserClient,
): Promise<MuroFotoGaleriaDto[]> {
  const { data, error } = await client
    .from('muro_foto')
    .select(
      'id, muro_id, path, thumb_path, orden, created_at, updated_at, muro!inner(id, nombre, activo)',
    )
    .eq('muro.activo', true)
    .order('muro_id', { ascending: true })
    .order('orden', { ascending: true })
    .returns<MuroFotoGaleriaJoinRow[]>();

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar las fotos de los muros');
  }

  return data
    .map((row) => toMuroFotoGaleriaDto(row))
    .filter((foto): foto is MuroFotoGaleriaDto => foto !== null);
}

export async function getFotos(client: UserClient, muroId: string): Promise<MuroFotoDto[]> {
  const { data, error } = await client
    .from('muro_foto')
    .select('*')
    .eq('muro_id', muroId)
    .order('orden', { ascending: true });

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar las fotos del muro');
  }

  return data.map(toMuroFotoDto);
}

export async function crearFoto(
  client: UserClient,
  muroId: string,
  input: CrearFotoRequest,
): Promise<MuroFotoDto> {
  if (!input.path.startsWith(`${muroId}/`) || !input.thumbPath.startsWith(`${muroId}/`)) {
    throw new ApiError(400, 'FOTO_INVALIDA', 'La ruta de la foto no corresponde al muro');
  }

  const { data: ultima, error: errorOrden } = await client
    .from('muro_foto')
    .select('orden')
    .eq('muro_id', muroId)
    .order('orden', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (errorOrden) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo preparar la foto');
  }

  const orden = (ultima?.orden ?? -1) + 1;
  const { data, error } = await client
    .from('muro_foto')
    .insert({ muro_id: muroId, path: input.path, thumb_path: input.thumbPath, orden })
    .select('*')
    .single();

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo guardar la foto');
  }

  return toMuroFotoDto(data);
}

export async function eliminarFoto(client: UserClient, fotoId: string): Promise<void> {
  const { data: foto, error: errorFoto } = await client
    .from('muro_foto')
    .select('path, thumb_path')
    .eq('id', fotoId)
    .maybeSingle();

  if (errorFoto) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo cargar la foto');
  }

  if (!foto) {
    throw new ApiError(404, 'FOTO_NO_ENCONTRADA', 'No se encontró la foto');
  }

  const { error: errorStorage } = await client.storage
    .from(BUCKET)
    .remove([foto.path, foto.thumb_path]);

  if (errorStorage) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron eliminar los archivos de la foto');
  }

  const { data, error } = await client
    .from('muro_foto')
    .delete()
    .eq('id', fotoId)
    .select('id')
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo eliminar la foto');
  }

  if (!data) {
    throw new ApiError(404, 'FOTO_NO_ENCONTRADA', 'No se encontró la foto');
  }
}
