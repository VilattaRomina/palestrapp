import { Navigate, useLocation, useParams } from 'react-router-dom';
import { AlumnoLayout } from '@/components/layout/AlumnoLayout';
import { ProfeLayout } from '@/components/layout/ProfeLayout';
import { useSesion } from '@/features/auth/useSesion';
import { destinoLegacyMuros } from './lib/legacyRoutes';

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
  const destino = destinoLegacyMuros({ rol: usuario?.rol });

  return destino ? <Navigate to={destino} replace /> : null;
}

export function MuroDetalleRoute() {
  const { usuario } = useSesion();
  const { muroId } = useParams<{ muroId: string }>();
  const destino = destinoLegacyMuros({ rol: usuario?.rol, muroId });

  return destino ? <Navigate to={destino} replace /> : null;
}

export function FotoBouldersRoute() {
  const { usuario } = useSesion();
  const { muroId } = useParams<{ muroId: string }>();
  const destino = destinoLegacyMuros({ rol: usuario?.rol, muroId });

  return destino ? <Navigate to={destino} replace /> : null;
}
