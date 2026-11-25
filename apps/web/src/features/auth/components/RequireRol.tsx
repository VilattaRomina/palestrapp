import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import type { Rol } from '@pale/shared';
import { destinoPorRol } from '../lib/acceso';
import { useSesion } from '../useSesion';
import { PantallaCargando, PantallaError } from './EstadoSesion';

interface RequireRolProps {
  rol: Rol;
  children: ReactNode;
}

export function RequireRol({ rol, children }: RequireRolProps) {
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

  if (usuario.rol !== rol) {
    return <Navigate to={destinoPorRol(usuario.rol)} replace />;
  }

  return <>{children}</>;
}
