import type { AlumnoEstado } from '@/services/types';

export type FiltroEstado = 'todos' | 'al-dia' | 'pendiente';

export interface CriterioBusqueda {
  busqueda: string;
  estado: FiltroEstado;
}

function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

export function filtrarAlumnos(
  alumnos: AlumnoEstado[],
  criterio: CriterioBusqueda,
): AlumnoEstado[] {
  const consulta = normalizar(criterio.busqueda);

  return alumnos.filter((alumno) => {
    const coincideEstado =
      criterio.estado === 'todos' ||
      (criterio.estado === 'al-dia' && alumno.alDia) ||
      (criterio.estado === 'pendiente' && !alumno.alDia);

    if (!coincideEstado) {
      return false;
    }

    if (consulta === '') {
      return true;
    }

    return (
      normalizar(alumno.nombre).includes(consulta) ||
      normalizar(alumno.apellido).includes(consulta) ||
      normalizar(`${alumno.nombre} ${alumno.apellido}`).includes(consulta) ||
      normalizar(alumno.email).includes(consulta)
    );
  });
}
