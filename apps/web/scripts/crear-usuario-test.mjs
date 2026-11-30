import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

function leerClave(nombreArchivo, nombreClave) {
  const ruta = path.join(raiz, nombreArchivo);

  try {
    const contenido = readFileSync(ruta, 'utf8');
    const linea = contenido.split('\n').find((linea) => linea.startsWith(`${nombreClave}=`));

    if (linea) {
      return linea.slice(nombreClave.length + 1).trim();
    }
  } catch {
    // si no existe el archivo, seguimos con el entorno
  }

  return process.env[nombreClave] ?? null;
}

function leerEnvWeb(clave) {
  const ruta = path.join(raiz, 'apps', 'web', '.env');

  try {
    const contenido = readFileSync(ruta, 'utf8');
    const linea = contenido.split('\n').find((linea) => linea.startsWith(`${clave}=`));

    if (linea) {
      return linea.slice(clave.length + 1).trim();
    }
  } catch {
    // sin .env usamos el entorno
  }

  return process.env[clave] ?? null;
}

const url = leerEnvWeb('VITE_SUPABASE_URL');
const serviceRoleKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? leerClave('apps/api/.dev.vars', 'SUPABASE_SERVICE_ROLE_KEY');

if (!url || !serviceRoleKey) {
  console.error('Faltan credenciales.');
  console.error('  SUPABASE_URL: revisá apps/web/.env (VITE_SUPABASE_URL)');
  console.error(
    '  SUPABASE_SERVICE_ROLE_KEY: exportala en el entorno o creá apps/api/.dev.vars',
  );
  process.exit(1);
}

const email = process.argv[2] ?? 'profe@test.com';
const password = process.argv[3] ?? 'profe-test-123';
const nombre = process.argv[4] ?? 'Profe Test';

const supabase = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

console.log(`Creando usuario ${email} en ${url}…`);

const { data: creado, error } = await supabase.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
});

if (error) {
  if (error.message.includes('already registered')) {
    console.error(`Ya existe un usuario con ese email (${email}).`);
    console.error('Si querés la fila en usuario, ejecutá en el SQL Editor:');
    console.log(`
insert into public.usuario (id, nombre, email, rol)
select u.id, '${nombre}', u.email, 'profe'
from auth.users u
where u.email = '${email}'
  and not exists (select 1 from public.usuario w where w.id = u.id);
`);
    process.exit(1);
  }

  console.error('Error creando el usuario en auth:', error.message);
  process.exit(1);
}

const usuarioId = creado.user.id;

const { error: usuarioError } = await supabase.from('usuario').insert({
  id: usuarioId,
  nombre,
  email,
  rol: 'profe',
});

if (usuarioError) {
  console.error('auth.users creado, pero falló la fila en usuario:', usuarioError.message);
  console.error(`UUID: ${usuarioId}`);
  process.exit(1);
}

console.log('');
console.log('Listo.');
console.log(`  UUID:    ${usuarioId}`);
console.log(`  Email:   ${email}`);
console.log(`  Pass:    ${password}`);
console.log('  Rol:     profe');
console.log('');
console.log('Entrá en la app con ese email y contraseña.');
