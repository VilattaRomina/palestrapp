import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import { VitePWA } from 'vite-plugin-pwa';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

function obtenerVersionApp(): string {
  try {
    const hash = execSync('git rev-parse --short HEAD', {
      cwd: rootDir,
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .trim();

    return hash || 'dev';
  } catch {
    return 'dev';
  }
}

function obtenerOrigen(valor: string | undefined): string | null {
  if (!valor) {
    return null;
  }

  try {
    return new URL(valor).origin;
  } catch {
    return null;
  }
}

function escaparRegex(valor: string): string {
  return valor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, rootDir, '');

  if (mode === 'production') {
    const apiUrl = env.VITE_API_URL;
    const supabaseUrl = env.VITE_SUPABASE_URL;
    const anonKey = env.VITE_SUPABASE_ANON_KEY;

    if (!apiUrl || !supabaseUrl || !anonKey) {
      throw new Error(
        'VITE_API_URL, VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY son obligatorias para el build de producción',
      );
    }

    if (!apiUrl.startsWith('https://') || !supabaseUrl.startsWith('https://')) {
      throw new Error('Las URLs de la API y Supabase deben usar https en producción');
    }

    if (/localhost|127\.0\.0\.1/.test(apiUrl) || /localhost|127\.0\.0\.1/.test(supabaseUrl)) {
      throw new Error('El build de producción no puede apuntar a localhost');
    }

    const normalizarUrl = (valor: string) => {
      try {
        return new URL(valor).origin;
      } catch {
        return valor;
      }
    };

    if (!process.env.VITE_SUPABASE_URL) {
      const envDesarrollo = loadEnv('development', rootDir, '');
      const supabaseDev = envDesarrollo.VITE_SUPABASE_URL;

      if (supabaseDev && normalizarUrl(supabaseDev) === normalizarUrl(supabaseUrl)) {
        throw new Error(
          'VITE_SUPABASE_URL apunta al mismo proyecto que desarrollo. Configurá el proyecto de producción en .env.production o en el entorno de CI',
        );
      }
    }
  }

  const apiOrigin = obtenerOrigen(env.VITE_API_URL);
  const supabaseOrigin = obtenerOrigen(env.VITE_SUPABASE_URL);

  return {
    define: {
      __APP_VERSION__: JSON.stringify(obtenerVersionApp()),
    },
    server: {
      port: 5175,
      strictPort: true,
    },
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'prompt',
        includeAssets: ['favicon.svg', 'icons/icon.svg'],
        manifest: {
          name: 'Bíceps Mental Escalada',
          short_name: 'Bíceps Mental',
          description: 'App de la comunidad de Bíceps Mental Escalada',
          lang: 'es',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          orientation: 'portrait-primary',
          background_color: '#FFFFFF',
          theme_color: '#0A0A0A',
          icons: [
            {
              src: '/icons/icon-192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/icons/icon-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,webmanifest}'],
          globIgnores: ['**/referencia/**'],
          navigateFallback: '/index.html',
          cleanupOutdatedCaches: true,
          runtimeCaching: [
            ...(supabaseOrigin
              ? [
                  {
                    urlPattern: new RegExp(
                      `^${escaparRegex(supabaseOrigin)}/storage/v1/object/`,
                    ),
                    handler: 'NetworkFirst' as const,
                    options: {
                      cacheName: 'fotos-muros',
                      networkTimeoutSeconds: 3,
                      cacheableResponse: { statuses: [0, 200] },
                      expiration: {
                        maxEntries: 80,
                        maxAgeSeconds: 60 * 60 * 24 * 30,
                      },
                    },
                  },
                  {
                    urlPattern: new RegExp(`^${escaparRegex(supabaseOrigin)}/`),
                    handler: 'NetworkOnly' as const,
                  },
                ]
              : []),
            ...(apiOrigin
              ? [
                  {
                    urlPattern: new RegExp(`^${escaparRegex(apiOrigin)}/`),
                    handler: 'NetworkOnly' as const,
                  },
                ]
              : []),
          ],
        },
      }),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    test: {
      environment: 'node',
      passWithNoTests: true,
    },
  };
});
