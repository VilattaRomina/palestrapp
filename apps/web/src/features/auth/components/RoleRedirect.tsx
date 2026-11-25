import { Navigate } from 'react-router-dom';
import { destinoPorRol } from '../lib/acceso';
import { useSesion } from '../useSesion';
import { PantallaCargando, PantallaError } from './EstadoSesion';

export function RoleRedirect() {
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

  return <Navigate to={destinoPorRol(usuario.rol)} replace />;
}
