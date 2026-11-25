import type { Rol } from '@pale/shared';
import type { AccesoUsuario } from '@/services/types';

export type ResultadoAcceso = 'profe' | 'alumno' | 'sin-acceso';

export function resolverAcceso(acceso: AccesoUsuario): ResultadoAcceso {
  if (!acceso.usuario) {
    return 'sin-acceso';
  }

  if (acceso.usuario.rol === 'profe') {
    return 'profe';
  }

  return acceso.alumnoActivo === true ? 'alumno' : 'sin-acceso';
}

export function destinoPorRol(rol: Rol): '/alumnos' | '/inicio' {
  return rol === 'profe' ? '/alumnos' : '/inicio';
}
