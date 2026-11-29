import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useSesion } from '../useSesion';
import { PantallaCargando, PantallaError } from './EstadoSesion';

interface RequireAutenticadoProps {
  children: ReactNode;
}

export function RequireAutenticado({ children }: RequireAutenticadoProps) {
  const { estado, usuario, error, reintentar } = useSesion();

  if (estado === 'cargando') {
    return <PantallaCargando />;
  }

  if (estado === 'sin-sesion') {
    return <Navigate to="/login" replace />;
  }

  if (estado === 'sin-acceso') {
    return <Navigate to="/sin-acceso" replace />;
  }

  if (estado === 'error') {
    return <PantallaError error={error} onReintentar={reintentar} />;
  }

  if (!usuario) {
    return <Navigate to="/sin-acceso" replace />;
  }

  return <>{children}</>;
}
