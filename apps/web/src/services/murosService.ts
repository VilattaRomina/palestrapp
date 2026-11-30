import type { MuroFotoRow, MuroRow } from '@pale/shared';
import { z } from 'zod';
import { comprimirImagenesMuro, extensionDeBlob } from '@/lib/images';
import { supabase } from './supabase';
import { actualizarMuroSchema, crearMuroSchema } from './muroSchemas';
import type { GuardarMuroInput, Muro, MuroFoto, MuroResumen } from './types';

const BUCKET = 'muros';

function toMuro(row: MuroRow): Muro {
  return {
    id: row.id,
    nombre: row.nombre,
    ...(row.descripcion === null ? {} : { descripcion: row.descripcion }),
    activo: row.activo,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function urlPublica(path: string): string {
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

function toMuroFoto(row: MuroFotoRow): MuroFoto {
  return {
    id: row.id,
    muroId: row.muro_id,
    path: row.path,
    thumbPath: row.thumb_path,
    orden: row.orden,
    url: urlPublica(row.path),
    thumbUrl: urlPublica(row.thumb_path),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getMuros(): Promise<Muro[]> {
  const { data, error } = await supabase
    .from('muro')
    .select('*')
    .eq('activo', true)
    .order('nombre', { ascending: true });

  if (error) {
    throw new Error('No se pudieron cargar los muros');
  }

  return data.map(toMuro);
}

export async function getMurosResumen(): Promise<MuroResumen[]> {
  const muros = await getMuros();

  if (muros.length === 0) {
    return [];
  }

  const { data: fotos, error: fotosError } = await supabase
    .from('muro_foto')
    .select('id, muro_id, thumb_path, orden')
    .in(
      'muro_id',
      muros.map((muro) => muro.id),
    )
    .order('orden', { ascending: true });

  if (fotosError) {
    throw new Error('No se pudieron cargar las fotos de los muros');
  }

  const fotoIds = fotos.map((foto) => foto.id);
  const conteoPorFoto = new Map<string, number>();

  if (fotoIds.length > 0) {
    const { data: boulders, error: bouldersError } = await supabase
      .from('boulder')
      .select('muro_foto_id')
      .eq('activo', true)
      .in('muro_foto_id', fotoIds);

    if (bouldersError) {
      throw new Error('No se pudieron contar los boulders');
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
      totalBoulders,
      ...(portada ? { thumbUrl: urlPublica(portada.thumb_path) } : {}),
    };
  });
}

export async function getMuro(id: string): Promise<Muro | null> {
  const { data, error } = await supabase.from('muro').select('*').eq('id', id).maybeSingle();

  if (error) {
    throw new Error('No se pudo cargar el muro');
  }

  return data ? toMuro(data) : null;
}

export async function guardarMuro(input: GuardarMuroInput): Promise<Muro> {
  const parsed = input.id ? actualizarMuroSchema.parse(input) : crearMuroSchema.parse(input);
  const descripcion =
    parsed.descripcion && parsed.descripcion.length > 0 ? parsed.descripcion : null;

  if (input.id) {
    const { data, error } = await supabase
      .from('muro')
      .update({ nombre: parsed.nombre, descripcion })
      .eq('id', input.id)
      .select('*')
      .single();

    if (error || !data) {
      throw new Error('No se pudo actualizar el muro');
    }

    return toMuro(data);
  }

  const { data, error } = await supabase
    .from('muro')
    .insert({ nombre: parsed.nombre, descripcion })
    .select('*')
    .single();

  if (error || !data) {
    throw new Error('No se pudo crear el muro');
  }

  return toMuro(data);
}

export async function darDeBajaMuro(id: string): Promise<void> {
  const { error } = await supabase.from('muro').update({ activo: false }).eq('id', id);

  if (error) {
    throw new Error('No se pudo dar de baja el muro');
  }
}

export async function eliminarFoto(id: string): Promise<void> {
  const fotoId = z.uuid().parse(id);
  const { data: foto, error: errorFoto } = await supabase
    .from('muro_foto')
    .select('path, thumb_path')
    .eq('id', fotoId)
    .maybeSingle();

  if (errorFoto || !foto) {
    throw new Error('No se encontró la foto');
  }

  const { error: errorStorage } = await supabase.storage
    .from(BUCKET)
    .remove([foto.path, foto.thumb_path]);

  if (errorStorage) {
    throw new Error('No se pudieron eliminar los archivos de la foto');
  }

  const { error } = await supabase.from('muro_foto').delete().eq('id', fotoId);

  if (error) {
    throw new Error('No se pudo eliminar la foto');
  }
}

export async function subirFoto(muroId: string, archivo: File): Promise<MuroFoto> {
  const { data: ultima, error: errorOrden } = await supabase
    .from('muro_foto')
    .select('orden')
    .eq('muro_id', muroId)
    .order('orden', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (errorOrden) {
    throw new Error('No se pudo preparar la foto');
  }

  const orden = (ultima?.orden ?? -1) + 1;
  const { completa, miniatura } = await comprimirImagenesMuro(archivo);
  const identificador = crypto.randomUUID();
  const extension = extensionDeBlob(completa);
  const path = `${muroId}/${identificador}.${extension}`;
  const thumbPath = `${muroId}/${identificador}-thumb.${extension}`;

  const { error: errorCompleta } = await supabase.storage
    .from(BUCKET)
    .upload(path, completa, { contentType: completa.type, upsert: false });

  if (errorCompleta) {
    throw new Error('No se pudo subir la foto');
  }

  const { error: errorMiniatura } = await supabase.storage
    .from(BUCKET)
    .upload(thumbPath, miniatura, { contentType: miniatura.type, upsert: false });

  if (errorMiniatura) {
    await supabase.storage.from(BUCKET).remove([path]);
    throw new Error('No se pudo subir la miniatura');
  }

  const { data, error } = await supabase
    .from('muro_foto')
    .insert({ muro_id: muroId, path, thumb_path: thumbPath, orden })
    .select('*')
    .single();

  if (error || !data) {
    await supabase.storage.from(BUCKET).remove([path, thumbPath]);
    throw new Error('No se pudo guardar la foto');
  }

  return toMuroFoto(data);
}

export async function getFotos(muroId: string): Promise<MuroFoto[]> {
  const { data, error } = await supabase
    .from('muro_foto')
    .select('*')
    .eq('muro_id', muroId)
    .order('orden', { ascending: true });

  if (error) {
    throw new Error('No se pudieron cargar las fotos del muro');
  }

  return data.map(toMuroFoto);
}
