import { lazy, Suspense } from 'react';
import { useLocation } from 'react-router-dom';
import { AlumnoLayout } from '@/components/layout/AlumnoLayout';
import { ProfeLayout } from '@/components/layout/ProfeLayout';
import { useSesion } from '@/features/auth/useSesion';
import { MuroAlumnoPage } from '@/features/alumno/pages/MuroAlumnoPage';
import { MurosAlumnoPage } from '@/features/alumno/pages/MurosAlumnoPage';
import { MuroDetallePage } from './pages/MuroDetallePage';
import { MurosListPage } from './pages/MurosListPage';

const FotoBouldersPage = lazy(async () => {
  const modulo = await import('./pages/FotoBouldersPage');
  return { default: modulo.FotoBouldersPage };
});

const FotoBouldersAlumnoPage = lazy(async () => {
  const modulo = await import('@/features/alumno/pages/FotoBouldersAlumnoPage');
  return { default: modulo.FotoBouldersAlumnoPage };
});

function PaginaCargando() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-6 p-4 text-foreground">
      <p className="text-body text-muted-foreground">Cargando…</p>
    </main>
  );
}

export function MurosLayout() {
  const { usuario } = useSesion();
  const { pathname } = useLocation();
  const conNavegacion = pathname === '/muros';

  if (usuario?.rol === 'profe') {
    return <ProfeLayout conNavegacion={conNavegacion} />;
  }

  return <AlumnoLayout conNavegacion={conNavegacion} />;
}

export function MurosIndexRoute() {
  const { usuario } = useSesion();

  return usuario?.rol === 'profe' ? <MurosListPage /> : <MurosAlumnoPage />;
}

export function MuroDetalleRoute() {
  const { usuario } = useSesion();

  return usuario?.rol === 'profe' ? <MuroDetallePage /> : <MuroAlumnoPage />;
}

export function FotoBouldersRoute() {
  const { usuario } = useSesion();
  const esProfe = usuario?.rol === 'profe';

  return (
    <Suspense fallback={<PaginaCargando />}>
      {esProfe ? <FotoBouldersPage /> : <FotoBouldersAlumnoPage />}
    </Suspense>
  );
}
