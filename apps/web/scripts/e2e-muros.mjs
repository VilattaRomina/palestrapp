import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const raizWeb = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function leerEnvWeb(clave) {
  try {
    const contenido = readFileSync(path.join(raizWeb, '.env'), 'utf8');
    const linea = contenido.split('\n').find((linea) => linea.startsWith(`${clave}=`));

    if (linea) {
      return linea.slice(clave.length + 1).trim();
    }
  } catch {
    // sin .env usamos el entorno
  }

  return process.env[clave] ?? null;
}

function crearCliente(url, anonKey) {
  return createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function iniciarSesion(cliente, email, password) {
  const { data, error } = await cliente.auth.signInWithPassword({ email, password });

  if (error) {
    throw new Error(`Login ${email}: ${error.message}`);
  }

  return data.user;
}

const SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <defs>
    <linearGradient id="fondo" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2b2b2b"/>
      <stop offset="1" stop-color="#0f0f0f"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#fondo)"/>
  <path d="M0 620 L220 420 L380 520 L560 300 L760 470 L980 260 L1200 400 L1200 800 L0 800 Z" fill="#1c1c1c"/>
  <circle cx="300" cy="560" r="28" fill="#e5e5e5"/>
  <circle cx="520" cy="420" r="24" fill="#a3a3a3"/>
  <circle cx="700" cy="520" r="30" fill="#f5f5f5"/>
  <circle cx="900" cy="360" r="26" fill="#737373"/>
  <circle cx="1030" cy="480" r="22" fill="#d4d4d4"/>
  <text x="60" y="100" fill="#f5f5f5" font-family="sans-serif" font-size="52" font-weight="700">MURO E2E</text>
  <text x="60" y="150" fill="#a3a3a3" font-family="sans-serif" font-size="26">Boulder · prueba de lectura</text>
</svg>`;

async function main() {
  const url = leerEnvWeb('VITE_SUPABASE_URL');
  const anonKey = leerEnvWeb('VITE_SUPABASE_ANON_KEY');

  if (!url || !anonKey) {
    throw new Error('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en apps/web/.env');
  }

  const profe = crearCliente(url, anonKey);
  const alumno = crearCliente(url, anonKey);

  await iniciarSesion(profe, 'profe.e2e@test.com', 'profe-test-123');
  const alumnoUsuario = await iniciarSesion(alumno, 'alumno.e2e@test.com', 'alumno-test-123');

  let { data: murosExistentes, error: muroError } = await profe
    .from('muro')
    .select('*')
    .eq('nombre', 'Muro E2E')
    .eq('activo', true)
    .limit(1);

  if (muroError) {
    throw muroError;
  }

  let muro = murosExistentes[0];

  if (!muro) {
    const { data, error } = await profe
      .from('muro')
      .insert({ nombre: 'Muro E2E', descripcion: 'Muro de prueba para el E2E' })
      .select('*')
      .single();

    if (error) {
      throw error;
    }

    muro = data;
  }

  const { data: fotosExistentes, error: fotosError } = await profe
    .from('muro_foto')
    .select('*')
    .eq('muro_id', muro.id)
    .order('orden', { ascending: true });

  if (fotosError) {
    throw fotosError;
  }

  let foto = fotosExistentes[0];

  if (!foto) {
    const identificador = crypto.randomUUID();
    const ruta = `${muro.id}/${identificador}.svg`;
    const rutaThumb = `${muro.id}/${identificador}-thumb.svg`;
    const blob = new Blob([SVG], { type: 'image/svg+xml' });
    const { error: subidaError } = await profe.storage
      .from('muros')
      .upload(ruta, blob, { contentType: 'image/svg+xml', upsert: false });

    if (subidaError) {
      throw subidaError;
    }

    const { error: subidaThumbError } = await profe.storage
      .from('muros')
      .upload(rutaThumb, blob, { contentType: 'image/svg+xml', upsert: false });

    if (subidaThumbError) {
      await profe.storage.from('muros').remove([ruta]);
      throw subidaThumbError;
    }

    const { data, error } = await profe
      .from('muro_foto')
      .insert({ muro_id: muro.id, path: ruta, thumb_path: rutaThumb, orden: 0 })
      .select('*')
      .single();

    if (error) {
      await profe.storage.from('muros').remove([ruta, rutaThumb]);
      throw error;
    }

    foto = data;
  } else {
    const blob = new Blob([SVG], { type: 'image/svg+xml' });
    const { error: actualizarError } = await profe.storage
      .from('muros')
      .upload(foto.path, blob, { contentType: 'image/svg+xml', upsert: true });

    if (actualizarError) {
      throw actualizarError;
    }

    const { error: actualizarThumbError } = await profe.storage
      .from('muros')
      .upload(foto.thumb_path, blob, { contentType: 'image/svg+xml', upsert: true });

    if (actualizarThumbError) {
      throw actualizarThumbError;
    }
  }

  const { data: bouldersExistentes, error: bouldersError } = await profe
    .from('boulder')
    .select('*')
    .eq('muro_foto_id', foto.id)
    .eq('activo', true)
    .limit(1);

  if (bouldersError) {
    throw bouldersError;
  }

  let boulder = bouldersExistentes[0];

  if (!boulder) {
    const { data, error } = await profe.rpc('guardar_boulder', {
      p_boulder_id: null,
      p_muro_foto_id: foto.id,
      p_nombre: 'Boulder E2E',
      p_grado: '6b+',
      p_marcadores: [
        { tipo: 'salida', x: 0.25, y: 0.7, rx: 0.05, ry: 0.07 },
        { tipo: 'mano', x: 0.42, y: 0.5, rx: 0.04, ry: 0.06 },
        { tipo: 'pie', x: 0.55, y: 0.62, rx: 0.05, ry: 0.05 },
        { tipo: 'final', x: 0.78, y: 0.28, rx: 0.06, ry: 0.08 },
      ],
    });

    if (error) {
      throw error;
    }

    boulder = data;
  }

  const { data: oculto, error: ocultoError } = await profe.rpc('guardar_boulder', {
    p_boulder_id: null,
    p_muro_foto_id: foto.id,
    p_nombre: 'Boulder oculto E2E',
    p_grado: '5',
    p_marcadores: [],
    p_fecha_vencimiento: null,
  });

  if (ocultoError) {
    throw ocultoError;
  }

  const { error: ocultarError } = await profe
    .from('boulder')
    .update({ visible: false })
    .eq('id', oculto.id);

  if (ocultarError) {
    throw ocultarError;
  }

  const { data: vencido, error: vencidoError } = await profe.rpc('guardar_boulder', {
    p_boulder_id: null,
    p_muro_foto_id: foto.id,
    p_nombre: 'Boulder vencido E2E',
    p_grado: '4',
    p_marcadores: [],
    p_fecha_vencimiento: '2020-01-01',
  });

  if (vencidoError) {
    throw vencidoError;
  }

  const { data: estado, error: estadoError } = await alumno
    .from('alumno_estado')
    .select('id, periodo_vigente, clases_restantes, estado_periodo_vigente, al_dia')
    .eq('usuario_id', alumnoUsuario.id)
    .single();

  if (estadoError) {
    throw estadoError;
  }

  const { data: rutina, error: rutinaError } = await alumno
    .from('rutina')
    .select('id, nombre')
    .eq('alumno_id', estado.id)
    .eq('activa', true)
    .maybeSingle();

  if (rutinaError) {
    throw rutinaError;
  }

  const { data: items, error: itemsError } = await alumno
    .from('rutina_ejercicio')
    .select('id, orden, series, repeticiones, duracion_segundos, descanso_segundos, ejercicio:ejercicio_id(nombre)')
    .eq('rutina_id', rutina.id)
    .order('orden', { ascending: true });

  if (itemsError) {
    throw itemsError;
  }

  const { data: murosAlumno, error: murosAlumnoError } = await alumno
    .from('muro')
    .select('id, nombre')
    .eq('activo', true);

  if (murosAlumnoError) {
    throw murosAlumnoError;
  }

  const { data: fotosAlumno, error: fotosAlumnoError } = await alumno
    .from('muro_foto')
    .select('id, muro_id, path, thumb_path')
    .in(
      'muro_id',
      murosAlumno.map((item) => item.id),
    );

  if (fotosAlumnoError) {
    throw fotosAlumnoError;
  }

  const { data: bouldersAlumno, error: bouldersAlumnoError } = await alumno
    .from('boulder')
    .select('id, muro_foto_id, nombre, grado')
    .eq('activo', true)
    .in(
      'muro_foto_id',
      fotosAlumno.map((item) => item.id),
    );

  if (bouldersAlumnoError) {
    throw bouldersAlumnoError;
  }

  const idsOcultos = new Set([oculto.id, vencido.id]);

  if (bouldersAlumno.some((item) => idsOcultos.has(item.id))) {
    throw new Error('El alumno pudo leer un boulder oculto o vencido (inesperado)');
  }

  const { data: archivosAlumno, error: archivosAlumnoError } = await alumno.storage
    .from('muros')
    .list(muro.id);

  if (!archivosAlumnoError && (archivosAlumno?.length ?? 0) > 0) {
    throw new Error('El alumno pudo listar archivos del bucket (inesperado)');
  }

  const { data: marcadoresAlumno, error: marcadoresAlumnoError } = await alumno
    .from('boulder_marcador')
    .select('id, tipo, x, y, rx, ry')
    .in(
      'boulder_id',
      bouldersAlumno.map((item) => item.id),
    );

  if (marcadoresAlumnoError) {
    throw marcadoresAlumnoError;
  }

  const { error: insertMuroError } = await alumno
    .from('muro')
    .insert({ nombre: 'Muro no permitido' });

  if (!insertMuroError) {
    throw new Error('El alumno pudo insertar un muro (inesperado)');
  }

  const { error: rpcAlumnoError } = await alumno.rpc('guardar_boulder', {
    p_boulder_id: null,
    p_muro_foto_id: foto.id,
    p_nombre: 'Boulder no permitido',
    p_grado: '6a',
    p_marcadores: [],
  });

  if (!rpcAlumnoError) {
    throw new Error('El alumno pudo ejecutar guardar_boulder (inesperado)');
  }

  const { error: asistenciaViejaError } = await alumno.rpc('registrar_asistencia', {
    p_alumno_id: estado.id,
    p_fecha: new Date().toISOString().slice(0, 10),
  });

  if (!asistenciaViejaError || !asistenciaViejaError.message.includes('registrar_asistencia')) {
    throw new Error('La RPC vieja registrar_asistencia sigue disponible (inesperado)');
  }

  const urlFoto = alumno.storage.from('muros').getPublicUrl(foto.path).data.publicUrl;
  const respuestaFoto = await fetch(urlFoto);

  if (!respuestaFoto.ok) {
    throw new Error(`No se pudo leer la foto pública: HTTP ${respuestaFoto.status}`);
  }

  console.log('E2E de API y RLS OK.');
  console.log(`  muro: ${muro.id} (${muro.nombre})`);
  console.log(`  foto: ${foto.id} (${urlFoto})`);
  console.log(`  boulder: ${boulder.id} (${boulder.nombre}, ${boulder.grado})`);
  console.log(`  alumno: ${estado.id}, ${estado.estado_periodo_vigente}, clases_restantes=${estado.clases_restantes}`);
  console.log(`  rutina: ${rutina.nombre}, items=${items.length}`);
  console.log(`  muros visibles: ${murosAlumno.length}, boulders visibles: ${bouldersAlumno.length}, marcadores: ${marcadoresAlumno.length}`);
  console.log(`  oculto/vencido fuera de la lectura del alumno: ${oculto.id}, ${vencido.id}`);
  console.log(`  bloqueos: insert muro (${insertMuroError.message}), guardar_boulder (${rpcAlumnoError.message}), registrar_asistencia vieja (${asistenciaViejaError.message})`);
}

main().catch((error) => {
  console.error('Error:', error.message ?? error);
  process.exit(1);
});
