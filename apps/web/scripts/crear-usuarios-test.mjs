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

async function leerStdin() {
  let datos = '';

  for await (const chunk of process.stdin) {
    datos += chunk;
  }

  return datos.trim();
}

function hoyIso() {
  return new Date().toISOString().slice(0, 10);
}

async function buscarUsuarioPorEmail(supabase, email) {
  const { data, error } = await supabase
    .from('usuario')
    .select('id, email')
    .eq('email', email)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

async function asegurarUsuario(supabase, { email, password, nombre, rol }) {
  let usuario = await buscarUsuarioPorEmail(supabase, email);

  if (!usuario) {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (error) {
      if (error.message.includes('already registered')) {
        throw new Error(
          `El email ${email} ya existe en auth.users pero no tiene fila en public.usuario.`,
        );
      }

      throw error;
    }

    usuario = data.user;
  } else {
    const { error } = await supabase.auth.admin.updateUserById(usuario.id, {
      password,
      email_confirm: true,
    });

    if (error) {
      throw error;
    }
  }

  const { error: usuarioError } = await supabase.from('usuario').upsert(
    {
      id: usuario.id,
      nombre,
      email,
      rol,
    },
    { onConflict: 'id' },
  );

  if (usuarioError) {
    throw usuarioError;
  }

  return usuario;
}

async function estadoAlumno(supabase, alumnoId) {
  const { data, error } = await supabase
    .from('alumno_estado')
    .select('id, periodo_vigente, clases_restantes, estado_periodo_vigente, al_dia')
    .eq('id', alumnoId)
    .single();

  if (error) {
    throw error;
  }

  return data;
}

async function main() {
  const url = leerEnvWeb('VITE_SUPABASE_URL');
  const stdin = await leerStdin();
  let serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? null;

  if (!serviceRoleKey && stdin) {
    const claves = JSON.parse(stdin);
    serviceRoleKey = claves.find((clave) => clave.name === 'service_role')?.api_key ?? null;
  }

  if (!url || !serviceRoleKey) {
    throw new Error(
      'Faltan credenciales. Pasá la salida de `supabase projects api-keys --reveal --output json` por stdin o exportá SUPABASE_SERVICE_ROLE_KEY.',
    );
  }

  const supabase = createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const profe = await asegurarUsuario(supabase, {
    email: 'profe.e2e@test.com',
    password: 'profe-test-123',
    nombre: 'Profe Test',
    rol: 'profe',
  });

  const alumnoUsuario = await asegurarUsuario(supabase, {
    email: 'alumno.e2e@test.com',
    password: 'alumno-test-123',
    nombre: 'Alumno Test',
    rol: 'alumno',
  });

  const { data: alumno, error: alumnoError } = await supabase
    .from('alumno')
    .upsert(
      {
        usuario_id: alumnoUsuario.id,
        plan: 'Boulder mensual',
        clases_por_periodo: 8,
        fecha_alta: hoyIso(),
        activo: true,
      },
      { onConflict: 'usuario_id' },
    )
    .select()
    .single();

  if (alumnoError) {
    throw alumnoError;
  }

  const estadoInicial = await estadoAlumno(supabase, alumno.id);
  const periodo = estadoInicial.periodo_vigente;
  const primerDiaPeriodo = `${periodo}-01`;

  const { data: pagoExistente, error: pagoError } = await supabase
    .from('pago')
    .select('id')
    .eq('alumno_id', alumno.id)
    .eq('periodo', periodo)
    .maybeSingle();

  if (pagoError) {
    throw pagoError;
  }

  if (!pagoExistente) {
    const { error } = await supabase.from('pago').insert({
      alumno_id: alumno.id,
      periodo,
      monto: 50000,
      fecha: primerDiaPeriodo,
      estado: 'pagado',
    });

    if (error) {
      throw error;
    }
  }

  let { data: rutina, error: rutinaError } = await supabase
    .from('rutina')
    .select('id, nombre')
    .eq('alumno_id', alumno.id)
    .eq('activa', true)
    .maybeSingle();

  if (rutinaError) {
    throw rutinaError;
  }

  if (!rutina) {
    const { data: nuevaRutina, error } = await supabase
      .from('rutina')
      .insert({ alumno_id: alumno.id, nombre: 'Rutina de prueba', activa: true })
      .select()
      .single();

    if (error) {
      throw error;
    }

    rutina = nuevaRutina;
  }

  const { count: itemsRutina, error: itemsError } = await supabase
    .from('rutina_ejercicio')
    .select('*', { count: 'exact', head: true })
    .eq('rutina_id', rutina.id);

  if (itemsError) {
    throw itemsError;
  }

  if (!itemsRutina) {
    const { data: ejercicio, error: ejercicioError } = await supabase
      .from('ejercicio')
      .insert({ nombre: 'Sentadilla búlgara', activo: true })
      .select()
      .single();

    if (ejercicioError) {
      throw ejercicioError;
    }

    const { error: itemError } = await supabase.from('rutina_ejercicio').insert({
      rutina_id: rutina.id,
      ejercicio_id: ejercicio.id,
      orden: 0,
      series: 3,
      repeticiones: 8,
      descanso_segundos: 90,
      notas: 'Por pierna',
    });

    if (itemError) {
      throw itemError;
    }
  }

  const { data: asistenciaExistente, error: asistenciaError } = await supabase
    .from('asistencia')
    .select('id')
    .eq('alumno_id', alumno.id)
    .eq('fecha', primerDiaPeriodo)
    .maybeSingle();

  if (asistenciaError) {
    throw asistenciaError;
  }

  if (!asistenciaExistente) {
    const { error } = await supabase
      .from('asistencia')
      .insert({ alumno_id: alumno.id, fecha: primerDiaPeriodo });

    if (error) {
      throw error;
    }
  }

  const estadoFinal = await estadoAlumno(supabase, alumno.id);

  console.log('Usuarios de prueba listos.');
  console.log('  profe.e2e@test.com  / profe-test-123');
  console.log('  alumno.e2e@test.com / alumno-test-123');
  console.log(`  profe_id:  ${profe.id}`);
  console.log(`  alumno_id: ${alumno.id}`);
  console.log(`  rutina_id: ${rutina.id}`);
  console.log(
    `  estado: ${estadoFinal.estado_periodo_vigente ?? 'sin pago'}, al_dia=${estadoFinal.al_dia}, clases_restantes=${estadoFinal.clases_restantes}`,
  );
}

main().catch((error) => {
  console.error('Error:', error.message ?? error);
  process.exit(1);
});
