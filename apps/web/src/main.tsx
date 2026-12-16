import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ThemeProvider } from './components/theme/ThemeProvider';
import { Toaster } from './components/ui/sonner';
import { AuthProvider } from './features/auth/AuthProvider';
import { AvisoActualizacion } from './features/pwa/components/AvisoActualizacion';
import { registrarGuardaPreloadError } from './features/pwa/preloadError';
import { applyTheme, getStoredTheme } from './lib/theme';
import './index.css';

registrarGuardaPreloadError();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

applyTheme(getStoredTheme());

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('No se encontró el elemento #root');
}

createRoot(rootElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
        <AvisoActualizacion />
        <Toaster />
      </ThemeProvider>
    </QueryClientProvider>
  </StrictMode>,
);
