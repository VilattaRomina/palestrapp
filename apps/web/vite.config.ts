import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import { VitePWA } from 'vite-plugin-pwa';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, rootDir, '');

  if (mode === 'production') {
    const apiUrl = env.VITE_API_URL;

    if (!apiUrl) {
      throw new Error('VITE_API_URL es obligatoria para el build de producción');
    }

    if (/localhost|127\.0\.0\.1/.test(apiUrl)) {
      throw new Error('VITE_API_URL no puede apuntar a localhost en el build de producción');
    }
  }

  return {
    server: {
      port: 5175,
      strictPort: true,
    },
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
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
          globPatterns: ['**/*.{js,css,html,svg,png,jpg,json,woff2}'],
          navigateFallback: '/index.html',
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
