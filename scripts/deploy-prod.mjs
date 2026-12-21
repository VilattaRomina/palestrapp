import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = fileURLToPath(new URL('..', import.meta.url));
const API_DIR = fileURLToPath(new URL('../apps/api', import.meta.url));
const PROD_SUPABASE_PROJECT_REF = 'gjehxavfupjibxyfqxop';

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: 'inherit', ...options });

  if (result.error) {
    console.error(`No se pudo ejecutar "${command}": ${result.error.message}`);
    process.exit(1);
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

console.log(`Aplicando migraciones pendientes en producción (${PROD_SUPABASE_PROJECT_REF})...`);
run(
  'supabase',
  ['db', 'push', '--project-ref', PROD_SUPABASE_PROJECT_REF, '--yes'],
  { cwd: REPO_ROOT },
);

if (process.argv.includes('--migrations-only')) {
  console.log('Migraciones de producción al día.');
} else {
  console.log('Migraciones de producción al día. Desplegando el Worker de la API...');
  run('pnpm', ['exec', 'wrangler', 'deploy'], { cwd: API_DIR });
  console.log(
    'API desplegada. Hacé push a main para que Cloudflare Pages publique el frontend.',
  );
}
